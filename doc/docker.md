# Docker 开发与部署文档

> 覆盖本项目的 Compose 服务、本地启动流程、镜像构建、数据库初始化、
> 自托管部署与常见问题。除特别说明外，命令均在项目根目录执行。

## 1. Compose 文件结构

| 文件 | 作用 |
| --- | --- |
| `compose.yml` | 基础服务：`proxy`、`db`、`adminer`、`backend`，以及数据卷定义 |
| `compose.override.yml` | 本地开发覆盖：端口映射、`mailpit`、`playwright`、源码同步与热重载 |
| `compose.deploy.yml` | 自托管部署覆盖：Traefik HTTPS、Let's Encrypt 证书、443 端口 |
| `backend/Dockerfile` | 多阶段构建：先用 `oven/bun` 构建前端，再用 `python:3.14` 运行后端 |
| `frontend/Dockerfile.playwright` | Playwright 端到端测试镜像 |

Docker Compose 默认会自动合并 `compose.yml` + `compose.override.yml`；
部署时需显式叠加 `compose.deploy.yml`，以排除本地覆盖配置。

## 2. 服务一览

| 服务 | 镜像 / 构建 | 用途 | 宿主机端口（override） | 数据卷 |
| --- | --- | --- | --- | --- |
| `proxy` | `traefik:v3.7` | 反向代理与路由 | `80`、`8090`（Dashboard） | — |
| `db` | `postgres:18` | PostgreSQL，数据库名 `app` | `5432` | `app-db-data` |
| `adminer` | `adminer` | 数据库 Web 管理界面 | `8080` | — |
| `backend` | `backend/Dockerfile` | FastAPI + 构建后的前端 | `8000` | — |
| `mailpit` | `axllent/mailpit` | 本地邮件捕获与预览 | `8025`、`1025`（SMTP） | — |
| `playwright` | `frontend/Dockerfile.playwright` | 端到端测试 | `9323` | — |

依赖关系：`backend` 依赖 `db`，并要求其健康检查通过（`condition: service_healthy`）。

## 3. 本地开发启动

```bash
# 启动核心服务（推荐，不含 playwright）
docker compose up -d db mailpit backend

# 首次启动或数据库重置后：执行迁移 + 创建初始超级用户
docker compose run --rm backend bash scripts/prestart.sh
```

可访问地址：

| 服务 | 地址 |
| --- | --- |
| 应用（前端 + API） | <http://localhost:8000> |
| 交互式 API 文档 | <http://localhost:8000/docs> |
| Mailpit | <http://localhost:8025>（SMTP 端口 `1025`） |
| Adminer | <http://localhost:8080>（需先 `docker compose up -d adminer`） |
| Traefik Dashboard | <http://localhost:8090>（需先启动 `proxy`） |

停止与日志：

```bash
docker compose down          # 停止并移除容器，保留数据库数据卷
docker compose down -v       # 同时删除数据卷（会丢失数据库数据）

docker compose ps            # 查看服务状态
docker compose logs -f backend
```

开发模式（代码同步 / 自动重建）：

```bash
docker compose watch
```

> `watch` 会按 `compose.override.yml` 的 `develop` 配置同步 `./backend`，
> 并在 `frontend` 变更时重建前端。修改后端 Python 代码无需手动重启。

启动全部服务（含 playwright）：`docker compose up -d`。该命令会构建 Playwright
测试镜像，耗时较长，日常开发不建议使用。

## 4. 镜像构建

`backend` 镜像分两个阶段：

1. `oven/bun:1`：`bun install` → `bun run build`，前端产物输出到 `/app/backend/app/frontend`；
2. `python:3.14` + `uv`：安装后端依赖，并复制前端构建产物。

因此容器内不需要 Bun，前端与 API 由 FastAPI 在同一域名/端口提供。

```bash
# 重新构建 backend 镜像
docker compose build backend
docker compose up -d --build backend

# 只重建并重启 backend
docker compose up -d --force-recreate backend
```

前端构建参数 `VITE_API_URL` 默认为空，表示使用同源 API。

## 5. 数据库

- 数据库名：`app`（`compose.yml` 中 `POSTGRES_DB=app`）。
- 用户名：`postgres`；密码：`.env` 中的 `POSTGRES_PASSWORD`。
- 数据卷：`app-db-data`，挂载到 `/var/lib/postgresql`
  （PostgreSQL 18 起的数据目录约定，详见 `doc/db.md`）。
