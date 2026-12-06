# FastAPI 项目 - 后端 / FastAPI Project - Backend

**语言 / Language:** [中文](#中文) · [English](#english)

---

## 中文

### 环境要求

* [Docker](https://www.docker.com/)。
* [uv](https://docs.astral.sh/uv/) 用于 Python 包和环境管理。

### 本地开发

在本地运行后端，并连接到 Docker Compose 中的 PostgreSQL。

在项目根目录下，启动 PostgreSQL 和 Mailpit：

```console
$ docker compose up -d db mailpit
```

然后，在 `./backend/` 目录下安装依赖、准备数据库并启动开发服务器：

```console
$ uv sync
$ uv run bash scripts/prestart.sh
$ uv run fastapi dev
```

API 可在 `http://localhost:8000` 访问，自动交互式文档位于 `http://localhost:8000/docs`。

### 一般工作流程

在 `./backend/` 目录下使用 `uv run` 运行后端命令。确保你的编辑器使用项目根目录下的 `.venv/bin/python` 作为 Python 解释器。

在 `./backend/app/models.py` 中修改或添加用于数据和 SQL 表的 SQLModel 模型，在 `./backend/app/api/` 中添加 API 端点，在 `./backend/app/crud.py` 中添加 CRUD（创建、读取、更新、删除）工具函数。

### VS Code

项目中已配置好通过 VS Code 调试器运行后端，你可以使用断点、暂停并查看变量等。

配置也已就绪，你可以在 VS Code 的 Python 测试选项卡中运行测试。

### 使用 Docker Compose 的全栈

在 Docker Compose 中运行后端和已构建的前端：

```console
$ docker compose run --rm backend bash scripts/prestart.sh
$ docker compose watch
```

应用可在 `http://localhost:8000` 访问。

#### Docker Compose 覆盖文件

`compose.override.yml` 文件包含本地设置，用于端口发布、源码同步、自动重建镜像和后端重载。当你运行不带显式文件列表的 `docker compose` 时，Docker Compose 会自动应用它。

要在后端容器中打开 shell：

```console
$ docker compose exec backend bash
```

### 后端测试

在 `backend` 目录下测试后端，运行：

```console
$ uv run bash scripts/test.sh
```

测试使用 Pytest 运行。在 `./backend/tests/` 中修改现有测试或添加新测试。

如果你使用 GitHub Actions，测试会自动运行。

#### 测试正在运行的技术栈

如果你的技术栈已经启动，只想运行测试，可以使用：

```bash
docker compose exec backend bash scripts/tests-start.sh
```

`/app/backend/scripts/tests-start.sh` 脚本会调用 `pytest`。如果需要向 `pytest` 传递额外参数，可以将参数传给该命令，它们会被转发。

例如，要在第一个错误处停止：

```bash
docker compose exec backend bash scripts/tests-start.sh -x
```

#### 测试覆盖率

测试运行时会生成 `htmlcov/index.html`。在浏览器中打开它以查看测试覆盖率。

### 数据库迁移

每次修改模型后，请务必为其创建修订版本，并使用该修订版本升级数据库。在 `backend` 目录下，使用 `uv` 针对 PostgreSQL 容器运行 Alembic：

* Alembic 已配置为从 `./backend/app/models.py` 导入你的 SQLModel 模型。

* 修改模型后（例如添加一列），创建修订版本：

```console
$ uv run alembic revision --autogenerate -m "Add column last_name to User model"
```

* 将 alembic 目录中生成的文件提交到 git 仓库。

* 创建修订版本后，在数据库中运行迁移（这才是真正修改数据库的操作）：

```console
$ uv run alembic upgrade head
```

如果你完全不想使用迁移，请取消注释 `./backend/app/core/db.py` 文件中以以下内容结尾的代码行：

```python
SQLModel.metadata.create_all(engine)
```

并注释掉 `scripts/prestart.sh` 文件中包含以下内容的行：

```console
$ alembic upgrade head
```

如果你不想以默认模型起步，想从一开始就删除/修改它们，且没有任何历史修订版本，可以删除 `./backend/app/alembic/versions/` 下的修订文件（`.py` Python 文件）。然后按上述方法创建第一个迁移。

### 邮件模板

邮件模板使用 [React Email](https://react.email) 编写，位于 `./packages/react-email/`。`emails` 目录中每封邮件对应一个组件，`ui` 目录中存放共享组件（布局、标题、按钮、链接、提示框）。

`./backend/app/email-templates/` 中的渲染后 HTML 由这些组件生成。它是应用实际发送的内容，不应手动编辑。

要在编辑邮件时预览，请从项目根目录启动开发服务器：

```console
$ bun run email:dev
```

来自后端的值在组件 props 中以 Jinja 占位符声明，例如 `username = "{{ username }}"`。每封邮件的上下文在 `./backend/app/utils.py` 的 `generate_*_email()` 中构建，因此新增占位符时也需要在那里添加。

完成后，重新生成应用使用的模板：

```console
$ bun run email:export
```

---

## English

### Requirements

* [Docker](https://www.docker.com/).
* [uv](https://docs.astral.sh/uv/) for Python package and environment management.

### Local Development

Run the backend locally and connect it to PostgreSQL in Docker Compose.

From the project root, start PostgreSQL and Mailpit:

```console
$ docker compose up -d db mailpit
```

Then, from `./backend/`, install the dependencies, prepare the database, and start the development server:

```console
$ uv sync
$ uv run bash scripts/prestart.sh
$ uv run fastapi dev
```

The API is available at `http://localhost:8000`, with automatic interactive docs at `http://localhost:8000/docs`.

### General Workflow

Run backend commands from `./backend/` with `uv run`. Make sure your editor uses the Python interpreter at `.venv/bin/python` in the project root.

Modify or add SQLModel models for data and SQL tables in `./backend/app/models.py`, API endpoints in `./backend/app/api/`, CRUD (Create, Read, Update, Delete) utils in `./backend/app/crud.py`.

### VS Code

There are already configurations in place to run the backend through the VS Code debugger, so that you can use breakpoints, pause and explore variables, etc.

The setup is also already configured so you can run the tests through the VS Code Python tests tab.

### Full Stack with Docker Compose

To run the backend and built frontend in Docker Compose:

```console
$ docker compose run --rm backend bash scripts/prestart.sh
$ docker compose watch
```

The application is available at `http://localhost:8000`.

#### Docker Compose Override

The `compose.override.yml` file contains local settings for published ports, source synchronization, automatic image rebuilds, and backend reloads. Docker Compose applies it automatically when you run `docker compose` without an explicit file list.

To open a shell in the backend container:

```console
$ docker compose exec backend bash
```

### Backend Tests

To test the backend from the `backend` directory, run:

```console
$ uv run bash scripts/test.sh
```

The tests run with Pytest. Modify existing tests or add new ones in `./backend/tests/`.

If you use GitHub Actions, the tests will run automatically.

#### Test a Running Stack

If your stack is already up and you just want to run the tests, you can use:

```bash
docker compose exec backend bash scripts/tests-start.sh
```

The `/app/backend/scripts/tests-start.sh` script calls `pytest`. If you need to pass extra arguments to `pytest`, you can pass them to that command and they will be forwarded.

For example, to stop on first error:

```bash
docker compose exec backend bash scripts/tests-start.sh -x
```

#### Test Coverage

When the tests run, they generate `htmlcov/index.html`. Open it in your browser to inspect the test coverage.

### Migrations

Make sure you create a revision of your models and upgrade the database with that revision every time you change them. From the `backend` directory, use `uv` to run Alembic against the PostgreSQL container:

* Alembic is already configured to import your SQLModel models from `./backend/app/models.py`.

* After changing a model (for example, adding a column), create a revision:

```console
$ uv run alembic revision --autogenerate -m "Add column last_name to User model"
```

* Commit to the git repository the files generated in the alembic directory.

* After creating the revision, run the migration in the database (this is what will actually change the database):

```console
$ uv run alembic upgrade head
```

If you don't want to use migrations at all, uncomment the lines in the file at `./backend/app/core/db.py` that end in:

```python
SQLModel.metadata.create_all(engine)
```

and comment the line in the file `scripts/prestart.sh` that contains:

```console
$ alembic upgrade head
```

If you don't want to start with the default models and want to remove them / modify them, from the beginning, without having any previous revision, you can remove the revision files (`.py` Python files) under `./backend/app/alembic/versions/`. And then create a first migration as described above.

### Email Templates

The email templates are written with [React Email](https://react.email) in `./packages/react-email/`. The `emails` directory holds one component per email and the `ui` directory holds the shared components (layout, heading, button, link, callout).

The rendered HTML in `./backend/app/email-templates/` is generated from those components. It is what the application sends and should not be edited by hand.

To preview the emails while editing them, start the dev server from the root of the project:

```console
$ bun run email:dev
```

Values coming from the backend are declared as Jinja placeholders in the component props, for example `username = "{{ username }}"`. The context for each email is built in `generate_*_email()` in `./backend/app/utils.py`, so a new placeholder needs to be added there too.

Once you are done, regenerate the templates used by the application:

```console
$ bun run email:export
```
