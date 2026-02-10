/**
 * Claude Code 全局 Usage 数据采集
 * 扫描 ~/.claude/projects/ 下所有 JSONL 文件，解析 token 用量并计算费用
 */
import fs from 'fs';
import path from 'path';
import os from 'os';
import { type UsageStats, type UsageOverview, type DailyStat, type SessionStat, type TokenBreakdown } from './db';

// ==========================================
// 模型定价表 ($/百万 token)
// ==========================================

interface ModelPricing {
  input: number;
  output: number;
  cacheWrite: number;
  cacheRead: number;
}

// 按基础模型名匹配，去掉日期后缀后查找
const MODEL_PRICING: Record<string, ModelPricing> = {
  // Claude 4.x / Opus
  'claude-opus-4-6':       { input: 15,   output: 75,  cacheWrite: 18.75, cacheRead: 1.5 },
  'claude-opus-4-5':       { input: 15,   output: 75,  cacheWrite: 18.75, cacheRead: 1.5 },
  // Claude 4.x / Sonnet
  'claude-sonnet-4-5':     { input: 3,    output: 15,  cacheWrite: 3.75,  cacheRead: 0.3 },
  'claude-sonnet-4':       { input: 3,    output: 15,  cacheWrite: 3.75,  cacheRead: 0.3 },
  // Claude 4.x / Haiku
  'claude-haiku-4-5':      { input: 0.8,  output: 4,   cacheWrite: 1.0,   cacheRead: 0.08 },
  // Claude 3.x
  'claude-3-7-sonnet':     { input: 3,    output: 15,  cacheWrite: 3.75,  cacheRead: 0.3 },
  'claude-3-5-sonnet':     { input: 3,    output: 15,  cacheWrite: 3.75,  cacheRead: 0.3 },
  'claude-3-5-haiku':      { input: 0.8,  output: 4,   cacheWrite: 1.0,   cacheRead: 0.08 },
  'claude-3-opus':         { input: 15,   output: 75,  cacheWrite: 18.75, cacheRead: 1.5 },
  'claude-3-haiku':        { input: 0.25, output: 1.25, cacheWrite: 0.3,  cacheRead: 0.03 },
};

// 默认定价 (Sonnet 级别)
const DEFAULT_PRICING: ModelPricing = { input: 3, output: 15, cacheWrite: 3.75, cacheRead: 0.3 };

/** 去掉日期后缀: claude-sonnet-4-5-20250929 → claude-sonnet-4-5 */
function stripDateSuffix(model: string): string {
  return model.replace(/-\d{8}$/, '');
}

function getPricing(model: string): ModelPricing {
  // 精确匹配
  if (MODEL_PRICING[model]) return MODEL_PRICING[model];
  // 去掉日期后缀再匹配
  const stripped = stripDateSuffix(model);
  if (MODEL_PRICING[stripped]) return MODEL_PRICING[stripped];
  // 模糊匹配: 检查 model 是否包含某个已知 key
  const lower = model.toLowerCase();
  for (const [key, pricing] of Object.entries(MODEL_PRICING)) {
    if (lower.includes(key)) return pricing;
  }
  return DEFAULT_PRICING;
}

function calculateCost(
  inputTokens: number,
  outputTokens: number,
  cacheCreation: number,
  cacheRead: number,
  pricing: ModelPricing,
): number {
  return (
    (inputTokens * pricing.input +
      outputTokens * pricing.output +
      cacheCreation * pricing.cacheWrite +
      cacheRead * pricing.cacheRead) /
    1_000_000
  );
}

// ==========================================
// JSONL 解析
// ==========================================

interface ParsedEntry {
  sessionId: string;
  project: string;
  model: string;
  timestamp: string; // ISO
  inputTokens: number;
  outputTokens: number;
  cacheCreation: number;
  cacheRead: number;
  cost: number;
  messageId?: string;
  firstUserMessage?: string;
}

function getClaudeProjectsDir(): string[] {
  const home = os.homedir();
  const dirs: string[] = [];

  // 环境变量自定义路径
  const envDir = process.env.CLAUDE_CONFIG_DIR;
  if (envDir) {
    for (const d of envDir.split(',')) {
      const p = path.join(d.trim(), 'projects');
      if (fs.existsSync(p)) dirs.push(p);
    }
  }

  // 标准路径
  const candidates = [
    path.join(home, '.claude', 'projects'),
    path.join(home, '.config', 'claude', 'projects'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p) && !dirs.includes(p)) dirs.push(p);
  }

  return dirs;
}

