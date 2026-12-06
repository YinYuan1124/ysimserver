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
