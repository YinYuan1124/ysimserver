# FastAPI 项目 - 前端 / FastAPI Project - Frontend

**语言 / Language:** [中文](#中文) · [English](#english)

---

## 中文

前端使用 [Vite](https://vitejs.dev/)、[React](https://react.dev/)、[TypeScript](https://www.typescriptlang.org/)、[TanStack Query](https://tanstack.com/query)、[TanStack Router](https://tanstack.com/router)、[Tailwind CSS](https://tailwindcss.com/) 和 [shadcn/ui](https://ui.shadcn.com/) 构建。

### 环境要求

- [Bun](https://bun.sh/)

### 快速开始

在项目根目录下安装依赖并启动前端开发服务器：

```bash
bun install
bun run dev
```

然后在浏览器中打开 <http://localhost:5173/>。

在 `backend` 目录下运行 `uv run bash scripts/prestart.sh` 和 `uv run fastapi dev`，并确保 PostgreSQL 在 Docker Compose 中运行。完整设置请参阅 [../development.md](../development.md)。

要用 FastAPI 提供前端服务，请在 `frontend` 目录下运行 `bun run build`，然后打开 `http://localhost:8000`。

查看 `frontend/package.json` 了解其他可用命令。

### 移除前端

如果你在开发仅 API 的应用并想移除前端，可以轻松完成：

- 删除 `./frontend` 目录。

- 在 `backend/app/main.py` 文件中，移除 `app.frontend()` 调用。

- 在 `backend/Dockerfile` 文件中，移除前端构建阶段和 `COPY --from=frontend-build` 指令。

- 在 `compose.override.yml` 文件中，移除 `playwright` 服务。

- 在 `.github/workflows/deploy.yml` 文件中，移除 **Set up Bun**、**Install frontend dependencies** 和 **Build frontend** 步骤。

- 在 `.fastapicloudignore` 文件中，移除 `!backend/app/frontend/` 条目。

完成，你现在拥有一个仅 API 的应用。🤓

### 生成客户端

#### 自动方式

- 在项目根目录下运行脚本：

```bash
bash ./scripts/generate-client.sh
```

- 提交更改。

#### 手动方式

- 确保后端正在运行。

- 从 `http://localhost:8000/api/v1/openapi.json` 下载 OpenAPI JSON 文件，复制到 `frontend` 目录根下的新文件 `openapi.json`。

- 生成前端客户端，运行：

```bash
bun run generate-client
```

- 提交更改。

每当后端改动影响 OpenAPI schema 时，请重新生成客户端。

### 使用远程 API

默认情况下，构建后的前端使用与 FastAPI 应用相同的源。如果你在运行 Vite 开发服务器时想使用远程 API，可以将环境变量 `VITE_API_URL` 设置为远程 API 的 URL。例如，可以在 `frontend/.env` 文件中设置：

```env
VITE_API_URL=https://my-domain.example.com
```

然后运行前端时，它会将该 URL 用作 API 的基础 URL。

### 代码结构

前端代码结构如下：

- `frontend/src` - 主要前端代码。
- `frontend/public` - 静态资源。
- `frontend/src/client` - 生成的 OpenAPI 客户端。
- `frontend/src/components` - 前端组件，包括 `frontend/src/components/ui` 中的 shadcn/ui 组件。
- `frontend/src/hooks` - 自定义 hooks。
- `frontend/src/lib` - 共享的前端工具函数。
- `frontend/src/routes` - 前端路由和页面。

### 使用 Playwright 进行端到端测试

前端包含使用 Playwright 的初始端到端测试。运行测试前，需要先启动 Docker Compose 技术栈。使用以下命令启动：

```bash
docker compose run --rm backend bash scripts/prestart.sh
docker compose up -d --wait backend
```

然后，使用以下命令运行测试：

```bash
bunx playwright test
```

你也可以在 UI 模式下运行测试，查看浏览器并与之交互：

```bash
bunx playwright test --ui
```

要停止并移除 Docker Compose 技术栈，并清理测试创建的数据，使用以下命令：

```bash
docker compose down -v
```

要更新测试，请进入测试目录，按需修改现有测试文件或添加新文件。

有关编写和运行 Playwright 测试的更多信息，请参阅官方 [Playwright 文档](https://playwright.dev/docs/intro)。

---

## English

The frontend is built with [Vite](https://vitejs.dev/), [React](https://react.dev), [TypeScript](https://www.typescriptlang.org/), [TanStack Query](https://tanstack.com/query), [TanStack Router](https://tanstack.com/router), [Tailwind CSS](https://tailwindcss.com/), and [shadcn/ui](https://ui.shadcn.com/).

### Requirements

- [Bun](https://bun.sh/)

### Quick Start

From the project root, install the dependencies and start the frontend development server:

```bash
bun install
bun run dev
```

Then open <http://localhost:5173/> in your browser.

Run `uv run bash scripts/prestart.sh` and `uv run fastapi dev` from the `backend` directory, with PostgreSQL running in Docker Compose. See [../development.md](../development.md) for the complete setup.

To serve the frontend with FastAPI, run `bun run build` from the `frontend` directory and open `http://localhost:8000`.

Check `frontend/package.json` to see the other available commands.

### Removing the Frontend

If you are developing an API-only app and want to remove the frontend, you can do it easily:

- Remove the `./frontend` directory.

- In the `backend/app/main.py` file, remove the `app.frontend()` call.

- In the `backend/Dockerfile` file, remove the frontend build stage and the `COPY --from=frontend-build` instruction.

- In the `compose.override.yml` file, remove the `playwright` service.

- In the `.github/workflows/deploy.yml` file, remove the **Set up Bun**, **Install frontend dependencies**, and **Build frontend** steps.

- In the `.fastapicloudignore` file, remove the `!backend/app/frontend/` entry.

Done, you now have an API-only app. 🤓

### Generate Client

#### Automatically

- From the project root, run the script:

```bash
bash ./scripts/generate-client.sh
```

- Commit the changes.

#### Manually

- Make sure the backend is running.

- Download the OpenAPI JSON file from `http://localhost:8000/api/v1/openapi.json` and copy it to a new file `openapi.json` at the root of the `frontend` directory.

- To generate the frontend client, run:

```bash
bun run generate-client
```

- Commit the changes.

Regenerate the client whenever backend changes affect the OpenAPI schema.

### Using a Remote API

By default, the built frontend uses the same origin as the FastAPI app. If you want to use a remote API while running the Vite development server, you can set the environment variable `VITE_API_URL` to the URL of the remote API. For example, you can set it in the `frontend/.env` file:

```env
VITE_API_URL=https://my-domain.example.com
```

Then, when you run the frontend, it will use that URL as the base URL for the API.

### Code Structure

The frontend code is structured as follows:

- `frontend/src` - The main frontend code.
- `frontend/public` - Static assets.
- `frontend/src/client` - The generated OpenAPI client.
- `frontend/src/components` - The components of the frontend, including the shadcn/ui components in `frontend/src/components/ui`.
- `frontend/src/hooks` - Custom hooks.
- `frontend/src/lib` - Shared frontend utilities.
- `frontend/src/routes` - The frontend routes and pages.

### End-to-End Testing with Playwright

The frontend includes initial end-to-end tests using Playwright. To run the tests, you need to have the Docker Compose stack running. Start the stack with the following command:

```bash
docker compose run --rm backend bash scripts/prestart.sh
docker compose up -d --wait backend
```

Then, you can run the tests with the following command:

```bash
bunx playwright test
```

You can also run your tests in UI mode to see the browser and interact with it running:

```bash
bunx playwright test --ui
```

To stop and remove the Docker Compose stack and clean the data created in tests, use the following command:

```bash
docker compose down -v
```

To update the tests, navigate to the tests directory and modify the existing test files or add new ones as needed.

For more information on writing and running Playwright tests, refer to the official [Playwright documentation](https://playwright.dev/docs/intro).
