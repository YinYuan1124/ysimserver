# PostgreSQL 数据库开发文档

> 本文档整理本地开发环境中 PostgreSQL 的启动方式、连接参数、常用运维命令，
> 以及与项目 Alembic 迁移的配合方法。

## 1. 概述

项目使用 **PostgreSQL 18** 作为数据库，有两种本地运行方式：

| 方式 | 启动命令 | 容器名 | 数据库名 | 适用场景 |
| --- | --- | --- | --- | --- |
| 项目 Docker Compose | `docker compose up -d db` | 由 Compose 管理 | `app` | 随项目栈一起开发 |
| 独立容器（本项目当前使用） | `docker run ...` | `ysimdb` | `ysim` | 单独调试、复用数据库 |

> ⚠️ 两种方式默认都映射宿主机 `5432` 端口，**同一时间只能运行一个**，
> 否则会因端口冲突启动失败（见第 6 节）。

## 2. 启动数据库（Docker）

```bash
docker run -d \
  --name ysimdb \
  -e POSTGRES_PASSWORD=123456 \
  -p 5432:5432 \
  -v ysim_pg_data:/var/lib/postgresql \
  postgres:18
```

参数说明：

| 参数 | 说明 |
| --- | --- |
| `--name ysimdb` | 容器名称，后续命令通过该名称操作容器 |
| `-e POSTGRES_PASSWORD=123456` | 本地开发示例密码；**上线/共享环境必须替换为强密码** |
| `-p 5432:5432` | 将宿主机 5432 端口映射到容器内 PostgreSQL 端口 |
| `-v ysim_pg_data:/var/lib/postgresql` | 数据卷，容器删除后数据仍保留 |
| `postgres:18` | 官方镜像版本 |

> 注意：从 PostgreSQL 18 镜像开始，数据卷应挂载到 `/var/lib/postgresql`
> （而非旧版本的 `/var/lib/postgresql/data`），实际数据目录由镜像在
> `/var/lib/postgresql/18/docker` 下管理。

## 3. 连接参数

| 参数 | 值 |
| --- | --- |
| Host | `localhost` |
| Port | `5432` |
| User | `postgres` |
| Password | `123456`（本地示例） |
| 默认数据库 | `postgres` |
| 项目使用的数据库 | `ysim`（已创建，见第 4 节） |

### 3.1 图形客户端连接填写示例

在 pgAdmin、DBeaver 等图形客户端中新建连接时，按以下内容填写：

| 字段 | 你当前填的 | 应该填 |
| :--- | :--- | :--- |
| 服务器名称 | `localhost` | 
| 身份验证类型 | 密码 | 
| **用户名** |  `postgres` |
| 密码 | `123456` | 
| 数据库名称 | `ysim` | 
| 连接名称| `ysim` | 

> 用户名必须是 `postgres`：`docker run` 启动的容器只创建了 `postgres` 超级用户，
> `ysim` 并不是数据库用户。数据库 `ysim` 需先创建：
>
> ```bash
> docker exec -it ysimdb createdb -U postgres ysim
> ```
>
> 项目 `.env` 已指向该库：`DATABASE_URL=postgresql://postgres:123456@localhost:5432/ysim`。

## 4. 项目数据库（ysim）

项目当前使用已创建好的 `ysim` 数据库。`docker run` 启动的容器默认只有
`postgres` 数据库，如需要在其他环境重建 `ysim`，可执行：

```bash
docker exec -it ysimdb createdb -U postgres ysim
```

项目 `.env` 已配置为连接该库：

```env
POSTGRES_PASSWORD=123456
DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD}@localhost:5432/ysim
```

后端会自动将 `postgresql://` 转换为 `postgresql+psycopg://` 驱动，无需手动修改。

## 5. 常用运维命令

### 5.1 查看容器状态

```bash
# 确认容器是否在运行
docker ps | grep ysimdb

# 查看容器日志（启动失败时优先排查）
docker logs ysimdb
```

### 5.2 进入数据库命令行

```bash
docker exec -it ysimdb psql -U postgres
```

进入 `psql` 后常用命令：

```sql
\l              -- 列出所有数据库
\c ysim         -- 切换到 ysim 数据库
\dt             -- 列出当前数据库的表
\d+ 表名        -- 查看表结构
\q              -- 退出
```

### 5.3 启停与删除

```bash
docker stop ysimdb     # 停止
docker start ysimdb    # 启动
docker rm -f ysimdb    # 删除容器（数据卷保留）
```

### 5.4 备份与恢复

```bash
# 备份 ysim 数据库到宿主机
docker exec -t ysimdb pg_dump -U postgres ysim > backup.sql

# 从备份恢复
cat backup.sql | docker exec -i ysimdb psql -U postgres ysim
```

## 6. 与项目迁移（Alembic）配合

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

## 7. 故障排查

| 现象 | 原因与处理 |
| --- | --- |
| 容器启动后立即退出 | 先看 `docker logs ysimdb`；常见为端口被占用或密码环境变量缺失 |
| `Bind for 0.0.0.0:5432 failed: port is already allocated` | 已有其他 PostgreSQL 占用 5432。先执行 `docker compose stop db` 或停止旧容器，再启动 `ysimdb` |
| `password authentication failed for user "postgres"` | 确认 `POSTGRES_PASSWORD` 与 `DATABASE_URL` 中的密码一致；密码仅在首次初始化数据卷时生效 |
| `database "ysim" does not exist` | 执行第 4 节的 `createdb` 命令 |
| 修改密码不生效 | 密码在数据卷初始化时写入，需删除容器与数据卷后重建（**会丢失数据**）：`docker rm -f ysimdb && docker volume rm ysim_pg_data` |
| 表结构缺失 | 确认已执行 `uv run alembic upgrade head` |
