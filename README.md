# AA Local Agent Manager

OpenClaw 的本地可视化管理插件。

推荐分发方式：

- `原生 OpenClaw 插件`
- `Git 仓库 + git clone / git pull`

不推荐把它当成单独的 `skill` 发给最终用户，因为 `skill` 更适合给 Codex 自己增加工作流，不适合直接给 OpenClaw Web UI 装页面。

## 功能

- 查看 Agent、bindings、workspace、agentDir、当前模型
- 查看 auth 文件存在状态和安全账号标签
- 检测缺失绑定、缺失 auth、共享 agentDir、孤儿 agent 目录
- 在已有配置范围内切换模型
- 触发 Gateway 重启
- 提供概览总控、问题与修复、模型提供商、Agent 管理、本地/网关接入、诊断中心页面

## 不做的事

- 不直接改 bot token
- 不直接写 OAuth token
- 不直接删除 Agent

## 默认访问地址

- `/plugins/aa-local-agent-manager`

## 推荐安装方式

在 WSL / Ubuntu 里：

```bash
git clone <你的仓库地址> ~/openclaw-plugins/aa-local-agent-manager
cd ~/openclaw-plugins/aa-local-agent-manager
bash scripts/install-plugin.sh
```

更新：

```bash
cd ~/openclaw-plugins/aa-local-agent-manager
bash scripts/update-plugin.sh
```

## 手动安装方式

```bash
~/.npm-global/bin/openclaw plugins install --link ~/openclaw-plugins/aa-local-agent-manager
~/.npm-global/bin/openclaw plugins enable aa-local-agent-manager
~/.npm-global/bin/openclaw gateway restart
```

详细中文教程：

- `Git-发布和部署教程.md`
