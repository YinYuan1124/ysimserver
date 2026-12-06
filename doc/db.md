# PostgreSQL 数据库开发文档

> 本文档整理项目数据库（模板默认配置）的启动方式、连接参数、常用运维命令，
> 以及与项目 Alembic 迁移的配合方法。

## 1. 数据库配置（模板默认）

项目使用 **PostgreSQL 18**，数据库名为 `app`，由项目 Docker Compose 的 `db` 服务提供。

| 参数 | 值 |
| --- | --- |
| Host（宿主机器） | `localhost` |
| Port | `5432` |
| User | `postgres` |
| Password | `.env` 中的 `POSTGRES_PASSWORD`（模板默认 `changethis`） |
| Database | `app` |
| 容器 / 数据卷 | `ysimserver-db-1` / `ysimserver_app-db-data` |

连接串：

```env
# 宿主机上的本地进程（uv run fastapi dev、迁移、图形客户端）
DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@localhost:5432/app

# Compose 网络内的 backend 容器（compose.yml 中已固定）
DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/app
```

启动数据库及初始化：

```bash
# 启动数据库服务
docker compose up -d db

# 首次启动或数据库重置后：执行迁移并创建初始超级用户
docker compose run --rm backend bash scripts/prestart.sh
```

## 2. 图形客户端连接填写示例

在 pgAdmin、DBeaver 等图形客户端中新建连接时，按以下内容填写：

| 字段 | 应该填 |
| :--- | :--- |
| 服务器名称 | `localhost` |
| 身份验证类型 | 密码 |
| 用户名 | `postgres` |
| 密码 | `.env` 中 `POSTGRES_PASSWORD` 的值（模板默认 `changethis`） |
| 数据库名称 | `app` |
| 连接名称 | `app` |

> 用户名必须是 `postgres`：Compose 的 `db` 容器初始化时只创建了 `postgres`
> 超级用户。数据库 `app` 由 Compose 自动创建（`POSTGRES_DB=app`）。

## 3. 常用运维命令

```bash
# 查看数据库容器状态与日志
docker compose ps db
docker compose logs db

# 进入 psql（app 数据库）
docker compose exec db psql -U postgres -d app

# 确认数据库已创建
docker compose exec db psql -U postgres -c "\l"
```

进入 `psql` 后常用命令：

```sql
\l              -- 列出所有数据库
\c app         -- 切换到 app 数据库
\dt             -- 列出当前数据库的表
\d+ 表名        -- 查看表结构
\q              -- 退出
```

备份与恢复：

```bash
# 备份 app 数据库到宿主机
docker compose exec -T db pg_dump -U postgres app > backup.sql

# 从备份恢复
cat backup.sql | docker compose exec -T db psql -U postgres app
```

## 4. 与项目迁移（Alembic）配合

后端依赖由 `backend/scripts/prestart.sh` 中的 `alembic upgrade head` 初始化。
在 `backend/` 目录下操作：

```bash
# 安装依赖
uv sync

# 升级数据库到最新版本（等价于 prestart.sh 中的迁移步骤）
uv run alembic upgrade head

# 修改模型后生成新的迁移脚本
uv run alembic revision --autogenerate -m "描述本次变更"

# 再次应用迁移
uv run alembic upgrade head
```

模型定义位于 `backend/app/models.py`，迁移文件位于 `backend/app/alembic/versions/`。
详细说明见 `backend/README.md` 的「数据库迁移」一节。

## 5. 可选：使用独立容器（不通过 Compose）

如需单独运行一个 PostgreSQL 容器调试：

```bash
docker run -d \
  --name ysimdb \
  -e POSTGRES_PASSWORD=123456 \
  -p 5432:5432 \
  -v ysim_pg_data:/var/lib/postgresql \
  postgres:18

# 创建项目数据库 app
docker exec -it ysimdb createdb -U postgres app
```

此时 `.env` 需改为该容器的参数：

```env
POSTGRES_PASSWORD=123456
DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@localhost:5432/app
```

> ⚠️ 独立容器与 Compose 的 `db` 都映射宿主机 `5432`，**同一时间只能运行一个**：
> 使用独立容器前先 `docker compose down`；恢复 Compose 前先 `docker stop ysimdb`。
>
> 注意：从 PostgreSQL 18 镜像开始，数据卷应挂载到 `/var/lib/postgresql`
> （实际数据目录由镜像在 `/var/lib/postgresql/18/docker` 下管理）。

## 6. 故障排查

| 现象 | 原因与处理 |
| --- | --- |
| `backend is missing dependency db` | `db` 服务未启动或启动失败。用 `docker compose up -d db backend` 启动整个依赖链；检查 `docker compose logs db` |
| `Bind for 0.0.0.0:5432 failed: port is already allocated` | 宿主机 5432 已被占用（如独立容器 `ysimdb`）。停止占用者后再启动 Compose |
| `password authentication failed for user "postgres"` | `.env` 中的 `POSTGRES_PASSWORD` 与数据卷初始化时的密码不一致。修改 `.env` 后执行 `ALTER USER postgres WITH PASSWORD '...'`，或删除数据卷重建（**会丢失数据**） |
| `database "app" does not exist` | Compose 会自动创建；独立容器需执行 `createdb -U postgres app` |
| 表结构缺失 | 执行 `docker compose run --rm backend bash scripts/prestart.sh`，或 `uv run alembic upgrade head` |