function parseProjectName(rawName: string): string {
  // "D--codepilot" → "codepilot", "C--Users-Administrator" → "Users-Administrator"
  const match = rawName.match(/^[A-Za-z]--(.+)$/);
  if (match) {
    // 取最后一段有意义的名称
    const parts = match[1].split('-');
    // 如果只有一段，直接返回
    if (parts.length <= 2) return match[1];
    // 返回最后一个部分（通常是项目名）
    return parts[parts.length - 1] || match[1];
  }
  return rawName;
}

function findAllJsonlFiles(projectsDir: string): { filePath: string; project: string }[] {
  const results: { filePath: string; project: string }[] = [];

  let projectDirs: string[];
  try {
    projectDirs = fs.readdirSync(projectsDir).filter((name) => {
      const fullPath = path.join(projectsDir, name);
      return fs.statSync(fullPath).isDirectory();
    });
  } catch {
    return results;
  }

  for (const projectDir of projectDirs) {
    const projectPath = path.join(projectsDir, projectDir);
    collectJsonlFiles(projectPath, projectDir, results);
  }

  return results;
}

function collectJsonlFiles(
  dir: string,
  project: string,
  results: { filePath: string; project: string }[],
): void {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // 递归进子目录 (subagents 等)
      collectJsonlFiles(fullPath, project, results);
    } else if (entry.name.endsWith('.jsonl')) {
      results.push({ filePath: fullPath, project });
    }
  }
}

function parseJsonlFile(
  filePath: string,
  project: string,
): ParsedEntry[] {
  const entries: ParsedEntry[] = [];
  let content: string;
  try {
    content = fs.readFileSync(filePath, 'utf8');
  } catch {
    return entries;
  }

  const lines = content.split('\n');
  let firstUserMsg = '';
  const sessionId = path.basename(filePath, '.jsonl');

  for (const line of lines) {
    if (!line.trim()) continue;

    let obj: Record<string, unknown>;
    try {
      obj = JSON.parse(line);
    } catch {
      continue;
    }

    // 提取第一条用户消息作为会话标题
    if (obj.type === 'user' && !firstUserMsg) {
      const msg = obj.message as { content?: string } | undefined;
      if (msg?.content) {
        firstUserMsg = typeof msg.content === 'string'
          ? msg.content.slice(0, 100)
          : '';
      }
    }

    // 只处理包含 usage 的 assistant 消息
    if (obj.type !== 'assistant') continue;
    const message = obj.message as Record<string, unknown> | undefined;
    if (!message?.usage) continue;

    const usage = message.usage as Record<string, number>;
    const inputTokens = usage.input_tokens || 0;
    const outputTokens = usage.output_tokens || 0;
    const cacheCreation = usage.cache_creation_input_tokens || 0;
    const cacheReadTokens = usage.cache_read_input_tokens || 0;
    const model = (message.model as string) || 'unknown';

    const pricing = getPricing(model);
    const cost = calculateCost(inputTokens, outputTokens, cacheCreation, cacheReadTokens, pricing);

    entries.push({
      sessionId: (obj.sessionId as string) || sessionId,
      project,
      model,
      timestamp: (obj.timestamp as string) || '',
      inputTokens,
      outputTokens,
      cacheCreation,
      cacheRead: cacheReadTokens,
      cost,
      messageId: message.id as string | undefined,
      firstUserMessage: firstUserMsg,
    });
  }

  // 回填 firstUserMessage
  if (firstUserMsg) {
    for (const e of entries) {
      if (!e.firstUserMessage) e.firstUserMessage = firstUserMsg;
    }
  }

  return entries;
}

// ==========================================
// 聚合统计
// ==========================================

