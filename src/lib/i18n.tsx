"use client";

import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";

export type Locale = "en" | "zh";

// ==========================================
// Translation dictionary
// ==========================================

const T = {
  // --- Nav ---
  "nav.newChat":        { en: "New Chat",      zh: "新对话" },
  "nav.chats":          { en: "Chats",         zh: "对话" },
  "nav.dashboard":      { en: "Dashboard",     zh: "面板" },
  "nav.extensions":     { en: "Extensions",    zh: "扩展" },
  "nav.settings":       { en: "Settings",      zh: "设置" },
  "nav.toggleTheme":    { en: "Toggle theme",  zh: "切换主题" },
  "nav.lightMode":      { en: "Light mode",    zh: "浅色模式" },
  "nav.darkMode":       { en: "Dark mode",     zh: "深色模式" },
  "nav.language":       { en: "中文",           zh: "EN" },

  // --- Chat list ---
  "chatList.title":         { en: "Chats",                  zh: "对话列表" },
  "chatList.search":        { en: "Search chats...",        zh: "搜索对话…" },
  "chatList.noMatch":       { en: "No matching chats",      zh: "没有匹配的对话" },
  "chatList.empty":         { en: "No conversations yet",   zh: "还没有对话" },
  "chatList.delete":        { en: "Delete",                 zh: "删除" },
  "chatList.deleteConfirm": { en: "Delete this conversation?", zh: "确定删除这个对话？" },
  "chatList.justNow":       { en: "just now",    zh: "刚刚" },
  "chatList.mAgo":          { en: "m ago",       zh: "分钟前" },
  "chatList.hAgo":          { en: "h ago",       zh: "小时前" },
  "chatList.dAgo":          { en: "d ago",       zh: "天前" },
  "chatList.today":         { en: "Today",       zh: "今天" },
  "chatList.yesterday":     { en: "Yesterday",   zh: "昨天" },
  "chatList.last7Days":     { en: "Last 7 Days", zh: "近 7 天" },
  "chatList.older":         { en: "Older",       zh: "更早" },

  // --- Chat view ---
  "chat.newConversation":    { en: "New Conversation",    zh: "新对话" },
  "chat.sessionNotFound":    { en: "Session not found",   zh: "会话不存在" },
  "chat.failedLoadMessages": { en: "Failed to load messages", zh: "加载消息失败" },
  "chat.startNew":           { en: "Start a new chat",    zh: "开始新对话" },
  "chat.failedSend":         { en: "Failed to send message", zh: "发送消息失败" },
  "chat.noResponse":         { en: "No response stream",  zh: "无响应流" },
  "chat.stopped":            { en: "*(generation stopped)*", zh: "*(已停止生成)*" },
  "chat.unknownError":       { en: "Unknown error",       zh: "未知错误" },
  "chat.emptyTitle":         { en: "Claude Chat",         zh: "Claude 对话" },
  "chat.emptyDesc":          { en: "Start a conversation with Claude. Ask questions, get help with code, or explore ideas.", zh: "开始与 Claude 对话。提问、获取代码帮助、探索想法。" },

  // --- Message input ---
  "input.placeholder":     { en: "Message Claude...",  zh: "输入消息…" },
  "input.selectFolder":    { en: "Select project folder", zh: "选择项目文件夹" },
  "input.folder":          { en: "Folder",             zh: "文件夹" },
  "input.files":           { en: "Files",              zh: "文件" },
  "input.commands":        { en: "Commands",           zh: "命令" },
  "input.builtIn":         { en: "Built-in",           zh: "内置" },

  // --- Modes ---
  "mode.code":        { en: "Code",  zh: "代码" },
  "mode.plan":        { en: "Plan",  zh: "计划" },
  "mode.ask":         { en: "Ask",   zh: "问答" },
  "mode.codeDesc":    { en: "Read, write files & run commands", zh: "读写文件、执行命令" },
  "mode.planDesc":    { en: "Analyze & plan without executing", zh: "分析和规划，不执行操作" },
  "mode.askDesc":     { en: "Answer questions only",            zh: "仅回答问题" },

  // --- Commands ---
  "cmd.help":           { en: "Show help information",        zh: "显示帮助信息" },
  "cmd.clear":          { en: "Clear conversation",           zh: "清除对话" },
  "cmd.compact":        { en: "Compress conversation context", zh: "压缩对话上下文" },
  "cmd.cost":           { en: "Show token usage",             zh: "显示 Token 用量" },
  "cmd.doctor":         { en: "Check system health",          zh: "检查系统状态" },
  "cmd.init":           { en: "Initialize CLAUDE.md",         zh: "初始化 CLAUDE.md" },
  "cmd.review":         { en: "Code review",                  zh: "代码审查" },
  "cmd.terminalSetup":  { en: "Terminal configuration",       zh: "终端配置" },

  // --- Message item ---
  "msg.copy":    { en: "Copy",   zh: "复制" },
  "msg.tokens":  { en: "tokens", zh: "tokens" },
  "msg.in":      { en: "In",     zh: "输入" },
  "msg.out":     { en: "Out",    zh: "输出" },
  "msg.cache":   { en: "Cache",  zh: "缓存" },

  // --- Streaming ---
  "stream.thinking":       { en: "Thinking",           zh: "思考中" },
  "stream.thinkingDots":   { en: "Thinking...",        zh: "思考中…" },
  "stream.running":        { en: "Running",            zh: "正在运行" },
  "stream.deny":           { en: "Deny",               zh: "拒绝" },
  "stream.allowOnce":      { en: "Allow Once",         zh: "允许一次" },
  "stream.allowSession":   { en: "Allow for Session",  zh: "本次会话允许" },
  "stream.allowed":        { en: "Allowed",            zh: "已允许" },
  "stream.denied":         { en: "Denied",             zh: "已拒绝" },

  // --- Right panel ---
  "panel.untitled":   { en: "Untitled Chat",  zh: "未命名对话" },
  "panel.openPanel":  { en: "Open panel",     zh: "打开面板" },
  "panel.chatInfo":   { en: "Chat Info",      zh: "对话信息" },
  "panel.closePanel": { en: "Close panel",    zh: "关闭面板" },
  "panel.name":       { en: "Name",           zh: "名称" },
  "panel.files":      { en: "Files",          zh: "文件" },

  // --- Folder picker ---
  "folder.selectTitle":  { en: "Select Project Folder", zh: "选择项目文件夹" },
  "folder.go":           { en: "Go",                    zh: "跳转" },
  "folder.loading":      { en: "Loading...",             zh: "加载中…" },
  "folder.noSubdirs":    { en: "No subdirectories",     zh: "没有子目录" },
  "folder.cancel":       { en: "Cancel",                zh: "取消" },
  "folder.select":       { en: "Select This Folder",    zh: "选择此文件夹" },

  // --- File tree ---
  "fileTree.noDir":      { en: "No directory selected",  zh: "未选择目录" },
  "fileTree.refresh":    { en: "Refresh",                zh: "刷新" },
  "fileTree.filter":     { en: "Filter files...",        zh: "过滤文件…" },
  "fileTree.noFiles":    { en: "No files found",         zh: "未找到文件" },
  "fileTree.selectDir":  { en: "Select a project folder to view files", zh: "选择项目文件夹查看文件" },

  // --- File preview ---
  "filePreview.failed":   { en: "Failed to load file",  zh: "加载文件失败" },
  "filePreview.back":     { en: "Back to file tree",    zh: "返回文件树" },
  "filePreview.copyPath": { en: "Copy path",            zh: "复制路径" },
  "filePreview.lines":    { en: "lines",                zh: "行" },

  // --- Connection status ---
  "conn.checking":       { en: "Checking",       zh: "检查中" },
  "conn.connected":      { en: "Connected",      zh: "已连接" },
  "conn.disconnected":   { en: "Disconnected",   zh: "未连接" },
  "conn.titleOk":        { en: "Claude Code Connected",     zh: "Claude Code 已连接" },
  "conn.titleFail":      { en: "Claude Code Not Connected", zh: "Claude Code 未连接" },
  "conn.descOk":         { en: "Claude Code CLI is running and ready.", zh: "Claude Code CLI 已运行就绪。" },
  "conn.descFail":       { en: "Claude Code CLI is required to use this application.", zh: "本应用需要安装 Claude Code CLI。" },
  "conn.active":         { en: "Active",         zh: "活跃" },
  "conn.notDetected":    { en: "Not detected",   zh: "未检测到" },
  "conn.step1":          { en: "1. Install Claude Code", zh: "1. 安装 Claude Code" },
  "conn.step2":          { en: "2. Authenticate",        zh: "2. 登录认证" },
  "conn.step3":          { en: "3. Verify Installation",  zh: "3. 验证安装" },

  // --- Settings ---
  "settings.title":       { en: "Settings",     zh: "设置" },
  "settings.desc":        { en: "Manage CodePilot and Claude CLI settings", zh: "管理 CodePilot 和 Claude CLI 设置" },
  "settings.apiConfig":   { en: "API Configuration", zh: "API 配置" },
  "settings.apiDesc":     { en: "Optional. Configure a custom Anthropic-compatible API for Claude Code. Leave empty to use the default authentication (claude login / shell environment).", zh: "可选。配置自定义 Anthropic 兼容 API。留空则使用默认认证方式（claude login / 环境变量）。" },
  "settings.apiBaseUrl":  { en: "API Base URL",  zh: "API 基础 URL" },
  "settings.apiToken":    { en: "API Token (ANTHROPIC_AUTH_TOKEN)", zh: "API Token (ANTHROPIC_AUTH_TOKEN)" },
  "settings.permissions": { en: "Permissions",   zh: "权限" },
  "settings.permDesc":    { en: "Configure permission settings for Claude CLI", zh: "配置 Claude CLI 权限设置" },
  "settings.envVars":     { en: "Environment Variables", zh: "环境变量" },
  "settings.envDesc":     { en: "Environment variables passed to Claude", zh: "传递给 Claude 的环境变量" },
  "settings.visualEditor": { en: "Visual Editor", zh: "可视编辑器" },
  "settings.jsonEditor":   { en: "JSON Editor",   zh: "JSON 编辑器" },
  "settings.loading":      { en: "Loading settings...", zh: "加载设置中…" },
  "settings.confirmTitle":  { en: "Confirm Save",  zh: "确认保存" },
  "settings.confirmDesc":   { en: "This will overwrite your current ~/.claude/settings.json file. Are you sure you want to continue?", zh: "这将覆盖当前 ~/.claude/settings.json 文件。确定要继续吗？" },
  "settings.enabled":       { en: "Enabled",  zh: "已启用" },
  "settings.disabled":      { en: "Disabled", zh: "已禁用" },
  "settings.invalidJson":   { en: "Invalid JSON format", zh: "无效的 JSON 格式" },
  "settings.cantFormat":    { en: "Cannot format: invalid JSON", zh: "无法格式化：无效 JSON" },
  "settings.savedOk":       { en: "Settings saved successfully", zh: "设置保存成功" },

  // --- Extensions ---
  "ext.title":    { en: "Extensions",   zh: "扩展" },
  "ext.skills":   { en: "Skills",       zh: "技能" },
  "ext.mcp":      { en: "MCP Servers",  zh: "MCP 服务" },

  // --- Skills ---
  "skills.loading":    { en: "Loading skills...",    zh: "加载技能…" },
  "skills.title":      { en: "Skills",              zh: "技能" },
  "skills.new":        { en: "New Skill",           zh: "新建技能" },
  "skills.search":     { en: "Search skills...",    zh: "搜索技能…" },
  "skills.project":    { en: "Project",             zh: "项目" },
  "skills.global":     { en: "Global",              zh: "全局" },
  "skills.installed":  { en: "Installed",           zh: "已安装" },
  "skills.plugins":    { en: "Plugins",             zh: "插件" },
  "skills.noMatch":    { en: "No skills match your search", zh: "没有匹配的技能" },
  "skills.empty":      { en: "No skills yet",       zh: "还没有技能" },
  "skills.createOne":  { en: "Create one",          zh: "创建一个" },
  "skills.noSelected": { en: "No skill selected",   zh: "未选择技能" },
  "skills.selectHint": { en: "Select a skill from the list or create a new one", zh: "从列表选择一个技能或创建新技能" },

  // --- Create skill dialog ---
  "createSkill.title":      { en: "Create New Skill",  zh: "创建新技能" },
  "createSkill.desc":       { en: "Create a new slash command skill. It will be saved as a .md file.", zh: "创建新的斜杠命令技能，将保存为 .md 文件。" },
  "createSkill.name":       { en: "Name",       zh: "名称" },
  "createSkill.scope":      { en: "Scope",      zh: "作用域" },
  "createSkill.template":   { en: "Template",   zh: "模板" },
  "createSkill.blank":      { en: "Blank",      zh: "空白" },
  "createSkill.commitHelper": { en: "Commit Helper",  zh: "提交助手" },
  "createSkill.codeReviewer": { en: "Code Reviewer",  zh: "代码审查" },
  "createSkill.projectScope": { en: "Saved in .claude/commands/ (this project only)", zh: "保存在 .claude/commands/（仅此项目）" },
  "createSkill.globalScope":  { en: "Saved in ~/.claude/commands/ (available everywhere)", zh: "保存在 ~/.claude/commands/（全局可用）" },
  "createSkill.nameRequired": { en: "Name is required", zh: "名称不能为空" },
  "createSkill.nameInvalid":  { en: "Name can only contain letters, numbers, hyphens, and underscores", zh: "名称只能包含字母、数字、连字符和下划线" },
  "createSkill.failed":       { en: "Failed to create skill", zh: "创建技能失败" },
  "createSkill.create":       { en: "Create Skill", zh: "创建技能" },

  // --- Skill editor ---
  "skillEditor.unsaved":  { en: "Unsaved changes", zh: "未保存的更改" },
  "skillEditor.edit":     { en: "Edit",    zh: "编辑" },
  "skillEditor.preview":  { en: "Preview", zh: "预览" },
  "skillEditor.split":    { en: "Split",   zh: "分屏" },
  "skillEditor.saving":   { en: "Saving",  zh: "保存中" },
  "skillEditor.saved":    { en: "Saved",   zh: "已保存" },
  "skillEditor.placeholder": { en: "Write your skill prompt in Markdown...", zh: "用 Markdown 编写技能提示…" },

  // --- MCP ---
  "mcp.title":       { en: "MCP Servers", zh: "MCP 服务" },
  "mcp.desc":        { en: "Configure Model Context Protocol servers for Claude", zh: "为 Claude 配置 MCP 服务" },
  "mcp.add":         { en: "Add Server",  zh: "添加服务" },
  "mcp.failedApi":   { en: "Failed to connect to API", zh: "连接 API 失败" },
  "mcp.servers":     { en: "Servers",     zh: "服务列表" },
  "mcp.jsonConfig":  { en: "JSON Config", zh: "JSON 配置" },
  "mcp.loading":     { en: "Loading MCP servers...",   zh: "加载 MCP 服务…" },
  "mcp.configLabel": { en: "MCP Server Configuration", zh: "MCP 服务配置" },
  "mcp.empty":       { en: "No MCP servers configured", zh: "未配置 MCP 服务" },
  "mcp.emptyDesc":   { en: "Add an MCP server to extend Claude's capabilities", zh: "添加 MCP 服务以扩展 Claude 的能力" },
  "mcp.configured":  { en: "Configured",  zh: "已配置" },
  "mcp.arguments":   { en: "Arguments:",  zh: "参数：" },
  "mcp.environment": { en: "Environment:", zh: "环境变量：" },

  // --- MCP editor ---
  "mcpEdit.editTitle":   { en: "Edit MCP Server",  zh: "编辑 MCP 服务" },
  "mcpEdit.addTitle":    { en: "Add MCP Server",   zh: "添加 MCP 服务" },
  "mcpEdit.serverName":  { en: "Server Name",      zh: "服务名称" },
  "mcpEdit.editMode":    { en: "Edit Mode:",       zh: "编辑模式：" },
  "mcpEdit.form":        { en: "Form",             zh: "表单" },
  "mcpEdit.json":        { en: "JSON",             zh: "JSON" },
  "mcpEdit.serverConfig": { en: "Server Configuration (JSON)", zh: "服务配置（JSON）" },
  "mcpEdit.serverType":  { en: "Server Type",      zh: "服务类型" },
  "mcpEdit.command":     { en: "Command",          zh: "命令" },
  "mcpEdit.argsLabel":   { en: "Arguments (one per line)", zh: "参数（每行一个）" },
  "mcpEdit.url":         { en: "URL",              zh: "URL" },
  "mcpEdit.headers":     { en: "Headers (JSON)",   zh: "Headers（JSON）" },
  "mcpEdit.envVars":     { en: "Environment Variables (JSON)", zh: "环境变量（JSON）" },
  "mcpEdit.saveChanges": { en: "Save Changes",     zh: "保存更改" },

  // --- Dashboard ---
  "dash.title":       { en: "Usage Dashboard",  zh: "用量面板" },
  "dash.subtitle":    { en: "All Claude Code usage across projects", zh: "所有 Claude Code 项目的用量统计" },
  "dash.totalCost":   { en: "Total Cost",       zh: "总花费" },
  "dash.totalTokens":  { en: "Total Tokens",    zh: "总 Tokens" },
  "dash.sessions":     { en: "Sessions",        zh: "会话数" },
  "dash.avgPerSession": { en: "Avg / Session",  zh: "每会话均价" },
  "dash.usd":          { en: "USD",             zh: "美元" },
  "dash.inputOutput":  { en: "input + output",  zh: "输入 + 输出" },
  "dash.conversations": { en: "conversations",  zh: "个会话" },
  "dash.perConversation": { en: "per conversation", zh: "每次对话" },
  "dash.dailyCost":    { en: "Daily Cost (Last 30 Days)", zh: "每日花费（近 30 天）" },
  "dash.tokenBreakdown": { en: "Token Breakdown",  zh: "Token 构成" },
  "dash.costByProject":  { en: "Cost by Project",  zh: "按项目花费" },
  "dash.costByModel":    { en: "Cost by Model",    zh: "按模型花费" },
  "dash.topSessions":    { en: "Top Sessions by Cost", zh: "花费最高的会话" },
  "dash.input":     { en: "Input",        zh: "输入" },
  "dash.output":    { en: "Output",       zh: "输出" },
  "dash.cacheRead": { en: "Cache Read",   zh: "缓存读取" },
  "dash.cacheWrite": { en: "Cache Write", zh: "缓存写入" },
  "dash.session":   { en: "Session",      zh: "会话" },
  "dash.cost":      { en: "Cost",         zh: "花费" },
  "dash.tokens":    { en: "Tokens",       zh: "Tokens" },
  "dash.messages":  { en: "Msgs",         zh: "消息" },
  "dash.requests":  { en: "Requests",     zh: "请求数" },

  // --- Common ---
  "common.save":         { en: "Save",          zh: "保存" },
  "common.cancel":       { en: "Cancel",        zh: "取消" },
  "common.delete":       { en: "Delete",        zh: "删除" },
  "common.reset":        { en: "Reset",         zh: "重置" },
  "common.refresh":      { en: "Refresh",       zh: "刷新" },
  "common.retry":        { en: "Retry",         zh: "重试" },
  "common.format":       { en: "Format",        zh: "格式化" },
  "common.saving":       { en: "Saving...",      zh: "保存中…" },
  "common.loading":      { en: "Loading...",     zh: "加载中…" },
  "common.noData":       { en: "No data yet",   zh: "暂无数据" },
  "common.failedLoad":   { en: "Failed to load", zh: "加载失败" },
  "common.saveChanges":  { en: "Save Changes",  zh: "保存更改" },
  "common.saveApiConfig": { en: "Save API Config", zh: "保存 API 配置" },
  "common.saved":        { en: "Saved",          zh: "已保存" },
  "common.failedSave":   { en: "Failed to save", zh: "保存失败" },
  "common.invalidJson":  { en: "Invalid JSON",   zh: "无效 JSON" },
} as const;

export type TranslationKey = keyof typeof T;

// ==========================================
// Context & Provider
// ==========================================

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("codepilot-locale");
      if (saved === "en" || saved === "zh") return saved;
    }
    return "en";
  });

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") {
      localStorage.setItem("codepilot-locale", l);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      const entry = T[key];
      return entry ? entry[locale] : key;
    },
    [locale],
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