- 初始化：`docker compose run --rm backend bash scripts/prestart.sh`。
- 注意：密码只在数据卷首次初始化时生效，修改 `.env` 后需同步修改库密码或重建数据卷。

```bash
# 进入数据库命令行
docker compose exec db psql -U postgres -d app

# 通过 Adminer 访问
docker compose up -d adminer   # http://localhost:8080
```

## 6. 环境变量

`docker compose` 使用根目录 `.env` 进行变量插值，主要变量：

| 变量 | 用途 |
| --- | --- |
| `PROJECT_NAME` | 项目名称，用于 API 文档与邮件 |
| `SECRET_KEY` | JWT 签名密钥 |
| `FIRST_SUPERUSER` / `FIRST_SUPERUSER_PASSWORD` | 初始超级用户 |
| `POSTGRES_PASSWORD` | 数据库密码（`db` 服务与连接串共用） |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_TLS` / `SMTP_USER` / `SMTP_PASSWORD` | 邮件服务配置 |
| `EMAILS_FROM_EMAIL` | 发件邮箱 |
| `SENTRY_DSN` | Sentry 配置（可选） |

> `compose.yml` 中 backend 容器的 `DATABASE_URL` 固定为
> `postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/app`，
> 不受 `.env` 中 `DATABASE_URL` 的影响（后者供宿主机上的进程使用）。
>
> `.env` 在本仓库中被 Git 跟踪，提交前请确认没有写入真实密钥。

## 7. 自托管部署

```bash
export DOMAIN=example.com

docker compose -f compose.yml -f compose.deploy.yml build
docker compose -f compose.yml -f compose.deploy.yml run --rm backend bash scripts/prestart.sh
docker compose -f compose.yml -f compose.deploy.yml up -d
```

- 需要服务器开放 `80`、`443` 端口。
- Traefik 会自动申请 Let's Encrypt 证书，证书保存在 `traefik-certificates` 卷。
- 显式列出两个 Compose 文件，可避免加载本地的 `compose.override.yml`。

详细说明见 [deployment-docker-compose.md](../deployment-docker-compose.md)。

## 8. 常用命令速查

| 目的 | 命令 |
| --- | --- |
| 查看状态 | `docker compose ps` |
| 查看日志 | `docker compose logs -f <service>` |
| 进入容器 | `docker compose exec backend bash` |
| 执行一次性命令 | `docker compose run --rm backend <command>` |
| 构建镜像 | `docker compose build backend` |
| 启动 / 重启 | `docker compose up -d` / `docker compose restart backend` |
| 停止 | `docker compose down` |
| 删除数据卷 | `docker compose down -v`（**数据丢失**） |
| 查看镜像 | `docker images` |

## 9. 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| `backend is missing dependency db` | `db` 服务未启动或启动失败。用 `docker compose up -d db backend` 启动完整依赖链；在 Docker Desktop 中单独启动 backend 容器不会自动拉起 `db`；必要时查看 `docker compose logs db` |
| `Bind for 0.0.0.0:5432 failed: port is already allocated` | 宿主机 5432 被占用（如独立容器 `ysimdb` 或本机 PostgreSQL）。停止占用者后再启动 Compose |
| `Bind for 0.0.0.0:8000 failed` | 本地已有 `uv run fastapi dev` 占用 8000，先停止本地服务 |
| `password authentication failed for user "postgres"` | 数据卷初始化时的密码与当前 `.env` 不一致。通过 `docker compose exec db psql -U postgres` 执行 `ALTER USER postgres WITH PASSWORD '...'`，或重建数据卷（**数据丢失**） |
| 页面 500 / 根路径无前端 | 镜像中缺少前端产物。执行 `docker compose build backend && docker compose up -d backend` |
| 修改 `.env` 后不生效 | 容器环境变量在创建时注入，需 `docker compose up -d --force-recreate backend` |
| `db` 一直 unhealthy | 查看 `docker compose logs db`，常见为端口冲突或密码/数据卷问题 |
| 镜像拉取缓慢 | 配置 Docker 镜像加速器，或预先 `docker pull` 所需镜像 |
| backend 反复重启，日志含 `SECRET_KEY is "changethis"` | `fastapi run` 模式且 `FASTAPI_ENV` 非 `development` 时会拒绝默认密钥。本地设置 `FASTAPI_ENV=development`，或改用强密钥 |
| `http://localhost:8001/v1` 打不开 | `/v1` 只是 API 前缀，不是可访问页面。用 `/health` 或 `/v1/models`（带 `Authorization: Bearer <key>`）；首次启动还需等待模型加载和 CUDA 图编译完成 |
| WebUI 仍显示 Ollama / 看不到 `qwen3-1.7b` | Open WebUI 的持久化配置会覆盖环境变量。在「管理员设置 → 连接」中把 OpenAI API Base URL 改为 `http://vllm:8000/v1`、Key 设为 `ysim-vllm-key`，并关闭 Ollama；或临时设置 `RESET_CONFIG_ON_START=true` 启动一次以重置配置 |

