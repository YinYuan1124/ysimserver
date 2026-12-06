# FastAPI 项目 - 部署 / FastAPI Project - Deployment

**语言 / Language:** [中文](#中文) · [English](#english)

---

## 中文

使用自带的 GitHub Actions 工作流将项目部署到 [FastAPI Cloud](https://fastapicloud.com)。

### 创建 FastAPI Cloud 应用

在 FastAPI Cloud 中创建一个应用，并将其[应用目录](https://fastapicloud.com/docs/builds-and-deployments/application-directory/)设置为 `backend`。

通过 [Neon](https://fastapicloud.com/docs/integrations/neon-integration/) 或 [Supabase](https://fastapicloud.com/docs/integrations/supabase-integration/) 集成连接 PostgreSQL 数据库。这两种集成都会自动配置 `DATABASE_URL` secret。你也可以为其他 PostgreSQL 提供商手动配置 `DATABASE_URL`。

### 配置应用

#### 环境变量

将以下必需的环境变量添加到 FastAPI Cloud 应用：

* `PROJECT_NAME`：项目名称，用于 API 文档和邮件。
* `FIRST_SUPERUSER`：第一个超级用户的邮箱地址。
* `FRONTEND_HOST`：应用的公开 URL，例如生成的 `https://your-app.fastapicloud.dev` URL 或自定义域名。

要启用邮件，请添加以下可选环境变量，值来自你的邮件提供商：

* `SMTP_HOST`
* `SMTP_USER`
* `EMAILS_FROM_EMAIL`

要启用 Sentry，请配置 `SENTRY_DSN`。

#### Secrets

添加以下必需值并将其标记为 secret：

* `SECRET_KEY`：用于签名安全令牌的密钥。
* `FIRST_SUPERUSER_PASSWORD`：第一个超级用户的密码。
* `DATABASE_URL`：PostgreSQL 连接 URL，使用数据库集成时会自动配置。

要使用带身份验证的邮件提供商启用邮件，请将 `SMTP_PASSWORD` 添加为 secret。

你可以使用以下命令为 `SECRET_KEY` 和 `FIRST_SUPERUSER_PASSWORD` 生成安全值：

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 配置持续部署

自带的 `.github/workflows/deploy.yml` 工作流会在有改动推送到 `master` 时构建前端、准备数据库并部署应用。你也可以在 **Actions** 选项卡中手动运行它。

登录 FastAPI Cloud，并将[部署令牌](https://fastapicloud.com/docs/advanced-features/deploy-tokens/)和应用 ID 配置为 GitHub 仓库 secret：

```bash
uv run fastapi login
uv run fastapi cloud setup-ci --secrets-only --app-id <your-app-id>
```

如果已安装并认证 GitHub CLI，该命令会自动配置 `FASTAPI_CLOUD_TOKEN` 和 `FASTAPI_CLOUD_APP_ID`。否则，它会打印出这些值，你可以在仓库的 **Settings** > **Secrets and variables** > **Actions** 中添加它们。

工作流会在部署前运行数据库迁移并创建第一个超级用户。在仓库的 **Settings** > **Secrets and variables** > **Actions** 页面中，添加以下仓库变量：

* `PROJECT_NAME`
* `FIRST_SUPERUSER`

添加以下仓库 secret：

* `DATABASE_URL`
* `SECRET_KEY`
* `FIRST_SUPERUSER_PASSWORD`

请使用与 FastAPI Cloud 中配置相同的值。对于 `DATABASE_URL`，请使用数据库提供商的连接 URL。数据库必须能被 GitHub 托管的 runner 访问，以便准备步骤能够连接它。

部署工作流执行以下步骤：

1. 安装并构建前端到 `backend/app/frontend`。
2. 运行 `backend/scripts/prestart.sh` 以应用数据库迁移并创建第一个超级用户。
3. 使用 `uv run fastapi deploy` 部署项目。

### URL

将 `your-app.fastapicloud.dev` 替换为你的 FastAPI Cloud 应用 URL。

应用（前端和 API）：`https://your-app.fastapicloud.dev`

交互式 API 文档：`https://your-app.fastapicloud.dev/docs`

### Docker Compose

部署到你自己的服务器，请参阅 [Docker Compose 部署指南](./deployment-docker-compose.md)。

### GitHub 仓库自动化

安装以下 GitHub Apps 以启用自带的仓库自动化：

* [Latest Changes](https://github.com/apps/latest-changes) 在 pull request 合并时更新 `release-notes.md`。
* [PR Push](https://github.com/apps/pr-push) 允许 pre-commit 工作流将自动修复推送到 pull request 分支。
* [PR Submit](https://github.com/apps/pr-submit) 允许 **Bump pre-commit hooks** 和 **Prepare Release** 工作流创建 pull request。

要使用 [Smokeshow](https://github.com/samuelcolvin/smokeshow) 发布代码覆盖率，请将 `SMOKESHOW_AUTH_KEY` 添加为仓库 secret。

---

## English

Deploy the project to [FastAPI Cloud](https://fastapicloud.com) with the included GitHub Actions workflow.

### Create the FastAPI Cloud Application

Create an application in FastAPI Cloud and set its [Application Directory](https://fastapicloud.com/docs/builds-and-deployments/application-directory/) to `backend`.

Connect a PostgreSQL database using the [Neon](https://fastapicloud.com/docs/integrations/neon-integration/) or [Supabase](https://fastapicloud.com/docs/integrations/supabase-integration/) integration. Both integrations configure a `DATABASE_URL` secret automatically. You can also configure `DATABASE_URL` manually for another PostgreSQL provider.

### Configure the Application

#### Environment Variables

Add these required [environment variables](https://fastapicloud.com/docs/builds-and-deployments/environment-variables/) to the FastAPI Cloud application:

* `PROJECT_NAME`: The name of the project, used in the API documentation and emails.
* `FIRST_SUPERUSER`: The email address of the first superuser.
* `FRONTEND_HOST`: The public URL of the application, such as the generated `https://your-app.fastapicloud.dev` URL or a custom domain.

To enable emails, add these optional environment variables with values from your email provider:

* `SMTP_HOST`
* `SMTP_USER`
* `EMAILS_FROM_EMAIL`

To enable Sentry, configure `SENTRY_DSN`.

#### Secrets

Add these required values and mark them as secrets:

* `SECRET_KEY`: A secret key used to sign security tokens.
* `FIRST_SUPERUSER_PASSWORD`: The password of the first superuser.
* `DATABASE_URL`: The PostgreSQL connection URL, configured automatically when using a database integration.

To enable emails with an authenticated provider, add `SMTP_PASSWORD` as a secret.

You can generate secure values for `SECRET_KEY` and `FIRST_SUPERUSER_PASSWORD` with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### Configure Continuous Deployment

The included `.github/workflows/deploy.yml` workflow builds the frontend, prepares the database, and deploys the application whenever changes are pushed to `master`. You can also run it manually from the **Actions** tab.

Log in to FastAPI Cloud and configure the [deploy token](https://fastapicloud.com/docs/advanced-features/deploy-tokens/) and application ID as GitHub repository secrets:

```bash
uv run fastapi login
uv run fastapi cloud setup-ci --secrets-only --app-id <your-app-id>
```

If the GitHub CLI is installed and authenticated, the command configures `FASTAPI_CLOUD_TOKEN` and `FASTAPI_CLOUD_APP_ID` automatically. Otherwise, it prints the values so you can add them in your repository under **Settings** > **Secrets and variables** > **Actions**.

The workflow runs database migrations and creates the first superuser before deploying. In the repository's **Settings** > **Secrets and variables** > **Actions** page, add these repository variables:

* `PROJECT_NAME`
* `FIRST_SUPERUSER`

Add these repository secrets:

* `DATABASE_URL`
* `SECRET_KEY`
* `FIRST_SUPERUSER_PASSWORD`

Use the same values configured in FastAPI Cloud. For `DATABASE_URL`, use the connection URL from your database provider. The database must be reachable from GitHub-hosted runners so the preparation step can connect to it.

The deployment workflow performs these steps:

1. Installs and builds the frontend into `backend/app/frontend`.
2. Runs `backend/scripts/prestart.sh` to apply database migrations and create the first superuser.
3. Deploys the project with `uv run fastapi deploy`.

### URLs

Replace `your-app.fastapicloud.dev` with the URL of your FastAPI Cloud application.

Application (frontend and API): `https://your-app.fastapicloud.dev`

Interactive API docs: `https://your-app.fastapicloud.dev/docs`

### Docker Compose

For deployment to your own server, see the [Docker Compose deployment guide](./deployment-docker-compose.md).

### GitHub Repository Automation

Install the following GitHub Apps to enable the included repository automation:

* [Latest Changes](https://github.com/apps/latest-changes) updates `release-notes.md` when a pull request is merged.
* [PR Push](https://github.com/apps/pr-push) lets the pre-commit workflow push automated fixes to pull request branches.
* [PR Submit](https://github.com/apps/pr-submit) lets the **Bump pre-commit hooks** and **Prepare Release** workflows create pull requests.

To publish code coverage with [Smokeshow](https://github.com/samuelcolvin/smokeshow), add `SMOKESHOW_AUTH_KEY` as a repository secret.
