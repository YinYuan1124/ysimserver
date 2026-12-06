# 全栈 FastAPI 模板 / Full Stack FastAPI Template

[![测试 Docker Compose](../../actions/workflows/test-docker-compose.yml/badge.svg)](../../actions/workflows/test-docker-compose.yml)
[![测试后端](../../actions/workflows/test-backend.yml/badge.svg)](../../actions/workflows/test-backend.yml)

**语言 / Language:** [中文](#中文) · [English](#english)

---

## 中文

### 技术栈与特性

- ⚡ [**FastAPI**](https://fastapi.tiangolo.com) 用于 Python 后端 API。
  - 🧰 [SQLModel](https://sqlmodel.tiangolo.com) 用于 Python 中 SQL 数据库交互（ORM）。
  - 🔍 [Pydantic](https://docs.pydantic.dev)，由 FastAPI 使用，用于数据验证和配置管理。
  - 💾 [PostgreSQL](https://www.postgresql.org) 作为 SQL 数据库。
- 🚀 [React](https://react.dev) 用于前端。
  - 🧩 内置于后端应用，由 FastAPI 在同一域名下与 API 一起提供。
  - 💃 使用 TypeScript、hooks、[Vite](https://vitejs.dev) 以及现代前端技术栈的其他部分。
  - 🎨 [Tailwind CSS](https://tailwindcss.com) 和 [shadcn/ui](https://ui.shadcn.com) 用于前端组件。
  - 🤖 自动生成的前端客户端。
  - 🧪 [Playwright](https://playwright.dev) 用于端到端测试。
  - 🦇 支持深色模式。
- ☁️ [FastAPI Cloud](https://fastapicloud.com) 用于部署。
- 🐋 [Docker Compose](https://www.docker.com) 用于本地服务和自托管部署。
  - 📞 [Traefik](https://traefik.io) 作为反向代理，自动配置 HTTPS。
- 🔒 默认使用安全的密码哈希。
- 🔑 JWT（JSON Web Token）身份认证。
- 📫 基于电子邮件的密码找回。
- ✉️ [React Email](https://react.email) 用于邮件模板。
- 📬 [Mailpit](https://mailpit.axllent.org) 用于开发期间的本地邮件测试。
- ✅ 使用 [Pytest](https://pytest.org) 进行测试。
- 🏭 基于 GitHub Actions 的 CI（持续集成）和 CD（持续交付）。

### 界面截图

#### 仪表盘登录

![仪表盘登录截图](img/login.png)

#### 仪表盘 - 管理员

![管理员仪表盘截图](img/dashboard.png)

#### 仪表盘 - 条目

![条目仪表盘截图](img/dashboard-items.png)

#### 仪表盘 - 深色模式

![深色模式仪表盘截图](img/dashboard-dark.png)

#### React 邮件模板

![邮件模板截图](img/react-email.png)

#### Mailpit - 本地邮件测试

![Mailpit 截图](img/mailpit.png)

#### 交互式 API 文档

![API 文档截图](img/docs.png)

### 如何使用

点击本页顶部的 **Use this template** 按钮创建一个新仓库。

### 后端开发

后端文档：[backend/README.md](./backend/README.md)（英文）。

### 前端开发

前端文档：[frontend/README.md](./frontend/README.md)（英文）。

### 部署

FastAPI Cloud 部署：[deployment.md](./deployment.md)（英文）。

使用 Docker Compose 自托管部署：[deployment-docker-compose.md](./deployment-docker-compose.md)（英文）。

### 开发

通用开发文档：[development.md](./development.md)（英文）。

其中包括本地 FastAPI 与 Vite 工作流、Docker Compose 服务、`.env` 配置等内容。

### 发布说明

查看 [release-notes.md](./release-notes.md)（英文）。

### 许可证

Full Stack FastAPI Template 依据 MIT 许可证条款授权。

---

## English

### Technology Stack and Features

- ⚡ [**FastAPI**](https://fastapi.tiangolo.com) for the Python backend API.
  - 🧰 [SQLModel](https://sqlmodel.tiangolo.com) for the Python SQL database interactions (ORM).
  - 🔍 [Pydantic](https://docs.pydantic.dev), used by FastAPI, for the data validation and settings management.
  - 💾 [PostgreSQL](https://www.postgresql.org) as the SQL database.
- 🚀 [React](https://react.dev) for the frontend.
  - 🧩 Built into the backend application and served by FastAPI on the same domain as the API.
  - 💃 Using TypeScript, hooks, [Vite](https://vitejs.dev), and other parts of a modern frontend stack.
  - 🎨 [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) for the frontend components.
  - 🤖 An automatically generated frontend client.
  - 🧪 [Playwright](https://playwright.dev) for end-to-end testing.
  - 🦇 Dark mode support.
- ☁️ [FastAPI Cloud](https://fastapicloud.com) for deployment.
- 🐋 [Docker Compose](https://www.docker.com) for local services and self-hosted deployment.
  - 📞 [Traefik](https://traefik.io) as a reverse proxy with automatic HTTPS.
- 🔒 Secure password hashing by default.
- 🔑 JWT (JSON Web Token) authentication.
- 📫 Email-based password recovery.
- ✉️ [React Email](https://react.email) for email templates.
- 📬 [Mailpit](https://mailpit.axllent.org) for local email testing during development.
- ✅ Tests with [Pytest](https://pytest.org).
- 🏭 CI (continuous integration) and CD (continuous deployment) based on GitHub Actions.

### Dashboard Login

![Dashboard login screenshot](img/login.png)

### Dashboard - Admin

![Admin dashboard screenshot](img/dashboard.png)

### Dashboard - Items

![Items dashboard screenshot](img/dashboard-items.png)

### Dashboard - Dark Mode

![Dark mode dashboard screenshot](img/dashboard-dark.png)

### React Email Templates

![Email templates screenshot](img/react-email.png)

### Mailpit - Local Email Testing

![Mailpit screenshot](img/mailpit.png)

### Interactive API Documentation

![API docs](img/docs.png)

### How to Use It

Click the **Use this template** button at the top of this page to create a new repository.

### Backend Development

Backend docs: [backend/README.md](./backend/README.md).

### Frontend Development

Frontend docs: [frontend/README.md](./frontend/README.md).

### Deployment

FastAPI Cloud deployment: [deployment.md](./deployment.md).

Self-hosted deployment with Docker Compose: [deployment-docker-compose.md](./deployment-docker-compose.md).

### Development

General development docs: [development.md](./development.md).

This includes the local FastAPI and Vite workflow, Docker Compose services, `.env` configuration, and more.

### Release Notes

Check the file [release-notes.md](./release-notes.md).

### License

The Full Stack FastAPI Template is licensed under the terms of the MIT license.