## 10. WSL 一键启动完整环境（docker-compose.yml）

仓库根目录的 `docker-compose.yml` 用于一次启动 ysimserver、PostgreSQL、Mailpit、
vLLM、Open WebUI、Milvus（含 etcd、MinIO）等全部服务。

在 WSL（Ubuntu）中执行：

```bash
cd /mnt/f/project/ysimserver
docker compose -f docker-compose.yml up -d --build
```

> ⚠️ **必须加 `-f docker-compose.yml`**。仓库同时存在 `compose.yml`，
> Docker Compose 默认会优先使用 `compose.yml`，否则启动的是旧的项目栈，
> 而不是 vLLM / Milvus 这套完整环境。

启动前如旧容器仍占用端口，可先停止：

```bash
docker stop ysimserver-backend-1 ysimserver-db-1 ysimserver-mailpit-1 \
  ysimdb open-webui vllm milvus-standalone milvus-etcd milvus-minio 2>/dev/null || true
```

服务与端口：

| 服务 | 地址 / 端口 | 说明 |
| --- | --- | --- |
| ysimserver | <http://localhost:8000> | 启动时自动迁移并创建初始用户 |
| WebUI | <http://localhost:3000> | 已配置为连接 vLLM |
| vLLM | <http://localhost:8001/v1> | API Key 默认 `ysim-vllm-key` |
| PostgreSQL | `localhost:5432` | 数据库 `app` |
| Milvus | `localhost:19530` | 指标端口 `9091` |
| Mailpit | <http://localhost:8025> | SMTP `1025` |

服务明细：

| 服务 | 镜像 / 构建 | 容器端口 | 宿主机端口 | 数据挂载 |
| --- | --- | --- | --- | --- |
| `backend` | `backend/Dockerfile` | `8000` | `8000` | 镜像内包含前端产物 |
| `postgres` | `postgres:18` | `5432` | `5432` | external 卷 `ysimserver_app-db-data` |
| `mailpit` | `axllent/mailpit` | `1025`、`8025` | `1025`、`8025` | — |
| `vllm` | `docker.m.daocloud.io/vllm/vllm-openai:latest` | `8000` | `8001` | `/home/yy/my_models/Qwen3-1.7B`（只读）、`hf_cache` |
| `webui` | `ghcr.nju.edu.cn/open-webui/open-webui:main` | `8080` | `3000` | external 卷 `ollama-webui_open-webui-data` |
| `milvus` | `registry.cn-hangzhou.aliyuncs.com/zilliztech/milvus:v2.5.4` | `19530`、`9091` | `19530`、`9091` | `/home/yy/milvus/volumes/milvus` |
| `etcd` | `quay.io/coreos/etcd:v3.5.16` | `2379` | 仅内部 | `/home/yy/milvus/volumes/etcd` |
| `minio` | `docker.m.daocloud.io/pgsty/silo:latest` | `9000`、`9001` | 仅内部 | `/home/yy/milvus/volumes/minio` |

启动、重启、关闭：

```bash
# 启动（首次或代码有改动时，带 --build）
docker compose -f docker-compose.yml up -d --build

# 启动（不重新构建）
docker compose -f docker-compose.yml up -d

# 重启整个栈（不重新读取配置改动）
docker compose -f docker-compose.yml restart

# 重启单个服务
docker compose -f docker-compose.yml restart backend

# 修改后端代码后：重新构建并重启 backend
docker compose -f docker-compose.yml up -d --build backend

# 停止容器（保留容器，可快速再启动）
docker compose -f docker-compose.yml stop

# 停止并删除容器（保留数据卷）
docker compose -f docker-compose.yml down

# 停止并删除本项目命名卷（external 数据卷不会被删除）
docker compose -f docker-compose.yml down -v
```

