# 本地大模型服务开发文档

> 本文档整理本地大模型服务的访问方式、容器检查方法和常见 API 调用方式。
> 该服务与 ysimserver 后端相互独立，作为外部推理服务使用。

## 1. 概述

本地大模型以 Web 服务形式部署，默认监听：

```text
http://localhost:3000
```

按常见本地部署形态，该服务通常由 **Web UI（如 Open WebUI）** 和
**推理引擎（如 Ollama）** 组成；实际组件以本机运行中的容器为准（见第 3 节）。

## 2. 访问信息

| 项目 | 值 |
| --- | --- |
| 服务地址 | <http://localhost:3000> |
| 账号 | `1420603102@qq.com` |
| 密码 | 见团队私密凭据保管处（**不要写入仓库或本文档**） |

> 🔐 安全要求：账号密码、API Key 等凭据不得提交到 Git 仓库。
> 如后续后端需要接入该服务，请通过环境变量注入（见第 5 节）。

## 3. 检查服务与容器状态

```bash
# 查看 Web UI / 推理引擎容器（包括已停止的）
docker ps -a | grep -i -E "webui|ollama"

# 查看某个容器的实时日志（将 <容器名> 替换为上一步查到的 NAME）
docker logs -f <容器名>

# 检查 Web UI 是否可访问
curl -I http://localhost:3000
```

浏览器中打开 <http://localhost:3000>，能出现登录页即表示 Web UI 正常。

## 4. 调用推理接口

以下以最常见的 **Ollama** 推理引擎为例（若实际使用其他引擎，请以其 API 文档为准）。

### 4.1 查看已安装模型

```bash
curl http://localhost:11434/api/tags
```

### 4.2 生成文本

```bash
curl http://localhost:11434/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen2.5:7b",
    "prompt": "用一句话解释什么是 FastAPI",
    "stream": false
  }'
```

### 4.3 OpenAI 兼容接口

Ollama 提供 OpenAI 兼容端点，便于使用现有 SDK 接入：

```text
Base URL: http://localhost:11434/v1
API Key:  ollama（任意非空字符串即可）
```

```bash
curl http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen2.5:7b",
    "messages": [{"role": "user", "content": "你好"}]
  }'
```

> 模型名称请先通过 `/api/tags` 查询确认，上例中的 `qwen2.5:7b` 仅为示例。

## 5. 在应用中使用（可选）

当前后端代码尚未集成大模型。如需接入，建议：

1. 在 `.env` 中增加配置项，避免硬编码：

   ```env
   LLM_BASE_URL=http://localhost:11434/v1
   LLM_API_KEY=ollama
   LLM_MODEL=qwen2.5:7b
   ```

2. 在 `backend/app/core/config.py` 的 `Settings` 中新增对应字段。

3. 通过 OpenAI 兼容 SDK 调用 `LLM_BASE_URL`。

4. 不要把模型地址、密钥、账号密码写入源代码或提交到仓库。

## 6. 故障排查

| 现象 | 原因与处理 |
| --- | --- |
| <http://localhost:3000> 无法打开 | Web UI 容器未启动或端口未映射，执行 `docker ps -a` 检查并查看日志 |
| 页面能打开但无法对话 | 推理引擎未启动或未加载模型；`curl http://localhost:11434/api/tags` 检查 |
| 提示模型不存在 | 使用 `/api/tags` 查看已安装模型，或先 `ollama pull <模型名>` |
| 响应很慢 | 首次加载模型需要时间；检查是否使用 GPU（`docker logs <ollama容器名>` 查看） |
| 端口被占用 | 修改端口映射后重启容器，并同步修改访问地址 |
| 忘记密码 | 通过容器内数据重置或联系服务维护者，不要将密码写入文档 |

## 7. 安全注意事项

- 本地服务默认仅监听 `localhost`，**不要直接暴露到公网**。
- 账号密码、API Key 通过私密渠道共享，不要提交到 Git。
- 如需多人共用，建议单独配置 API Key，并限制模型与调用额度。
