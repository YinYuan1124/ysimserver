# Git 使用文档

> 说明本项目的 Git 仓库信息、日常开发流程、提交钩子、分支协作与常见问题。

## 1. 仓库信息

| 项 | 值 |
| --- | --- |
| 远程仓库 | `https://github.com/YinYuan1124/ysimserver.git`（`origin`） |
| 默认分支 | `master` |
| 跟踪关系 | 本地 `master` 跟踪 `origin/master` |

```bash
git remote -v     # 查看远程地址
git branch -a     # 查看本地与远程分支
git log --oneline --graph --decorate -10
```

> 远程还包含 `dependabot/*` 分支，由 Dependabot 自动维护，不要手动推送。

## 2. 首次配置（可选）

```bash
git config --global user.name "你的名字"
git config --global user.email "you@example.com"

# Windows 推荐，避免换行符差异
git config --global core.autocrlf true
```

## 3. 日常开发流程

```bash
# 1. 同步主分支
git switch master
git pull --rebase

# 2. 创建功能分支
git switch -c feature/your-feature

# 3. 修改代码后查看变更
git status
git diff

# 4. 暂存与提交
git add <file> ...
git commit -m "feat: 简要说明改动"

# 5. 推送到远程并创建 PR
git push -u origin feature/your-feature
```

推送后在 GitHub 上发起 Pull Request，等待 CI（测试、lint）通过并合并到 `master`。

## 4. 提交信息建议

- 一个提交只做一件事，信息简洁、说明“做了什么、为什么”。
- 推荐使用 Conventional Commits 前缀：
  - `feat:` 新功能
  - `fix:` 缺陷修复
  - `docs:` 文档
  - `refactor:` 重构
  - `test:` 测试
  - `chore:` 构建、依赖、工具配置
- 避免 `update`、`修改` 这类无信息量的提交信息。

## 5. 提交钩子（prek）

项目使用 [prek](https://prek.j178.dev/)（pre-commit 的现代替代品）在提交前自动检查代码。

```bash
# 安装 Git 钩子（项目根目录）
uv run prek install -f

# 手动对所有文件执行检查
uv run prek run --all-files
```

钩子配置位于 `.pre-commit-config.yaml`，包含：

- 通用检查：大文件、TOML/YAML 语法、文件末尾换行、行尾空白
- `typos` 拼写检查
- 前端 `biome check`
- 后端 `ruff check`、`ruff format`、`mypy`、`ty`
- 自动生成前端 SDK（后端接口变更时）
- `release-notes.md` 日期处理、GitHub Actions 安全扫描（`zizmor`）

> 如果钩子自动修改了文件，需要重新执行 `git add` 后再提交。
> 只想跳过某次检查时可用 `git commit --no-verify`，但不建议用于正式提交。

## 6. 忽略文件与敏感信息

`.gitignore` 主要忽略：

- `.vscode/*`（保留 `.vscode/extensions.json`）
- `node_modules/`
- `backend/app/frontend/`（前端构建产物）
- Playwright 相关报告与缓存：`test-results/`、`playwright-report/`、`blob-report/`、`playwright/.cache/`

> ⚠️ 本仓库的 `.env` **被 Git 跟踪**，本地修改（如数据库密码）会出现在
> `git status` 中。提交前请用 `git diff .env` 确认，不要提交真实的
> `SECRET_KEY`、数据库密码等敏感信息；生产部署请使用 GitHub Secrets 或环境变量。

## 7. 常用命令

```bash
git status                    # 查看工作区与暂存区状态
git diff                      # 查看未暂存改动
git diff --staged             # 查看已暂存改动
git log --oneline --graph     # 查看提交历史
git show <commit>             # 查看某次提交
git stash                     # 临时保存未提交改动
git stash pop                 # 恢复临时保存的改动
git fetch --prune             # 拉取远程更新并清理失效分支
```

## 8. 撤销与回退

```bash
# 丢弃某个文件的工作区修改
git restore <file>

# 取消暂存
git restore --staged <file>

# 撤销最近一次提交，保留改动在暂存区
git reset --soft HEAD~1

# 已推送到远程时，用反向提交替代 reset
git revert <commit>
```

> `git reset --hard`、`git push --force` 会丢失或覆盖历史，
> 仅在确认影响范围后使用；共享分支优先使用 `git revert`。

## 9. 分支与协作

- `master` 为主分支，功能开发使用 `feature/*`，修复使用 `fix/*`。
- 合并前先 `git pull --rebase origin master`，减少无意义的合并提交。
- 定期执行 `git fetch --prune`，同步远程分支变化。
- 提交 PR 前确保：测试通过、lint 通过、只包含本功能的改动。

## 10. CI/CD 与自动化

`.github/workflows/` 包含以下主要工作流：

| 工作流 | 作用 |
| --- | --- |
| `test-backend.yml` | 后端测试 |
| `playwright.yml` | 端到端测试 |
| `pre-commit.yml` | 代码检查与格式化 |
| `test-docker-compose.yml` | Docker Compose 集成测试 |
| `deploy.yml` | FastAPI Cloud 部署 |
| `deploy-docker-compose.yml` | 自托管服务器部署 |
| `prepare-release.yml` / `create-draft-release.yml` | 发布流程 |

PR 合并后，`release-notes.md` 会由 Latest Changes GitHub App 自动更新。
部署所需敏感信息（`DATABASE_URL`、`SECRET_KEY`、`FIRST_SUPERUSER_PASSWORD` 等）
配置在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 中，
详见 [deployment.md](../deployment.md)。

## 11. 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| `push rejected ... fetch first` | 远程有新提交。先 `git pull --rebase` 解决冲突后再推送 |
| `LF will be replaced by CRLF` | Windows 换行符提示。可设置 `git config --global core.autocrlf true` |
| 合并冲突 | 编辑冲突文件 → `git add` → `git commit`；或 `git rebase --continue` |
| prek 检查失败 | 按输出修复代码，或运行 `uv run prek run --all-files`；钩子自动修改后重新 `git add` |
| 处于 detached HEAD | `git switch master`（或切回原分支）后再操作 |
| 误提交敏感信息 | 立即更换对应密钥；从历史中移除需使用 `git filter-repo` 等工具，必要时通知协作者 |