查看状态与日志：

```bash
docker compose -f docker-compose.yml ps
docker compose -f docker-compose.yml logs -f vllm
docker compose -f docker-compose.yml logs -f backend

# 验证 vLLM（/v1 本身不是接口，必须带鉴权访问具体路径）
curl http://localhost:8001/health
curl http://localhost:8001/v1/models -H "Authorization: Bearer ysim-vllm-key"
```

> vLLM 首次启动需要加载模型、执行 CUDA 图捕获和编译，通常需要 **2–5 分钟**；
> 期间端口已映射但 API 尚未就绪。后续启动会快一些（若保留容器）。
> 在浏览器直接打开 `http://localhost:8001/v1` 会返回 401/404，这是正常现象。

> 修改了 `docker-compose.yml` 或 `.env` 后，`restart` 不会应用改动，
> 应使用 `up -d`（Compose 会自动重建有变化的服务）。

说明：
- 该文件已按本机环境复用本地镜像、`/home/yy/my_models/Qwen3-1.7B` 模型、
  `/home/yy/milvus/volumes/*` 数据目录，以及 `ysimserver_app-db-data`、
  `ollama-webui_open-webui-data` 两个 external 数据卷。
- vLLM 需要 NVIDIA GPU；本机 RTX 5060 Laptop（8GB 显存）建议继续使用
  Qwen3-1.7B，或在 `.env` 中设置 `VLLM_MODEL` / `VLLM_MAX_MODEL_LEN`。
- 在 `/mnt/f` 上构建较慢；如需更快构建，可将仓库复制到 WSL 原生目录后运行。

可配置环境变量（写入 `.env` 或启动时通过环境变量覆盖）：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `BACKEND_PORT` | `8000` | ysimserver 宿主机端口 |
| `POSTGRES_PORT` | `5432` | PostgreSQL 宿主机端口 |
| `VLLM_PORT` | `8001` | vLLM 宿主机端口 |
| `WEBUI_PORT` | `3000` | Open WebUI 宿主机端口 |
| `MILVUS_PORT` | `19530` | Milvus 宿主机端口 |
| `MAILPIT_SMTP_PORT` / `MAILPIT_UI_PORT` | `1025` / `8025` | Mailpit 端口 |
| `VLLM_MODEL` | `/models` | 模型路径或 Hugging Face 模型名 |
| `VLLM_MODEL_DIR` | `/home/yy/my_models/Qwen3-1.7B` | 宿主机模型目录，挂载到容器 `/models` |
| `VLLM_SERVED_MODEL_NAME` | `qwen3-1.7b` | API 中显示的模型名 |
| `VLLM_GPU_MEMORY_UTILIZATION` | `0.9` | GPU 显存占用比例 |
| `VLLM_MAX_MODEL_LEN` | `4096` | 最大上下文长度 |
| `VLLM_TOOL_CALL_PARSER` | `hermes` | 工具调用解析器（Qwen3/Qwen2.5 使用 `hermes`） |
| `VLLM_API_KEY` | `ysim-vllm-key` | vLLM / WebUI 共用的 API Key |
| `FASTAPI_ENV` | `development` | 本地开发允许使用 `.env` 默认密钥；生产环境应改用强密钥并删除此项 |
| `HUGGING_FACE_HUB_TOKEN` | 空 | 下载私有/受限模型时使用（可选） |
| `MILVUS_ETCD_DIR` / `MILVUS_MINIO_DIR` / `MILVUS_DATA_DIR` | `/home/yy/milvus/volumes/*` | Milvus 数据目录 |
| `POSTGRES_PASSWORD` / `SECRET_KEY` / `FIRST_SUPERUSER` / `FIRST_SUPERUSER_PASSWORD` | 取自 `.env` | 数据库与初始账号配置 |

> 修改端口后，请同步修改访问地址。例如 `WEBUI_PORT=3001` 后访问
> <http://localhost:3001>。
