# FastAPI 项目 - Docker Compose 部署 / FastAPI Project - Docker Compose Deployment

**语言 / Language:** [中文](#中文) · [English](#english)

---

## 中文

你可以使用 Docker Compose 将项目部署到你自己的远程服务器。部署配置包含 Traefik，用于处理 HTTPS 并将传入流量路由到应用。

### 准备工作

* 准备一台可用的远程服务器。
* 为应用域名以及你希望暴露的支撑服务子域名配置 DNS 记录，指向该服务器，例如 `fastapi-project.example.com` 和 `adminer.fastapi-project.example.com`。
* 在远程服务器上安装并配置 [Docker](https://docs.docker.com/engine/install/)（Docker Engine，而非 Docker Desktop）。

### 复制代码

```bash
rsync -av --exclude=".git/" --filter=":- .gitignore" ./ root@your-server.example.com:/root/code/app/
```

`--filter=":- .gitignore"` 选项告诉 `rsync` 使用与 Git 相同的忽略规则，排除 Python 虚拟环境等文件。

### 配置应用

#### 环境变量

设置应用域名、项目名称和第一个超级用户邮箱：

```bash
export DOMAIN=fastapi-project.example.com
export PROJECT_NAME="Full Stack FastAPI Project"
export FIRST_SUPERUSER=admin@example.com
```

你也可以按需配置以下环境变量：

* `SMTP_HOST`：邮件提供商的 SMTP 服务器主机。
* `SMTP_USER`：SMTP 服务器用户。
* `EMAILS_FROM_EMAIL`：用于发送邮件的邮箱账号。
* `SENTRY_DSN`：Sentry 的 DSN。

#### Secrets

为数据库密码、令牌签名密钥和第一个超级用户密码生成并设置安全值：

```bash
export POSTGRES_PASSWORD="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
export FIRST_SUPERUSER_PASSWORD="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
```

要使用带身份验证的邮件提供商，还需设置 `SMTP_PASSWORD`。

### 部署

```bash
cd /root/code/app/
docker compose -f compose.yml -f compose.deploy.yml build
docker compose -f compose.yml -f compose.deploy.yml run --rm backend bash scripts/prestart.sh
docker compose -f compose.yml -f compose.deploy.yml up -d
```

`compose.deploy.yml` 文件为共享的 `compose.yml` 配置添加 HTTPS 和自动证书处理。显式列出这两个文件会排除 `compose.override.yml` 中的本地设置。

后端 Docker 镜像会构建前端，因此服务器不需要 Bun 或预先构建的前端文件。

### 使用 GitHub Actions 部署

自带的 `.github/workflows/deploy-docker-compose.yml` 工作流会在从 GitHub Actions 手动触发时，在服务器上运行部署命令。

只有在你信任仓库的贡献者和工作流代码时，才应使用自托管 runner。GitHub 建议在私有仓库中使用自托管 runner，因为工作流会直接在 runner 机器上执行。

#### 配置仓库变量和 Secret

在仓库中，转到 **Settings** > **Secrets and variables** > **Actions**，添加以下仓库变量：

* `DOMAIN`
* `PROJECT_NAME`
* `FIRST_SUPERUSER`

要启用邮件，添加以下可选仓库变量：

* `SMTP_HOST`
* `SMTP_USER`
* `EMAILS_FROM_EMAIL`

要启用 Sentry，添加可选的 `SENTRY_DSN` 仓库变量。

添加以下仓库 secret：

* `POSTGRES_PASSWORD`
* `SECRET_KEY`
* `FIRST_SUPERUSER_PASSWORD`

要使用带身份验证的邮件提供商，添加可选的 `SMTP_PASSWORD` 仓库 secret。

#### 安装自托管 Runner

在服务器上，创建一个专用用户并授予其 Docker 访问权限：

```bash
sudo adduser github
sudo usermod -aG docker github
sudo su - github
```

在 GitHub 仓库中，转到 **Settings** > **Actions** > **Runners**，选择 **New self-hosted runner**，选择 Linux，然后按照 GitHub 提供的命令下载、配置并注册 runner。将其安装到 `/home/github/actions-runner`。

注册 runner 后，退出 `github` 用户会话，并将 runner 安装为系统服务：

```bash
exit
cd /home/github/actions-runner
sudo ./svc.sh install github
sudo ./svc.sh start
sudo ./svc.sh status
```

请参阅 GitHub 的指南：[添加自托管 runner](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners) 和 [将 runner 配置为服务](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/configure-the-application?platform=linux)。

#### 运行部署

runner 在线后，打开仓库的 **Actions** 选项卡，选择 **Deploy with Docker Compose**，然后选择 **Run workflow**。

### URL

将 `fastapi-project.example.com` 替换为你的域名。

应用（前端和 API）：`https://fastapi-project.example.com`

交互式 API 文档：`https://fastapi-project.example.com/docs`

Adminer：`https://adminer.fastapi-project.example.com`

---

## English

You can deploy the project to your own remote server with Docker Compose. The deployment configuration includes Traefik to handle HTTPS and route incoming traffic to the application.

### Preparation

* Have a remote server ready and available.
* Configure DNS records pointing to the server for the application domain and any supporting service subdomains you want to expose, such as `fastapi-project.example.com` and `adminer.fastapi-project.example.com`.
* Install and configure [Docker](https://docs.docker.com/engine/install/) on the remote server (Docker Engine, not Docker Desktop).

### Copy the Code

```bash
rsync -av --exclude=".git/" --filter=":- .gitignore" ./ root@your-server.example.com:/root/code/app/
```

The `--filter=":- .gitignore"` option tells `rsync` to use the same ignore rules as Git, excluding files such as the Python virtual environment.

### Configure the Application

#### Environment Variables

Set the application domain, project name, and first superuser email:

```bash
export DOMAIN=fastapi-project.example.com
export PROJECT_NAME="Full Stack FastAPI Project"
export FIRST_SUPERUSER=admin@example.com
```

You can also configure these environment variables as needed:

* `SMTP_HOST`: The SMTP server host from your email provider.
* `SMTP_USER`: The SMTP server user.
* `EMAILS_FROM_EMAIL`: The email account used to send emails.
* `SENTRY_DSN`: The DSN for Sentry.

#### Secrets

Generate and set secure values for the database password, token signing key, and first superuser password:

```bash
export POSTGRES_PASSWORD="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
export FIRST_SUPERUSER_PASSWORD="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
```

To use an authenticated email provider, also set `SMTP_PASSWORD`.

### Deploy

```bash
cd /root/code/app/
docker compose -f compose.yml -f compose.deploy.yml build
docker compose -f compose.yml -f compose.deploy.yml run --rm backend bash scripts/prestart.sh
docker compose -f compose.yml -f compose.deploy.yml up -d
```

The `compose.deploy.yml` file adds HTTPS and automatic certificate handling to the shared `compose.yml` configuration. Explicitly listing both files excludes the local settings from `compose.override.yml`.

The backend Docker image builds the frontend, so the server does not need Bun or prebuilt frontend files.

### Deploy with GitHub Actions

The included `.github/workflows/deploy-docker-compose.yml` workflow runs the deployment commands on the server when manually triggered from GitHub Actions.

Use a self-hosted runner only for a repository whose contributors and workflow code you trust. GitHub recommends using self-hosted runners with private repositories because workflows execute directly on the runner machine.

#### Configure Repository Variables and Secrets

In the repository, go to **Settings** > **Secrets and variables** > **Actions** and add these repository variables:

* `DOMAIN`
* `PROJECT_NAME`
* `FIRST_SUPERUSER`

To enable emails, add these optional repository variables:

* `SMTP_HOST`
* `SMTP_USER`
* `EMAILS_FROM_EMAIL`

To enable Sentry, add the optional `SENTRY_DSN` repository variable.

Add these repository secrets:

* `POSTGRES_PASSWORD`
* `SECRET_KEY`
* `FIRST_SUPERUSER_PASSWORD`

To use an authenticated email provider, add the optional `SMTP_PASSWORD` repository secret.

#### Install a Self-Hosted Runner

On the server, create a dedicated user and grant it access to Docker:

```bash
sudo adduser github
sudo usermod -aG docker github
sudo su - github
```

In the GitHub repository, go to **Settings** > **Actions** > **Runners**, select **New self-hosted runner**, choose Linux, and follow the commands GitHub provides to download, configure, and register the runner. Install it in `/home/github/actions-runner`.

After registering the runner, exit the `github` user session and install the runner as a system service:

```bash
exit
cd /home/github/actions-runner
sudo ./svc.sh install github
sudo ./svc.sh start
sudo ./svc.sh status
```

See GitHub's guides for [adding a self-hosted runner](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners) and [configuring the runner as a service](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/configure-the-application?platform=linux).

#### Run the Deployment

When the runner is online, open the repository's **Actions** tab, select **Deploy with Docker Compose**, and select **Run workflow**.

### URLs

Replace `fastapi-project.example.com` with your domain.

Application (frontend and API): `https://fastapi-project.example.com`

Interactive API docs: `https://fastapi-project.example.com/docs`

Adminer: `https://adminer.fastapi-project.example.com`
