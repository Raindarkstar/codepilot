# CodePilot 使用指南

> CodePilot — Claude Code 的原生桌面 GUI 客户端，基于 Electron + Next.js。

---

## 1. 安装与启动

### 前置要求

- Node.js 18+
- npm 9+
- Claude Code CLI 已安装并登录（`claude login`）

### 从源码运行

```bash
# 安装依赖
npm install

# 开发模式（浏览器）
npm run dev

# 开发模式（桌面应用）
npm run electron:dev
```

### 打包构建

```bash
# macOS DMG（arm64 + x64）
npm run electron:pack:mac

# Windows 安装包
npm run electron:pack:win
```

> 构建前建议清理旧产物：删除 `release/` 和 `.next/` 目录。

---

## 2. 界面布局

启动后界面分为三个区域：

```
┌──────┬──────────────────────────┬────────────┐
│      │                          │            │
│ 导航  │       聊天主区域          │  右侧面板   │
│ 栏   │                          │ (文件树/    │
│      │                          │  文件预览)  │
│      │                          │            │
└──────┴──────────────────────────┴────────────┘
```

- **左侧导航栏**：新建聊天、聊天列表、扩展、设置、主题切换
- **聊天列表面板**：所有对话按时间分组（今天/昨天/近7天/更早），支持搜索和删除
- **右侧面板**：会话标题编辑、项目文件树浏览、文件预览

---

## 3. 聊天功能

### 三种交互模式

| 模式 | 说明 | 适用场景 |
|------|------|---------|
| **Code** | Claude 可读写文件、执行命令 | 写代码、修 bug、重构 |
| **Plan** | 仅分析和规划，不执行操作 | 方案设计、架构讨论 |
| **Ask** | 仅回答问题，不使用工具 | 知识问答、概念解释 |

在输入框底部的模式选择器中切换。

### 模型选择

在输入框底部切换模型：

- **Sonnet 4.5** — 默认，速度与能力平衡
- **Opus 4.6** — 最强能力
- **Haiku 4.5** — 最快速度

可在对话中途切换，不丢失上下文。

### 发送消息

- **Enter** — 发送消息
- **Shift + Enter** — 换行
- **@** — 输入 `@` 触发文件提及自动补全，引用项目中的文件
- **/** — 输入 `/` 触发命令/技能自动补全

### 内置命令

| 命令 | 功能 |
|------|------|
| `/help` | 显示帮助信息 |
| `/clear` | 清空当前对话 |
| `/compact` | 压缩对话上下文 |
| `/cost` | 显示 token 用量 |
| `/doctor` | 检查系统健康状态 |
| `/init` | 初始化 CLAUDE.md |
| `/review` | 开始代码审查 |
| `/terminal-setup` | 配置终端 |

### 权限审批

当 Claude 需要执行文件操作或命令时，会弹出权限请求对话框：

- **Allow** — 允许本次操作
- **Allow Session** — 允许本次会话中的同类操作
- **Deny** — 拒绝

### Token 用量

每条 AI 回复底部显示 token 消耗：
- 输入/输出 token 数
- 缓存读取/创建 token 数
- 预估费用（USD）

---

## 4. 项目与文件管理

### 设置工作目录

1. 点击输入框左下角的文件夹图标
2. 浏览选择项目目录
3. 右侧面板自动展示该目录的文件树

每个聊天会话绑定独立的工作目录，Claude 在该目录下执行文件操作。

### 文件树

- 右侧面板展示目录结构（最深 5 层）
- 支持搜索过滤文件名
- 点击文件可预览内容（带语法高亮）

---

## 5. 技能（Skills）系统

技能是可复用的提示词模板，以 `/技能名` 的方式调用。

### 技能存放位置

| 范围 | 路径 |
|------|------|
| 全局 | `~/.claude/commands/` |
| 项目 | `.claude/commands/` |
| 已安装 | `~/.agents/skills/` |

### 管理技能

进入 **扩展** 页面 > **Skills** 标签：

- **创建**：点击"新建"，填写名称和提示词内容
- **编辑**：点击已有技能进行修改
- **删除**：点击删除按钮
- **搜索**：在列表顶部搜索框过滤

### 技能文件格式

```markdown
# 技能描述标题

这里是技能的提示词内容...
Claude 会按照这些指令执行任务。
```

在聊天输入框中输入 `/` 即可看到所有可用技能并选择调用。

---

## 6. MCP 服务器

MCP（Model Context Protocol）允许 Claude 连接外部工具和数据源。

### 管理 MCP 服务器

进入 **扩展** 页面 > **MCP Servers** 标签：

1. 点击 **添加** 按钮
2. 填写配置：
   - **名称**：服务器标识
   - **命令**：启动命令（如 `npx`）
   - **参数**：命令参数数组
   - **环境变量**：额外环境变量
   - **传输类型**：`stdio` / `sse` / `http`
3. 保存后自动写入 `~/.claude/settings.json`

### 示例配置

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/dir"]
    }
  }
}
```

---

## 7. 设置

进入 **设置** 页面，包含两个编辑模式：

### 可视化编辑器

- 权限配置（`permissions`）
- 环境变量（`env`）
- 其他自定义字段

### JSON 编辑器

直接编辑 `~/.claude/settings.json` 的原始 JSON，适合高级用户。

### API 配置

- **API Base URL**：自定义 API 端点（留空使用 Anthropic 默认）
- **API Token**：设置 `ANTHROPIC_AUTH_TOKEN`

---

## 8. 主题

点击左侧导航栏底部的太阳/月亮图标切换：

- **亮色主题**
- **暗色主题**

偏好自动保存。

---

## 9. 数据存储

| 数据 | 位置 |
|------|------|
| 聊天数据库 | `~/.codepilot/codepilot.db` |
| Claude 设置 | `~/.claude/settings.json` |
| 全局技能 | `~/.claude/commands/` |
| MCP 服务器配置 | `~/.claude/settings.json` |

开发模式下可通过 `CLAUDE_GUI_DATA_DIR` 环境变量自定义数据目录。

---

## 10. 常见问题

### Claude CLI 未找到

确保已安装 Claude Code CLI 并完成登录：

```bash
npm install -g @anthropic-ai/claude-code
claude login
```

### 原生模块报错（better-sqlite3）

Windows 构建后运行 `npm rebuild better-sqlite3` 恢复本地开发环境。

### 端口冲突

桌面应用会自动寻找可用端口（3001-65535），通常无需手动干预。