export function getGlobalUsageStats(): UsageStats & { byProject: ProjectStat[]; byModel: ModelStat[] } {
  const projectsDirs = getClaudeProjectsDir();
  const allEntries: ParsedEntry[] = [];
  const seenIds = new Set<string>();

  for (const dir of projectsDirs) {
    const files = findAllJsonlFiles(dir);
    for (const { filePath, project } of files) {
      const entries = parseJsonlFile(filePath, project);
      for (const entry of entries) {
        // 去重
        const key = entry.messageId ? `${entry.messageId}:${entry.sessionId}` : null;
        if (key && seenIds.has(key)) continue;
        if (key) seenIds.add(key);
        allEntries.push(entry);
      }
    }
  }

  // Overview
  let totalCost = 0;
  let totalInput = 0;
  let totalOutput = 0;
  let totalCacheRead = 0;
  let totalCacheCreation = 0;
  const sessionSet = new Set<string>();

  for (const e of allEntries) {
    totalCost += e.cost;
    totalInput += e.inputTokens;
    totalOutput += e.outputTokens;
    totalCacheRead += e.cacheRead;
    totalCacheCreation += e.cacheCreation;
    sessionSet.add(e.sessionId);
  }

  const totalTokens = totalInput + totalOutput;
  const totalSessions = sessionSet.size;
  const avgCostPerSession = totalSessions > 0 ? totalCost / totalSessions : 0;

  const overview: UsageOverview = {
    totalCost: round4(totalCost),
    totalTokens,
    totalSessions,
    avgCostPerSession: round4(avgCostPerSession),
  };

  // Daily (last 30 days)
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const dailyMap = new Map<string, { cost: number; tokens: number; sessions: Set<string> }>();

  for (const e of allEntries) {
    if (!e.timestamp) continue;
    const ts = new Date(e.timestamp);
    if (ts < thirtyDaysAgo) continue;
    const dateKey = e.timestamp.slice(0, 10); // YYYY-MM-DD

    const existing = dailyMap.get(dateKey) || { cost: 0, tokens: 0, sessions: new Set<string>() };
    existing.cost += e.cost;
    existing.tokens += e.inputTokens + e.outputTokens;
    existing.sessions.add(e.sessionId);
    dailyMap.set(dateKey, existing);
  }

  const daily: DailyStat[] = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date,
      cost: round4(data.cost),
      tokens: data.tokens,
      sessions: data.sessions.size,
    }));

  // Top sessions by cost
  const sessionStats = new Map<string, {
    cost: number; tokens: number; count: number;
    project: string; title: string; date: string;
  }>();

  for (const e of allEntries) {
    const existing = sessionStats.get(e.sessionId) || {
      cost: 0, tokens: 0, count: 0,
      project: parseProjectName(e.project),
      title: e.firstUserMessage || e.sessionId.slice(0, 8),
      date: e.timestamp,
    };
    existing.cost += e.cost;
    existing.tokens += e.inputTokens + e.outputTokens;
    existing.count += 1;
    if (!existing.date && e.timestamp) existing.date = e.timestamp;
    sessionStats.set(e.sessionId, existing);
  }

  const topSessions: SessionStat[] = Array.from(sessionStats.entries())
    .sort((a, b) => b[1].cost - a[1].cost)
    .slice(0, 20)
    .map(([id, s]) => ({
      id,
      title: s.title,
      project_name: s.project,
      cost: round4(s.cost),
      tokens: s.tokens,
      messageCount: s.count,
      date: s.date,
    }));

  // Token breakdown
  const tokenBreakdown: TokenBreakdown = {
    input: totalInput,
    output: totalOutput,
    cacheRead: totalCacheRead,
    cacheCreation: totalCacheCreation,
  };

  // By project
  const projectMap = new Map<string, { cost: number; tokens: number; sessions: Set<string> }>();
  for (const e of allEntries) {
    const pName = parseProjectName(e.project);
    const existing = projectMap.get(pName) || { cost: 0, tokens: 0, sessions: new Set<string>() };
    existing.cost += e.cost;
    existing.tokens += e.inputTokens + e.outputTokens;
    existing.sessions.add(e.sessionId);
    projectMap.set(pName, existing);
  }

  const byProject: ProjectStat[] = Array.from(projectMap.entries())
    .sort((a, b) => b[1].cost - a[1].cost)
    .map(([name, data]) => ({
      name,
      cost: round4(data.cost),
      tokens: data.tokens,
      sessions: data.sessions.size,
    }));

  // By model
  const modelMap = new Map<string, { cost: number; tokens: number; count: number }>();
  for (const e of allEntries) {
    const existing = modelMap.get(e.model) || { cost: 0, tokens: 0, count: 0 };
    existing.cost += e.cost;
    existing.tokens += e.inputTokens + e.outputTokens;
    existing.count += 1;
    modelMap.set(e.model, existing);
  }

  const byModel: ModelStat[] = Array.from(modelMap.entries())
    .sort((a, b) => b[1].cost - a[1].cost)
    .map(([model, data]) => ({
      model,
      cost: round4(data.cost),
      tokens: data.tokens,
      count: data.count,
    }));

  return { overview, daily, topSessions, tokenBreakdown, byProject, byModel };
}

export interface ProjectStat {
  name: string;
  cost: number;
  tokens: number;
  sessions: number;
}

export interface ModelStat {
  model: string;
  cost: number;
  tokens: number;
  count: number;
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}
