# FastAPI 项目 - 开发 / FastAPI Project - Development

**语言 / Language:** [中文](#中文) · [English](#english)

---

## 中文

### 本地开发

本地开发时，使用 Docker Compose 运行 PostgreSQL 和 Mailpit，并在本地运行 FastAPI 和 Vite 开发服务器。

启动支撑服务：

```bash
docker compose up -d db mailpit
```

然后，在 `backend` 目录下安装依赖并准备数据库：

```bash
uv sync
uv run bash scripts/prestart.sh
```

启动 FastAPI 开发服务器：

```bash
uv run fastapi dev
```

在另一个终端中，从项目根目录安装前端依赖并启动 Vite 开发服务器：

```bash
bun install
bun run dev
```

现在你可以打开这些 URL：

前端开发服务器：<http://localhost:5173>

后端 API：<http://localhost:8000>

使用 Swagger UI 的自动交互式 API 文档：<http://localhost:8000/docs>

Mailpit：<http://localhost:8025>

前端开发服务器使用 `http://localhost:8000` 上的后端，配置位于 `frontend/.env`。

#### 由 FastAPI 提供前端

从 `frontend` 目录构建前端：

```bash
bun run build
```

构建产物写入 `backend/app/frontend`，由 FastAPI 在 <http://localhost:8000> 提供。修改前端后请重新构建。

### 使用 Docker Compose 的全栈

在 Docker Compose 中运行后端和已构建的前端：

```bash
docker compose run --rm backend bash scripts/prestart.sh
docker compose watch
```

现在你可以打开这些 URL：

应用（前端和 API 由 FastAPI 提供）：<http://localhost:8000>

使用 Swagger UI 的自动交互式 API 文档：<http://localhost:8000/docs>

Adminer，数据库 Web 管理：<http://localhost:8080>

Traefik UI，查看代理如何路由请求：<http://localhost:8090>

Mailpit：<http://localhost:8025>

在启动 Compose 后端之前，请先停止本地运行的 FastAPI 服务器，因为两者都使用 `8000` 端口。

**注意**：首次启动技术栈时，所有服务可能需要一分钟才能就绪。要监控状态，请使用 `docker compose logs`，或使用 `docker compose logs backend` 查看后端服务。

### Mailpit

[Mailpit](https://mailpit.axllent.org) 会捕获本地开发期间发送的邮件，而不是投递它们。本地后端连接到 `localhost:1025`，Compose 后端连接到 `mailpit` 服务。捕获的邮件可在 <http://localhost:8025> 查看。

### Docker Compose 文件与环境变量

主 `compose.yml` 文件包含整个技术栈共享的配置。Docker Compose 会自动加载它。

`compose.override.yml` 文件添加本地开发设置，例如将源码挂载为卷。Docker Compose 也会自动加载它，并在 `compose.yml` 之上应用。

`compose.deploy.yml` 文件包含部署专用设置，包括 HTTPS 和自动证书处理。部署应用时，它会与 `compose.yml` 显式组合。

后端从 `.env` 文件读取本地设置。Docker Compose 也使用它进行变量插值，并将每个容器所需的设置传递进去。

修改变量后，请确保重启技术栈：

```bash
docker compose watch
```

### `.env` 文件

受版本跟踪的 `.env` 文件包含本地开发默认值、密码和其他配置。其中的主机名对于本机进程使用 `localhost`。Docker Compose 会用 Compose 服务名覆盖数据库和 SMTP 服务器等主机名。

不要在 `.env` 中存放部署密钥。请按照 [FastAPI Cloud 部署指南](./deployment.md) 或 [Docker Compose 部署指南](./deployment-docker-compose.md) 中的说明进行配置。

### Pre-commit 钩子与代码 Lint

项目使用 [prek](https://prek.j178.dev/)，它是 [pre-commit](https://pre-commit.com/) 的现代替代品，用于代码 lint 和格式化。

你可以在项目根目录找到包含配置的文件 `.pre-commit-config.yaml`。

#### 安装 `prek` 以自动运行

`prek` 已经是项目依赖的一部分。

在项目根目录下安装 Git 钩子，使 `prek` 在每次提交前自动运行：

```bash
uv run prek install -f
```

`-f` 标志强制安装，以防之前已经安装了 `pre-commit` 钩子。

现在每当你尝试提交时，例如使用：

```bash
git commit
```

`prek` 会检查并格式化你即将提交的代码。如果它修改了任何文件，请在提交前重新将这些文件添加到 Git。

#### 手动运行 `prek`

你也可以从项目根目录手动对所有文件运行 `prek`：

```bash
uv run prek run --all-files
```

---

## English

### Local Development

For local development, run PostgreSQL and Mailpit with Docker Compose, and run the FastAPI and Vite development servers locally.

Start the supporting services:

```bash
docker compose up -d db mailpit
```

Then, from the `backend` directory, install the dependencies and prepare the database:

```bash
uv sync
uv run bash scripts/prestart.sh
```

Start the FastAPI development server:

```bash
uv run fastapi dev
```

In another terminal, from the project root, install the frontend dependencies and start the Vite development server:

```bash
bun install
bun run dev
```

Now you can open these URLs:

Frontend development server: <http://localhost:5173>

Backend API: <http://localhost:8000>

Automatic interactive API documentation with Swagger UI: <http://localhost:8000/docs>

Mailpit: <http://localhost:8025>

The frontend development server uses the backend at `http://localhost:8000`, as configured in `frontend/.env`.

#### Frontend Served by FastAPI

Build the frontend from the `frontend` directory:

```bash
bun run build
```

The build is written to `backend/app/frontend` and served by FastAPI at <http://localhost:8000>. Rebuild the frontend after making frontend changes.

### Full Stack with Docker Compose

To run the backend and built frontend in Docker Compose:

```bash
docker compose run --rm backend bash scripts/prestart.sh
docker compose watch
```

Now you can open these URLs:

Application, with the frontend and API served by FastAPI: <http://localhost:8000>

Automatic interactive API documentation with Swagger UI: <http://localhost:8000/docs>

Adminer, database web administration: <http://localhost:8080>

Traefik UI, to see how the routes are being handled by the proxy: <http://localhost:8090>

Mailpit: <http://localhost:8025>

Stop a locally running FastAPI server before starting the Compose backend because both use port `8000`.

**Note**: The first time you start the stack, it might take a minute for all the services to be ready. To monitor it, use `docker compose logs`, or `docker compose logs backend` for the backend service.

### Mailpit

[Mailpit](https://mailpit.axllent.org) captures emails sent during local development instead of delivering them. The local backend connects to it at `localhost:1025`, and the Compose backend connects to the `mailpit` service. Captured emails are available at <http://localhost:8025>.

### Docker Compose Files and Environment Variables

The main `compose.yml` file contains the configuration shared by the whole stack. Docker Compose loads it automatically.

The `compose.override.yml` file adds local development settings, such as mounting the source code as a volume. Docker Compose also loads it automatically and applies it on top of `compose.yml`.

The `compose.deploy.yml` file contains the deployment-specific settings, including HTTPS and automatic certificate handling. It is explicitly combined with `compose.yml` when deploying the application.

The backend reads local settings from the `.env` file. Docker Compose also uses it for variable interpolation and passes the settings each container needs.

After changing variables, make sure you restart the stack:

```bash
docker compose watch
```

### The `.env` File

The tracked `.env` file contains local development defaults, passwords, and other configuration. Its hostnames use `localhost` for processes running on your machine. Docker Compose overrides hostnames such as the database and SMTP server with their Compose service names.

Do not store deployment secrets in `.env`. Configure them as described in the [FastAPI Cloud deployment guide](./deployment.md) or the [Docker Compose deployment guide](./deployment-docker-compose.md).

### Pre-commit Hooks and Code Linting

The project uses [prek](https://prek.j178.dev/), a modern alternative to [pre-commit](https://pre-commit.com/), for code linting and formatting.

You can find a file `.pre-commit-config.yaml` with configurations at the root of the project.

#### Install `prek` to Run Automatically

`prek` is already part of the dependencies of the project.

From the project root, install the Git hook so that `prek` runs automatically before each commit:

```bash
uv run prek install -f
```

The `-f` flag forces the installation, in case there was already a `pre-commit` hook previously installed.

Now whenever you try to commit, for example with:

```bash
git commit
```

`prek` will check and format the code you are about to commit. If it modifies any files, add those files to Git again before committing.

#### Run `prek` Manually

You can also run `prek` manually on all files from the project root:

```bash
uv run prek run --all-files
```
