import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { writeJsonFileAtomically } from "openclaw/plugin-sdk/compat";
import { B as resolvePluginProviders, Dt as openExternalUrl } from "/home/administratoradmin/.npm-global/lib/node_modules/openclaw/dist/reply-Bm8VrLQh.js";
import {
  At as setTogetherApiKey,
  Ct as setMoonshotApiKey,
  Dt as setOpenrouterApiKey,
  Et as setOpencodeZenApiKey,
  Ft as setXiaomiApiKey,
  It as setZaiApiKey,
  Lt as writeOAuthCredentials,
  Mt as setVercelAiGatewayApiKey,
  Nt as setVolcengineApiKey,
  Ot as setQianfanApiKey,
  Pt as setXaiApiKey,
  St as setModelStudioApiKey,
  Tt as setOpencodeGoApiKey,
  _t as setKilocodeApiKey,
  bt as setMinimaxApiKey,
  ft as setAnthropicApiKey,
  gt as setHuggingfaceApiKey,
  ht as setGeminiApiKey,
  jt as setVeniceApiKey,
  kt as setSyntheticApiKey,
  n as mergeConfigPatch,
  s as createVpsAwareOAuthHandlers,
  pt as setByteplusApiKey,
  vt as setKimiCodingApiKey,
  wt as setOpenaiApiKey,
  xt as setMistralApiKey,
  y as applyAuthProfileConfig,
} from "/home/administratoradmin/.npm-global/lib/node_modules/openclaw/dist/provider-auth-helpers-lh_URocm.js";
import { t as PROVIDER_ENV_VARS } from "/home/administratoradmin/.npm-global/lib/node_modules/openclaw/dist/provider-env-vars-LOwkO_0R.js";
import { t as loginOpenAICodexOAuth } from "/home/administratoradmin/.npm-global/lib/node_modules/openclaw/dist/openai-codex-oauth-CY8MnRgc.js";

const PLUGIN_ID = "aa-local-agent-manager";
const PLUGIN_ROUTE = `/plugins/${PLUGIN_ID}`;
const CLI_PATH = "/home/administratoradmin/.npm-global/bin/openclaw";
const STATE_DIR = process.env.OPENCLAW_STATE_DIR || "/home/administratoradmin/.openclaw";
const CONFIG_PATH = path.join(STATE_DIR, "openclaw.json");
const BOARD_CONFIG_PATH = path.join(STATE_DIR, `${PLUGIN_ID}-board.json`);
const AGENTS_DIR = path.join(STATE_DIR, "agents");
const DEFAULT_WS_PORT = 18789;
const OPENAI_PROVIDER = "openai-codex";
const TELEGRAM_CHANNEL = "telegram";
const CONTROL_STATUS_WINDOWS_MS = {
  working: 15 * 60 * 1000,
  idle: 24 * 60 * 60 * 1000,
};
const CONTROL_GROUP_PRESETS = [
  { id: "ungrouped", label: "未分组", color: "#6d7280" },
  { id: "ops", label: "运营组", color: "#f0a347" },
  { id: "support", label: "客服组", color: "#4fa786" },
  { id: "delivery", label: "交付组", color: "#4f7ee8" },
];
const MODEL_CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;
const MODEL_CATALOG_CACHE = {
  expiresAt: 0,
  value: null,
};
const LOGIN_SESSIONS = new Map();
const LOGIN_SESSION_TTL_MS = 60 * 60 * 1000;
const LOGIN_PAGE_REFRESH_MS = 2500;
const PROVIDER_LABELS = {
  "amazon-bedrock": "Amazon Bedrock",
  anthropic: "Anthropic",
  "azure-openai-responses": "Azure OpenAI",
  cerebras: "Cerebras",
  "github-copilot": "GitHub Copilot",
  google: "Google",
  "google-antigravity": "Google Antigravity",
  "google-gemini-cli": "Google Gemini CLI",
  "google-vertex": "Google Vertex",
  groq: "Groq",
  huggingface: "Hugging Face",
  kilocode: "Kilo Gateway",
  "kimi-coding": "Kimi Coding",
  modelstudio: "Alibaba Cloud Model Studio",
  minimax: "MiniMax",
  "minimax-cn": "MiniMax CN",
  mistral: "Mistral",
  moonshot: "Moonshot AI (Kimi K2.5)",
  openai: "OpenAI",
  "openai-codex": "OpenAI (Codex OAuth)",
  opencode: "OpenCode",
  "opencode-go": "OpenCode Go",
  openrouter: "OpenRouter",
  "qwen-portal": "Qwen",
  qianfan: "Qianfan",
  synthetic: "Synthetic",
  together: "Together AI",
  "vercel-ai-gateway": "Vercel AI Gateway",
  venice: "Venice AI",
  volcengine: "Volcano Engine",
  byteplus: "BytePlus",
  xai: "xAI (Grok)",
  zai: "Z.AI",
};

const CUSTOM_PROVIDER_API_OPTIONS = [
  { value: "openai-completions", label: "OpenAI Completions 兼容" },
  { value: "openai-responses", label: "OpenAI Responses 兼容" },
  { value: "openai-codex-responses", label: "OpenAI Codex Responses 兼容" },
  { value: "anthropic-messages", label: "Anthropic Messages 兼容" },
  { value: "google-generative-ai", label: "Google Generative AI 兼容" },
  { value: "github-copilot", label: "GitHub Copilot 兼容" },
  { value: "bedrock-converse-stream", label: "Amazon Bedrock Converse 兼容" },
  { value: "ollama", label: "Ollama 兼容" },
];

const CUSTOM_PROVIDER_API_SET = new Set(CUSTOM_PROVIDER_API_OPTIONS.map((item) => item.value));

const EMPTY_VENDOR_HINTS = {
  "custom-provider": {
    statusLabel: "手动接入",
    hint: "这是手动接入入口。下方的 Custom Provider 表单就是给新模型、新网关、未内置供应商用的。",
  },
  ollama: {
    statusLabel: "本地服务未接入",
    hint: "这是本地 Ollama 入口。先启动 ollama 服务并拉取模型，刷新页面后这里就会列出模型。",
  },
  sglang: {
    statusLabel: "本地服务未接入",
    hint: "这是本地 SGLang 入口。先启动 SGLang 的 OpenAI 兼容服务，刷新页面后这里会出现模型。",
  },
  vllm: {
    statusLabel: "本地服务未接入",
    hint: "这是本地 vLLM 入口。先启动 vLLM 的 OpenAI 兼容服务，刷新页面后这里会出现模型。",
  },
  litellm: {
    statusLabel: "网关未接入",
    hint: "这是 LiteLLM 网关入口。先把 LiteLLM 网关跑起来并让 OpenClaw 能访问到，刷新后这里会出现模型。",
  },
  "cloudflare-ai-gateway": {
    statusLabel: "网关未接入",
    hint: "这是 Cloudflare AI Gateway 入口。先完成网关接入，再刷新页面查看模型。",
  },
};

const QUICK_CONNECT_TEMPLATES = [
  {
    id: "ollama",
    label: "Ollama",
    description: "适合本地 Ollama。会优先读取 /api/tags，也会尝试 OpenAI 兼容的 /v1/models。",
    defaultProviderId: "ollama-local",
    defaultBaseUrl: "http://127.0.0.1:11434",
    api: "ollama",
    supportsApiKey: false,
  },
  {
    id: "vllm",
    label: "vLLM",
    description: "适合本地 vLLM 的 OpenAI 兼容服务。",
    defaultProviderId: "vllm-local",
    defaultBaseUrl: "http://127.0.0.1:8000/v1",
    api: "openai-completions",
    supportsApiKey: false,
  },
  {
    id: "sglang",
    label: "SGLang",
    description: "适合本地 SGLang 的 OpenAI 兼容服务。",
    defaultProviderId: "sglang-local",
    defaultBaseUrl: "http://127.0.0.1:30000/v1",
    api: "openai-completions",
    supportsApiKey: false,
  },
  {
    id: "litellm",
    label: "LiteLLM",
    description: "适合 LiteLLM 网关。通常会暴露 OpenAI 兼容的 /v1/models。",
    defaultProviderId: "litellm-gateway",
    defaultBaseUrl: "http://127.0.0.1:4000/v1",
    api: "openai-completions",
    supportsApiKey: true,
  },
  {
    id: "cloudflare-ai-gateway",
    label: "Cloudflare AI Gateway",
    description: "适合已经配置好的 Cloudflare AI Gateway。若无法自动列模型，可手填模型 ID 列表。",
    defaultProviderId: "cloudflare-gateway",
    defaultBaseUrl: "https://gateway.ai.cloudflare.com/v1/<account>/<gateway>/<provider>",
    api: "openai-completions",
    supportsApiKey: true,
  },
  {
    id: "custom-openai",
    label: "自定义 OpenAI 兼容",
    description: "适合任何兼容 OpenAI 接口的新模型服务或中转网关。",
    defaultProviderId: "my-openai-compatible",
    defaultBaseUrl: "https://api.example.com/v1",
    api: "openai-completions",
    supportsApiKey: true,
  },
];

const QUICK_CONNECT_TEMPLATE_MAP = new Map(QUICK_CONNECT_TEMPLATES.map((item) => [item.id, item]));

function resolveProviderEnvVars(providerId, fallback = []) {
  const envVars = PROVIDER_ENV_VARS?.[providerId];
  return Array.isArray(envVars) && envVars.length ? [...envVars] : [...fallback];
}

const API_KEY_PROVIDER_HANDLERS = {
  anthropic: {
    envVars: resolveProviderEnvVars("anthropic", ["ANTHROPIC_API_KEY"]),
    profileIds: ["anthropic:default"],
    setter: setAnthropicApiKey,
  },
  openai: {
    envVars: resolveProviderEnvVars("openai", ["OPENAI_API_KEY"]),
    profileIds: ["openai:default"],
    setter: setOpenaiApiKey,
  },
  google: {
    envVars: resolveProviderEnvVars("google", ["GEMINI_API_KEY"]),
    profileIds: ["google:default"],
    setter: setGeminiApiKey,
  },
  minimax: {
    envVars: resolveProviderEnvVars("minimax", ["MINIMAX_API_KEY"]),
    profileIds: ["minimax:default"],
    setter: (key, agentDir) => setMinimaxApiKey(key, agentDir, "minimax:default"),
  },
  "minimax-cn": {
    envVars: resolveProviderEnvVars("minimax-cn", ["MINIMAX_API_KEY"]),
    profileIds: ["minimax-cn:default"],
    setter: (key, agentDir) => setMinimaxApiKey(key, agentDir, "minimax-cn:default"),
  },
  moonshot: {
    envVars: resolveProviderEnvVars("moonshot", ["MOONSHOT_API_KEY"]),
    profileIds: ["moonshot:default"],
    setter: setMoonshotApiKey,
  },
  "kimi-coding": {
    envVars: resolveProviderEnvVars("kimi-coding", ["KIMI_API_KEY", "KIMICODE_API_KEY"]),
    profileIds: ["kimi-coding:default"],
    setter: setKimiCodingApiKey,
  },
  synthetic: {
    envVars: resolveProviderEnvVars("synthetic", ["SYNTHETIC_API_KEY"]),
    profileIds: ["synthetic:default"],
    setter: setSyntheticApiKey,
  },
  venice: {
    envVars: resolveProviderEnvVars("venice", ["VENICE_API_KEY"]),
    profileIds: ["venice:default"],
    setter: setVeniceApiKey,
  },
  zai: {
    envVars: resolveProviderEnvVars("zai", ["ZAI_API_KEY", "Z_AI_API_KEY"]),
    profileIds: ["zai:default"],
    setter: setZaiApiKey,
  },
  xiaomi: {
    envVars: resolveProviderEnvVars("xiaomi", ["XIAOMI_API_KEY"]),
    profileIds: ["xiaomi:default"],
    setter: setXiaomiApiKey,
  },
  openrouter: {
    envVars: resolveProviderEnvVars("openrouter", ["OPENROUTER_API_KEY"]),
    profileIds: ["openrouter:default"],
    setter: setOpenrouterApiKey,
  },
  "vercel-ai-gateway": {
    envVars: resolveProviderEnvVars("vercel-ai-gateway", ["AI_GATEWAY_API_KEY"]),
    profileIds: ["vercel-ai-gateway:default"],
    setter: setVercelAiGatewayApiKey,
  },
  opencode: {
    envVars: resolveProviderEnvVars("opencode", ["OPENCODE_API_KEY", "OPENCODE_ZEN_API_KEY"]),
    profileIds: ["opencode:default"],
    setter: setOpencodeZenApiKey,
  },
  "opencode-go": {
    envVars: resolveProviderEnvVars("opencode-go", ["OPENCODE_API_KEY", "OPENCODE_ZEN_API_KEY"]),
    profileIds: ["opencode-go:default"],
    setter: setOpencodeGoApiKey,
  },
  together: {
    envVars: resolveProviderEnvVars("together", ["TOGETHER_API_KEY"]),
    profileIds: ["together:default"],
    setter: setTogetherApiKey,
  },
  huggingface: {
    envVars: resolveProviderEnvVars("huggingface", ["HUGGINGFACE_HUB_TOKEN", "HF_TOKEN"]),
    profileIds: ["huggingface:default"],
    setter: setHuggingfaceApiKey,
  },
  qianfan: {
    envVars: resolveProviderEnvVars("qianfan", ["QIANFAN_API_KEY"]),
    profileIds: ["qianfan:default"],
    setter: setQianfanApiKey,
  },
  modelstudio: {
    envVars: resolveProviderEnvVars("modelstudio", ["MODELSTUDIO_API_KEY"]),
    profileIds: ["modelstudio:default"],
    setter: setModelStudioApiKey,
  },
  xai: {
    envVars: resolveProviderEnvVars("xai", ["XAI_API_KEY"]),
    profileIds: ["xai:default"],
    setter: setXaiApiKey,
  },
  mistral: {
    envVars: resolveProviderEnvVars("mistral", ["MISTRAL_API_KEY"]),
    profileIds: ["mistral:default"],
    setter: setMistralApiKey,
  },
  kilocode: {
    envVars: resolveProviderEnvVars("kilocode", ["KILOCODE_API_KEY"]),
    profileIds: ["kilocode:default"],
    setter: setKilocodeApiKey,
  },
  byteplus: {
    envVars: resolveProviderEnvVars("byteplus", ["BYTEPLUS_API_KEY"]),
    profileIds: ["byteplus:default"],
    setter: setByteplusApiKey,
  },
  volcengine: {
    envVars: resolveProviderEnvVars("volcengine", ["VOLCANO_ENGINE_API_KEY"]),
    profileIds: ["volcengine:default"],
    setter: setVolcengineApiKey,
  },
};

const PROVIDER_VENDOR_DEFS = [
  { id: "openai", label: "OpenAI", families: ["openai-codex", "openai"] },
  { id: "anthropic", label: "Anthropic", families: ["anthropic"] },
  { id: "chutes", label: "Chutes", families: ["chutes"] },
  { id: "minimax", label: "MiniMax", families: ["minimax", "minimax-cn", "minimax-m2-5"] },
  { id: "moonshot", label: "Moonshot AI (Kimi K2.5)", families: ["moonshot", "kimi-coding"] },
  { id: "google", label: "Google", families: ["google", "google-antigravity", "google-gemini-cli", "google-vertex"] },
  { id: "xai", label: "xAI (Grok)", families: ["xai"] },
  { id: "mistral", label: "Mistral AI", families: ["mistral"] },
  { id: "volcengine", label: "Volcano Engine", families: ["volcengine"] },
  { id: "byteplus", label: "BytePlus", families: ["byteplus"] },
  { id: "openrouter", label: "OpenRouter", families: ["openrouter"] },
  { id: "kilocode", label: "Kilo Gateway", families: ["kilocode"] },
  { id: "qwen", label: "Qwen", families: ["qwen-portal", "my-qwen"] },
  { id: "zai", label: "Z.AI", families: ["zai"] },
  { id: "qianfan", label: "Qianfan", families: ["qianfan"] },
  { id: "modelstudio", label: "Alibaba Cloud Model Studio", families: ["modelstudio"] },
  { id: "copilot", label: "Copilot", families: ["github-copilot"] },
  { id: "vercel-ai-gateway", label: "Vercel AI Gateway", families: ["vercel-ai-gateway"] },
  { id: "opencode", label: "OpenCode", families: ["opencode", "opencode-go"] },
  { id: "xiaomi", label: "Xiaomi", families: ["xiaomi"] },
  { id: "synthetic", label: "Synthetic", families: ["synthetic"] },
  { id: "together", label: "Together AI", families: ["together"] },
  { id: "huggingface", label: "Hugging Face", families: ["huggingface"] },
  { id: "venice", label: "Venice AI", families: ["venice"] },
  { id: "litellm", label: "LiteLLM", families: ["litellm"] },
  { id: "cloudflare-ai-gateway", label: "Cloudflare AI Gateway", families: ["cloudflare-ai-gateway"] },
  { id: "custom-provider", label: "Custom Provider", families: ["custom-provider"] },
  { id: "ollama", label: "Ollama", families: ["ollama"] },
  { id: "sglang", label: "SGLang", families: ["sglang"] },
  { id: "vllm", label: "vLLM", families: ["vllm"] },
];

function normalizePluginConfig(raw = {}) {
  const refreshIntervalSec = Number(raw.refreshIntervalSec);
  return {
    refreshIntervalSec:
      Number.isFinite(refreshIntervalSec) && refreshIntervalSec >= 5 && refreshIntervalSec <= 300
        ? refreshIntervalSec
        : 30,
    allowModelSwitch: raw.allowModelSwitch !== false,
  };
}

function nowIso() {
  return new Date().toISOString();
}

function credentialMode(credential = {}) {
  if (credential.type === "api_key") return "api_key";
  if (credential.type === "token") return "token";
  return "oauth";
}

function htmlEscape(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function parseFormEncoded(body) {
  const params = new URLSearchParams(body);
  return Object.fromEntries(params.entries());
}

function firstHeaderValue(value) {
  if (Array.isArray(value)) return String(value[0] || "");
  return typeof value === "string" ? value : "";
}

function extractBearerToken(authorization) {
  if (!authorization.toLowerCase().startsWith("bearer ")) return "";
  return authorization.slice(7).trim();
}

function resolveGatewayToken(config = {}) {
  return String(config?.gateway?.auth?.token || "").trim();
}

function extractRequestToken(req, url, form = {}) {
  const bearer = extractBearerToken(firstHeaderValue(req.headers?.authorization || ""));
  if (bearer) return bearer;

  const headerToken = firstHeaderValue(req.headers?.["x-openclaw-token"] || "").trim();
  if (headerToken) return headerToken;

  const formToken = typeof form.token === "string" ? form.token.trim() : "";
  if (formToken) return formToken;

  return String(url.searchParams.get("token") || "").trim();
}

function checkAccess(config, req, url, form = {}) {
  const expectedToken = resolveGatewayToken(config);
  if (!expectedToken) {
    return { ok: true, token: "" };
  }

  const providedToken = extractRequestToken(req, url, form);
  return {
    ok: providedToken === expectedToken,
    token: providedToken,
  };
}

function withToken(route, token, extras = {}) {
  const url = new URL(route, "http://127.0.0.1");
  if (token) url.searchParams.set("token", token);
  for (const [key, value] of Object.entries(extras)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return `${url.pathname}${url.search}`;
}

function summarizeBinding(binding) {
  const match = binding?.match || {};
  return {
    type: binding?.type || "route",
    channel: match.channel || "",
    accountId: match.accountId || "",
    peerKind: match.peer?.kind || "",
    peerId: match.peer?.id || "",
  };
}

function deriveAgentDir(agentId, agentConfig = {}) {
  return agentConfig.agentDir || path.join(AGENTS_DIR, agentId, "agent");
}

function deriveWorkspace(agentId, agentConfig = {}, defaults = {}) {
  if (agentConfig.workspace) return agentConfig.workspace;
  if (agentId === "main" && defaults.workspace) return defaults.workspace;
  return path.join(STATE_DIR, `workspace-${agentId}`);
}

async function readJsonIfExists(filePath, fallback = null) {
  try {
    const text = await fs.readFile(filePath, "utf8");
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function isSafeId(value) {
  return /^[A-Za-z0-9._-]+$/.test(String(value || ""));
}

function isLikelyTelegramToken(value) {
  return /^\d+:[A-Za-z0-9_-]{20,}$/.test(String(value || "").trim());
}

function stripAnsi(value = "") {
  return String(value).replace(/\u001b\[[0-9;]*m/g, "");
}

function extractLeadingJson(value = "") {
  const text = stripAnsi(value).trim();
  const start = text.indexOf("{");
  if (start < 0) return "";

  const open = text[start];
  const close = "}";
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === open) depth += 1;
    if (char === close) {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }

  return "";
}

function decodeJwtPayload(token) {
  const parts = String(token || "").split(".");
  if (parts.length < 2) return null;

  try {
    const padded = parts[1].replaceAll("-", "+").replaceAll("_", "/");
    const base64 = padded.padEnd(Math.ceil(padded.length / 4) * 4, "=");
    const json = Buffer.from(base64, "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

async function runOpenClaw(args, options = {}) {
  return await new Promise((resolve, reject) => {
    const child = spawn(CLI_PATH, args, {
      cwd: STATE_DIR,
      env: {
        ...process.env,
        FORCE_COLOR: "0",
        NO_COLOR: "1",
      },
      stdio: "pipe",
    });

    let stdout = "";
    let stderr = "";
    const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 30000;
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      const result = {
        code: Number(code || 0),
        stdout: stripAnsi(stdout),
        stderr: stripAnsi(stderr),
      };
      if (result.code !== 0) {
        reject(
          new Error(
            result.stderr.trim() || result.stdout.trim() || `openclaw exited with code ${result.code}`,
          ),
        );
        return;
      }
      resolve(result);
    });
  });
}

async function runOpenClawJson(args, options = {}) {
  const result = await runOpenClaw(args, options);
  const jsonText = extractLeadingJson(result.stdout);
  if (!jsonText) {
    throw new Error(`Expected JSON output from openclaw ${args.join(" ")}`);
  }
  return JSON.parse(jsonText);
}

async function backupConfigFile() {
  const backupPath = path.join(
    STATE_DIR,
    `openclaw.json.${PLUGIN_ID}.${new Date().toISOString().replaceAll(":", "-")}.bak`,
  );
  await fs.copyFile(CONFIG_PATH, backupPath);
  return backupPath;
}

function invalidateModelCatalogCache() {
  MODEL_CATALOG_CACHE.value = null;
  MODEL_CATALOG_CACHE.expiresAt = 0;
}

function summarizeClaims(claims = {}) {
  const safeClaims = claims && typeof claims === "object" ? claims : {};
  return {
    email: safeClaims.email || safeClaims.preferred_username || safeClaims.upn || "",
    accountId: safeClaims.account_id || safeClaims.accountId || safeClaims.sub || "",
    organization: safeClaims.org_id || safeClaims.organization_id || safeClaims.team_id || "",
    plan: safeClaims.plan || safeClaims.tier || safeClaims.plan_type || "",
    expiresAt: Number.isFinite(Number(safeClaims.exp))
      ? new Date(Number(safeClaims.exp) * 1000).toISOString()
      : "",
  };
}

function humanizeProviderId(providerId) {
  return PROVIDER_LABELS[providerId] || providerId;
}

function extractUrls(value = "") {
  return [...String(value).matchAll(/https?:\/\/[^\s<>"')]+/g)].map((match) => match[0]);
}

function pruneLoginSessions() {
  const cutoff = Date.now() - LOGIN_SESSION_TTL_MS;
  for (const [sessionId, session] of LOGIN_SESSIONS.entries()) {
    const updatedAt = Date.parse(session.updatedAt || session.createdAt || "");
    if (Number.isFinite(updatedAt) && updatedAt < cutoff) {
      if (typeof session.pendingReject === "function") {
        session.pendingReject(new Error("Login session expired."));
      }
      LOGIN_SESSIONS.delete(sessionId);
    }
  }
}

function listLoginSessions() {
  pruneLoginSessions();
  return [...LOGIN_SESSIONS.values()]
    .sort((left, right) => String(right.updatedAt || "").localeCompare(String(left.updatedAt || "")))
    .map(serializeLoginSession);
}

function pushLoginNote(session, title, message) {
  const safeMessage = String(message || "").trim();
  if (!safeMessage) return;

  session.notes.push({
    id: randomUUID(),
    title: title || "提示",
    message: safeMessage,
    at: nowIso(),
  });
  for (const url of extractUrls(safeMessage)) {
    if (!session.browserUrls.includes(url)) {
      session.browserUrls.push(url);
    }
  }
  session.updatedAt = nowIso();
}

function setLoginProgress(session, message, status = session.status || "running") {
  session.status = status;
  session.progressMessage = String(message || "").trim();
  session.updatedAt = nowIso();
}

function serializeLoginSession(session) {
  return {
    id: session.id,
    agentId: session.agentId,
    providerId: session.providerId,
    providerLabel: session.providerLabel,
    methodId: session.methodId,
    methodLabel: session.methodLabel,
    modelKey: session.modelKey || "",
    status: session.status,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    progressMessage: session.progressMessage || "",
    browserUrls: [...session.browserUrls],
    notes: session.notes.slice(-12),
    prompt: session.prompt
      ? {
          type: session.prompt.type,
          message: session.prompt.message,
          placeholder: session.prompt.placeholder || "",
          initialValue:
            session.prompt.type === "confirm"
              ? Boolean(session.prompt.initialValue)
              : String(session.prompt.initialValue || ""),
          options: Array.isArray(session.prompt.options) ? session.prompt.options : [],
        }
      : null,
    result: session.result || null,
    error: session.error || "",
  };
}

function createLoginSession(params) {
  pruneLoginSessions();
  const session = {
    id: randomUUID(),
    agentId: params.agentId,
    providerId: params.providerId,
    providerLabel: params.providerLabel || humanizeProviderId(params.providerId),
    methodId: params.methodId || "",
    methodLabel: params.methodLabel || params.methodId || "",
    modelKey: params.modelKey || "",
    status: "starting",
    createdAt: nowIso(),
    updatedAt: nowIso(),
    progressMessage: "准备开始登录流程…",
    browserUrls: [],
    notes: [],
    prompt: null,
    promptValidate: null,
    pendingResolve: null,
    pendingReject: null,
    result: null,
    error: "",
  };
  LOGIN_SESSIONS.set(session.id, session);
  return session;
}

function normalizePromptChoice(choice, fallbackIndex = 0) {
  if (!choice || typeof choice !== "object") {
    return {
      value: String(fallbackIndex),
      label: `选项 ${fallbackIndex + 1}`,
      hint: "",
    };
  }

  return {
    value: String(choice.value ?? fallbackIndex),
    label: String(choice.label ?? choice.value ?? `选项 ${fallbackIndex + 1}`),
    hint: String(choice.hint ?? ""),
  };
}

function waitForSessionInput(session, prompt) {
  if (typeof session.pendingReject === "function") {
    session.pendingReject(new Error("Replaced by a newer prompt."));
  }

  session.prompt = {
    type: prompt.type,
    message: String(prompt.message || "").trim() || "请输入",
    placeholder: String(prompt.placeholder || ""),
    initialValue: prompt.initialValue,
    options: Array.isArray(prompt.options)
      ? prompt.options.map((item, index) => normalizePromptChoice(item, index))
      : [],
  };
  session.promptValidate = typeof prompt.validate === "function" ? prompt.validate : null;
  setLoginProgress(session, session.prompt.message, "waiting_input");

  return new Promise((resolve, reject) => {
    session.pendingResolve = resolve;
    session.pendingReject = reject;
  });
}

function resolveSessionInput(session, rawValue) {
  if (!session.prompt || typeof session.pendingResolve !== "function") {
    throw new Error("这个登录流程当前没有等待中的输入。");
  }

  let value = rawValue;
  if (session.prompt.type === "confirm") {
    value = ["1", "true", "yes", "on"].includes(String(rawValue).toLowerCase());
  }

  if (typeof session.promptValidate === "function") {
    const validation = session.promptValidate(value);
    if (validation) {
      throw new Error(String(validation));
    }
  }

  const resolve = session.pendingResolve;
  session.prompt = null;
  session.promptValidate = null;
  session.pendingResolve = null;
  session.pendingReject = null;
  setLoginProgress(session, "已收到输入，继续执行登录流程…", "running");
  resolve(value);
}

function createLoginPrompter(session) {
  return {
    async note(message, title) {
      pushLoginNote(session, title || "提示", message);
    },
    progress(initialMessage) {
      setLoginProgress(session, initialMessage || "登录流程进行中…", "running");
      return {
        update(message) {
          setLoginProgress(session, message || session.progressMessage || "登录流程进行中…", "running");
        },
        stop(message) {
          if (message) {
            setLoginProgress(session, message, session.status === "failed" ? "failed" : "running");
          }
        },
      };
    },
    async text(options = {}) {
      return await waitForSessionInput(session, {
        type: "text",
        message: options.message || "请输入",
        placeholder: options.placeholder || "",
        initialValue: options.initialValue || "",
        validate: options.validate,
      });
    },
    async select(options = {}) {
      return await waitForSessionInput(session, {
        type: "select",
        message: options.message || "请选择",
        options: Array.isArray(options.options) ? options.options : [],
      });
    },
    async confirm(options = {}) {
      return await waitForSessionInput(session, {
        type: "confirm",
        message: options.message || "请确认",
        initialValue: Boolean(options.initialValue),
      });
    },
  };
}

function createLoginRuntime(session, logger) {
  const trackLoginUrl = (message) => {
    const urls = extractUrls(message);
    if (!urls.length) return;
    for (const url of urls) {
      if (!session.browserUrls.includes(url)) {
        session.browserUrls.push(url);
      }
    }
    const nextStatus = session.prompt ? "waiting_input" : "waiting_browser";
    const nextMessage = session.prompt
      ? "授权链接已准备好。请先在浏览器完成登录，再把回调地址或验证码填回这个页面。"
      : "授权链接已准备好，请在浏览器完成登录。";
    setLoginProgress(session, nextMessage, nextStatus);
  };

  return {
    log(message) {
      pushLoginNote(session, "日志", message);
      trackLoginUrl(message);
      logger.info?.(`${PLUGIN_ID}: ${message}`);
    },
    warn(message) {
      pushLoginNote(session, "警告", message);
      trackLoginUrl(message);
      logger.warn?.(`${PLUGIN_ID}: ${message}`);
    },
    error(message) {
      pushLoginNote(session, "错误", message);
      logger.error?.(`${PLUGIN_ID}: ${message}`);
    },
  };
}

async function openLoginUrl(session, url) {
  if (url && !session.browserUrls.includes(url)) {
    session.browserUrls.push(url);
  }
  setLoginProgress(session, "授权链接已准备好，请在浏览器完成登录。", "waiting_browser");
  pushLoginNote(session, "打开浏览器", url);
  try {
    await openExternalUrl(url);
  } catch {
    pushLoginNote(session, "浏览器提示", "自动打开浏览器失败，请手动点击上面的链接。");
  }
}

function isRemoteLoginEnvironment() {
  return Boolean(
    process.env.WSL_DISTRO_NAME ||
      process.env.WSL_INTEROP ||
      process.env.SSH_CONNECTION ||
      process.env.SSH_TTY ||
      process.env.CLOUD_SHELL ||
      process.env.CODESPACES ||
      process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN,
  );
}

function normalizeProviderChoice(provider) {
  return {
    id: provider.id,
    label: provider.label || humanizeProviderId(provider.id),
    docsPath: provider.docsPath || "",
    methods: Array.isArray(provider.auth)
      ? provider.auth.map((method) => ({
          id: method.id,
          label: method.label || method.id,
          hint: method.hint || "",
          kind: method.kind || "",
        }))
      : [],
  };
}

function loadLoginCatalog(config, workspaceDir) {
  const providers = (() => {
    try {
      return resolvePluginProviders({
        config,
        workspaceDir,
      }).map(normalizeProviderChoice);
    } catch {
      return [];
    }
  })();

  providers.unshift({
    id: OPENAI_PROVIDER,
    label: humanizeProviderId(OPENAI_PROVIDER),
    docsPath: "/concepts/oauth",
    methods: [
      {
        id: "oauth",
        label: "OpenAI OAuth",
        hint: "浏览器登录",
        kind: "oauth",
      },
    ],
  });

  const deduped = new Map();
  for (const provider of providers) {
    if (!deduped.has(provider.id)) {
      deduped.set(provider.id, provider);
    }
  }

  return {
    generatedAt: nowIso(),
    providers: [...deduped.values()].sort((left, right) => left.label.localeCompare(right.label)),
  };
}

function loadApiKeyCatalog(modelCatalog) {
  const modelProviders = new Map(
    (modelCatalog?.providers || []).map((provider) => [provider.id, provider]),
  );

  return {
    generatedAt: nowIso(),
    providers: Object.entries(API_KEY_PROVIDER_HANDLERS)
      .map(([providerId, handler]) => {
        const catalogProvider = modelProviders.get(providerId) || null;
        return {
          id: providerId,
          label: humanizeProviderId(providerId),
          envVars: [...(handler.envVars || [])],
          profileIds: [...(handler.profileIds || [])],
          totalCount: catalogProvider?.totalCount || 0,
          availableCount: catalogProvider?.availableCount || 0,
        };
      })
      .sort((left, right) => left.label.localeCompare(right.label)),
  };
}

function buildVendorCatalog(modelCatalog, loginCatalog, apiKeyCatalog) {
  const modelByProviderId = new Map((modelCatalog?.providers || []).map((provider) => [provider.id, provider]));
  const loginByProviderId = new Map((loginCatalog?.providers || []).map((provider) => [provider.id, provider]));
  const apiByProviderId = new Map((apiKeyCatalog?.providers || []).map((provider) => [provider.id, provider]));
  const usedFamilies = new Set();
  const describeAuthOnlyState = (models, loginEntries, apiEntries, emptyConfig = null) => {
    if (models.length > 0) {
      return {
        statusLabel: "",
        emptyHint: emptyConfig?.hint || "",
      };
    }
    if (emptyConfig) {
      return {
        statusLabel: emptyConfig.statusLabel || "",
        emptyHint: emptyConfig.hint || "",
      };
    }
    if (loginEntries.length && apiEntries.length) {
      return {
        statusLabel: "仅识别认证入口",
        emptyHint: "这个提供商目前只识别到登录/API 入口，还没有拿到模型目录，所以暂时不能直接选模型。",
      };
    }
    if (loginEntries.length) {
      return {
        statusLabel: "仅识别网页登录入口",
        emptyHint: "这个提供商目前只识别到网页登录入口，还没有拿到模型目录，所以暂时不能直接选模型。",
      };
    }
    if (apiEntries.length) {
      return {
        statusLabel: "仅识别 API Key 入口",
        emptyHint: "这个提供商目前只识别到 API Key 入口，还没有拿到模型目录，所以暂时不能直接选模型。",
      };
    }
    return {
      statusLabel: "暂无模型",
      emptyHint: "",
    };
  };

  const vendors = PROVIDER_VENDOR_DEFS.map((vendor) => {
    const models = [];
    const loginEntries = [];
    const apiEntries = [];
    const families = [];

    for (const familyId of vendor.families) {
      const modelProvider = modelByProviderId.get(familyId);
      const loginProvider = loginByProviderId.get(familyId);
      const apiProvider = apiByProviderId.get(familyId);
      if (!modelProvider && !loginProvider && !apiProvider) continue;

      usedFamilies.add(familyId);
      families.push({
        id: familyId,
        label: humanizeProviderId(familyId),
        modelCount: modelProvider?.totalCount || 0,
      });

      if (modelProvider) {
        for (const model of modelProvider.models || []) {
          models.push({
            ...model,
            providerId: familyId,
            providerLabel: humanizeProviderId(familyId),
          });
        }
      }

      if (loginProvider) {
        for (const method of loginProvider.methods || []) {
          loginEntries.push({
            providerId: familyId,
            providerLabel: humanizeProviderId(familyId),
            methodId: method.id,
            methodLabel: method.label || method.id,
            hint: method.hint || "",
          });
        }
      }

      if (apiProvider) {
        apiEntries.push({
          providerId: familyId,
          providerLabel: humanizeProviderId(familyId),
          envVars: [...(apiProvider.envVars || [])],
          profileIds: [...(apiProvider.profileIds || [])],
        });
      }
    }

    const capabilityParts = [];
    if (loginEntries.length) capabilityParts.push("网页登录");
    if (apiEntries.length) capabilityParts.push("API Key");
    const emptyConfig = EMPTY_VENDOR_HINTS[vendor.id] || null;
    const authOnlyState = describeAuthOnlyState(models, loginEntries, apiEntries, emptyConfig);

    return {
      id: vendor.id,
      label: vendor.label,
      displayLabel: capabilityParts.length ? `${vendor.label} (${capabilityParts.join(" + ")})` : vendor.label,
      families,
      models: models.sort((left, right) => {
        if (left.providerLabel !== right.providerLabel) {
          return left.providerLabel.localeCompare(right.providerLabel);
        }
        return left.name.localeCompare(right.name);
      }),
      loginEntries,
      apiEntries,
      hasLogin: loginEntries.length > 0,
      hasApiKey: apiEntries.length > 0,
      totalCount: models.length,
      availableCount: models.filter((model) => model.available).length,
      emptyHint: authOnlyState.emptyHint,
      statusLabel: authOnlyState.statusLabel,
    };
  }).filter(
    (vendor) =>
      vendor.models.length > 0 ||
      vendor.loginEntries.length > 0 ||
      vendor.apiEntries.length > 0 ||
      Boolean(vendor.emptyHint),
  );

  for (const [familyId, modelProvider] of modelByProviderId.entries()) {
    if (usedFamilies.has(familyId)) continue;
    const loginEntries = (loginByProviderId.get(familyId)?.methods || []).map((method) => ({
      providerId: familyId,
      providerLabel: humanizeProviderId(familyId),
      methodId: method.id,
      methodLabel: method.label || method.id,
      hint: method.hint || "",
    }));
    const apiEntries = apiByProviderId.get(familyId)
      ? [
          {
            providerId: familyId,
            providerLabel: humanizeProviderId(familyId),
            envVars: [...(apiByProviderId.get(familyId)?.envVars || [])],
            profileIds: [...(apiByProviderId.get(familyId)?.profileIds || [])],
          },
        ]
      : [];
    const authOnlyState = describeAuthOnlyState(modelProvider.models || [], loginEntries, apiEntries, null);
    vendors.push({
      id: familyId,
      label: humanizeProviderId(familyId),
      displayLabel: humanizeProviderId(familyId),
      families: [
        {
          id: familyId,
          label: humanizeProviderId(familyId),
          modelCount: modelProvider.totalCount || 0,
        },
      ],
      models: (modelProvider.models || []).map((model) => ({
        ...model,
        providerId: familyId,
        providerLabel: humanizeProviderId(familyId),
      })),
      loginEntries,
      apiEntries,
      hasLogin: Boolean(loginByProviderId.get(familyId)),
      hasApiKey: Boolean(apiByProviderId.get(familyId)),
      totalCount: modelProvider.totalCount || 0,
      availableCount: modelProvider.availableCount || 0,
      emptyHint: authOnlyState.emptyHint,
      statusLabel: authOnlyState.statusLabel,
    });
  }

  return {
    generatedAt: nowIso(),
    providers: vendors,
  };
}

async function writeConfigSnapshot(nextConfig, logger) {
  const backupPath = await backupConfigFile();
  await writeJsonFileAtomically(CONFIG_PATH, nextConfig);
  invalidateModelCatalogCache();
  logger.info?.(`${PLUGIN_ID}: wrote config snapshot to ${CONFIG_PATH}`);
  return backupPath;
}

async function backupBoardConfigFile() {
  if (!(await pathExists(BOARD_CONFIG_PATH))) {
    return "";
  }
  const backupPath = path.join(
    STATE_DIR,
    `${path.basename(BOARD_CONFIG_PATH)}.${new Date().toISOString().replaceAll(":", "-")}.bak`,
  );
  await fs.copyFile(BOARD_CONFIG_PATH, backupPath);
  return backupPath;
}

function normalizeBoardColor(value, fallback = "#4f7ee8") {
  const raw = String(value || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
    return raw.toLowerCase();
  }
  return fallback;
}

function buildDefaultBoardConfig() {
  return {
    version: 1,
    groups: CONTROL_GROUP_PRESETS.filter((group) => group.id !== "ungrouped").map((group, index) => ({
      id: group.id,
      label: group.label,
      color: group.color,
      description: "",
      order: index,
    })),
    agents: {},
    updatedAt: nowIso(),
  };
}

function normalizeBoardConfig(raw = {}, agents = []) {
  const fallback = buildDefaultBoardConfig();
  const seenGroupIds = new Set();
  const groups = (Array.isArray(raw.groups) ? raw.groups : fallback.groups)
    .map((group, index) => {
      const id = String(group?.id || "").trim();
      const label = String(group?.label || "").trim();
      if (!isSafeId(id) || id === "ungrouped" || seenGroupIds.has(id)) {
        return null;
      }
      seenGroupIds.add(id);
      return {
        id,
        label: label || id,
        color: normalizeBoardColor(group?.color, CONTROL_GROUP_PRESETS[(index % Math.max(CONTROL_GROUP_PRESETS.length - 1, 1)) + 1]?.color || "#4f7ee8"),
        description: String(group?.description || "").trim(),
        order: Number.isFinite(Number(group?.order)) ? Number(group.order) : index,
      };
    })
    .filter(Boolean)
    .sort((left, right) => left.order - right.order || left.label.localeCompare(right.label));

  const validGroupIds = new Set(groups.map((group) => group.id));
  const agentIdSet = new Set(agents.map((agent) => agent.id));
  const agentsMeta = {};
  const rawAgents = raw && typeof raw.agents === "object" ? raw.agents : {};

  for (const agent of agents) {
    const current = rawAgents[agent.id] && typeof rawAgents[agent.id] === "object" ? rawAgents[agent.id] : {};
    const groupId = validGroupIds.has(String(current.groupId || "").trim()) ? String(current.groupId).trim() : "ungrouped";
    agentsMeta[agent.id] = {
      label: String(current.label || "").trim(),
      role: String(current.role || "").trim(),
      note: String(current.note || "").trim(),
      groupId,
      order: Number.isFinite(Number(current.order)) ? Number(current.order) : 0,
    };
  }

  for (const agentId of Object.keys(rawAgents)) {
    if (!agentIdSet.has(agentId)) {
      continue;
    }
  }

  return {
    version: 1,
    groups,
    agents: agentsMeta,
    updatedAt: String(raw.updatedAt || nowIso()),
  };
}

async function readBoardConfig(agents = []) {
  const raw = await readJsonIfExists(BOARD_CONFIG_PATH, null);
  return normalizeBoardConfig(raw || buildDefaultBoardConfig(), agents);
}

async function writeBoardConfigSnapshot(nextBoardConfig, agents) {
  const normalized = normalizeBoardConfig(nextBoardConfig, agents);
  normalized.updatedAt = nowIso();
  const backupPath = await backupBoardConfigFile();
  await writeJsonFileAtomically(BOARD_CONFIG_PATH, normalized);
  return {
    backupPath,
    config: normalized,
  };
}

function formatAgeMs(value) {
  const ageMs = Number(value);
  if (!Number.isFinite(ageMs) || ageMs < 0) {
    return "暂无活动";
  }
  const seconds = Math.round(ageMs / 1000);
  if (seconds < 60) return `${seconds} 秒前`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.round(hours / 24);
  return `${days} 天前`;
}

function formatEpochMillis(value) {
  const timestamp = Number(value);
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return "";
  }
  return new Date(timestamp).toISOString();
}

function describeSessionKind(kind) {
  switch (kind) {
    case "group":
      return "群聊";
    case "direct":
      return "私聊";
    case "broadcast":
      return "广播";
    default:
      return kind || "会话";
  }
}

function summarizeSessionFlow(session) {
  if (!session) {
    return "还没有识别到最近会话";
  }
  const parts = [
    describeSessionKind(session.kind),
    session.model ? String(session.model) : "",
    session.modelProvider ? humanizeProviderId(String(session.modelProvider)) : "",
  ].filter(Boolean);
  return parts.join(" · ");
}

async function loadSessionOverview() {
  try {
    const payload = await runOpenClawJson(["sessions", "--all-agents", "--json"], { timeoutMs: 45000 });
    const sessions = Array.isArray(payload.sessions)
      ? payload.sessions
          .map((session) => {
            const updatedAtMs = Number(session.updatedAt || 0);
            const ageMs = Number.isFinite(Number(session.ageMs))
              ? Number(session.ageMs)
              : updatedAtMs > 0
                ? Math.max(0, Date.now() - updatedAtMs)
                : Number.POSITIVE_INFINITY;
            return {
              key: String(session.key || ""),
              sessionId: String(session.sessionId || ""),
              agentId: String(session.agentId || ""),
              kind: String(session.kind || ""),
              model: String(session.model || ""),
              modelProvider: String(session.modelProvider || ""),
              updatedAtMs,
              updatedAtIso: formatEpochMillis(updatedAtMs),
              ageMs,
              ageText: formatAgeMs(ageMs),
              abortedLastRun: Boolean(session.abortedLastRun),
              contextTokens: Number(session.contextTokens || 0),
              totalTokens: Number.isFinite(Number(session.totalTokens)) ? Number(session.totalTokens) : 0,
              inputTokens: Number.isFinite(Number(session.inputTokens)) ? Number(session.inputTokens) : 0,
              outputTokens: Number.isFinite(Number(session.outputTokens)) ? Number(session.outputTokens) : 0,
            };
          })
          .sort((left, right) => right.updatedAtMs - left.updatedAtMs)
      : [];

    const byAgent = {};
    for (const session of sessions) {
      if (!session.agentId) continue;
      if (!Array.isArray(byAgent[session.agentId])) {
        byAgent[session.agentId] = [];
      }
      byAgent[session.agentId].push(session);
    }

    return {
      generatedAt: nowIso(),
      count: sessions.length,
      sessions,
      byAgent,
      error: "",
    };
  } catch (error) {
    return {
      generatedAt: nowIso(),
      count: 0,
      sessions: [],
      byAgent: {},
      error: String(error?.message || error || ""),
    };
  }
}

function findDiagnosticsForAgent(diagnostics, agentId) {
  return diagnostics.filter((item) => {
    if (item.agentId === agentId) return true;
    return String(item.agentId || "")
      .split(",")
      .map((entry) => entry.trim())
      .includes(agentId);
  });
}

function deriveAgentRuntimeStatus(agent, sessions, diagnostics) {
  const latest = sessions[0] || null;
  const latestAgeMs = latest ? latest.ageMs : Number.POSITIVE_INFINITY;
  const hasSessionError = sessions.some((session) => session.abortedLastRun);
  const hardError = diagnostics.some((item) => item.level === "error");
  const softWarning = diagnostics.some((item) => item.level === "warn");

  let status = "offline";
  if (hardError || hasSessionError) {
    status = "error";
  } else if (latest && latestAgeMs <= CONTROL_STATUS_WINDOWS_MS.working) {
    status = "working";
  } else if (latest && latestAgeMs <= CONTROL_STATUS_WINDOWS_MS.idle) {
    status = "idle";
  } else if (agent.bindings.length || agent.auth.exists) {
    status = "offline";
  }

  const labels = {
    working: "工作中",
    idle: "空闲",
    offline: "离线",
    error: "报错",
  };
  const tones = {
    working: "working",
    idle: "idle",
    offline: "offline",
    error: "error",
  };
  const note = hardError
    ? diagnostics.find((item) => item.level === "error")?.message || "检测到配置或运行错误"
    : hasSessionError
      ? "最近一次运行被中断"
      : softWarning
        ? diagnostics.find((item) => item.level === "warn")?.message || "有待处理提醒"
        : latest
          ? summarizeSessionFlow(latest)
          : "还没有识别到最近会话";

  return {
    status,
    label: labels[status],
    tone: tones[status],
    note,
    flow: latest ? summarizeSessionFlow(latest) : "等待任务",
    lastActivityText: latest ? latest.ageText : "暂无会话",
    lastActivityAt: latest?.updatedAtIso || "",
    latestSession: latest,
    recentSessions: sessions.slice(0, 3),
    sessionCount: sessions.length,
  };
}

function buildControlBoard(boardConfig, agents) {
  const groupMap = new Map(
    boardConfig.groups.map((group) => [
      group.id,
      {
        ...group,
        agents: [],
        stats: { working: 0, idle: 0, offline: 0, error: 0 },
      },
    ]),
  );
  const ungrouped = {
    id: "ungrouped",
    label: "未分组",
    color: "#6d7280",
    description: "还没有分配到具体业务组的 Agent。",
    agents: [],
    stats: { working: 0, idle: 0, offline: 0, error: 0 },
  };

  const statusTotals = { working: 0, idle: 0, offline: 0, error: 0 };
  for (const agent of agents) {
    const meta = boardConfig.agents[agent.id] || { groupId: "ungrouped", label: "", role: "", note: "", order: 0 };
    const group = groupMap.get(meta.groupId) || ungrouped;
    const boardAgent = {
      ...agent,
      boardMeta: meta,
      boardLabel: meta.label || agent.name || agent.id,
      boardRole: meta.role || "",
      boardNote: meta.note || "",
    };
    group.agents.push(boardAgent);
    if (group.stats[agent.runtime.status] !== undefined) {
      group.stats[agent.runtime.status] += 1;
    }
    if (statusTotals[agent.runtime.status] !== undefined) {
      statusTotals[agent.runtime.status] += 1;
    }
  }

  const sortAgents = (left, right) => {
    const leftOrder = Number(left.boardMeta?.order || 0);
    const rightOrder = Number(right.boardMeta?.order || 0);
    if (leftOrder !== rightOrder) return leftOrder - rightOrder;
    const statusWeight = { error: 0, working: 1, idle: 2, offline: 3 };
    const leftStatus = statusWeight[left.runtime?.status] ?? 99;
    const rightStatus = statusWeight[right.runtime?.status] ?? 99;
    if (leftStatus !== rightStatus) return leftStatus - rightStatus;
    return String(left.boardLabel || left.id).localeCompare(String(right.boardLabel || right.id));
  };

  const groups = [...groupMap.values()]
    .map((group) => ({
      ...group,
      agents: group.agents.sort(sortAgents),
    }))
    .sort((left, right) => left.order - right.order || left.label.localeCompare(right.label));

  if (ungrouped.agents.length || !groups.length) {
    ungrouped.agents.sort(sortAgents);
    groups.push(ungrouped);
  }

  return {
    groups,
    statusTotals,
  };
}

function applyAgentModel(nextConfig, agentId, modelKey) {
  const list = Array.isArray(nextConfig.agents?.list) ? nextConfig.agents.list : [];
  const entry = list.find((item) => item.id === agentId);
  if (!entry) {
    throw new Error(`Unknown agent: ${agentId}`);
  }
  entry.model = modelKey;
}

async function setProviderOrder(agentId, providerId, profileIds, logger) {
  const cleaned = profileIds.map((item) => String(item || "").trim()).filter(Boolean);
  if (!cleaned.length) return;
  await runOpenClaw(
    ["models", "auth", "order", "set", "--agent", agentId, "--provider", providerId, ...cleaned],
    { timeoutMs: 45000 },
  );
  logger.info?.(`${PLUGIN_ID}: pinned ${providerId} order for ${agentId} -> ${cleaned.join(", ")}`);
}

async function applyLoginResult(params) {
  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) {
    throw new Error(`Cannot read config: ${CONFIG_PATH}`);
  }

  let nextConfig = root;
  if (params.result.configPatch) {
    nextConfig = mergeConfigPatch(nextConfig, params.result.configPatch);
  }

  for (const profile of params.result.profiles || []) {
    nextConfig = applyAuthProfileConfig(nextConfig, {
      profileId: profile.profileId,
      provider: profile.credential.provider,
      mode: credentialMode(profile.credential),
      ...(profile.credential.email ? { email: profile.credential.email } : {}),
    });
  }

  if (params.modelKey) {
    applyAgentModel(nextConfig, params.agentId, params.modelKey);
  }

  const backupPath = await writeConfigSnapshot(nextConfig, params.logger);
  await setProviderOrder(
    params.agentId,
    params.providerId,
    (params.result.profiles || []).map((item) => item.profileId),
    params.logger,
  );

  return {
    backupPath,
    profileIds: (params.result.profiles || []).map((item) => item.profileId),
    modelKey: params.modelKey || "",
    notes: Array.isArray(params.result.notes) ? params.result.notes : [],
  };
}

async function saveProviderApiKey({ agentId, agentDir, providerId, modelKey, apiKey, logger }) {
  const handler = API_KEY_PROVIDER_HANDLERS[providerId];
  if (!handler) {
    throw new Error(`这个供应商当前不支持在页面里写入 API Key: ${providerId}`);
  }

  await handler.setter(String(apiKey || "").trim(), agentDir, { label: `${PLUGIN_ID}:${providerId}` });

  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) {
    throw new Error(`Cannot read config: ${CONFIG_PATH}`);
  }

  let nextConfig = root;
  for (const profileId of handler.profileIds || []) {
    nextConfig = applyAuthProfileConfig(nextConfig, {
      profileId,
      provider: providerId,
      mode: "api_key",
    });
  }

  if (modelKey) {
    applyAgentModel(nextConfig, agentId, modelKey);
  }

  const backupPath = await writeConfigSnapshot(nextConfig, logger);
  await setProviderOrder(agentId, providerId, handler.profileIds || [], logger);
  logger.info?.(`${PLUGIN_ID}: wrote API key for ${providerId} on ${agentId}`);

  return {
    backupPath,
    profileIds: [...(handler.profileIds || [])],
    modelKey: modelKey || "",
  };
}

function isSafeCustomModelId(value) {
  return /^[A-Za-z0-9._:-]+$/.test(String(value || "").trim());
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(String(value || "").trim(), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeCustomProviderInput(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "text+image" || normalized === "text,image" || normalized === "image") {
    return ["text", "image"];
  }
  return ["text"];
}

function trimTrailingSlash(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

function uniqueStrings(values) {
  return [...new Set(values.map((item) => String(item || "").trim()).filter(Boolean))];
}

function splitModelIds(value) {
  return uniqueStrings(String(value || "").split(/[\n,]/g));
}

function ensureUrlProtocol(value) {
  const normalized = String(value || "").trim();
  if (!normalized.startsWith("http://") && !normalized.startsWith("https://")) {
    throw new Error("Base URL 必须以 http:// 或 https:// 开头。");
  }
  return normalized;
}

function buildOpenAiCompatibleBaseUrl(value) {
  const normalized = trimTrailingSlash(ensureUrlProtocol(value));
  return normalized.endsWith("/v1") ? normalized : `${normalized}/v1`;
}

function buildRequestHeaders(apiKey = "") {
  const headers = {
    accept: "application/json",
  };
  const trimmed = String(apiKey || "").trim();
  if (trimmed) {
    headers.authorization = `Bearer ${trimmed}`;
    headers["x-api-key"] = trimmed;
  }
  return headers;
}

async function fetchJsonFromCandidates(candidates, apiKey = "") {
  const urls = uniqueStrings(candidates);
  let lastError = "";
  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: buildRequestHeaders(apiKey),
        signal: AbortSignal.timeout(8000),
      });
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}${text ? `: ${text.slice(0, 220)}` : ""}`);
      }
      return {
        url,
        payload: text ? JSON.parse(text) : {},
      };
    } catch (error) {
      lastError = `${url} -> ${String(error?.message || error || "unknown error")}`;
    }
  }
  throw new Error(lastError || "没有可用的探测地址");
}

function normalizeProbeModels(modelIds, fallbackInputMode, fallbackContextWindow, fallbackMaxTokens, fallbackReasoning) {
  return uniqueStrings(modelIds).map((modelId) => ({
    id: modelId,
    name: modelId,
    reasoning: fallbackReasoning,
    input: normalizeCustomProviderInput(fallbackInputMode),
    cost: {
      input: 0,
      output: 0,
      cacheRead: 0,
      cacheWrite: 0,
    },
    contextWindow: fallbackContextWindow,
    maxTokens: fallbackMaxTokens,
  }));
}

async function probeQuickConnectModels(input) {
  const template = QUICK_CONNECT_TEMPLATE_MAP.get(String(input.templateId || "").trim());
  if (!template) {
    throw new Error(`不支持的接入类型: ${input.templateId}`);
  }

  const selectedApi = CUSTOM_PROVIDER_API_SET.has(String(input.api || "").trim())
    ? String(input.api || "").trim()
    : template.api;
  const manualModelIds = splitModelIds(input.manualModelIds);
  const fallbackContextWindow = parsePositiveInteger(input.contextWindow, 128000);
  const fallbackMaxTokens = parsePositiveInteger(input.maxTokens, 8192);
  const fallbackReasoning = ["1", "true", "on", "yes"].includes(String(input.reasoning || "").trim().toLowerCase());
  const fallbackInputMode = input.inputMode;
  let probeNotes = [];
  let probeModelIds = [];
  let configBaseUrl = "";

  try {
    if (template.id === "ollama" && selectedApi === "ollama") {
      const rootBaseUrl = trimTrailingSlash(ensureUrlProtocol(input.baseUrl));
      configBaseUrl = rootBaseUrl.replace(/\/v1$/i, "");
      const candidateRoot = configBaseUrl || rootBaseUrl;
      const { url, payload } = await fetchJsonFromCandidates(
        [
          `${candidateRoot}/api/tags`,
          `${candidateRoot}/v1/models`,
          `${candidateRoot}/api/show`,
        ],
        "",
      );
      const fromTags = Array.isArray(payload?.models)
        ? payload.models.map((item) => item?.name || item?.model || item?.id || "")
        : [];
      const fromOpenAi = Array.isArray(payload?.data)
        ? payload.data.map((item) => item?.id || item?.name || "")
        : [];
      probeModelIds = uniqueStrings([...fromTags, ...fromOpenAi]);
      probeNotes.push(`已通过 ${url} 读取模型列表。`);
    } else {
      configBaseUrl = buildOpenAiCompatibleBaseUrl(input.baseUrl);
      const { url, payload } = await fetchJsonFromCandidates([`${configBaseUrl}/models`], input.apiKey);
      const fromModels = Array.isArray(payload?.data)
        ? payload.data.map((item) => item?.id || item?.name || item?.model || "")
        : Array.isArray(payload?.models)
          ? payload.models.map((item) => item?.id || item?.name || item?.model || "")
          : [];
      probeModelIds = uniqueStrings(fromModels);
      probeNotes.push(`已通过 ${url} 读取模型列表。`);
    }
  } catch (error) {
    if (!manualModelIds.length) {
      throw new Error(`自动探测失败：${String(error?.message || error || "unknown error")}。如果这个网关不支持列模型，可以在“模型 ID 列表”里手工填写。`);
    }
    configBaseUrl = template.id === "ollama"
      ? trimTrailingSlash(ensureUrlProtocol(input.baseUrl)).replace(/\/v1$/i, "")
      : buildOpenAiCompatibleBaseUrl(input.baseUrl);
    probeNotes.push(`自动探测失败，已改用手工填写的模型列表：${String(error?.message || error || "unknown error")}`);
  }

  const allModelIds = uniqueStrings([...probeModelIds, ...manualModelIds]);
  if (!allModelIds.length) {
    throw new Error("没有探测到任何模型，也没有手工填写模型 ID。");
  }

  return {
    template,
    baseUrl: configBaseUrl,
    api: selectedApi,
    models: normalizeProbeModels(
      allModelIds,
      fallbackInputMode,
      fallbackContextWindow,
      fallbackMaxTokens,
      fallbackReasoning,
    ),
    notes: probeNotes,
    discoveredCount: probeModelIds.length,
    importedCount: allModelIds.length,
  };
}

async function connectQuickProvider(input, logger) {
  const templateId = String(input.templateId || "").trim();
  const template = QUICK_CONNECT_TEMPLATE_MAP.get(templateId);
  if (!template) {
    throw new Error(`不支持的接入类型: ${templateId}`);
  }

  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) {
    throw new Error(`Cannot read config: ${CONFIG_PATH}`);
  }

  const providerId = String(input.providerId || "").trim() || template.defaultProviderId;
  if (!isSafeId(providerId)) {
    throw new Error("Provider ID 只能包含字母、数字、点、横杠和下划线。");
  }

  const agentId = String(input.agentId || "").trim();
  const agents = Array.isArray(root.agents?.list) ? root.agents.list : [];
  if (agentId && !agents.some((item) => item.id === agentId)) {
    throw new Error(`Unknown agent: ${agentId}`);
  }

  const probeResult = await probeQuickConnectModels({
    ...input,
    templateId,
  });

  const providerRoot = ((root.models ||= {}).providers ||= {});
  root.models.mode = "merge";

  const existing = providerRoot[providerId] && typeof providerRoot[providerId] === "object" ? providerRoot[providerId] : {};
  existing.baseUrl = probeResult.baseUrl;
  existing.api = probeResult.api;
  if (String(input.apiKey || "").trim()) {
    existing.apiKey = String(input.apiKey || "").trim();
  } else if ("apiKey" in existing) {
    delete existing.apiKey;
  }

  const existingModels = Array.isArray(existing.models) ? existing.models : [];
  const modelMap = new Map(existingModels.map((item) => [String(item?.id || ""), item]));
  for (const model of probeResult.models) {
    const previous = modelMap.get(model.id);
    modelMap.set(model.id, previous ? { ...previous, ...model } : model);
  }
  existing.models = [...modelMap.values()].sort((left, right) => String(left.name || left.id).localeCompare(String(right.name || right.id)));
  providerRoot[providerId] = existing;

  const defaults = ((root.agents ||= {}).defaults ||= {});
  const defaultModels = (defaults.models ||= {});
  for (const model of existing.models) {
    const modelRef = `${providerId}/${model.id}`;
    if (!defaultModels[modelRef] || typeof defaultModels[modelRef] !== "object") {
      defaultModels[modelRef] = {};
    }
  }

  const preferredModelId = String(input.preferredModelId || "").trim();
  let boundModelRef = "";
  if (agentId) {
    if (preferredModelId) {
      if (!existing.models.some((item) => String(item?.id || "") === preferredModelId)) {
        throw new Error(`找不到要绑定的模型 ID: ${preferredModelId}`);
      }
      boundModelRef = `${providerId}/${preferredModelId}`;
    } else if (probeResult.models.length === 1) {
      boundModelRef = `${providerId}/${probeResult.models[0].id}`;
    }
  }

  if (boundModelRef) {
    applyAgentModel(root, agentId, boundModelRef);
  }

  const backupPath = await writeConfigSnapshot(root, logger);
  logger.info?.(`${PLUGIN_ID}: quick connected ${templateId} -> ${providerId} (${probeResult.importedCount} models)`);

  return {
    backupPath,
    templateId,
    templateLabel: template.label,
    providerId,
    importedCount: probeResult.importedCount,
    discoveredCount: probeResult.discoveredCount,
    agentId,
    boundModelRef,
    notes: probeResult.notes,
  };
}

function summarizeCustomProviders(config, agents = []) {
  const providerRoot = config?.models?.providers;
  if (!providerRoot || typeof providerRoot !== "object") return [];

  const bindings = new Map();
  for (const agent of agents) {
    const modelKey = String(agent.model || "");
    const slashIndex = modelKey.indexOf("/");
    if (slashIndex <= 0) continue;
    const providerId = modelKey.slice(0, slashIndex);
    const items = bindings.get(providerId) || [];
    items.push(agent.id);
    bindings.set(providerId, items);
  }

  return Object.entries(providerRoot)
    .filter(([, value]) => value && typeof value === "object" && typeof value.baseUrl === "string" && Array.isArray(value.models))
    .map(([providerId, value]) => ({
      id: providerId,
      label: humanizeProviderId(providerId),
      baseUrl: String(value.baseUrl || ""),
      api: String(value.api || ""),
      hasApiKey: Boolean(String(value.apiKey || "").trim()),
      modelCount: value.models.length,
      boundAgents: [...new Set(bindings.get(providerId) || [])],
      models: value.models.map((model) => ({
        id: String(model?.id || ""),
        name: String(model?.name || model?.id || ""),
        input: Array.isArray(model?.input) ? model.input : [],
        reasoning: Boolean(model?.reasoning),
        contextWindow: Number(model?.contextWindow || 0),
        maxTokens: Number(model?.maxTokens || 0),
      })),
    }))
    .sort((left, right) => left.label.localeCompare(right.label));
}

async function upsertCustomProvider(input, logger) {
  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) {
    throw new Error(`Cannot read config: ${CONFIG_PATH}`);
  }

  const providerId = String(input.providerId || "").trim();
  const baseUrl = String(input.baseUrl || "").trim();
  const api = String(input.api || "").trim();
  const modelId = String(input.modelId || "").trim();
  const modelName = String(input.modelName || "").trim() || modelId;
  const apiKey = String(input.apiKey || "").trim();
  const agentId = String(input.agentId || "").trim();

  if (!isSafeId(providerId)) {
    throw new Error("Custom Provider ID 只能包含字母、数字、点、横杠和下划线。");
  }
  if (!isSafeCustomModelId(modelId)) {
    throw new Error("模型 ID 只能包含字母、数字、点、冒号、横杠和下划线，不能带斜杠。");
  }
  if (!baseUrl.startsWith("http://") && !baseUrl.startsWith("https://")) {
    throw new Error("Base URL 必须以 http:// 或 https:// 开头。");
  }
  if (!CUSTOM_PROVIDER_API_SET.has(api)) {
    throw new Error(`不支持的 API 类型: ${api}`);
  }

  const agents = Array.isArray(root.agents?.list) ? root.agents.list : [];
  if (agentId && !agents.some((item) => item.id === agentId)) {
    throw new Error(`Unknown agent: ${agentId}`);
  }

  const contextWindow = parsePositiveInteger(input.contextWindow, 128000);
  const maxTokens = parsePositiveInteger(input.maxTokens, 8192);
  const reasoning = ["1", "true", "on", "yes"].includes(String(input.reasoning || "").trim().toLowerCase());
  const modelRef = `${providerId}/${modelId}`;
  const providerRoot = ((root.models ||= {}).providers ||= {});
  root.models.mode = "merge";

  const providerConfig = providerRoot[providerId] && typeof providerRoot[providerId] === "object" ? providerRoot[providerId] : {};
  providerConfig.baseUrl = baseUrl;
  providerConfig.api = api;
  if (apiKey) {
    providerConfig.apiKey = apiKey;
  } else if ("apiKey" in providerConfig) {
    delete providerConfig.apiKey;
  }

  const models = Array.isArray(providerConfig.models) ? providerConfig.models : [];
  const existingModel = models.find((item) => String(item?.id || "") === modelId);
  const nextModel = {
    id: modelId,
    name: modelName,
    reasoning,
    input: normalizeCustomProviderInput(input.inputMode),
    cost: {
      input: 0,
      output: 0,
      cacheRead: 0,
      cacheWrite: 0,
    },
    contextWindow,
    maxTokens,
  };
  if (existingModel) {
    Object.assign(existingModel, nextModel);
  } else {
    models.push(nextModel);
  }
  providerConfig.models = models;
  providerRoot[providerId] = providerConfig;

  const defaults = ((root.agents ||= {}).defaults ||= {});
  const defaultModels = (defaults.models ||= {});
  if (!defaultModels[modelRef] || typeof defaultModels[modelRef] !== "object") {
    defaultModels[modelRef] = {};
  }

  if (agentId) {
    applyAgentModel(root, agentId, modelRef);
  }

  const backupPath = await writeConfigSnapshot(root, logger);
  logger.info?.(`${PLUGIN_ID}: upserted custom provider ${providerId} -> ${modelRef}`);
  return {
    backupPath,
    providerId,
    modelRef,
    agentId,
  };
}

async function runOpenAiLoginFlow({ agentId, agentDir, modelKey, session, logger }) {
  const prompter = createLoginPrompter(session);
  const runtime = createLoginRuntime(session, logger);
  const creds = await loginOpenAICodexOAuth({
    prompter,
    runtime,
    isRemote: isRemoteLoginEnvironment(),
    openUrl: async (url) => {
      await openLoginUrl(session, url);
    },
    localBrowserMessage: "请在浏览器完成 OpenAI 登录…",
  });
  if (!creds) {
    throw new Error("OpenAI OAuth 没有返回凭据。");
  }

  const profileId = await writeOAuthCredentials(OPENAI_PROVIDER, creds, agentDir, {
    syncSiblingAgents: false,
  });
  return await applyLoginResult({
    agentId,
    providerId: OPENAI_PROVIDER,
    modelKey,
    logger,
    result: {
      profiles: [
        {
          profileId,
          credential: {
            type: "oauth",
            provider: OPENAI_PROVIDER,
            ...creds,
          },
        },
      ],
    },
  });
}

async function runPluginProviderLoginFlow({ config, agentId, agentDir, workspaceDir, providerId, methodId, modelKey, session, logger }) {
  const providers = resolvePluginProviders({
    config,
    workspaceDir,
  });
  const provider = providers.find((item) => item.id === providerId);
  if (!provider) {
    throw new Error(`当前没有加载这个运营商的登录插件: ${providerId}`);
  }

  const method =
    provider.auth.find((item) => item.id === methodId) ||
    (provider.auth.length === 1 ? provider.auth[0] : null);
  if (!method) {
    throw new Error(`这个运营商缺少可用的登录方式: ${providerId}`);
  }

  const result = await method.run({
    config,
    agentDir,
    workspaceDir,
    prompter: createLoginPrompter(session),
    runtime: createLoginRuntime(session, logger),
    isRemote: isRemoteLoginEnvironment(),
    openUrl: async (url) => {
      await openLoginUrl(session, url);
    },
    oauth: {
      createVpsAwareHandlers: (params) => createVpsAwareOAuthHandlers(params),
    },
  });

  return await applyLoginResult({
    agentId,
    providerId,
    modelKey,
    logger,
    result,
  });
}

async function executeLoginSession(api, sessionId) {
  const session = LOGIN_SESSIONS.get(sessionId);
  if (!session) return;

  try {
    setLoginProgress(session, "正在准备登录上下文…", "running");
    const config = (await readJsonIfExists(CONFIG_PATH, api.config || {})) || api.config || {};
    const entries = Array.isArray(config.agents?.list) ? config.agents.list : [];
    const entry = entries.find((item) => item.id === session.agentId);
    if (!entry) {
      throw new Error(`找不到这个 agent: ${session.agentId}`);
    }

    const agentDir = deriveAgentDir(session.agentId, entry);
    const workspaceDir = deriveWorkspace(session.agentId, entry, config.agents?.defaults || {});
    const result =
      session.providerId === OPENAI_PROVIDER
        ? await runOpenAiLoginFlow({
            agentId: session.agentId,
            agentDir,
            modelKey: session.modelKey,
            session,
            logger: api.logger,
          })
        : await runPluginProviderLoginFlow({
            config,
            agentId: session.agentId,
            agentDir,
            workspaceDir,
            providerId: session.providerId,
            methodId: session.methodId,
            modelKey: session.modelKey,
            session,
            logger: api.logger,
          });

    session.result = {
      ...result,
      restartNeeded: true,
    };
    setLoginProgress(session, "登录完成，配置已经写入。点下面按钮重启 Gateway 后生效。", "completed");
    pushLoginNote(
      session,
      "完成",
      `已绑定到 Agent ${session.agentId}。${result.profileIds.length ? ` Profiles: ${result.profileIds.join(", ")}` : ""}`,
    );
  } catch (error) {
    session.error = String(error?.message || error || "Unknown error");
    setLoginProgress(session, `登录失败: ${session.error}`, "failed");
    pushLoginNote(session, "失败", session.error);
    api.logger.error?.(`${PLUGIN_ID}: login session failed`, error);
  } finally {
    session.updatedAt = nowIso();
  }
}

async function loadModelCatalog(forceRefresh = false) {
  if (!forceRefresh && MODEL_CATALOG_CACHE.value && Date.now() < MODEL_CATALOG_CACHE.expiresAt) {
    return MODEL_CATALOG_CACHE.value;
  }

  const payload = await runOpenClawJson(["models", "list", "--all", "--json"], { timeoutMs: 60000 });
  const providerMap = new Map();

  for (const model of payload.models || []) {
    const key = String(model.key || "");
    const slashIndex = key.indexOf("/");
    const providerId = slashIndex > 0 ? key.slice(0, slashIndex) : key;
    const providerEntry =
      providerMap.get(providerId) ||
      {
        id: providerId,
        label: humanizeProviderId(providerId),
        totalCount: 0,
        availableCount: 0,
        missingCount: 0,
        models: [],
      };

    providerEntry.totalCount += 1;
    providerEntry.availableCount += model.available ? 1 : 0;
    providerEntry.missingCount += model.missing ? 1 : 0;
    providerEntry.models.push({
      key,
      name: model.name || key,
      input: model.input || "",
      contextWindow: Number(model.contextWindow || 0),
      available: Boolean(model.available),
      missing: Boolean(model.missing),
      local: Boolean(model.local),
      tags: Array.isArray(model.tags) ? model.tags : [],
    });
    providerMap.set(providerId, providerEntry);
  }

  const providers = [...providerMap.values()]
    .map((provider) => ({
      ...provider,
      models: provider.models.sort((left, right) => left.name.localeCompare(right.name)),
    }))
    .sort((left, right) => {
      if (right.availableCount !== left.availableCount) return right.availableCount - left.availableCount;
      return left.label.localeCompare(right.label);
    });

  const catalog = {
    generatedAt: new Date().toISOString(),
    count: Number(payload.count || providers.reduce((sum, item) => sum + item.totalCount, 0)),
    providers,
  };

  MODEL_CATALOG_CACHE.value = catalog;
  MODEL_CATALOG_CACHE.expiresAt = Date.now() + MODEL_CATALOG_CACHE_TTL_MS;
  return catalog;
}

function collectAllowedModels(config, agentEntries) {
  const fromDefaults = Object.keys(config?.agents?.defaults?.models || {});
  const fromAgents = agentEntries
    .map((entry) => entry.model)
    .filter((value) => typeof value === "string" && value.length > 0);
  const fromPrimary = [config?.agents?.defaults?.model?.primary].filter(Boolean);
  return [...new Set([...fromAgents, ...fromPrimary, ...fromDefaults])];
}

function groupAuthProfilesByProvider(auth = {}) {
  const groups = new Map();
  const profiles = Array.isArray(auth?.profiles) ? auth.profiles : [];
  for (const profile of profiles) {
    const providerId = String(profile.provider || "unknown").trim() || "unknown";
    if (!groups.has(providerId)) {
      groups.set(providerId, {
        providerId,
        providerLabel: humanizeProviderId(providerId),
        profiles: [],
      });
    }
    groups.get(providerId).profiles.push(profile);
  }

  return [...groups.values()]
    .map((group) => ({
      ...group,
      profiles: group.profiles.slice().sort((left, right) => String(left.id || "").localeCompare(String(right.id || ""))),
    }))
    .sort((left, right) => left.providerLabel.localeCompare(right.providerLabel));
}

async function readAuthSummary(authPath) {
  const root = await readJsonIfExists(authPath, null);
  if (!root || typeof root !== "object") {
    return {
      exists: false,
      profiles: [],
      emails: [],
      providers: [],
      openaiProfiles: [],
    };
  }

  const profilesRoot = root.profiles && typeof root.profiles === "object" ? root.profiles : root;
  const profiles = Object.entries(profilesRoot)
    .filter(([, value]) => value && typeof value === "object")
    .map(([id, value]) => {
      const claims = summarizeClaims(decodeJwtPayload(value.idToken || value.accessToken || ""));
      return {
        id,
        provider: value.provider || "",
        email: value.email || claims.email || "",
        label: value.label || "",
        accountId: value.accountId || claims.accountId || "",
        organization: claims.organization || "",
        plan: claims.plan || "",
        expiresAt: value.expiresAt || claims.expiresAt || "",
        hasAccessToken: Boolean(value.accessToken),
        hasIdToken: Boolean(value.idToken),
        hasRefreshToken: Boolean(value.refreshToken),
      };
    });

  return {
    exists: true,
    profiles,
    emails: [...new Set(profiles.map((item) => item.email).filter(Boolean))],
    providers: [...new Set(profiles.map((item) => item.provider).filter(Boolean))],
    openaiProfiles: profiles.filter((item) => item.provider === OPENAI_PROVIDER),
  };
}

async function buildSnapshot(api) {
  const config = (await readJsonIfExists(CONFIG_PATH, api.config || {})) || api.config || {};
  const defaults = config.agents?.defaults || {};
  const entries = Array.isArray(config.agents?.list) ? config.agents.list : [];
  const bindings = Array.isArray(config.bindings) ? config.bindings : [];
  const allowedModels = collectAllowedModels(config, entries);
  const activeIds = new Set(entries.map((entry) => entry.id).filter(Boolean));
  const telegramAccounts = Object.keys(config.channels?.telegram?.accounts || {}).filter((key) => key !== "default");
  const modelCatalog = await loadModelCatalog();
  const workspaceDir = deriveWorkspace("main", entries.find((entry) => entry.id === "main") || {}, defaults);
  const loginCatalog = loadLoginCatalog(config, workspaceDir);
  const apiKeyCatalog = loadApiKeyCatalog(modelCatalog);
  const vendorCatalog = buildVendorCatalog(modelCatalog, loginCatalog, apiKeyCatalog);

  const agentDirsOnDisk = await fs
    .readdir(AGENTS_DIR, { withFileTypes: true })
    .then((items) => items.filter((item) => item.isDirectory()).map((item) => item.name))
    .catch(() => []);

  const agents = [];
  for (const entry of entries) {
    const agentId = entry.id;
    const agentDir = deriveAgentDir(agentId, entry);
    const workspace = deriveWorkspace(agentId, entry, defaults);
    const authPath = path.join(agentDir, "auth-profiles.json");
    const auth = await readAuthSummary(authPath);
    const agentBindings = bindings.filter((binding) => binding.agentId === agentId).map(summarizeBinding);
    const telegramBinding = agentBindings.find((binding) => binding.channel === TELEGRAM_CHANNEL);

    agents.push({
      id: agentId,
      name: entry.name || entry.identity?.name || agentId,
      model: entry.model || defaults.model?.primary || "",
      workspace,
      agentDir,
      authPath,
      auth,
      bindings: agentBindings,
      telegramAccountId: telegramBinding?.accountId || "",
    });
  }

  const dirCounts = agents.reduce((map, agent) => {
    map.set(agent.agentDir, (map.get(agent.agentDir) || 0) + 1);
    return map;
  }, new Map());

  const diagnostics = [];
  for (const agent of agents) {
    if (!agent.auth.exists) {
      diagnostics.push({
        level: "warn",
        agentId: agent.id,
        code: "missing-auth",
        message: `缺少登录文件: ${agent.authPath}`,
      });
    }
    if (!agent.bindings.length) {
      diagnostics.push({
        level: "warn",
        agentId: agent.id,
        code: "missing-binding",
        message: "这个 agent 还没有绑定任何机器人或频道",
      });
    }
    if ((dirCounts.get(agent.agentDir) || 0) > 1) {
      diagnostics.push({
        level: "error",
        agentId: agent.id,
        code: "shared-agent-dir",
        message: `agentDir 被多个 agent 共用: ${agent.agentDir}`,
      });
    }
    if (agent.model && !allowedModels.includes(agent.model)) {
      diagnostics.push({
        level: "warn",
        agentId: agent.id,
        code: "model-not-configured",
        message: `当前模型不在允许列表中: ${agent.model}`,
      });
    }
    if (!agent.model) {
      diagnostics.push({
        level: "warn",
        agentId: agent.id,
        code: "missing-model",
        message: "这个 agent 没有解析出可用模型",
      });
    }
  }

  for (const dirName of agentDirsOnDisk) {
    if (!activeIds.has(dirName)) {
      diagnostics.push({
        level: "info",
        agentId: dirName,
        code: "orphan-agent-dir",
        message: `磁盘上还有旧 agent 目录，但配置里没有启用: ${dirName}`,
      });
    }
  }

  const openaiEmailUsage = new Map();
  for (const agent of agents) {
    for (const email of agent.auth.openaiProfiles.map((item) => item.email).filter(Boolean)) {
      const agentIds = openaiEmailUsage.get(email) || [];
      agentIds.push(agent.id);
      openaiEmailUsage.set(email, agentIds);
    }
  }
  for (const [email, agentIds] of openaiEmailUsage.entries()) {
    if (agentIds.length > 1) {
      diagnostics.push({
        level: "warn",
        agentId: agentIds.join(","),
        code: "shared-openai-email",
        message: `同一个 OpenAI 账号似乎同时出现在多个 agent 中: ${email} (${agentIds.join(", ")})`,
      });
    }
  }

  const customProviders = summarizeCustomProviders(config, agents);
  const sessionOverview = await loadSessionOverview();
  if (sessionOverview.error) {
    diagnostics.push({
      level: "warn",
      agentId: "system",
      code: "sessions-unavailable",
      message: `无法读取最近会话状态: ${sessionOverview.error}`,
    });
  }

  const boardConfig = await readBoardConfig(agents);
  const agentsWithRuntime = agents.map((agent) => {
    const agentDiagnostics = findDiagnosticsForAgent(diagnostics, agent.id);
    const runtime = deriveAgentRuntimeStatus(agent, sessionOverview.byAgent[agent.id] || [], agentDiagnostics);
    return {
      ...agent,
      runtime,
      boardMeta: boardConfig.agents[agent.id] || { groupId: "ungrouped", label: "", role: "", note: "", order: 0 },
    };
  });
  const board = buildControlBoard(boardConfig, agentsWithRuntime);

  return {
    generatedAt: new Date().toISOString(),
    pluginId: PLUGIN_ID,
    route: PLUGIN_ROUTE,
    stateDir: STATE_DIR,
    configPath: CONFIG_PATH,
    gateway: {
      port: config.gateway?.port || DEFAULT_WS_PORT,
      bind: config.gateway?.bind || "loopback",
    },
    defaultModel: defaults.model?.primary || "",
    telegramAccounts,
    allowedModels,
    modelCatalog,
    loginCatalog,
    apiKeyCatalog,
    vendorCatalog,
    customProviders,
    loginSessions: listLoginSessions(),
    sessionOverview,
    boardConfig,
    board,
    agents: agentsWithRuntime,
    diagnostics,
  };
}

function describeLoginStatus(status) {
  switch (status) {
    case "starting":
      return "准备中";
    case "running":
      return "登录进行中";
    case "waiting_browser":
      return "等待浏览器授权";
    case "waiting_input":
      return "等待你继续输入";
    case "completed":
      return "已完成";
    case "failed":
      return "已失败";
    default:
      return status || "未知";
  }
}

function renderRuntimeBadge(runtime) {
  return `<span class="board-status is-${htmlEscape(runtime.tone)}"><span class="status-dot"></span>${htmlEscape(runtime.label)}</span>`;
}

function renderControlBoardSection(snapshot) {
  const statusTotals = snapshot.board?.statusTotals || { working: 0, idle: 0, offline: 0, error: 0 };
  const groups = Array.isArray(snapshot.board?.groups) ? snapshot.board.groups : [];
  const columns = groups
    .map((group) => {
      const groupStats = group.stats || { working: 0, idle: 0, offline: 0, error: 0 };
      const cards = (group.agents || []).length
        ? group.agents
            .map((agent) => {
              const noteText = agent.boardNote || agent.runtime?.note || "";
              const recentFlow = agent.runtime?.flow || "等待任务";
              return `
                <article class="control-agent-card status-${htmlEscape(agent.runtime?.status || "offline")}">
                  <div class="control-agent-head">
                    <div class="control-agent-title-block">
                      <strong>${htmlEscape(agent.boardLabel || agent.name || agent.id)}</strong>
                      <span>${htmlEscape(agent.id)}${agent.boardRole ? ` · ${htmlEscape(agent.boardRole)}` : ""}</span>
                    </div>
                    ${renderRuntimeBadge(agent.runtime)}
                  </div>
                  <div class="control-agent-meta">
                    <span>模型 · ${htmlEscape(agent.model || "未配置")}</span>
                    <span>最近 · ${htmlEscape(agent.runtime?.lastActivityText || "暂无会话")}</span>
                    <span>会话 · ${htmlEscape(String(agent.runtime?.sessionCount || 0))}</span>
                  </div>
                  <div class="control-agent-flow-inline">
                    <span class="flow-pill">${htmlEscape(recentFlow)}</span>
                    ${noteText ? `<span class="control-agent-note">${htmlEscape(noteText)}</span>` : ""}
                  </div>
                </article>
              `;
            })
            .join("")
        : `<div class="control-group-empty">这个分组里还没有 Agent。</div>`;

      return `
        <section class="control-group" style="--group-color:${htmlEscape(group.color || "#4f7ee8")}">
          <div class="control-group-head">
            <div>
              <strong>${htmlEscape(group.label)}</strong>
              <p>${htmlEscape(group.description || "按分组监控 Agent 的实时状态。")}</p>
            </div>
            <span class="pill">${htmlEscape(String((group.agents || []).length))} 个</span>
          </div>
          <div class="control-group-stats">
            <span>工作 ${htmlEscape(String(groupStats.working || 0))}</span>
            <span>空闲 ${htmlEscape(String(groupStats.idle || 0))}</span>
            <span>离线 ${htmlEscape(String(groupStats.offline || 0))}</span>
            <span>报错 ${htmlEscape(String(groupStats.error || 0))}</span>
          </div>
          <div class="control-agent-list">${cards}</div>
        </section>
      `;
    })
    .join("");

  return `
    <section class="card control-board-card">
      <div class="section-intro">
        <span class="eyebrow">总控中心</span>
        <h2>Agent 工作流程板</h2>
        <p class="muted">这里只做监控，不铺开详情。Agent 多了以后也能继续往下扩，不会越加越大。</p>
      </div>
      <div class="control-board-topbar">
        <div class="control-status-pill is-working">工作中 ${htmlEscape(String(statusTotals.working || 0))}</div>
        <div class="control-status-pill is-idle">空闲 ${htmlEscape(String(statusTotals.idle || 0))}</div>
        <div class="control-status-pill is-offline">离线 ${htmlEscape(String(statusTotals.offline || 0))}</div>
        <div class="control-status-pill is-error">报错 ${htmlEscape(String(statusTotals.error || 0))}</div>
        <div class="control-board-meta">最近会话 ${htmlEscape(String(snapshot.sessionOverview?.count || 0))} 条 · 上次刷新 ${htmlEscape(snapshot.generatedAt)}</div>
      </div>
      <div class="control-board-grid">${columns}</div>
    </section>
  `;
}

function renderControlBoardManageSection(snapshot, tokenField) {
  const groupLabelMap = new Map(
    (snapshot.board.groups || []).map((group) => [group.id, group.label]),
  );
  const groupOptions = [
    `<option value="ungrouped">未分组</option>`,
    ...snapshot.board.groups
      .filter((group) => group.id !== "ungrouped")
      .map((group) => `<option value="${htmlEscape(group.id)}">${htmlEscape(group.label)}</option>`),
  ].join("");

  const groupEditors = snapshot.board.groups
    .filter((group) => group.id !== "ungrouped")
    .map((group) => {
      const hasAgents = (group.agents || []).length > 0;
      const groupAgentCount = (group.agents || []).length;
      return `
        <details class="board-editor-card" ${groupAgentCount <= 1 ? "open" : ""}>
          <summary class="board-editor-summary">
            <div class="board-editor-summary-copy">
              <strong>${htmlEscape(group.label)}</strong>
              <span>${htmlEscape(group.id)} · ${htmlEscape(group.description || "还没有分组说明")}</span>
            </div>
            <div class="board-editor-summary-meta">
              <span class="board-mini-pill">${htmlEscape(String(groupAgentCount))} 个 Agent</span>
              <span class="flow-pill">${htmlEscape(group.id)}</span>
            </div>
          </summary>
          <div class="board-editor-body">
            <form method="post" action="${PLUGIN_ROUTE}/actions/save-board-group" class="stack compact-form">
              ${tokenField}
              <input type="hidden" name="groupId" value="${htmlEscape(group.id)}" />
              <div class="subgrid">
                <label>
                  <span>分组名称</span>
                  <input type="text" name="label" value="${htmlEscape(group.label)}" />
                </label>
                <label>
                  <span>颜色</span>
                  <input type="text" name="color" value="${htmlEscape(group.color)}" placeholder="#4f7ee8" />
                </label>
              </div>
              <label>
                <span>分组说明</span>
                <input type="text" name="description" value="${htmlEscape(group.description || "")}" placeholder="例如：负责运营和投放相关流程" />
              </label>
              <div class="actions-row compact-actions">
                <button type="submit">保存分组</button>
              </div>
            </form>
            <form method="post" action="${PLUGIN_ROUTE}/actions/delete-board-group" class="compact-inline">
              ${tokenField}
              <input type="hidden" name="groupId" value="${htmlEscape(group.id)}" />
              <button type="submit" class="secondary-button" ${hasAgents ? "disabled" : ""}>删除分组</button>
              <span class="muted">${hasAgents ? "先把 Agent 挪走后才能删" : "空组可直接删除"}</span>
            </form>
          </div>
        </details>
      `;
    })
    .join("");

  const agentEditors = snapshot.agents
    .map((agent, index) => {
      const meta = agent.boardMeta || {};
      const groupLabel = groupLabelMap.get(meta.groupId || "ungrouped") || "未分组";
      const roleLabel = meta.role || "未设角色";
      const noteLabel = meta.note || "还没有备注";
      return `
        <details class="board-agent-editor-shell" ${index === 0 ? "open" : ""}>
          <summary class="board-agent-editor-summary">
            <div class="board-agent-editor-summary-copy">
              <strong>${htmlEscape(agent.name)}</strong>
              <span>${htmlEscape(agent.id)} · ${htmlEscape(agent.model || "未配置模型")}</span>
            </div>
            <div class="board-agent-editor-summary-meta">
              ${renderRuntimeBadge(agent.runtime)}
              <span class="board-mini-pill">分组 · ${htmlEscape(groupLabel)}</span>
              <span class="board-mini-pill">角色 · ${htmlEscape(roleLabel)}</span>
            </div>
            <div class="board-agent-editor-note">${htmlEscape(noteLabel)}</div>
          </summary>
          <form method="post" action="${PLUGIN_ROUTE}/actions/save-agent-board-meta" class="board-agent-config board-agent-config-form">
            ${tokenField}
            <input type="hidden" name="agentId" value="${htmlEscape(agent.id)}" />
            <div class="board-agent-config-head">
              <div>
                <strong>${htmlEscape(agent.name)}</strong>
                <span>${htmlEscape(agent.id)} · ${htmlEscape(agent.model || "未配置模型")}</span>
              </div>
              ${renderRuntimeBadge(agent.runtime)}
            </div>
            <div class="subgrid">
              <label>
                <span>看板显示名</span>
                <input type="text" name="label" value="${htmlEscape(meta.label || "")}" placeholder="${htmlEscape(agent.name)}" />
              </label>
              <label>
                <span>角色 / 职能</span>
                <input type="text" name="role" value="${htmlEscape(meta.role || "")}" placeholder="例如：客服、运营、技术支持" />
              </label>
              <label>
                <span>放到哪个分组</span>
                <select name="groupId">
                  ${groupOptions.replace(`value="${htmlEscape(meta.groupId || "ungrouped")}"`, `value="${htmlEscape(meta.groupId || "ungrouped")}" selected`)}
                </select>
              </label>
              <label>
                <span>列内顺序</span>
                <input type="number" name="order" value="${htmlEscape(String(meta.order || 0))}" />
              </label>
            </div>
            <label>
              <span>备注 / 当前职责说明</span>
              <input type="text" name="note" value="${htmlEscape(meta.note || "")}" placeholder="例如：负责新用户咨询、夜间值守等" />
            </label>
            <button type="submit">保存这个 Agent 的总控位置</button>
          </form>
        </details>
      `;
    })
    .join("");

  return `
    <section class="card control-board-manage-card">
      <div class="section-intro">
        <span class="eyebrow">总控管理</span>
        <h2>分组、备注和摆放顺序</h2>
        <p class="muted">上面的看板负责监控，这里负责管理。后面你想扩到 10 个、20 个 Agent，也还是在这里分组和整理。</p>
      </div>
      <div class="control-manage-grid">
        <div class="panel control-manage-panel">
          <div class="helper-head">
            <strong>新增分组</strong>
            <span class="muted">先建业务组，再把 Agent 分过去。</span>
          </div>
          <form method="post" action="${PLUGIN_ROUTE}/actions/add-board-group" class="stack compact-form">
            ${tokenField}
            <div class="subgrid">
              <label>
                <span>分组 ID</span>
                <input type="text" name="groupId" placeholder="marketing" />
              </label>
              <label>
                <span>分组名称</span>
                <input type="text" name="label" placeholder="市场组" />
              </label>
              <label>
                <span>颜色</span>
                <input type="text" name="color" placeholder="#f0a347" />
              </label>
            </div>
            <label>
              <span>分组说明</span>
              <input type="text" name="description" placeholder="这个组主要负责什么工作" />
            </label>
            <button type="submit">新增这个分组</button>
          </form>
          <div class="board-editor-list">${groupEditors || '<div class="control-group-empty">还没有自定义分组，先从上面新增一个。</div>'}</div>
        </div>
        <div class="panel control-manage-panel">
          <div class="helper-head">
            <strong>Agent 编排</strong>
            <span class="muted">先看摘要，确认后再展开编辑。这样一眼更容易看清每个 Agent 现在归哪一组。</span>
          </div>
          <div class="board-agent-config-list">${agentEditors}</div>
        </div>
      </div>
    </section>
  `;
}

function renderLoginSessionCard(activeLogin, tokenField) {
  if (!activeLogin) {
    return `
      <section class="card gateway-card">
        <h2>网页登录流程</h2>
        <p class="muted">如果某个模型显示“需先登录/配置”，就在上面的目录里选好运营商、模型和 Agent，然后点“登录这个运营商并绑定到 Agent”。</p>
      </section>
    `;
  }

  const browserActions = activeLogin.browserUrls.length
    ? activeLogin.browserUrls
        .map(
          (url, index) =>
            `<a class="action" href="${htmlEscape(url)}" target="_blank" rel="noreferrer">打开授权页面 ${index + 1}</a>`,
        )
        .join("")
    : `<p class="muted">当前还没有拿到浏览器授权链接。</p>`;

  const notes = activeLogin.notes.length
    ? activeLogin.notes
        .map(
          (note) =>
            `<li><strong>${htmlEscape(note.title || "提示")}</strong><br /><pre>${htmlEscape(note.message || "")}</pre></li>`,
        )
        .join("")
    : `<li class="muted">暂时还没有更多说明。</li>`;

  let promptHtml = "";
  if (activeLogin.prompt) {
    if (activeLogin.prompt.type === "select") {
      const options = (activeLogin.prompt.options || [])
        .map(
          (option) =>
            `<option value="${htmlEscape(option.value)}">${htmlEscape(option.label)}${
              option.hint ? ` - ${htmlEscape(option.hint)}` : ""
            }</option>`,
        )
        .join("");
      promptHtml = `
        <form method="post" action="${PLUGIN_ROUTE}/actions/login-session-input" class="stack">
          ${tokenField}
          <input type="hidden" name="sessionId" value="${htmlEscape(activeLogin.id)}" />
          <label>
            <span>${htmlEscape(activeLogin.prompt.message)}</span>
            <select name="value">${options}</select>
          </label>
          <button type="submit">提交并继续</button>
        </form>
      `;
    } else if (activeLogin.prompt.type === "confirm") {
      promptHtml = `
        <form method="post" action="${PLUGIN_ROUTE}/actions/login-session-input" class="stack">
          ${tokenField}
          <input type="hidden" name="sessionId" value="${htmlEscape(activeLogin.id)}" />
          <label>
            <span>${htmlEscape(activeLogin.prompt.message)}</span>
            <select name="value">
              <option value="true"${activeLogin.prompt.initialValue ? " selected" : ""}>是</option>
              <option value="false"${activeLogin.prompt.initialValue ? "" : " selected"}>否</option>
            </select>
          </label>
          <button type="submit">提交并继续</button>
        </form>
      `;
    } else {
      promptHtml = `
        <form method="post" action="${PLUGIN_ROUTE}/actions/login-session-input" class="stack">
          ${tokenField}
          <input type="hidden" name="sessionId" value="${htmlEscape(activeLogin.id)}" />
          <label>
            <span>${htmlEscape(activeLogin.prompt.message)}</span>
            <input
              type="text"
              name="value"
              value="${htmlEscape(activeLogin.prompt.initialValue || "")}"
              placeholder="${htmlEscape(activeLogin.prompt.placeholder || "")}"
              required
            />
          </label>
          <button type="submit">提交并继续</button>
        </form>
      `;
    }
  }

  const resultLines = activeLogin.result
    ? [
        activeLogin.result.profileIds?.length
          ? `已写入 profiles: ${activeLogin.result.profileIds.join(", ")}`
          : "没有返回 profile 列表",
        activeLogin.result.modelKey ? `目标模型: ${activeLogin.result.modelKey}` : "",
        activeLogin.result.backupPath ? `配置备份: ${activeLogin.result.backupPath}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return `
    <section class="card">
      <div class="card-head">
        <h2>网页登录流程</h2>
        <code>${htmlEscape(describeLoginStatus(activeLogin.status))}</code>
      </div>
      <dl class="meta">
        <div><dt>Agent</dt><dd>${htmlEscape(activeLogin.agentId)}</dd></div>
        <div><dt>运营商</dt><dd>${htmlEscape(activeLogin.providerLabel || activeLogin.providerId)}</dd></div>
        <div><dt>登录方式</dt><dd>${htmlEscape(activeLogin.methodLabel || activeLogin.methodId || "默认")}</dd></div>
        <div><dt>目标模型</dt><dd>${htmlEscape(activeLogin.modelKey || "登录完成后不改模型")}</dd></div>
      </dl>
      <div class="panel stack">
        <div class="helper">
          <div class="helper-head">
            <strong>当前进度</strong>
            <span class="muted">${htmlEscape(activeLogin.updatedAt || "")}</span>
          </div>
          <p>${htmlEscape(activeLogin.progressMessage || "等待开始…")}</p>
        </div>
        <div class="toolbar">${browserActions}</div>
        ${promptHtml || ""}
        ${
          activeLogin.result?.restartNeeded
            ? `<form method="post" action="${PLUGIN_ROUTE}/actions/restart" class="stack">
                ${tokenField}
                <button type="submit">登录已经写入配置，立即重启 Gateway 生效</button>
              </form>`
            : ""
        }
        ${
          resultLines
            ? `<div class="helper">
                <div class="helper-head"><strong>结果摘要</strong></div>
                <pre>${htmlEscape(resultLines)}</pre>
              </div>`
            : ""
        }
        ${
          activeLogin.error
            ? `<div class="helper">
                <div class="helper-head"><strong>错误</strong></div>
                <pre>${htmlEscape(activeLogin.error)}</pre>
              </div>`
            : ""
        }
        <div>
          <h3>过程记录</h3>
          <ul>${notes}</ul>
        </div>
      </div>
    </section>
  `;
}

function renderUnlockHtml(message = "") {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>AA 本地 Agent 管理器</title>
    <style>
      :root {
        color-scheme: dark;
        --bg: #111827;
        --card: #1f2937;
        --border: #374151;
        --text: #f3f4f6;
        --muted: #9ca3af;
        --accent: #2563eb;
        --error: #f87171;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: linear-gradient(180deg, #0f172a 0%, #111827 100%);
        color: var(--text);
      }
      .card {
        width: min(520px, 100%);
        padding: 24px;
        border-radius: 18px;
        background: rgba(31, 41, 55, 0.94);
        border: 1px solid var(--border);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.24);
      }
      h1 { margin: 0 0 12px; }
      p, label span { color: var(--muted); }
      .error {
        margin: 16px 0;
        padding: 12px 14px;
        border-radius: 12px;
        color: #fecaca;
        background: rgba(248, 113, 113, 0.15);
        border: 1px solid rgba(248, 113, 113, 0.35);
      }
      form { display: grid; gap: 12px; }
      input, button {
        width: 100%;
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid var(--border);
        background: #0f172a;
        color: var(--text);
      }
      button {
        cursor: pointer;
        background: var(--accent);
        border-color: var(--accent);
      }
      .hint {
        margin-top: 12px;
        font-size: 13px;
      }
      code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.92em;
      }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>AA 本地 Agent 管理器</h1>
      <p>先粘贴一次 OpenClaw 的 gateway token，页面就能解锁。</p>
      <p>在 WSL2 里运行 <code>openclaw dashboard --no-open</code>，把结果里 <code>#token=</code> 后面的内容复制过来。</p>
      ${message ? `<div class="error">${htmlEscape(message)}</div>` : ""}
      <form method="get" action="${PLUGIN_ROUTE}" id="unlock-form">
        <label>
          <span>Gateway token</span>
          <input type="password" name="token" id="unlock-token-input" placeholder="把 OPENCLAW_GATEWAY_TOKEN 粘贴到这里" />
        </label>
        <button type="submit">解锁页面</button>
      </form>
      <p class="hint">输入一次后，我会优先保存在当前浏览器会话里，不需要一直挂在地址栏里。</p>
    </main>
    <script>
      (function() {
        const storageKey = "aa-local-agent-manager.gateway-token";
        const form = document.getElementById("unlock-form");
        const input = document.getElementById("unlock-token-input");
        if (!form || !input) return;

        function openWithToken(token) {
          const trimmed = String(token || "").trim();
          if (!trimmed) return;
          try {
            window.sessionStorage.setItem(storageKey, trimmed);
          } catch (error) {
          }
          fetch(form.getAttribute("action") || window.location.pathname, {
            method: "GET",
            headers: {
              "X-OpenClaw-Token": trimmed,
            },
            credentials: "same-origin",
          })
            .then(function(response) {
              return response.text();
            })
            .then(function(text) {
              document.open();
              document.write(text);
              document.close();
            })
            .catch(function() {
              form.submit();
            });
        }

        try {
          const cached = window.sessionStorage.getItem(storageKey) || "";
          if (cached) {
            input.value = cached;
            openWithToken(cached);
            return;
          }
        } catch (error) {
        }

        form.addEventListener("submit", function(event) {
          event.preventDefault();
          openWithToken(input.value);
        });
      })();
    </script>
  </body>
</html>`;
}

function renderHtml_legacy_unused(snapshot, pluginCfg, routeToken = "", flashMessage = "", activeLoginSessionId = "") {
  const tokenField = routeToken
    ? `<input type="hidden" name="token" value="${htmlEscape(routeToken)}" />`
    : "";
  const refreshHref = withToken(PLUGIN_ROUTE, routeToken, activeLoginSessionId ? { loginSession: activeLoginSessionId } : {});
  const statusHref = withToken(`${PLUGIN_ROUTE}/status`, routeToken, { format: "json" });
  const vendorProviders = Array.isArray(snapshot.vendorCatalog?.providers)
    ? snapshot.vendorCatalog.providers.filter((provider) => Number(provider.totalCount || 0) > 0)
    : [];
  const activeLogin =
    snapshot.loginSessions.find((item) => item.id === activeLoginSessionId) ||
    snapshot.loginSessions.find((item) => ["starting", "running", "waiting_browser", "waiting_input"].includes(item.status)) ||
    null;
  const defaultModelOptions = snapshot.allowedModels
    .map((model) => {
      const selected = model === snapshot.defaultModel ? " selected" : "";
      return `<option value="${htmlEscape(model)}"${selected}>${htmlEscape(model)}</option>`;
    })
    .join("");
  const targetAgentOptions = snapshot.agents
    .map((agent) => `<option value="${htmlEscape(agent.id)}">${htmlEscape(agent.name)} (${htmlEscape(agent.id)})</option>`)
    .join("");
  const providerOptions = vendorProviders
    .map(
      (provider) =>
        `<option value="${htmlEscape(provider.id)}">${htmlEscape(provider.displayLabel || provider.label)} (${provider.availableCount}/${provider.totalCount} 可用)</option>`,
    )
    .join("");
  const vendorPayload = JSON.stringify(vendorProviders).replaceAll("<", "\\u003c");
  const targetAgentOptionsWithBlank =
    '<option value="">只保存到配置，不立即绑定 Agent</option>' + targetAgentOptions;
  const customProviderApiOptions = CUSTOM_PROVIDER_API_OPTIONS
    .map((item) => `<option value="${htmlEscape(item.value)}">${htmlEscape(item.label)}</option>`)
    .join("");
  const quickConnectTemplateOptions = QUICK_CONNECT_TEMPLATES
    .map((item) => `<option value="${htmlEscape(item.id)}">${htmlEscape(item.label)}</option>`)
    .join("");
  const quickConnectPayload = JSON.stringify(QUICK_CONNECT_TEMPLATES).replaceAll("<", "\\u003c");
  const catalogModelChoices = [];
  const seenCatalogModelKeys = new Set();
  for (const provider of vendorProviders) {
    for (const model of provider.models || []) {
      if (!model?.key || seenCatalogModelKeys.has(model.key)) continue;
      seenCatalogModelKeys.add(model.key);
      catalogModelChoices.push({
        key: model.key,
        name: model.name || model.key,
        providerLabel: model.providerLabel || provider.label || provider.id,
        available: Boolean(model.available),
      });
    }
  }
  catalogModelChoices.sort((left, right) => {
    const providerSort = String(left.providerLabel || "").localeCompare(String(right.providerLabel || ""));
    if (providerSort !== 0) return providerSort;
    return String(left.name || left.key).localeCompare(String(right.name || right.key));
  });
  const allowedModelCatalogOptions = catalogModelChoices
    .map((model) => {
      const status = model.available ? "可用" : "需认证/接入";
      const title = model.name === model.key ? `${model.providerLabel} / ${model.key}` : `${model.providerLabel} / ${model.name} (${model.key})`;
      return `<option value="${htmlEscape(model.key)}">${htmlEscape(title)} · ${htmlEscape(status)}</option>`;
    })
    .join("");
  const allowedModelUsageMap = new Map();
  for (const agent of snapshot.agents) {
    const modelKey = String(agent.model || "").trim();
    if (!modelKey) continue;
    const agentIds = allowedModelUsageMap.get(modelKey) || [];
    agentIds.push(agent.id);
    allowedModelUsageMap.set(modelKey, agentIds);
  }
  const customProviderList = Array.isArray(snapshot.customProviders) ? snapshot.customProviders : [];
  const customProviderCards = customProviderList.length
    ? customProviderList
        .map((provider) => {
          const models = provider.models.length
            ? provider.models
                .map((model) => {
                  const tags = [
                    model.reasoning ? "推理" : "非推理",
                    Array.isArray(model.input) && model.input.includes("image") ? "文本+图片" : "纯文本",
                    model.contextWindow ? `上下文 ${model.contextWindow}` : "",
                    model.maxTokens ? `最大输出 ${model.maxTokens}` : "",
                  ]
                    .filter(Boolean)
                    .join(" / ");
                  return `<li><code>${htmlEscape(provider.id + "/" + model.id)}</code> - ${htmlEscape(model.name)}${tags ? ` <span class="muted">(${htmlEscape(tags)})</span>` : ""}</li>`;
                })
                .join("")
            : "<li>这个 Provider 下面还没有模型。</li>";
          const agentSummary = provider.boundAgents.length ? provider.boundAgents.join(", ") : "暂时没有 Agent 正在使用";
          return `
            <div class="panel stack">
              <div class="helper-head">
                <strong>${htmlEscape(provider.label)}</strong>
                <code>${htmlEscape(provider.id)}</code>
              </div>
              <p class="muted"><code>${htmlEscape(provider.baseUrl)}</code></p>
              <p class="muted">API 类型: ${htmlEscape(provider.api)} | API Key: ${provider.hasApiKey ? "已配置" : "未配置"} | 使用中的 Agent: ${htmlEscape(agentSummary)}</p>
              <ul>${models}</ul>
            </div>
          `;
        })
        .join("")
    : '<div class="panel"><p class="muted">当前还没有保存任何 Custom Provider。你可以直接在下面新增，新增后会自动进入可切换模型列表。</p></div>';
  const quickConnectSection = `
      <section class="card robot-card">
        <h2>Custom Provider</h2>
        <p class="muted">这里是给新模型、新中转 API、官方目录还没更新的供应商准备的兜底入口。你直接填 Provider ID、Base URL、API 类型和模型 ID，保存后它就会进入 OpenClaw 的可切换模型列表。</p>
        ${customProviderCards}
        <form method="post" action="${PLUGIN_ROUTE}/actions/save-custom-provider" class="stack">
          ${tokenField}
          <div class="subgrid">
            <label>
              <span>Provider ID</span>
              <input type="text" name="providerId" placeholder="my-new-provider" required />
            </label>
            <label>
              <span>Base URL</span>
              <input type="text" name="baseUrl" placeholder="https://api.example.com/v1" required />
            </label>
            <label>
              <span>API 类型</span>
              <select name="api">${customProviderApiOptions}</select>
            </label>
            <label>
              <span>API Key（可选）</span>
              <input type="password" name="apiKey" placeholder="sk-..." autocomplete="off" />
            </label>
            <label>
              <span>模型 ID</span>
              <input type="text" name="modelId" placeholder="gpt-oss-120b" required />
            </label>
            <label>
              <span>模型显示名</span>
              <input type="text" name="modelName" placeholder="GPT OSS 120B (Custom Provider)" />
            </label>
            <label>
              <span>输入类型</span>
              <select name="inputMode">
                <option value="text">纯文本</option>
                <option value="text+image">文本 + 图片</option>
              </select>
            </label>
            <label>
              <span>上下文窗口</span>
              <input type="number" name="contextWindow" value="128000" min="1" />
            </label>
            <label>
              <span>最大输出 Tokens</span>
              <input type="number" name="maxTokens" value="8192" min="1" />
            </label>
            <label>
              <span>立即绑定到哪个 Agent</span>
              <select name="agentId">${targetAgentOptionsWithBlank}</select>
            </label>
            <label>
              <span>推理模型</span>
              <select name="reasoning">
                <option value="false">否</option>
                <option value="true">是</option>
              </select>
            </label>
          </div>
          <div class="helper">
            <div class="helper-head">
              <strong>使用说明</strong>
              <span class="muted">以后新模型没更新，也能直接在这里接进来</span>
            </div>
            <ul>
              <li>OpenAI 兼容接口一般选 <code>openai-completions</code> 或 <code>openai-responses</code>。</li>
              <li>保存后会自动把 <code>providerId/modelId</code> 加到允许模型列表。</li>
              <li>如果你选了 Agent，这个模型会立刻绑定到对应 agent，并在后台重启 Gateway。</li>
            </ul>
          </div>
          <button type="submit">保存 Custom Provider 并更新模型列表</button>
        </form>
      </section>
      ${rawLoginSection}
  `;

  const agentCards = snapshot.agents
    .map((agent, index) => {
      const modelOptions = snapshot.allowedModels
        .map((model) => {
          const selected = model === agent.model ? " selected" : "";
          return `<option value="${htmlEscape(model)}"${selected}>${htmlEscape(model)}</option>`;
        })
        .join("");

      const authSummary = agent.auth.exists
        ? agent.auth.profiles.length
          ? agent.auth.profiles
              .map((profile) => {
                const details = [
                  profile.email,
                  profile.plan,
                  profile.accountId ? `acct ${profile.accountId.slice(-8)}` : "",
                ]
                  .filter(Boolean)
                  .join(" | ");
                return `<li><code>${htmlEscape(profile.id)}</code>${details ? ` - ${htmlEscape(details)}` : ""}</li>`;
              })
              .join("")
          : "<li>还没有任何 profile</li>"
        : "<li>缺少登录文件</li>";

      const bindingSummary = agent.bindings.length
        ? agent.bindings
            .map(
              (binding) =>
                `<li>${htmlEscape(binding.channel || "unknown")} / ${htmlEscape(binding.accountId || "n/a")}</li>`,
            )
            .join("")
        : "<li>还没有绑定</li>";

      const openaiProfiles = agent.auth.openaiProfiles.length
        ? agent.auth.openaiProfiles
            .map((profile) => {
              const detailItems = [
                profile.email,
                profile.plan,
                profile.organization ? `org ${profile.organization}` : "",
                profile.accountId ? `acct ${profile.accountId.slice(-8)}` : "",
              ].filter(Boolean);
              return `<li><code>${htmlEscape(profile.id)}</code>${detailItems.length ? ` - ${htmlEscape(detailItems.join(" | "))}` : ""}</li>`;
            })
            .join("")
        : "<li>这个 agent 还没有检测到 OpenAI 登录 profile。</li>";

      const pinOptions = agent.auth.openaiProfiles
        .map(
          (profile) =>
            `<option value="${htmlEscape(profile.id)}">${htmlEscape(
              profile.email ? `${profile.id} (${profile.email})` : profile.id,
            )}</option>`,
        )
        .join("");

      const switchForm = pluginCfg.allowModelSwitch
        ? `
          <form method="post" action="${PLUGIN_ROUTE}/actions/switch-model" class="stack">
            ${tokenField}
            <input type="hidden" name="agentId" value="${htmlEscape(agent.id)}" />
            <label>
              <span>切换模型</span>
              <select name="model">${modelOptions}</select>
            </label>
            <button type="submit">保存模型并重启 Gateway</button>
          </form>
        `
        : `<p class="muted">插件配置里已经禁用了模型切换。</p>`;

      const gptSection = `
        <div class="panel stack">
          <div>
            <h3>GPT 账号</h3>
            <p class="muted">登录动作仍然走官方 OpenClaw CLI。这个页面负责帮你把正确的 profile 固定到正确的 agent 上。</p>
          </div>
          <ul>${openaiProfiles}</ul>
          <div class="subgrid">
            <form method="post" action="${PLUGIN_ROUTE}/actions/pin-openai-profile" class="stack">
              ${tokenField}
              <input type="hidden" name="agentId" value="${htmlEscape(agent.id)}" />
              <label>
                <span>固定 OpenAI profile</span>
                <select name="profileId" ${agent.auth.openaiProfiles.length ? "" : "disabled"}>
                  ${pinOptions || '<option value="">还没有 profile</option>'}
                </select>
              </label>
              <button type="submit" ${agent.auth.openaiProfiles.length ? "" : "disabled"}>固定 profile 并重启</button>
            </form>
            <form method="post" action="${PLUGIN_ROUTE}/actions/clear-openai-order" class="stack">
              ${tokenField}
              <input type="hidden" name="agentId" value="${htmlEscape(agent.id)}" />
              <label>
                <span>清除固定关系</span>
                <input type="text" value="${htmlEscape(OPENAI_PROVIDER)}" disabled />
              </label>
              <button type="submit">清除固定关系并重启</button>
            </form>
          </div>
          <div class="helper">
            <div class="helper-head">
              <strong>登录辅助命令</strong>
              <span class="muted">在 WSL2 Ubuntu 里运行</span>
            </div>
            <pre>openclaw models auth --agent ${htmlEscape(agent.id)} login --provider ${OPENAI_PROVIDER}
openclaw models auth order set --agent ${htmlEscape(agent.id)} --provider ${OPENAI_PROVIDER} &lt;profileId&gt;
openclaw gateway restart</pre>
          </div>
        </div>
      `;

      return `
        <details class="agent-shell" ${agent.id === snapshot.agents[0]?.id ? "open" : ""}>
          <summary class="agent-shell-summary">
            <div class="agent-shell-title">
              <strong>${htmlEscape(agent.name)}</strong>
              <span class="muted">${htmlEscape(agent.id)}</span>
            </div>
            <div class="agent-shell-pills">
              <span class="pill">${htmlEscape(agent.model || "(继承默认模型)")}</span>
              <span class="pill">${htmlEscape(agent.telegramAccountId || "未绑定")}</span>
              <span class="pill">${agent.bindings.length} 个绑定</span>
            </div>
          </summary>
          <div class="card agent-body">
            <dl class="meta">
              <div><dt>模型</dt><dd>${htmlEscape(agent.model || "(继承默认模型)")}</dd></div>
              <div><dt>Telegram 账号</dt><dd>${htmlEscape(agent.telegramAccountId || "未绑定")}</dd></div>
              <div><dt>工作目录</dt><dd><code>${htmlEscape(agent.workspace)}</code></dd></div>
              <div><dt>Agent 目录</dt><dd><code>${htmlEscape(agent.agentDir)}</code></dd></div>
              <div><dt>登录文件</dt><dd><code>${htmlEscape(agent.authPath)}</code></dd></div>
            </dl>
            <div class="columns">
              <div>
                <h3>绑定关系</h3>
                <ul>${bindingSummary}</ul>
              </div>
              <div>
                <h3>登录 Profiles</h3>
                <ul>${authSummary}</ul>
              </div>
            </div>
            ${switchForm}
            ${gptSection}
          </div>
        </details>
      `;
    })
    .join("");
  const issueCount = snapshot.diagnostics.filter((item) => item.level !== "ok").length;
  const activeProviderCount = vendorProviders.filter((provider) => Number(provider.availableCount || 0) > 0).length;
  const loginReadyCount = loginProviders.filter((provider) => {
    const methods = Array.isArray(provider.methods) ? provider.methods : [];
    return methods.length > 0;
  }).length;
  const allowedModelManager = snapshot.allowedModels.length
    ? snapshot.allowedModels
        .map((model) => {
          const usedBy = allowedModelUsageMap.get(model) || [];
          const isDefaultModel = snapshot.defaultModel === model;
          const removable = !usedBy.length && !isDefaultModel;
          const metaParts = [];
          if (usedBy.length) metaParts.push(`被 ${usedBy.join(", ")} 使用`);
          if (isDefaultModel) metaParts.push("当前默认主模型");
          if (!metaParts.length) metaParts.push("可安全移除");
          return `
            <div class="managed-model-chip ${removable ? "" : "is-locked"}">
              <div class="managed-model-copy">
                <code>${htmlEscape(model)}</code>
                <small>${htmlEscape(metaParts.join(" · "))}</small>
              </div>
              <form method="post" action="${PLUGIN_ROUTE}/actions/remove-allowed-model" class="managed-model-form">
                ${tokenField}
                <input type="hidden" name="modelKey" value="${htmlEscape(model)}" />
                <button type="submit" class="chip-action" ${removable ? "" : "disabled"}>删除</button>
              </form>
            </div>
          `;
        })
        .join("")
    : '<div class="managed-model-empty">当前还没有接入模型</div>';
  const allowedModelAddForm = `
    <form method="post" action="${PLUGIN_ROUTE}/actions/add-allowed-model" class="stack allowed-model-add-form">
      ${tokenField}
      <div class="subgrid">
        <label>
          <span>从模型目录添加</span>
          <select name="catalogModelKey">
            <option value="">先选一个模型</option>
            ${allowedModelCatalogOptions}
          </select>
        </label>
        <label>
          <span>手动输入模型 ID</span>
          <input type="text" name="manualModelKey" placeholder="例如 my-provider/new-model" />
        </label>
      </div>
      <p class="muted">可以从已识别模型目录里选，也可以手动输入一个模型 ID。手动输入适合你刚接了 Custom Provider、但目录里还没刷新的情况。</p>
      <button type="submit">添加到可切换模型</button>
    </form>
  `;
  const providerHealthCloud = vendorProviders.length
    ? vendorProviders
        .map((provider) => {
          const countLabel = provider.totalCount > 0
            ? `${provider.availableCount}/${provider.totalCount} 可用`
            : provider.statusLabel || "等待接入";
          return `<span class="cloud-chip">${htmlEscape(provider.label)}<strong>${htmlEscape(countLabel)}</strong></span>`;
        })
        .join("")
    : '<span class="cloud-chip">还没有识别到模型提供商</span>';
  const autoFixPlan = collectAutoFixPlan(snapshot);
  const overviewIssueCards = snapshot.diagnostics.length
    ? snapshot.diagnostics
        .slice(0, 3)
        .map(
          (item) => `
            <article class="overview-issue-card level-${htmlEscape(item.level)}">
              <strong>${htmlEscape(item.code)}</strong>
              <p>${htmlEscape(item.message)}</p>
            </article>`,
        )
        .join("")
    : `<article class="overview-issue-card level-ok"><strong>状态正常</strong><p>目前没有检测到需要你手动处理的问题。</p></article>`;
  const overviewDiagnostics = snapshot.diagnostics.length
    ? snapshot.diagnostics
        .slice(0, 4)
        .map(
          (item) =>
            `<li class="${htmlEscape(item.level)}"><strong>${htmlEscape(item.code)}</strong><br />${htmlEscape(item.message)}</li>`,
        )
        .join("")
    : '<li class="ok"><strong>状态正常</strong><br />目前没有检测到需要你手动处理的问题。</li>';
  const overviewCommandCard = `
    <section class="card overview-command-card" data-tab-panel="overview">
      <div class="section-intro">
        <span class="eyebrow">当前待办</span>
        <h2>先修哪里</h2>
        <p class="muted">把需要你先处理的问题和快捷入口放到顶部，减少来回找。</p>
      </div>
      <div class="overview-command-toolbar">
        <div class="helper overview-command-summary">
          <div class="helper-head">
            <strong>当前检测结果</strong>
            <span class="muted">${issueCount} 项提醒</span>
          </div>
          <p class="muted">可自动修复 ${autoFixPlan.fixableCount} 项，需手动处理 ${autoFixPlan.manualIssues.length} 项。</p>
        </div>
        <div class="overview-command-actions">
          <form method="post" action="${PLUGIN_ROUTE}/actions/detect-issues" class="stack">
            ${tokenField}
            <button type="submit">一键检测当前问题</button>
          </form>
          <form method="post" action="${PLUGIN_ROUTE}/actions/fix-common-issues" class="stack">
            ${tokenField}
            <button type="submit" ${autoFixPlan.fixableCount ? "" : "disabled"}>一键修复可自动处理项</button>
          </form>
        </div>
        <div class="jump-grid overview-jump-grid">
          <button type="button" class="jump-button" data-jump-tab="providers">去模型提供商</button>
          <button type="button" class="jump-button" data-jump-tab="access">去本地 / 网关接入</button>
          <button type="button" class="jump-button" data-jump-tab="agents">去 Agent 管理</button>
          <button type="button" class="jump-button" data-jump-tab="diagnostics">看完整诊断</button>
        </div>
      </div>
      <div class="overview-issue-stack">${overviewIssueCards}</div>
    </section>
  `;
  const gatewayOverviewCard = `
    <section class="card gateway-card" data-tab-panel="overview">
      <div class="section-intro">
        <h2>Gateway 概况</h2>
        <p class="muted">横向看清路由、状态目录、配置文件和 Telegram 账号，不用先往下翻。</p>
      </div>
      <div class="gateway-fact-row">
        <article class="gateway-fact">
          <span>页面路由</span>
          <strong><code>${htmlEscape(snapshot.route)}</code></strong>
        </article>
        <article class="gateway-fact">
          <span>状态目录</span>
          <strong><code>${htmlEscape(snapshot.stateDir)}</code></strong>
        </article>
        <article class="gateway-fact">
          <span>配置文件</span>
          <strong><code>${htmlEscape(snapshot.configPath)}</code></strong>
        </article>
        <article class="gateway-fact">
          <span>Telegram 账号</span>
          <strong>${htmlEscape(snapshot.telegramAccounts.join(", ") || "无")}</strong>
        </article>
      </div>
      <div class="gateway-detail-grid">
        <div class="panel stack gateway-fold">
          <div class="helper-head managed-model-head">
            <strong>当前可切换模型</strong>
            <span class="muted">${snapshot.allowedModels.length} 个</span>
          </div>
          <div class="managed-model-grid">${allowedModelManager}</div>
          ${allowedModelAddForm}
        </div>
        <div class="panel gateway-provider-panel">
          <div class="helper-head">
            <strong>已识别提供商</strong>
            <span class="muted">${vendorProviders.length} 个</span>
          </div>
          <div class="chip-cloud">${providerHealthCloud}</div>
        </div>
      </div>
    </section>
  `;
  const providerMatrixChips = vendorProviders
    .map((provider, index) => {
      const tone = ["tone-dark", "tone-amber", "tone-mint", "tone-lilac", "tone-blue", "tone-peach", "tone-dark", "tone-mint"][index] || "tone-blue";
      const statusLabel = provider.totalCount > 0
        ? `${provider.availableCount}/${provider.totalCount} 可用`
        : provider.statusLabel || "等待接入";
      return `<button type="button" class="matrix-chip ${tone}" data-provider-shortcut="${htmlEscape(provider.id)}"><span>${htmlEscape(
        provider.displayLabel || provider.label,
      )}</span><small>${htmlEscape(statusLabel)}</small></button>`;
    })
    .join("");
  const statsStrip = `
    <section class="stat-strip">
      <div class="stat-item">
        <span>在线 Agent</span>
        <strong>${snapshot.agents.length}</strong>
      </div>
      <div class="stat-item">
        <span>已接模型</span>
        <strong>${snapshot.allowedModels.length}</strong>
      </div>
      <div class="stat-item">
        <span>本地 / 网关入口</span>
        <strong>${QUICK_CONNECT_TEMPLATES.length}</strong>
      </div>
      <div class="stat-item">
        <span>待处理风险</span>
        <strong>${issueCount}</strong>
      </div>
      <form method="post" action="${PLUGIN_ROUTE}/actions/restart" class="stat-action">
        ${tokenField}
        <button type="submit">重启 Gateway</button>
      </form>
    </section>
  `;
  const drawerCard = `
    <section class="card drawer-card">
      <div class="section-intro">
        <span class="eyebrow">右侧抽屉</span>
        <h2>当前选择</h2>
        <p class="muted">点击 Provider 或 Agent 后，详情表单放在这里收口。</p>
      </div>
      <div class="drawer-pill" id="drawer-selection">当前还没选择模型</div>
      <div class="drawer-note" id="drawer-agent">先选一个 Agent，再应用模型。</div>
      <button type="submit" form="catalog-form">应用到当前 Agent</button>
    </section>
  `;

  const diagnostics = snapshot.diagnostics.length
    ? snapshot.diagnostics
        .map(
          (item) =>
            `<li class="${htmlEscape(item.level)}"><strong>${htmlEscape(item.code)}</strong> - ${htmlEscape(item.message)}</li>`,
        )
        .join("")
    : "<li class=\"ok\">暂时没有检测到问题。</li>";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>AA 本地 Agent 管理器</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #efe7d8;
        --surface: rgba(255, 249, 240, 0.9);
        --surface-quiet: rgba(247, 239, 226, 0.82);
        --line: rgba(100, 77, 46, 0.16);
        --ink: #2b241a;
        --muted: #776a59;
        --accent: #c96b37;
        --accent-strong: #9f4e22;
        --accent-soft: #f1d6c1;
        --ok: #2f7b54;
        --warn: #a46d1f;
        --error: #b54c3e;
        --shadow: 0 20px 60px rgba(95, 72, 38, 0.12);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        color: var(--ink);
        font-family: "IBM Plex Sans", "Segoe UI", sans-serif;
        background:
          radial-gradient(circle at top left, rgba(255, 244, 224, 0.92) 0, rgba(255, 244, 224, 0) 36%),
          radial-gradient(circle at bottom right, rgba(216, 193, 156, 0.7) 0, rgba(216, 193, 156, 0) 34%),
          linear-gradient(180deg, #f4ede0 0%, var(--bg) 50%, #e7dcc8 100%);
      }
      .wrap {
        max-width: 1480px;
        margin: 0 auto;
        padding: 24px;
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: 18px;
        align-items: start;
      }
      .hero,
      .card,
      .agent-shell {
        border: 1px solid var(--line);
        border-radius: 24px;
        box-shadow: var(--shadow);
      }
      .hero,
      .card {
        padding: 22px;
        background: var(--surface);
        backdrop-filter: blur(18px);
      }
      .hero {
        grid-column: 1 / -1;
        padding: 28px;
        background:
          linear-gradient(135deg, rgba(255, 251, 245, 0.96), rgba(246, 229, 205, 0.88)),
          radial-gradient(circle at top right, rgba(222, 163, 114, 0.26), transparent 28%);
      }
      .hero-head {
        display: flex;
        justify-content: space-between;
        gap: 18px;
        align-items: flex-start;
      }
      .hero-copy {
        max-width: 760px;
      }
      .hero h1, .card h2, .card h3 {
        margin: 0 0 12px;
        color: var(--ink);
      }
      .hero p, .muted, label span {
        color: var(--muted);
      }
      .hero-copy p {
        margin: 0;
        line-height: 1.65;
      }
      .hero-side {
        min-width: 220px;
        display: grid;
        gap: 10px;
      }
      .eyebrow {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        padding: 6px 10px;
        border-radius: 999px;
        margin-bottom: 12px;
        background: var(--accent-soft);
        color: var(--accent-strong);
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .hero-chip,
      .pill {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        padding: 8px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid rgba(100, 77, 46, 0.12);
        color: var(--ink);
      }
      .hero-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 16px;
      }
      .flash {
        margin-top: 16px;
        padding: 12px 14px;
        border-radius: 16px;
        background: rgba(47, 123, 84, 0.12);
        border: 1px solid rgba(47, 123, 84, 0.24);
        color: #1d5b3b;
      }
      .card-head {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 12px;
      }
      .section-intro {
        margin-bottom: 16px;
      }
      .section-intro h2 {
        margin-bottom: 10px;
      }
      .meta {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin: 0 0 16px;
      }
      .meta div,
      .mini-meta div {
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: 16px;
        background: var(--surface-quiet);
      }
      .meta dt,
      .mini-meta dt {
        color: var(--muted);
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        margin-bottom: 6px;
      }
      .meta dd,
      .mini-meta dd {
        margin: 0;
        word-break: break-word;
      }
      .columns,
      .subgrid,
      .actions-row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 12px;
      }
      .columns {
        margin-bottom: 16px;
      }
      ul { margin: 0; padding-left: 20px; }
      .stack { display: grid; gap: 12px; }
      .panel {
        margin-top: 16px;
        padding: 16px;
        border: 1px solid var(--line);
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.54);
      }
      select, input, button, a.action {
        width: 100%;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid rgba(100, 77, 46, 0.16);
        background: rgba(255, 253, 248, 0.95);
        color: var(--ink);
        font: inherit;
      }
      button, a.action {
        cursor: pointer;
        border-color: transparent;
        background: linear-gradient(135deg, var(--accent), var(--accent-strong));
        color: #fff8f2;
        text-align: center;
        text-decoration: none;
        box-shadow: 0 14px 30px rgba(159, 78, 34, 0.2);
      }
      button[disabled] {
        cursor: not-allowed;
        opacity: 0.6;
        box-shadow: none;
      }
      .toolbar {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin-top: 18px;
      }
      .toolbar form {
        margin: 0;
      }
      li.warn { color: var(--warn); }
      li.error { color: var(--error); }
      li.ok { color: var(--ok); }
      .helper {
        padding: 14px;
        border-radius: 16px;
        border: 1px solid rgba(201, 107, 55, 0.22);
        background: rgba(251, 240, 231, 0.72);
      }
      .helper-head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 8px;
      }
      .secondary-details {
        margin-top: 16px;
      }
      .secondary-summary {
        cursor: pointer;
        list-style: none;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        font-weight: 700;
      }
      .secondary-summary::-webkit-details-marker { display: none; }
      .secondary-summary::after {
        content: "+";
        width: 28px;
        height: 28px;
        display: grid;
        place-items: center;
        border-radius: 999px;
        background: rgba(247, 190, 97, 0.18);
        color: #8b6318;
        font-size: 18px;
        line-height: 1;
        flex: 0 0 auto;
      }
      .secondary-details[open] .secondary-summary::after { content: "−"; }
      .mini-agent {
        padding: 16px;
        border-radius: 20px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.6);
      }
      .mini-agent.issue {
        border-color: rgba(181, 76, 62, 0.3);
        background: rgba(255, 243, 241, 0.86);
      }
      .mini-agent-head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: flex-start;
      }
      .mini-agent-head strong {
        display: block;
        margin-bottom: 4px;
      }
      .mini-agent-head p {
        margin: 0;
      }
      .mini-meta {
        margin: 14px 0 0;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .agent-shell {
        grid-column: 1 / -1;
        background: rgba(255, 252, 247, 0.72);
        overflow: hidden;
      }
      .agent-shell-summary {
        list-style: none;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 18px 20px;
        cursor: pointer;
      }
      .agent-shell-summary::-webkit-details-marker { display: none; }
      .agent-shell-summary::after {
        content: "+";
        flex: 0 0 auto;
        width: 32px;
        height: 32px;
        display: grid;
        place-items: center;
        border-radius: 999px;
        background: rgba(201, 107, 55, 0.12);
        color: var(--accent-strong);
        font-size: 22px;
        line-height: 1;
      }
      .agent-shell[open] .agent-shell-summary::after { content: "−"; }
      .agent-shell-title strong {
        display: block;
        margin-bottom: 4px;
      }
      .agent-shell-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: flex-end;
      }
      .agent-body {
        border-top: 1px solid var(--line);
        border-radius: 0;
        background: transparent;
        box-shadow: none;
      }
      .wrap > :nth-child(2) { grid-column: span 5; }
      .wrap > :nth-child(3) { grid-column: span 7; }
      .wrap > :nth-child(4) { grid-column: span 7; }
      .wrap > :nth-child(5) { grid-column: span 5; }
      .wrap > :nth-child(6),
      .wrap > :nth-child(7) { grid-column: span 6; }
      .wrap > :nth-child(8),
      .wrap > .agent-overview-card { grid-column: 1 / -1; }
      pre {
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
        font-family: "IBM Plex Mono", "SFMono-Regular", Menlo, Consolas, monospace;
        font-size: 0.92em;
      }
      code {
        font-family: "IBM Plex Mono", "SFMono-Regular", Menlo, Consolas, monospace;
        font-size: 0.92em;
      }
      @media (max-width: 1180px) {
        .wrap {
          grid-template-columns: 1fr;
          padding: 16px;
        }
        .wrap > * {
          grid-column: 1 / -1 !important;
        }
      }
      @media (max-width: 760px) {
        .hero,
        .card {
          padding: 18px;
          border-radius: 20px;
        }
        .hero-head,
        .agent-shell-summary {
          flex-direction: column;
          align-items: stretch;
        }
        .agent-shell-pills {
          justify-content: flex-start;
        }
        .mini-meta {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <main class="wrap">
      <section class="hero">
        <h1>AA 本地 Agent 管理器</h1>
        <p>低风险可视化管理页，用来查看 agent、绑定、模型和登录状态。</p>
        <p class="muted">生成时间：${htmlEscape(snapshot.generatedAt)}，自动刷新间隔：${pluginCfg.refreshIntervalSec} 秒</p>
        ${flashMessage ? `<div class="flash">${htmlEscape(flashMessage)}</div>` : ""}
        <div class="toolbar">
          <a class="action" href="${htmlEscape(refreshHref)}" id="refresh-link">刷新页面</a>
          <a class="action" href="${htmlEscape(statusHref)}" id="status-link">打开 JSON 状态</a>
          <form method="post" action="${PLUGIN_ROUTE}/actions/restart">
            ${tokenField}
            <button type="submit">重启 Gateway</button>
          </form>
        </div>
      </section>

      <section class="card">
        <h2>Gateway 概况</h2>
        <dl class="meta">
          <div><dt>页面路由</dt><dd><code>${htmlEscape(snapshot.route)}</code></dd></div>
          <div><dt>状态目录</dt><dd><code>${htmlEscape(snapshot.stateDir)}</code></dd></div>
          <div><dt>配置文件</dt><dd><code>${htmlEscape(snapshot.configPath)}</code></dd></div>
          <div><dt>Telegram 账号</dt><dd>${htmlEscape(snapshot.telegramAccounts.join(", ") || "无")}</dd></div>
          <div><dt>允许模型</dt><dd>${htmlEscape(snapshot.allowedModels.join(", "))}</dd></div>
        </dl>
      </section>

      <section class="card">
        <h2>新增机器人</h2>
        <p class="muted">这里会创建新的 Telegram 账号配置、绑定新的 agent，并建立独立 workspace 和 agentDir。它不会直接改 GPT 的 OAuth token。</p>
        <form method="post" action="${PLUGIN_ROUTE}/actions/add-robot" class="stack">
          ${tokenField}
          <div class="subgrid">
            <label>
              <span>Agent ID</span>
              <input type="text" name="agentId" placeholder="robot3" required />
            </label>
            <label>
              <span>显示名称</span>
              <input type="text" name="displayName" placeholder="机器人3号" />
            </label>
            <label>
              <span>Telegram 账号 ID</span>
              <input type="text" name="telegramAccountId" placeholder="bot3" required />
            </label>
            <label>
              <span>Telegram Bot Token</span>
              <input type="password" name="botToken" placeholder="123456:AA..." required />
            </label>
            <label>
              <span>模型</span>
              <select name="model">${defaultModelOptions}</select>
            </label>
            <label>
              <span>工作目录（可选）</span>
              <input type="text" name="workspace" placeholder="${htmlEscape(path.join(STATE_DIR, "workspace-robot3"))}" />
            </label>
          </div>
          <button type="submit">创建机器人并重启 Gateway</button>
        </form>
      </section>

      <section class="card">
        <h2>运营商与模型目录</h2>
        <p class="muted">这里读的是 OpenClaw 本机完整模型目录，和你在终端里看到的模型选择器是同一类数据。只有“当前可用”的模型才能直接一键应用；显示“需先登录/配置”的模型，说明你还没给对应运营商完成认证。</p>
        <form method="post" action="${PLUGIN_ROUTE}/actions/apply-catalog-model" class="stack" id="catalog-form">
          ${tokenField}
          <div class="subgrid">
            <label>
              <span>运营商</span>
              <select id="catalog-provider" name="providerId">${providerOptions}</select>
            </label>
            <label>
              <span>模型</span>
              <select id="catalog-model" name="model"></select>
            </label>
            <label>
              <span>应用到哪个 Agent</span>
              <select name="agentId">${targetAgentOptions}</select>
            </label>
            <label>
              <span>ç™»å½•æ–¹å¼</span>
              <select id="catalog-auth-method" name="methodId"></select>
            </label>
          </div>
          <div class="helper">
            <div class="helper-head">
              <strong>模型状态</strong>
              <span class="muted">完整目录共 ${snapshot.modelCatalog?.count || 0} 个模型</span>
            </div>
            <p id="catalog-model-info" class="muted">请选择运营商和模型。</p>
          </div>
          <button type="submit" id="catalog-apply-button">应用这个模型到 Agent</button>
        </form>
      </section>

      <section class="card">
        <h2>诊断信息</h2>
        <ul>${diagnostics}</ul>
      </section>

      ${quickConnectSection}
      ${customProviderSection}
      ${rawLoginSection}

      <section class="card agent-overview-card">
        <div class="section-intro">
          <span class="eyebrow">Agent 总览</span>
          <h2>先看概览，再展开细节</h2>
          <p class="muted">上面的小卡片帮你快速看模型、绑定和 OpenAI profile 数量。下面每个 Agent 再按折叠面板展开。</p>
        </div>
        <div class="subgrid">
          ${agentOverviewCards}
        </div>
      </section>

      ${drawerCard}

      ${agentCards}
    </main>
    </div>
        <script>
      const activeLoginSessionId = ${JSON.stringify(activeLogin ? activeLogin.id : "")};
      const activeTabStorageKey = "aa-local-agent-manager.activeTab";
      const vendorProviders = ${vendorPayload};
      const quickConnectTemplates = ${quickConnectPayload};
      const tabLinks = Array.from(document.querySelectorAll("[data-tab-target]"));
      const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));
      const jumpButtons = Array.from(document.querySelectorAll("[data-jump-tab]"));
      const providerShortcutButtons = Array.from(document.querySelectorAll("[data-provider-shortcut]"));
      const providerSelect = document.getElementById("catalog-provider");
      const modelSelect = document.getElementById("catalog-model");
      const agentSelect = document.getElementById("catalog-agent");
      const authMethodSelect = document.getElementById("catalog-auth-method");
      const modelInfo = document.getElementById("catalog-model-info");
      const applyButton = document.getElementById("catalog-apply-button");
      const loginButton = document.getElementById("catalog-login-button");
      const catalogProviderField = document.getElementById("catalog-provider-id");
      const apiProviderField = document.getElementById("catalog-api-provider");
      const apiModelField = document.getElementById("catalog-api-model");
      const apiAgentField = document.getElementById("catalog-api-agent");
      const apiKeyInput = document.getElementById("catalog-api-key");
      const apiButton = document.getElementById("catalog-api-button");
      const apiInfo = document.getElementById("catalog-api-info");
      const apiCapability = document.getElementById("catalog-api-capability");
      const providerSummaryTitle = document.getElementById("provider-summary-title");
      const providerSummaryStatus = document.getElementById("provider-summary-status");
      const providerSummaryCounts = document.getElementById("provider-summary-counts");
      const providerSummaryAuth = document.getElementById("provider-summary-auth");
      const providerSummaryHint = document.getElementById("provider-summary-hint");
      const providerFamilyCloud = document.getElementById("provider-family-cloud");
      const quickConnectTemplate = document.getElementById("quick-connect-template");
      const quickConnectProviderId = document.getElementById("quick-connect-provider-id");
      const quickConnectBaseUrl = document.getElementById("quick-connect-base-url");
      const quickConnectApi = document.getElementById("quick-connect-api");
      const quickConnectApiKey = document.getElementById("quick-connect-api-key");
      const quickConnectTemplateLabel = document.getElementById("quick-connect-template-label");
      const quickConnectTemplateHelp = document.getElementById("quick-connect-template-help");

      function escapeHtml(value) {
        return String(value)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;")
          .replaceAll('"', "&quot;");
      }

      function currentQuickConnectTemplate() {
        return quickConnectTemplates.find(function(item) {
          return item.id === (quickConnectTemplate ? quickConnectTemplate.value : "");
        }) || quickConnectTemplates[0] || null;
      }

      function renderQuickConnectTemplate(forceFill) {
        const template = currentQuickConnectTemplate();
        if (!template) return;
        if (quickConnectTemplateLabel) quickConnectTemplateLabel.textContent = template.label;
        if (quickConnectTemplateHelp) quickConnectTemplateHelp.textContent = template.description || "";
        if (quickConnectProviderId) {
          quickConnectProviderId.placeholder = template.defaultProviderId || "";
          if (forceFill || !quickConnectProviderId.value.trim()) {
            quickConnectProviderId.value = template.defaultProviderId || "";
          }
        }
        if (quickConnectBaseUrl) {
          quickConnectBaseUrl.placeholder = template.defaultBaseUrl || "";
          if (forceFill || !quickConnectBaseUrl.value.trim()) {
            quickConnectBaseUrl.value = template.defaultBaseUrl || "";
          }
        }
        if (quickConnectApi) {
          quickConnectApi.value = template.api || "openai-completions";
        }
        if (quickConnectApiKey) {
          quickConnectApiKey.disabled = template.supportsApiKey === false;
          quickConnectApiKey.placeholder = template.supportsApiKey === false ? "这个类型通常不需要 API Key" : "只有网关需要时再填";
          if (template.supportsApiKey === false) {
            quickConnectApiKey.value = "";
          }
        }
      }

      function currentVendor() {
        return vendorProviders.find(function(item) {
          return item.id === (providerSelect ? providerSelect.value : "");
        }) || null;
      }

      function sortedVendorModels(vendor) {
        const models = vendor && Array.isArray(vendor.models) ? vendor.models.slice() : [];
        return models.sort(function(left, right) {
          const availableSort = Number(Boolean(right.available)) - Number(Boolean(left.available));
          if (availableSort !== 0) return availableSort;
          const familySort = String(left.providerLabel || left.providerId || "").localeCompare(String(right.providerLabel || right.providerId || ""));
          if (familySort !== 0) return familySort;
          return String(left.name || left.key || "").localeCompare(String(right.name || right.key || ""));
        });
      }

      function currentModel() {
        const vendor = currentVendor();
        if (!vendor) return null;
        return (vendor.models || []).find(function(item) {
          return item.key === (modelSelect ? modelSelect.value : "");
        }) || null;
      }

      function currentModelProviderId() {
        const model = currentModel();
        return model ? model.providerId || "" : "";
      }

      function currentLoginChoices() {
        const vendor = currentVendor();
        if (!vendor) return [];
        const modelProviderId = currentModelProviderId();
        const allChoices = Array.isArray(vendor.loginEntries) ? vendor.loginEntries : [];
        return modelProviderId
          ? allChoices.filter(function(item) { return item.providerId === modelProviderId; })
          : allChoices;
      }

      function currentApiEntry() {
        const vendor = currentVendor();
        const modelProviderId = currentModelProviderId();
        if (!vendor || !modelProviderId) return null;
        return (vendor.apiEntries || []).find(function(item) {
          return item.providerId === modelProviderId;
        }) || null;
      }

      function vendorAvailabilityLabel(vendor) {
        if (!vendor) return "尚未选择";
        if (Number(vendor.totalCount || 0) > 0) {
          return String(vendor.availableCount || 0) + "/" + String(vendor.totalCount || 0) + " 可直接使用";
        }
        return vendor.statusLabel || "当前还没有模型";
      }

      function renderVendorSummary() {
        const vendor = currentVendor();
        if (!providerSummaryTitle || !providerSummaryStatus || !providerSummaryCounts || !providerSummaryAuth || !providerSummaryHint || !providerFamilyCloud) {
          return;
        }

        if (!vendor) {
          providerSummaryTitle.textContent = "先选择一个模型提供商";
          providerSummaryStatus.textContent = "这里会显示可用模型数、认证方式和模型家族分布。";
          providerSummaryCounts.textContent = "-";
          providerSummaryAuth.textContent = "-";
          providerSummaryHint.textContent = "-";
          providerFamilyCloud.innerHTML = '<span class="cloud-chip">尚未选择</span>';
          return;
        }

        const authParts = [];
        if ((vendor.loginEntries || []).length) authParts.push((vendor.loginEntries || []).length + " 个网页登录入口");
        if ((vendor.apiEntries || []).length) authParts.push((vendor.apiEntries || []).length + " 个 API Key 入口");
        if (!authParts.length) authParts.push("暂时没有内建认证入口");

        providerSummaryTitle.textContent = vendor.displayLabel || vendor.label || vendor.id;
        providerSummaryStatus.textContent = vendor.emptyHint || "这里显示的是当前提供商下所有模型家族的综合状态。";
        providerSummaryCounts.textContent = vendorAvailabilityLabel(vendor);
        providerSummaryAuth.textContent = authParts.join(" · ");
        providerSummaryHint.textContent = vendor.totalCount > 0
          ? "先选模型，再决定是直接应用、网页登录还是写入 API Key。"
          : (vendor.statusLabel || "当前还没列出模型，可以走本地接入或自定义 API。");

        const families = Array.isArray(vendor.families) ? vendor.families : [];
        providerFamilyCloud.innerHTML = families.length
          ? families.map(function(family) {
              return '<span class="cloud-chip">' + escapeHtml(family.label || family.id) + '<strong>' + escapeHtml(String(family.modelCount || 0) + ' 个模型') + '</strong></span>';
            }).join("")
          : '<span class="cloud-chip">这个提供商当前没有模型家族</span>';
      }

      function syncProviderShortcutState() {
        const selectedVendorId = providerSelect ? providerSelect.value : "";
        providerShortcutButtons.forEach(function(button) {
          const isActive = button.getAttribute("data-provider-shortcut") === selectedVendorId;
          button.classList.toggle("is-selected", isActive);
        });
      }

      function syncFormFields() {
        const providerId = currentModelProviderId();
        if (catalogProviderField) catalogProviderField.value = providerId;
        if (apiProviderField) apiProviderField.value = providerId;
        if (apiModelField && modelSelect) apiModelField.value = modelSelect.value || "";
        if (apiAgentField && agentSelect) apiAgentField.value = agentSelect.value || "";
      }

      function syncReturnTabFields() {
        const activeTab = document.documentElement.getAttribute("data-active-tab") || "overview";
        document.querySelectorAll("form").forEach(function(form) {
          let field = form.querySelector('input[name="activeTab"]');
          if (!field) {
            field = document.createElement("input");
            field.type = "hidden";
            field.name = "activeTab";
            form.appendChild(field);
          }
          field.value = activeTab;
        });
      }

      function setActiveTab(nextTab, persist) {
        const fallback = "overview";
        const normalized = tabPanels.some(function(panel) {
          return panel.getAttribute("data-tab-panel") === nextTab;
        }) ? nextTab : fallback;

        document.documentElement.setAttribute("data-active-tab", normalized);
        tabPanels.forEach(function(panel) {
          const isActive = panel.getAttribute("data-tab-panel") === normalized;
          panel.hidden = !isActive;
          panel.classList.toggle("is-active", isActive);
        });
        tabLinks.forEach(function(link) {
          const isActive = link.getAttribute("data-tab-target") === normalized;
          link.classList.toggle("is-active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });

        if (persist !== false) {
          try {
            window.localStorage.setItem(activeTabStorageKey, normalized);
          } catch (error) {
          }
        }

        try {
          const url = new URL(window.location.href);
          url.searchParams.set("tab", normalized);
          window.history.replaceState(null, "", url.toString());
        } catch (error) {
        }

        syncReturnTabFields();
      }

      function initialTabId() {
        try {
          const url = new URL(window.location.href);
          const fromUrl = url.searchParams.get("tab");
          if (fromUrl) return fromUrl;
        } catch (error) {
        }
        if (activeLoginSessionId) return "providers";
        try {
          return window.localStorage.getItem(activeTabStorageKey) || "overview";
        } catch (error) {
          return "overview";
        }
      }

      function renderAuthMethods() {
        const vendor = currentVendor();
        const methods = currentLoginChoices();
        const previousValue = authMethodSelect ? authMethodSelect.value : "";

        if (!authMethodSelect) return;

        if (!vendor) {
          authMethodSelect.innerHTML = '<option value="">请先选择模型提供商</option>';
          authMethodSelect.disabled = true;
          return;
        }

        if (!currentModel()) {
          authMethodSelect.innerHTML = '<option value="">先选模型后显示登录方式</option>';
          authMethodSelect.disabled = true;
          return;
        }

        authMethodSelect.innerHTML = methods.length
          ? methods.map(function(method) {
              const prefix = method.providerLabel ? method.providerLabel + " / " : "";
              const suffix = method.hint ? " - " + method.hint : "";
              return '<option value="' + escapeHtml(method.methodId) + '">' + escapeHtml(prefix + method.methodLabel + suffix) + '</option>';
            }).join("")
          : '<option value="">当前模型家族没有网页登录入口</option>';

        authMethodSelect.disabled = methods.length === 0;
        if (methods.some(function(method) { return method.methodId === previousValue; })) {
          authMethodSelect.value = previousValue;
        }
      }

      function renderApiKeyState() {
        syncFormFields();
        const vendor = currentVendor();
        const model = currentModel();
        const apiEntry = currentApiEntry();

        if (!vendor) {
          apiCapability.textContent = "请先选择模型提供商。";
          apiInfo.textContent = "选中模型提供商后，这里会告诉你当前模型家族是否支持 API Key。";
          apiButton.disabled = true;
          apiKeyInput.disabled = true;
          apiKeyInput.placeholder = "请先选择模型";
          return;
        }

        if (!model) {
          apiCapability.textContent = vendor.statusLabel ? "当前状态: " + vendor.statusLabel : "当前供应商还没有模型";
          apiInfo.textContent = vendor.emptyHint || "这个供应商可以先接入模型，接入后再绑定 API Key。";
          apiButton.disabled = true;
          apiKeyInput.disabled = true;
          apiKeyInput.value = "";
          apiKeyInput.placeholder = "先选择模型后再填写 API Key";
          return;
        }

        if (!apiEntry) {
          apiCapability.textContent = "当前模型家族不走 API Key。";
          apiInfo.textContent = (vendor.apiEntries || []).length
            ? "这个提供商支持 API Key，但不作用于当前模型家族。"
            : "这个提供商当前没有接入可写入的 API Key。";
          apiButton.disabled = true;
          apiKeyInput.disabled = true;
          apiKeyInput.value = "";
          apiKeyInput.placeholder = "当前模型家族不支持 API Key";
          return;
        }

        const envNames = Array.isArray(apiEntry.envVars) ? apiEntry.envVars.filter(Boolean) : [];
        apiCapability.textContent = "当前模型家族: " + (model.providerLabel || model.providerId);
        apiInfo.textContent = envNames.length
          ? "请填写 " + envNames.join(", ") + "。保存后会写入当前选中 Agent 的登录目录。"
          : "保存后会直接写入当前选中 Agent 的登录目录。";
        apiButton.disabled = false;
        apiKeyInput.disabled = false;
        apiKeyInput.placeholder = envNames.length ? "请输入 " + envNames[0] : "请输入 API Key";
      }

      function renderModelInfo() {
        const vendor = currentVendor();
        const model = currentModel();
        const loginChoices = currentLoginChoices();
        const apiEntry = currentApiEntry();
        syncFormFields();

        if (!vendor) {
          modelInfo.textContent = "请先选择一个模型提供商。";
          applyButton.disabled = true;
          loginButton.disabled = true;
          applyButton.textContent = "先选择提供商和模型";
          loginButton.textContent = "先选择模型后再登录";
          renderApiKeyState();
          return;
        }

        if (!model) {
          modelInfo.textContent = vendor.emptyHint || vendor.statusLabel || "当前供应商还没有可显示的模型。";
          applyButton.disabled = true;
          loginButton.disabled = true;
          applyButton.textContent = "当前还没有可应用的模型";
          loginButton.textContent = "先选择模型后再登录";
          renderApiKeyState();
          return;
        }

        const pieces = [];
        pieces.push("模型家族: " + (model.providerLabel || model.providerId));
        pieces.push(model.available ? "当前已经可直接应用。" : "当前还不能直接使用，需要先完成认证或接入。");
        if (model.input) pieces.push("输入类型: " + model.input);
        if (model.contextWindow) pieces.push("上下文: " + model.contextWindow);
        if (Array.isArray(model.tags) && model.tags.length) pieces.push("标签: " + model.tags.join(", "));

        if (loginChoices.length) {
          const selectedOption = authMethodSelect && authMethodSelect.selectedIndex >= 0
            ? authMethodSelect.options[authMethodSelect.selectedIndex]
            : null;
          pieces.push("支持网页登录: " + (selectedOption ? selectedOption.text : "网页登录"));
        } else if ((vendor.loginEntries || []).length) {
          pieces.push("这个提供商支持网页登录，但不作用于当前模型家族。");
        }

        if (apiEntry) {
          const envNames = Array.isArray(apiEntry.envVars) ? apiEntry.envVars.filter(Boolean) : [];
          pieces.push("支持 API Key" + (envNames.length ? ": " + envNames.join(", ") : ""));
        } else if ((vendor.apiEntries || []).length) {
          pieces.push("这个提供商支持 API Key，但不作用于当前模型家族。");
        }

        if (!loginChoices.length && !apiEntry && !model.available) {
          pieces.push("当前模型家族还没有接到可用的网页登录或 API Key 入口。");
        }

        modelInfo.textContent = pieces.join("  ");
        applyButton.disabled = !model.available;
        applyButton.textContent = model.available
          ? "应用这个模型到 Agent"
          : loginChoices.length
            ? "当前模型还不能直接应用，请先网页登录"
            : apiEntry
              ? "当前模型还不能直接应用，请先写入 API Key"
              : "当前模型暂时不能直接应用";
        loginButton.disabled = loginChoices.length === 0;
        loginButton.textContent = loginChoices.length ? "开始网页登录流程并绑定到 Agent" : "当前模型家族不支持网页登录";
        renderApiKeyState();
      }

      function renderModelOptions() {
        const vendor = currentVendor();
        const previousValue = modelSelect ? modelSelect.value : "";
        const models = sortedVendorModels(vendor);
        const multipleFamilies = Boolean(vendor && Array.isArray(vendor.families) && vendor.families.length > 1);

        if (!modelSelect) return;

        if (!vendor || !models.length) {
          modelSelect.disabled = true;
          modelSelect.innerHTML = '<option value="">' + escapeHtml(vendor ? (vendor.statusLabel || "当前没有模型") : "请先选择模型提供商") + '</option>';
          renderAuthMethods();
          renderModelInfo();
          renderVendorSummary();
          syncProviderShortcutState();
          return;
        }

        modelSelect.disabled = false;
        modelSelect.innerHTML = models.map(function(model) {
          const prefix = multipleFamilies ? (model.providerLabel || model.providerId || "") + " / " : "";
          const status = model.available ? "可用" : "需先认证";
          const title = model.name === model.key
            ? prefix + model.key
            : prefix + model.name + " (" + model.key + ")";
          return '<option value="' + escapeHtml(model.key) + '">' + escapeHtml(title) + ' - ' + escapeHtml(status) + '</option>';
        }).join("");

        const nextValue = models.some(function(model) { return model.key === previousValue; })
          ? previousValue
          : ((models.find(function(model) { return model.available; }) || models[0] || {}).key || "");
        modelSelect.value = nextValue;
        renderAuthMethods();
        renderModelInfo();
        renderVendorSummary();
        syncProviderShortcutState();
      }

      tabLinks.forEach(function(link) {
        link.addEventListener("click", function(event) {
          event.preventDefault();
          setActiveTab(link.getAttribute("data-tab-target"));
        });
      });

      jumpButtons.forEach(function(button) {
        button.addEventListener("click", function() {
          setActiveTab(button.getAttribute("data-jump-tab"));
        });
      });

      providerShortcutButtons.forEach(function(button) {
        button.addEventListener("click", function() {
          if (providerSelect) {
            providerSelect.value = button.getAttribute("data-provider-shortcut") || providerSelect.value;
            renderModelOptions();
            providerSelect.focus();
          }
          setActiveTab("providers");
        });
      });

      if (statusLink) {
        statusLink.addEventListener("click", function(event) {
          event.preventDefault();
          if (!gatewayTokenForHttp) {
            window.location.href = statusLink.getAttribute("href") || statusLink.href;
            return;
          }
          setBusyState(true, null, "正在读取 JSON 状态…");
          fetch(statusLink.getAttribute("href") || statusLink.href, {
            method: "GET",
            headers: {
              Authorization: "Bearer " + gatewayTokenForHttp,
            },
            credentials: "same-origin",
          })
            .then(function(response) {
              return response.text();
            })
            .then(function(text) {
              setBusyState(false, null);
              const popup = window.open("", "_blank");
              if (!popup) {
                window.alert("浏览器拦截了新窗口，请允许弹窗后再试。");
                return;
              }
              popup.document.open();
              popup.document.write("<pre style=\"white-space:pre-wrap;word-break:break-word;padding:16px;font-family:ui-monospace,monospace;\">" + escapeHtml(text) + "</pre>");
              popup.document.close();
            })
            .catch(function(error) {
              setBusyState(false, null);
              window.alert("读取状态失败: " + (error && error.message ? error.message : error));
            });
        });
      }

      document.querySelectorAll("form").forEach(function(form) {
        form.addEventListener("submit", function() {
          syncReturnTabFields();
          try {
            window.localStorage.setItem(activeTabStorageKey, document.documentElement.getAttribute("data-active-tab") || "overview");
          } catch (error) {
          }
        });
      });

      if (providerSelect) {
        providerSelect.addEventListener("change", renderModelOptions);
      }
      if (modelSelect) {
        modelSelect.addEventListener("change", function() {
          renderAuthMethods();
          renderModelInfo();
        });
      }
      if (agentSelect) {
        agentSelect.addEventListener("change", function() {
          syncFormFields();
          renderApiKeyState();
        });
      }
      if (authMethodSelect) {
        authMethodSelect.addEventListener("change", renderModelInfo);
      }
      if (quickConnectTemplate) {
        quickConnectTemplate.addEventListener("change", function() {
          renderQuickConnectTemplate(true);
        });
        renderQuickConnectTemplate(true);
      }

      renderModelOptions();
      setActiveTab(initialTabId(), false);
      syncReturnTabFields();
    </script>
  </body>
</html>`;
}

function renderHtml(snapshot, pluginCfg, routeToken = "", flashMessage = "", activeLoginSessionId = "") {
  const tokenField = routeToken
    ? `<input type="hidden" name="token" value="${htmlEscape(routeToken)}" />`
    : "";
  const refreshHref = withToken(PLUGIN_ROUTE, "", activeLoginSessionId ? { loginSession: activeLoginSessionId } : {});
  const statusHref = withToken(`${PLUGIN_ROUTE}/status`, "", { format: "json" });
  const catalogProviders = Array.isArray(snapshot.modelCatalog?.providers) ? snapshot.modelCatalog.providers : [];
  const loginProviders = Array.isArray(snapshot.loginCatalog?.providers) ? snapshot.loginCatalog.providers : [];
  const vendorProviders = Array.isArray(snapshot.vendorCatalog?.providers) ? snapshot.vendorCatalog.providers : [];
  const activeLogin =
    snapshot.loginSessions.find((item) => item.id === activeLoginSessionId) ||
    snapshot.loginSessions.find((item) => ["starting", "running", "waiting_browser", "waiting_input"].includes(item.status)) ||
    null;
  const rawLoginSection = renderLoginSessionCard(activeLogin, tokenField);
  const defaultModelOptions = snapshot.allowedModels
    .map((model) => {
      const selected = model === snapshot.defaultModel ? " selected" : "";
      return `<option value="${htmlEscape(model)}"${selected}>${htmlEscape(model)}</option>`;
    })
    .join("");
  const targetAgentOptions = snapshot.agents
    .map((agent) => `<option value="${htmlEscape(agent.id)}">${htmlEscape(agent.name)} (${htmlEscape(agent.id)})</option>`)
    .join("");
  const providerOptions = vendorProviders
    .map(
      (provider) =>
        `<option value="${htmlEscape(provider.id)}">${htmlEscape(provider.displayLabel || provider.label)} · ${htmlEscape(
          provider.totalCount > 0 ? `${provider.availableCount}/${provider.totalCount} \u53ef\u7528` : provider.statusLabel || "暂无模型",
        )}</option>`,
    )
    .join("");
  const vendorPayload = JSON.stringify(vendorProviders).replaceAll("<", "\\u003c");
  const targetAgentOptionsWithBlank =
    '<option value="">\u53ea\u4fdd\u5b58\u5230\u914d\u7f6e\uff0c\u4e0d\u7acb\u5373\u7ed1\u5b9a Agent</option>' + targetAgentOptions;
  const customProviderApiOptions = CUSTOM_PROVIDER_API_OPTIONS
    .map((item) => `<option value="${htmlEscape(item.value)}">${htmlEscape(item.label)}</option>`)
    .join("");
  const quickConnectTemplateOptions = QUICK_CONNECT_TEMPLATES
    .map((item) => `<option value="${htmlEscape(item.id)}">${htmlEscape(item.label)}</option>`)
    .join("");
  const quickConnectPayload = JSON.stringify(QUICK_CONNECT_TEMPLATES).replaceAll("<", "\\u003c");
  const catalogModelChoices = [];
  const seenCatalogModelKeys = new Set();
  for (const provider of vendorProviders) {
    for (const model of provider.models || []) {
      if (!model?.key || seenCatalogModelKeys.has(model.key)) continue;
      seenCatalogModelKeys.add(model.key);
      catalogModelChoices.push({
        key: model.key,
        name: model.name || model.key,
        providerLabel: model.providerLabel || provider.label || provider.id,
        available: Boolean(model.available),
      });
    }
  }
  catalogModelChoices.sort((left, right) => {
    const providerSort = String(left.providerLabel || "").localeCompare(String(right.providerLabel || ""));
    if (providerSort !== 0) return providerSort;
    return String(left.name || left.key).localeCompare(String(right.name || right.key));
  });
  const allowedModelCatalogOptions = catalogModelChoices
    .map((model) => {
      const status = model.available ? "可用" : "需认证/接入";
      const title = model.name === model.key ? `${model.providerLabel} / ${model.key}` : `${model.providerLabel} / ${model.name} (${model.key})`;
      return `<option value="${htmlEscape(model.key)}">${htmlEscape(title)} · ${htmlEscape(status)}</option>`;
    })
    .join("");
  const allowedModelUsageMap = new Map();
  for (const agent of snapshot.agents) {
    const modelKey = String(agent.model || "").trim();
    if (!modelKey) continue;
    const agentIds = allowedModelUsageMap.get(modelKey) || [];
    agentIds.push(agent.id);
    allowedModelUsageMap.set(modelKey, agentIds);
  }
  const customProviderList = Array.isArray(snapshot.customProviders) ? snapshot.customProviders : [];
  const customProviderCards = customProviderList.length
    ? customProviderList
        .map((provider) => {
          const models = provider.models.length
            ? provider.models
                .map((model) => {
                  const tags = [
                    model.reasoning ? "\u63a8\u7406" : "\u975e\u63a8\u7406",
                    Array.isArray(model.input) && model.input.includes("image") ? "\u6587\u672c+\u56fe\u7247" : "\u7eaf\u6587\u672c",
                    model.contextWindow ? `\u4e0a\u4e0b\u6587 ${model.contextWindow}` : "",
                    model.maxTokens ? `\u6700\u5927\u8f93\u51fa ${model.maxTokens}` : "",
                  ]
                    .filter(Boolean)
                    .join(" / ");
                  return `<li><code>${htmlEscape(provider.id + "/" + model.id)}</code> - ${htmlEscape(model.name)}${tags ? ` <span class="muted">(${htmlEscape(tags)})</span>` : ""}</li>`;
                })
                .join("")
            : "<li>\u8fd9\u4e2a Provider \u4e0b\u9762\u8fd8\u6ca1\u6709\u6a21\u578b\u3002</li>";
          const agentSummary = provider.boundAgents.length ? provider.boundAgents.join(", ") : "\u6682\u65f6\u6ca1\u6709 Agent \u6b63\u5728\u4f7f\u7528";
          return `
            <div class="panel stack">
              <div class="helper-head">
                <strong>${htmlEscape(provider.label)}</strong>
                <code>${htmlEscape(provider.id)}</code>
              </div>
              <p class="muted"><code>${htmlEscape(provider.baseUrl)}</code></p>
              <p class="muted">API \u7c7b\u578b: ${htmlEscape(provider.api)} | API Key: ${provider.hasApiKey ? "\u5df2\u914d\u7f6e" : "\u672a\u914d\u7f6e"} | \u4f7f\u7528\u4e2d\u7684 Agent: ${htmlEscape(agentSummary)}</p>
              <ul>${models}</ul>
            </div>
          `;
        })
        .join("")
    : '<div class="panel"><p class="muted">\u5f53\u524d\u8fd8\u6ca1\u6709\u4fdd\u5b58\u4efb\u4f55 Custom Provider\u3002\u4f60\u53ef\u4ee5\u76f4\u63a5\u5728\u4e0b\u9762\u65b0\u589e\uff0c\u65b0\u589e\u540e\u4f1a\u81ea\u52a8\u8fdb\u5165\u53ef\u5207\u6362\u6a21\u578b\u5217\u8868\u3002</p></div>';
  const quickConnectSection = `
      <section class="card" id="connect">
        <div class="section-intro">
          <span class="eyebrow">接入助手</span>
          <h2>本地 / 网关接入助手</h2>
          <p class="muted">给 Ollama、vLLM、SGLang、LiteLLM、Cloudflare AI Gateway 这类“服务已经跑起来，只差接进 OpenClaw”的场景准备。你后面只要填地址、Key 和 Agent，就能把模型目录导进来。</p>
        </div>
        <form method="post" action="${PLUGIN_ROUTE}/actions/connect-quick-provider" class="stack">
          ${tokenField}
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>服务入口</strong>
                <span class="muted">先把你本地或网关服务的地址填进来。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>接入类型</span>
                <select name="templateId" id="quick-connect-template">${quickConnectTemplateOptions}</select>
              </label>
              <label>
                <span>Provider ID</span>
                <input type="text" name="providerId" id="quick-connect-provider-id" placeholder="ollama-local" />
              </label>
              <label>
                <span>服务地址</span>
                <input type="text" name="baseUrl" id="quick-connect-base-url" placeholder="http://127.0.0.1:11434" required />
              </label>
              <label>
                <span>API 类型</span>
                <select name="api" id="quick-connect-api">${customProviderApiOptions}</select>
              </label>
              <label>
                <span>API Key（可选）</span>
                <input type="password" name="apiKey" id="quick-connect-api-key" placeholder="只有网关需要时再填" autocomplete="off" />
              </label>
            </div>
          </div>
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>绑定策略</strong>
                <span class="muted">决定导入后是否自动绑到某个 Agent。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>绑定到哪个 Agent（可选）</span>
                <select name="agentId">${targetAgentOptionsWithBlank}</select>
              </label>
              <label>
                <span>优先绑定模型 ID（可选）</span>
                <input type="text" name="preferredModelId" placeholder="留空则单模型时自动绑定" />
              </label>
              <label>
                <span>模型 ID 列表（可选）</span>
                <input type="text" name="manualModelIds" placeholder="自动探测不到时，填 qwen2.5:14b, llama3.1:8b" />
              </label>
            </div>
          </div>
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>模型参数</strong>
                <span class="muted">在自动探测拿不到完整信息时，用这些默认参数补齐。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>输入类型</span>
                <select name="inputMode">
                  <option value="text">纯文本</option>
                  <option value="text+image">文本 + 图片</option>
                </select>
              </label>
              <label>
                <span>上下文窗口</span>
                <input type="number" name="contextWindow" value="128000" min="1" />
              </label>
              <label>
                <span>最大输出 Tokens</span>
                <input type="number" name="maxTokens" value="8192" min="1" />
              </label>
              <label>
                <span>推理模型</span>
                <select name="reasoning">
                  <option value="false">否</option>
                  <option value="true">是</option>
                </select>
              </label>
            </div>
          </div>
          <div class="helper">
            <div class="helper-head">
              <strong>接入说明</strong>
              <span class="muted" id="quick-connect-template-label">Ollama</span>
            </div>
            <p class="muted" id="quick-connect-template-help">适合本地 Ollama。会优先读取 /api/tags，也会尝试 OpenAI 兼容的 /v1/models。</p>
            <ul>
              <li>能自动列模型的服务，我会直接导入整套模型列表。</li>
              <li>不能自动列模型的服务，可以在“模型 ID 列表”里手工补上，照样导入。</li>
              <li>如果你选了 Agent，且只导入到一个模型，会自动帮你绑定过去。</li>
            </ul>
          </div>
          <button type="submit">测试连接并导入到 OpenClaw</button>
        </form>
      </section>
  `;
  const controlBoardSection = renderControlBoardSection(snapshot);
  const controlBoardManageSection = renderControlBoardManageSection(snapshot, tokenField);
  const customProviderSection = `
      <section class="card" id="custom-provider">
        <div class="section-intro">
          <span class="eyebrow">兜底入口</span>
          <h2>Custom Provider</h2>
          <p class="muted">这里是给新模型、新中转 API、官方目录还没更新的供应商准备的兜底入口。你直接填 Provider ID、Base URL、API 类型和模型 ID，保存后它就会进入 OpenClaw 的可切换模型列表。</p>
        </div>
        ${customProviderCards}
        <form method="post" action="${PLUGIN_ROUTE}/actions/save-custom-provider" class="stack">
          ${tokenField}
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>Provider 基本信息</strong>
                <span class="muted">这里决定 OpenClaw 怎么认识这个外部接口。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>Provider ID</span>
                <input type="text" name="providerId" placeholder="my-new-provider" required />
              </label>
              <label>
                <span>Base URL</span>
                <input type="text" name="baseUrl" placeholder="https://api.example.com/v1" required />
              </label>
              <label>
                <span>API 类型</span>
                <select name="api">${customProviderApiOptions}</select>
              </label>
              <label>
                <span>API Key（可选）</span>
                <input type="password" name="apiKey" placeholder="sk-..." autocomplete="off" />
              </label>
            </div>
          </div>
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>模型定义</strong>
                <span class="muted">保存后会把这个模型直接放进可切换列表。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>模型 ID</span>
                <input type="text" name="modelId" placeholder="gpt-oss-120b" required />
              </label>
              <label>
                <span>模型显示名</span>
                <input type="text" name="modelName" placeholder="GPT OSS 120B (Custom Provider)" />
              </label>
              <label>
                <span>输入类型</span>
                <select name="inputMode">
                  <option value="text">纯文本</option>
                  <option value="text+image">文本 + 图片</option>
                </select>
              </label>
              <label>
                <span>上下文窗口</span>
                <input type="number" name="contextWindow" value="128000" min="1" />
              </label>
              <label>
                <span>最大输出 Tokens</span>
                <input type="number" name="maxTokens" value="8192" min="1" />
              </label>
              <label>
                <span>推理模型</span>
                <select name="reasoning">
                  <option value="false">否</option>
                  <option value="true">是</option>
                </select>
              </label>
            </div>
          </div>
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>绑定策略</strong>
                <span class="muted">如果你已经确定要给哪个 Agent 用，可以在这里顺手绑上。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>立即绑定到哪个 Agent</span>
                <select name="agentId">${targetAgentOptionsWithBlank}</select>
              </label>
            </div>
          </div>
          <div class="helper">
            <div class="helper-head">
              <strong>使用说明</strong>
              <span class="muted">以后新模型没更新，也能直接在这里接进来</span>
            </div>
            <ul>
              <li>OpenAI 兼容接口一般选 <code>openai-completions</code> 或 <code>openai-responses</code>。</li>
              <li>保存后会自动把 <code>providerId/modelId</code> 加到允许模型列表。</li>
              <li>如果你选了 Agent，这个模型会立刻绑到对应 agent，并在后台重启 Gateway。</li>
            </ul>
          </div>
          <button type="submit">保存 Custom Provider 并更新模型列表</button>
        </form>
      </section>
  `;
  const agentOverviewCards = snapshot.agents
    .map((agent) => {
      const bindingCount = agent.bindings.length;
      const authProfileCount = agent.auth.profiles.length;
      const authProviderCount = agent.auth.providers.length;
      const authLabel = agent.auth.exists ? (agent.auth.profiles.length ? "已识别登录文件" : "登录文件存在") : "缺少登录文件";
      return `
        <article class="mini-agent ${agent.auth.exists ? "" : "issue"}">
          <div class="mini-agent-head">
            <div>
              <strong>${htmlEscape(agent.name)}</strong>
              <p class="muted">${htmlEscape(agent.id)}</p>
            </div>
            <div class="mini-agent-head-pills">
              ${renderRuntimeBadge(agent.runtime)}
              <span class="pill">${htmlEscape(agent.telegramAccountId || "未绑定")}</span>
            </div>
          </div>
          <dl class="mini-meta">
            <div><dt>模型</dt><dd>${htmlEscape(agent.model || "(继承默认模型)")}</dd></div>
            <div><dt>绑定</dt><dd>${bindingCount}</dd></div>
            <div><dt>认证供应商</dt><dd>${authProviderCount}</dd></div>
            <div><dt>认证 Profiles</dt><dd>${authProfileCount}</dd></div>
            <div><dt>状态</dt><dd>${htmlEscape(authLabel)}</dd></div>
          </dl>
          <p class="muted">${htmlEscape(agent.runtime?.note || "暂无状态补充")}</p>
        </article>
      `;
    })
    .join("");

  const agentCards = snapshot.agents
    .map((agent, index) => {
      const authGroups = groupAuthProfilesByProvider(agent.auth);
      const modelOptions = snapshot.allowedModels
        .map((model) => {
          const selected = model === agent.model ? " selected" : "";
          return `<option value="${htmlEscape(model)}"${selected}>${htmlEscape(model)}</option>`;
        })
        .join("");

      const authSummary = agent.auth.exists
        ? agent.auth.profiles.length
          ? agent.auth.profiles
              .map((profile) => {
                const details = [
                  profile.email,
                  profile.plan,
                  profile.accountId ? `acct ${profile.accountId.slice(-8)}` : "",
                ]
                  .filter(Boolean)
                  .join(" | ");
                return `<li><code>${htmlEscape(profile.id)}</code>${details ? ` - ${htmlEscape(details)}` : ""}</li>`;
              })
              .join("")
          : "<li>还没有任何 profile</li>"
        : "<li>缺少登录文件</li>";

      const bindingSummary = agent.bindings.length
        ? agent.bindings
            .map(
              (binding) =>
                `<li>${htmlEscape(binding.channel || "unknown")} / ${htmlEscape(binding.accountId || "n/a")}</li>`,
            )
            .join("")
        : "<li>还没有绑定</li>";

      const switchForm = pluginCfg.allowModelSwitch
        ? `
          <form method="post" action="${PLUGIN_ROUTE}/actions/switch-model" class="stack">
            ${tokenField}
            <input type="hidden" name="agentId" value="${htmlEscape(agent.id)}" />
            <label>
              <span>切换模型</span>
              <select name="model">${modelOptions}</select>
            </label>
            <button type="submit">保存模型并重启 Gateway</button>
          </form>
        `
        : `<p class="muted">插件配置里已经禁用了模型切换。</p>`;

      const authProviderPanels = authGroups.length
        ? authGroups
            .map((group) => {
              const profileList = group.profiles
                .map((profile) => {
                  const detailItems = [
                    profile.email,
                    profile.plan,
                    profile.organization ? `org ${profile.organization}` : "",
                    profile.accountId ? `acct ${profile.accountId.slice(-8)}` : "",
                  ].filter(Boolean);
                  return `<li><code>${htmlEscape(profile.id)}</code>${detailItems.length ? ` - ${htmlEscape(detailItems.join(" | "))}` : ""}</li>`;
                })
                .join("");
              const pinOptions = group.profiles
                .map(
                  (profile) =>
                    `<option value="${htmlEscape(profile.id)}">${htmlEscape(
                      profile.email ? `${profile.id} (${profile.email})` : profile.id,
                    )}</option>`,
                )
                .join("");
              return `
                <details class="panel stack secondary-details provider-auth-panel">
                  <summary class="secondary-summary">高级：${htmlEscape(group.providerLabel)} 认证固定 / 清除</summary>
                  <p class="muted">如果你已经在“模型提供商”里把这个供应商的账号登录并绑定到不同 Agent，这一块通常不用再动。这里只在你想手动固定某个 profile，或者清除固定关系时再用。</p>
                  <ul>${profileList}</ul>
                  <div class="subgrid">
                    <form method="post" action="${PLUGIN_ROUTE}/actions/pin-auth-profile" class="stack">
                      ${tokenField}
                      <input type="hidden" name="agentId" value="${htmlEscape(agent.id)}" />
                      <input type="hidden" name="providerId" value="${htmlEscape(group.providerId)}" />
                      <label>
                        <span>固定 ${htmlEscape(group.providerLabel)} profile</span>
                        <select name="profileId">
                          ${pinOptions}
                        </select>
                      </label>
                      <button type="submit">固定 profile 并重启</button>
                    </form>
                    <form method="post" action="${PLUGIN_ROUTE}/actions/clear-auth-order" class="stack">
                      ${tokenField}
                      <input type="hidden" name="agentId" value="${htmlEscape(agent.id)}" />
                      <input type="hidden" name="providerId" value="${htmlEscape(group.providerId)}" />
                      <label>
                        <span>清除固定关系</span>
                        <input type="text" value="${htmlEscape(group.providerId)}" disabled />
                      </label>
                      <button type="submit">清除固定关系并重启</button>
                    </form>
                  </div>
                  <div class="helper">
                    <div class="helper-head">
                      <strong>只在排错时再用</strong>
                      <span class="muted">平时优先用上面的模型提供商页面</span>
                    </div>
                    <pre>openclaw models auth --agent ${htmlEscape(agent.id)} login --provider ${htmlEscape(group.providerId)}
openclaw models auth order set --agent ${htmlEscape(agent.id)} --provider ${htmlEscape(group.providerId)} &lt;profileId&gt;
openclaw gateway restart</pre>
                  </div>
                </details>
              `;
            })
            .join("")
        : `
          <details class="panel stack secondary-details provider-auth-panel">
            <summary class="secondary-summary">高级：认证固定 / 清除</summary>
            <p class="muted">这个 Agent 还没有检测到任何可固定的登录 profile。先去“模型提供商”里完成登录，回来这里就会出现对应供应商的高级固定区。</p>
          </details>
        `;

      const authAdvancedSection = `
        <details class="panel stack secondary-details">
          <summary class="secondary-summary">高级：供应商认证固定 / 清除</summary>
          <div>
            <p class="muted">这里不再只限定 OpenAI。只要某个供应商在这个 Agent 的登录目录里已经有 profile，就会在下面出现对应的固定/清除面板。</p>
          </div>
          ${authProviderPanels}
        </details>
      `;

      return `
        <details class="agent-shell" ${index === 0 ? "open" : ""}>
          <summary class="agent-shell-summary">
            <div class="agent-shell-title">
              <strong>${htmlEscape(agent.name)}</strong>
              <span class="muted">${htmlEscape(agent.id)}</span>
            </div>
            <div class="agent-shell-pills">
              ${renderRuntimeBadge(agent.runtime)}
              <span class="pill">${htmlEscape(agent.model || "(继承默认模型)")}</span>
              <span class="pill">${htmlEscape(agent.telegramAccountId || "未绑定")}</span>
              <span class="pill">${agent.bindings.length} 个绑定</span>
            </div>
          </summary>
          <div class="card agent-body">
            <dl class="meta">
              <div><dt>模型</dt><dd>${htmlEscape(agent.model || "(继承默认模型)")}</dd></div>
              <div><dt>Telegram 账号</dt><dd>${htmlEscape(agent.telegramAccountId || "未绑定")}</dd></div>
              <div><dt>工作目录</dt><dd><code>${htmlEscape(agent.workspace)}</code></dd></div>
              <div><dt>Agent 目录</dt><dd><code>${htmlEscape(agent.agentDir)}</code></dd></div>
              <div><dt>登录文件</dt><dd><code>${htmlEscape(agent.authPath)}</code></dd></div>
            </dl>
            <div class="columns">
              <div>
                <h3>绑定关系</h3>
                <ul>${bindingSummary}</ul>
              </div>
              <div>
                <h3>登录 Profiles</h3>
                <ul>${authSummary}</ul>
              </div>
            </div>
            <div class="helper">
              <div class="helper-head">
                <strong>当前运行状态</strong>
                <span class="muted">${htmlEscape(agent.runtime?.lastActivityText || "暂无会话")}</span>
              </div>
              <p class="muted">${htmlEscape(agent.runtime?.flow || "等待任务")}</p>
              <p class="muted">${htmlEscape(agent.runtime?.note || "暂无状态说明")}</p>
            </div>
            ${switchForm}
            ${authAdvancedSection}
          </div>
        </details>
      `;
    })
    .join("");
  const issueCount = snapshot.diagnostics.filter((item) => item.level !== "ok").length;
  const activeProviderCount = vendorProviders.filter((provider) => Number(provider.availableCount || 0) > 0).length;
  const loginReadyCount = loginProviders.filter((provider) => {
    const methods = Array.isArray(provider.methods) ? provider.methods : [];
    return methods.length > 0;
  }).length;
  const allowedModelManager = snapshot.allowedModels.length
    ? snapshot.allowedModels
        .map((model) => {
          const usedBy = allowedModelUsageMap.get(model) || [];
          const isDefaultModel = snapshot.defaultModel === model;
          const removable = !usedBy.length && !isDefaultModel;
          const metaParts = [];
          if (usedBy.length) metaParts.push(`被 ${usedBy.join(", ")} 使用`);
          if (isDefaultModel) metaParts.push("当前默认主模型");
          if (!metaParts.length) metaParts.push("可安全移除");
          return `
            <div class="managed-model-chip ${removable ? "" : "is-locked"}">
              <div class="managed-model-copy">
                <code>${htmlEscape(model)}</code>
                <small>${htmlEscape(metaParts.join(" · "))}</small>
              </div>
              <form method="post" action="${PLUGIN_ROUTE}/actions/remove-allowed-model" class="managed-model-form">
                ${tokenField}
                <input type="hidden" name="modelKey" value="${htmlEscape(model)}" />
                <button type="submit" class="chip-action" ${removable ? "" : "disabled"}>删除</button>
              </form>
            </div>
          `;
        })
        .join("")
    : '<div class="managed-model-empty">当前还没有接入模型</div>';
  const allowedModelAddForm = `
    <form method="post" action="${PLUGIN_ROUTE}/actions/add-allowed-model" class="stack allowed-model-add-form">
      ${tokenField}
      <div class="subgrid">
        <label>
          <span>从模型目录添加</span>
          <select name="catalogModelKey">
            <option value="">先选一个模型</option>
            ${allowedModelCatalogOptions}
          </select>
        </label>
        <label>
          <span>手动输入模型 ID</span>
          <input type="text" name="manualModelKey" placeholder="例如 my-provider/new-model" />
        </label>
      </div>
      <p class="muted">可以从已识别模型目录里选，也可以手动输入一个模型 ID。手动输入适合你刚接了 Custom Provider、但目录里还没刷新的情况。</p>
      <button type="submit">添加到可切换模型</button>
    </form>
  `;
  const providerHealthCloud = vendorProviders.length
    ? vendorProviders
        .map((provider) => {
          const countLabel = provider.totalCount > 0
            ? `${provider.availableCount}/${provider.totalCount} 可用`
          : provider.statusLabel || "等待接入";
          return `<span class="cloud-chip">${htmlEscape(provider.label)}<strong>${htmlEscape(countLabel)}</strong></span>`;
        })
        .join("")
    : '<span class="cloud-chip">还没有识别到模型提供商</span>';
  const autoFixPlan = collectAutoFixPlan(snapshot);
  const overviewIssueCards = snapshot.diagnostics.length
    ? snapshot.diagnostics
        .slice(0, 3)
        .map(
          (item) => `
            <article class="overview-issue-card level-${htmlEscape(item.level)}">
              <strong>${htmlEscape(item.code)}</strong>
              <p>${htmlEscape(item.message)}</p>
            </article>`,
        )
        .join("")
    : `<article class="overview-issue-card level-ok"><strong>状态正常</strong><p>目前没有检测到需要你手动处理的问题。</p></article>`;
  const overviewDiagnostics = snapshot.diagnostics.length
    ? snapshot.diagnostics
        .slice(0, 4)
        .map(
          (item) =>
            `<li class="${htmlEscape(item.level)}"><strong>${htmlEscape(item.code)}</strong><br />${htmlEscape(item.message)}</li>`,
        )
        .join("")
    : '<li class="ok"><strong>状态正常</strong><br />目前没有检测到需要你手动处理的问题。</li>';
  const overviewCommandCard = `
    <section class="card overview-command-card" data-tab-panel="overview">
      <div class="section-intro">
        <span class="eyebrow">当前待办</span>
        <h2>先修哪里</h2>
        <p class="muted">把需要你先处理的问题和快捷入口放到顶部，减少来回找。</p>
      </div>
      <div class="overview-command-grid">
        <div class="overview-command-main">
          <div class="overview-issue-stack">${overviewIssueCards}</div>
        </div>
        <aside class="overview-command-side">
          <div class="helper">
            <div class="helper-head">
              <strong>当前检测结果</strong>
              <span class="muted">${issueCount} 项提醒</span>
            </div>
            <p class="muted">可自动修复 ${autoFixPlan.fixableCount} 项，需手动处理 ${autoFixPlan.manualIssues.length} 项。</p>
          </div>
          <div class="overview-command-actions">
            <form method="post" action="${PLUGIN_ROUTE}/actions/detect-issues" class="stack">
              ${tokenField}
              <button type="submit">一键检测当前问题</button>
            </form>
            <form method="post" action="${PLUGIN_ROUTE}/actions/fix-common-issues" class="stack">
              ${tokenField}
              <button type="submit" ${autoFixPlan.fixableCount ? "" : "disabled"}>一键修复可自动处理项</button>
            </form>
          </div>
          <div class="jump-grid">
            <button type="button" class="jump-button" data-jump-tab="providers">去模型提供商</button>
            <button type="button" class="jump-button" data-jump-tab="access">去本地 / 网关接入</button>
            <button type="button" class="jump-button" data-jump-tab="agents">去 Agent 管理</button>
            <button type="button" class="jump-button" data-jump-tab="diagnostics">看完整诊断</button>
          </div>
        </aside>
      </div>
    </section>
  `;
  const gatewayOverviewCard = `
    <section class="card gateway-card" data-tab-panel="overview">
      <div class="section-intro">
        <h2>Gateway 概况</h2>
        <p class="muted">横向看清路由、状态目录、配置文件和 Telegram 账号，不用先往下翻。</p>
      </div>
      <div class="gateway-fact-row">
        <article class="gateway-fact">
          <span>页面路由</span>
          <strong><code>${htmlEscape(snapshot.route)}</code></strong>
        </article>
        <article class="gateway-fact">
          <span>状态目录</span>
          <strong><code>${htmlEscape(snapshot.stateDir)}</code></strong>
        </article>
        <article class="gateway-fact">
          <span>配置文件</span>
          <strong><code>${htmlEscape(snapshot.configPath)}</code></strong>
        </article>
        <article class="gateway-fact">
          <span>Telegram 账号</span>
          <strong>${htmlEscape(snapshot.telegramAccounts.join(", ") || "无")}</strong>
        </article>
      </div>
      <div class="gateway-detail-grid">
        <div class="panel stack gateway-fold">
          <div class="helper-head managed-model-head">
            <strong>当前可切换模型</strong>
            <span class="muted">${snapshot.allowedModels.length} 个</span>
          </div>
          <div class="managed-model-grid">${allowedModelManager}</div>
          ${allowedModelAddForm}
        </div>
        <div class="panel gateway-provider-panel">
          <div class="helper-head">
            <strong>已识别提供商</strong>
            <span class="muted">${vendorProviders.length} 个</span>
          </div>
          <div class="chip-cloud">${providerHealthCloud}</div>
        </div>
      </div>
    </section>
  `;
  const providerMatrixChips = vendorProviders
    .map((provider, index) => {
      const tone = ["tone-dark", "tone-amber", "tone-mint", "tone-lilac", "tone-blue", "tone-peach", "tone-dark", "tone-mint"][index] || "tone-blue";
      const statusLabel = provider.totalCount > 0
        ? `${provider.availableCount}/${provider.totalCount} 可用`
        : provider.statusLabel || "等待接入";
      return `<button type="button" class="matrix-chip ${tone}" data-provider-shortcut="${htmlEscape(provider.id)}"><span>${htmlEscape(
        provider.displayLabel || provider.label,
      )}</span><small>${htmlEscape(statusLabel)}</small></button>`;
    })
    .join("");
  const statsStrip = `
    <section class="stat-strip">
      <div class="stat-item">
        <span>在线 Agent</span>
        <strong>${snapshot.agents.length}</strong>
      </div>
      <div class="stat-item">
        <span>已接模型</span>
        <strong>${snapshot.allowedModels.length}</strong>
      </div>
      <div class="stat-item">
        <span>本地 / 网关入口</span>
        <strong>${QUICK_CONNECT_TEMPLATES.length}</strong>
      </div>
      <div class="stat-item">
        <span>待处理风险</span>
        <strong>${issueCount}</strong>
      </div>
      <form method="post" action="${PLUGIN_ROUTE}/actions/restart" class="stat-action">
        ${tokenField}
        <button type="submit">重启 Gateway</button>
      </form>
    </section>
  `;
  const drawerCard = `
    <section class="card drawer-card">
      <div class="section-intro">
        <span class="eyebrow">右侧抽屉</span>
        <h2>当前选择</h2>
        <p class="muted">点击 Provider 或 Agent 后，详情表单会优先在这里展开。</p>
      </div>
      <div class="drawer-pill" id="drawer-selection">当前还没选择模型</div>
      <div class="drawer-note" id="drawer-agent">先选一个 Agent，再应用模型。</div>
      <button type="submit" form="catalog-form">应用到当前 Agent</button>
    </section>
  `;

  const diagnostics = snapshot.diagnostics.length
    ? snapshot.diagnostics
        .map(
          (item) =>
            `<li class="${htmlEscape(item.level)}"><strong>${htmlEscape(item.code)}</strong> - ${htmlEscape(item.message)}</li>`,
        )
        .join("")
    : '<li class="ok">暂时没有检测到问题。</li>';

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>AA 本地 Agent 管理器</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f5ece0;
        --surface: rgba(255, 250, 244, 0.92);
        --surface-strong: #fffaf3;
        --surface-soft: #efe5d6;
        --ink: #15253f;
        --ink-soft: #6d7280;
        --nav: #1f2c46;
        --nav-soft: #2a3855;
        --accent: #f7be61;
        --accent-soft: #f8d8ae;
        --border: rgba(31, 44, 70, 0.08);
        --shadow: 0 24px 60px rgba(38, 33, 28, 0.12);
        --warn: #b46d1f;
        --error: #c55252;
        --ok: #2b7f56;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "IBM Plex Sans", "Microsoft YaHei UI", "PingFang SC", sans-serif;
        background:
          radial-gradient(circle at top right, rgba(246, 190, 97, 0.18), transparent 22%),
          radial-gradient(circle at bottom left, rgba(255, 255, 255, 0.55), transparent 28%),
          linear-gradient(180deg, #f3ebdf 0%, var(--bg) 100%);
        color: var(--ink);
      }
      .shell-layout {
        max-width: 1460px;
        margin: 0 auto;
        padding: 26px;
        display: grid;
        grid-template-columns: 260px minmax(0, 1fr);
        gap: 22px;
        align-items: start;
      }
      .app-rail {
        position: sticky;
        top: 18px;
        display: grid;
        gap: 22px;
        padding: 26px 20px;
        border-radius: 28px;
        background: linear-gradient(180deg, var(--nav) 0%, #21324e 100%);
        color: #f8f7f3;
        box-shadow: 0 28px 70px rgba(22, 37, 63, 0.22);
      }
      .rail-brand strong,
      .rail-note strong {
        display: block;
      }
      .rail-brand strong {
        font-size: 18px;
      }
      .rail-brand span,
      .rail-note span,
      .rail-note p {
        color: rgba(248, 247, 243, 0.72);
      }
      .rail-brand span {
        display: block;
        margin-top: 10px;
        font-size: 13px;
      }
      .rail-nav {
        display: grid;
        gap: 10px;
      }
      .rail-nav a {
        padding: 12px 16px;
        border-radius: 16px;
        color: #f5f4ee;
        text-decoration: none;
        font-weight: 700;
        transition: transform 180ms ease, background-color 180ms ease, color 180ms ease, box-shadow 180ms ease;
      }
      .rail-nav a:hover {
        transform: translateY(-1px);
        background: rgba(255, 255, 255, 0.08);
      }
      .rail-nav a.is-active {
        background: var(--accent);
        color: #16243b;
        box-shadow: 0 10px 24px rgba(247, 190, 97, 0.24);
      }
      .rail-note {
        padding: 18px 16px;
        border-radius: 20px;
        background: rgba(15, 24, 40, 0.34);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .rail-note span {
        display: block;
        margin-bottom: 12px;
        font-size: 13px;
      }
      .rail-note p {
        margin: 12px 0 0;
        line-height: 1.6;
      }
      .wrap {
        min-width: 0;
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: 18px;
      }
      .hero,
      .card,
      .stat-strip,
      .agent-shell {
        border-radius: 26px;
        box-shadow: var(--shadow);
      }
      .hero,
      .card {
        background: var(--surface);
        border: 1px solid var(--border);
        padding: 24px;
      }
      .hero,
      .stat-strip {
        grid-column: 1 / -1;
      }
      .hero-head {
        display: flex;
        justify-content: space-between;
        gap: 18px;
        align-items: flex-start;
      }
      .hero-copy p {
        margin: 0;
        max-width: 720px;
        line-height: 1.65;
        color: var(--ink-soft);
      }
      .hero h1,
      .card h2,
      .card h3 {
        margin: 0 0 10px;
        color: var(--ink);
      }
      .hero-side {
        min-width: 210px;
        display: grid;
        gap: 10px;
      }
      .eyebrow {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        padding: 6px 10px;
        margin-bottom: 12px;
        border-radius: 999px;
        background: rgba(247, 190, 97, 0.2);
        color: #8b6318;
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .hero-chip,
      .pill,
      .drawer-pill {
        display: inline-flex;
        align-items: center;
        width: fit-content;
        padding: 10px 14px;
        border-radius: 16px;
        background: var(--surface-soft);
        color: var(--ink);
      }
      .hero-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 16px;
      }
      .flash {
        margin-top: 16px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(43, 127, 86, 0.12);
        border: 1px solid rgba(43, 127, 86, 0.22);
        color: #2b7f56;
      }
      .stat-strip {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 16px;
        padding: 18px 22px;
        background: var(--nav);
        color: #fffaf3;
      }
      .stat-item span {
        display: block;
        margin-bottom: 10px;
        color: rgba(255, 250, 243, 0.72);
        font-size: 13px;
      }
      .stat-item strong {
        font-size: 24px;
      }
      .stat-action {
        display: flex;
        align-items: center;
        margin: 0;
      }
      .gateway-card,
      .robot-card,
      .provider-matrix-card,
      #connect,
      .agent-overview-card,
      .drawer-card,
      #custom-provider,
      .diagnostics-card,
      .agent-shell,
      .login-card-wrap {
        grid-column: 1 / -1;
      }
      .section-intro {
        margin-bottom: 18px;
      }
      .section-intro p,
      .muted,
      .drawer-note {
        color: #5d677a;
      }
      label {
        display: grid;
        gap: 8px;
      }
      label span {
        color: #46556f;
        font-size: 13px;
        font-weight: 700;
      }
      .card-head,
      .provider-browser-head,
      .field-group-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }
      .field-group-head strong,
      .provider-browser-head strong {
        display: block;
        margin-bottom: 4px;
      }
      .overview-grid,
      .provider-shell,
      .provider-lower-grid {
        gap: 18px;
      }
      .overview-command-card,
      .gateway-card {
        grid-column: 1 / -1;
      }
      .gateway-card {
        width: min(100%, 1280px);
        justify-self: start;
      }
      .overview-command-card {
        width: min(100%, 1160px);
        justify-self: start;
      }
      .overview-command-toolbar {
        display: grid;
        grid-template-columns: minmax(240px, 300px) repeat(2, minmax(220px, 1fr));
        gap: 12px;
        align-items: stretch;
        margin-bottom: 14px;
      }
      .overview-command-actions {
        display: grid;
        gap: 10px;
      }
      .overview-command-actions {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .overview-issue-stack {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 10px;
      }
      .overview-issue-card {
        padding: 14px;
        border-radius: 16px;
        background: rgba(239, 229, 214, 0.62);
      }
      .overview-issue-card strong {
        display: block;
        margin-bottom: 6px;
      }
      .overview-issue-card p {
        margin: 0;
        color: var(--ink-soft);
        line-height: 1.45;
        font-size: 14px;
      }
      .overview-issue-card.level-error {
        background: rgba(197, 82, 82, 0.12);
      }
      .overview-issue-card.level-warn {
        background: rgba(247, 190, 97, 0.18);
      }
      .overview-command-summary,
      .overview-command-actions,
      .overview-jump-grid {
        align-self: stretch;
      }
      .overview-command-summary {
        padding: 14px;
      }
      .overview-command-summary .helper-head {
        margin-bottom: 6px;
      }
      .overview-command-summary .helper p {
        margin: 0;
        line-height: 1.45;
      }
      .gateway-fact-row {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }
      .gateway-fact {
        padding: 14px 16px;
        border-radius: 18px;
        background: rgba(243, 235, 223, 0.72);
        display: grid;
        gap: 8px;
      }
      .gateway-fact span {
        color: var(--ink-soft);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .gateway-fact strong {
        min-width: 0;
        word-break: break-word;
        line-height: 1.45;
      }
      .gateway-detail-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.15fr) minmax(260px, 0.85fr);
        gap: 18px;
        align-items: start;
      }
      .gateway-fold,
      .gateway-provider-panel {
        margin-top: 0;
      }
      .managed-model-head {
        margin-bottom: 12px;
      }
      .overview-grid {
        grid-column: 1 / -1;
        display: flex;
        align-items: flex-start;
      }
      .provider-shell,
      .provider-lower-grid {
        display: grid;
      }
      .overview-stack,
      .status-grid,
      .helper-list,
      .health-list {
        display: grid;
        gap: 12px;
      }
      .overview-stack {
        margin-top: 16px;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .overview-grid > .gateway-card,
      .overview-grid > .overview-health-card {
        grid-column: auto;
        min-width: 0;
      }
      .overview-grid > .gateway-card { flex: 1 1 780px; }
      .overview-grid > .overview-health-card { flex: 0 0 360px; }
      .overview-health-card {
        align-self: start;
      }
      .health-list {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      .health-list li {
        padding: 14px 16px;
        border-radius: 16px;
        background: rgba(239, 229, 214, 0.74);
      }
      .health-list li.warn {
        background: rgba(247, 190, 97, 0.18);
      }
      .health-list li.error {
        background: rgba(197, 82, 82, 0.12);
      }
      .chip-cloud {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .cloud-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        border-radius: 999px;
        background: rgba(239, 229, 214, 0.9);
        color: var(--ink);
        font-size: 13px;
        line-height: 1.35;
      }
      .cloud-chip strong {
        font-size: 12px;
        color: var(--ink-soft);
      }
      .managed-model-grid {
        display: grid;
        gap: 10px;
      }
      .managed-model-chip {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 18px;
        background: rgba(255, 252, 246, 0.92);
      }
      .managed-model-chip.is-locked {
        background: rgba(239, 229, 214, 0.88);
      }
      .managed-model-copy {
        min-width: 0;
        display: grid;
        gap: 6px;
      }
      .managed-model-copy code {
        font-size: 14px;
        word-break: break-all;
      }
      .managed-model-copy small,
      .managed-model-empty {
        color: var(--ink-soft);
      }
      .managed-model-form,
      .allowed-model-add-form {
        margin: 0;
      }
      .chip-action {
        width: auto;
        min-width: 88px;
        min-height: 40px;
        padding: 10px 14px;
      }
      .provider-auth-panel {
        background: rgba(255, 252, 246, 0.82);
      }
      .jump-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .jump-button {
        background: rgba(247, 190, 97, 0.16);
        border: 1px solid rgba(247, 190, 97, 0.38);
        color: #6d4e13;
        font-weight: 700;
        min-height: 44px;
        padding: 10px 12px;
      }
      .provider-browser {
        padding: 18px;
        border-radius: 20px;
        background: rgba(243, 235, 223, 0.72);
        margin-bottom: 18px;
      }
      .provider-browser-head {
        margin-bottom: 14px;
      }
      .matrix-chip-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 12px;
        max-height: 316px;
        overflow: auto;
        padding-right: 4px;
      }
      .matrix-chip {
        display: grid;
        justify-items: start;
        align-content: center;
        gap: 4px;
        min-height: 64px;
        padding: 12px 14px;
        border: none;
        border-radius: 18px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        transition: transform 180ms ease, box-shadow 180ms ease, filter 180ms ease, outline-color 180ms ease;
      }
      .matrix-chip:hover {
        transform: translateY(-1px);
        box-shadow: 0 12px 28px rgba(31, 44, 70, 0.14);
        filter: saturate(1.05);
      }
      .matrix-chip small {
        font-size: 12px;
        font-weight: 700;
        opacity: 0.76;
      }
      .matrix-chip.is-selected {
        outline: 2px solid rgba(21, 37, 63, 0.22);
        outline-offset: 1px;
      }
      .tone-dark { background: #1b2942; color: #fff9ef; }
      .tone-amber { background: #f8d7ad; color: #5f4312; }
      .tone-mint { background: #d7e9e0; color: #27504a; }
      .tone-lilac { background: #e4dcf4; color: #4d3a74; }
      .tone-blue { background: #dce5f7; color: #31486f; }
      .tone-peach { background: #f7e1d9; color: #734334; }
      .meta,
      .columns,
      .subgrid,
      .actions-row {
        display: grid;
        gap: 12px;
      }
      .meta {
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        margin: 0 0 16px;
      }
      .meta div,
      .mini-meta div {
        padding: 12px;
        border-radius: 16px;
        background: rgba(239, 229, 214, 0.54);
      }
      .meta dt,
      .mini-meta dt {
        margin-bottom: 6px;
        color: var(--ink-soft);
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .meta dd,
      .mini-meta dd { margin: 0; word-break: break-word; }
      .status-grid dt {
        margin-bottom: 6px;
        color: var(--ink-soft);
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .status-grid dd {
        margin: 0;
        word-break: break-word;
        line-height: 1.5;
      }
      .columns,
      .subgrid,
      .actions-row {
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      }
      ul { margin: 0; padding-left: 20px; }
      .stack { display: grid; gap: 12px; }
      .panel,
      .status-card,
      .field-group {
        margin-top: 16px;
        padding: 18px;
        border-radius: 20px;
        background: rgba(243, 235, 223, 0.72);
      }
      .stack > .field-group:first-child,
      .stack > .panel:first-child,
      .overview-stack > .panel:first-child,
      .provider-shell > .status-card {
        margin-top: 0;
      }
      .field-group {
        display: grid;
        gap: 14px;
      }
      select,
      input,
      button,
      a.action {
        width: 100%;
        min-height: 48px;
        padding: 12px 14px;
        border-radius: 16px;
        border: 1px solid rgba(21, 37, 63, 0.12);
        background: rgba(255, 253, 248, 0.96);
        color: var(--ink);
        font: inherit;
      }
      button,
      a.action {
        cursor: pointer;
        border-color: transparent;
        background: var(--nav);
        color: #fffaf3;
        text-align: center;
        text-decoration: none;
        transition: transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease, color 180ms ease;
      }
      button:hover,
      a.action:hover {
        transform: translateY(-1px);
        box-shadow: 0 12px 28px rgba(21, 37, 63, 0.16);
      }
      .stat-action button,
      .toolbar button,
      .drawer-card button {
        background: var(--accent);
        color: #18243b;
        font-weight: 700;
      }
      .toolbar {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-top: 18px;
      }
      .toolbar form,
      .stat-action { margin: 0; }
      button[disabled] {
        cursor: not-allowed;
        opacity: 0.6;
      }
      button.is-loading {
        position: relative;
        color: transparent !important;
        pointer-events: none;
      }
      button.is-loading::after {
        content: "";
        position: absolute;
        inset: 50% auto auto 50%;
        width: 18px;
        height: 18px;
        margin-left: -9px;
        margin-top: -9px;
        border-radius: 999px;
        border: 2px solid rgba(255, 250, 243, 0.35);
        border-top-color: #fffaf3;
        animation: aa-spin 0.8s linear infinite;
      }
      .busy-overlay {
        position: fixed;
        inset: 0;
        z-index: 50;
        display: grid;
        place-items: center;
        background: rgba(21, 37, 63, 0.18);
        backdrop-filter: blur(3px);
      }
      .busy-overlay[hidden] {
        display: none;
      }
      .busy-card {
        min-width: 240px;
        padding: 18px 20px;
        border-radius: 18px;
        background: rgba(255, 250, 244, 0.96);
        border: 1px solid rgba(21, 37, 63, 0.08);
        box-shadow: 0 24px 60px rgba(38, 33, 28, 0.14);
        display: grid;
        justify-items: center;
        gap: 10px;
      }
      .busy-spinner {
        width: 24px;
        height: 24px;
        border-radius: 999px;
        border: 3px solid rgba(21, 37, 63, 0.18);
        border-top-color: var(--nav);
        animation: aa-spin 0.8s linear infinite;
      }
      @keyframes aa-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      li.warn { color: var(--warn); }
      li.error { color: var(--error); }
      li.ok { color: var(--ok); }
      .helper {
        padding: 14px 16px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.72);
      }
      .helper-head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 8px;
      }
      .mini-agent {
        padding: 18px;
        border-radius: 18px;
        background: rgba(31, 44, 70, 0.96);
        color: #fff9ef;
      }
      .mini-agent.issue {
        background: rgba(120, 46, 46, 0.92);
      }
      .mini-agent-head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: flex-start;
      }
      .mini-agent-head strong {
        display: block;
        margin-bottom: 6px;
      }
      .mini-agent-head p,
      .mini-agent .pill {
        color: rgba(255, 249, 239, 0.75);
      }
      .mini-agent .pill {
        background: rgba(255, 255, 255, 0.08);
        color: #fff9ef;
      }
      .mini-meta {
        margin: 14px 0 0;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .mini-agent-head-pills {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
      }
      .board-status,
      .control-status-pill,
      .flow-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        width: fit-content;
        padding: 8px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.01em;
      }
      .board-status {
        background: rgba(255, 255, 255, 0.08);
        color: #fffaf3;
      }
      .control-status-pill,
      .flow-pill {
        background: rgba(255, 255, 255, 0.08);
        color: rgba(255, 249, 239, 0.9);
      }
      .muted-pill {
        opacity: 0.72;
      }
      .status-dot {
        width: 10px;
        height: 10px;
        border-radius: 999px;
        background: currentColor;
        box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.28);
      }
      .board-status.is-working,
      .control-status-pill.is-working {
        color: #63e6a2;
        background: rgba(99, 230, 162, 0.12);
      }
      .board-status.is-working .status-dot {
        animation: status-pulse 1.8s ease infinite;
      }
      .board-status.is-idle,
      .control-status-pill.is-idle {
        color: #ffd36e;
        background: rgba(255, 211, 110, 0.12);
      }
      .board-status.is-offline,
      .control-status-pill.is-offline {
        color: #b7c0ce;
        background: rgba(183, 192, 206, 0.14);
      }
      .board-status.is-error,
      .control-status-pill.is-error {
        color: #ff8c8c;
        background: rgba(255, 140, 140, 0.14);
      }
      @keyframes status-pulse {
        0% { box-shadow: 0 0 0 0 rgba(99, 230, 162, 0.32); }
        70% { box-shadow: 0 0 0 8px rgba(99, 230, 162, 0); }
        100% { box-shadow: 0 0 0 0 rgba(99, 230, 162, 0); }
      }
      .control-board-card {
        grid-column: 1 / -1;
        background: linear-gradient(180deg, #182239 0%, #12192b 100%);
        color: #fffaf2;
        border: 1px solid rgba(255, 255, 255, 0.06);
        padding: 22px;
      }
      .control-board-card h2,
      .control-board-card strong,
      .control-board-card .pill {
        color: #fffaf2;
      }
      .control-board-card .section-intro .muted,
      .control-board-card .control-group-head p,
      .control-board-card .control-board-meta,
      .control-board-card .control-agent-note {
        color: rgba(255, 250, 242, 0.72);
      }
      .control-board-topbar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        margin-bottom: 14px;
      }
      .control-board-meta {
        margin-left: auto;
        font-size: 12px;
      }
      .control-board-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
      }
      .control-group {
        min-width: 0;
        padding: 12px;
        border-radius: 18px;
        background:
          linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%);
        border: 1px solid rgba(255, 255, 255, 0.06);
        box-shadow: inset 0 4px 0 0 var(--group-color);
      }
      .control-group-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        margin-bottom: 8px;
      }
      .control-group-head strong {
        display: block;
        margin-bottom: 4px;
        font-size: 16px;
      }
      .control-group-head p {
        margin: 0;
        line-height: 1.4;
        font-size: 12px;
      }
      .control-group-stats {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
      }
      .control-group-stats span {
        padding: 4px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        font-size: 11px;
        color: rgba(255, 250, 242, 0.8);
      }
      .control-agent-list,
      .board-editor-list,
      .board-agent-config-list {
        display: grid;
        gap: 8px;
      }
      .control-agent-list {
        max-height: 420px;
        overflow: auto;
        padding-right: 2px;
      }
      .control-agent-card {
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.04);
      }
      .control-agent-card.status-error {
        background: rgba(197, 82, 82, 0.12);
      }
      .control-agent-card.status-working {
        background: rgba(43, 127, 86, 0.16);
      }
      .control-agent-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 6px;
      }
      .control-agent-title-block {
        min-width: 0;
      }
      .control-agent-head strong {
        display: block;
        margin-bottom: 2px;
        font-size: 15px;
        line-height: 1.2;
      }
      .control-agent-head span {
        color: rgba(255, 250, 242, 0.7);
        font-size: 12px;
        line-height: 1.35;
      }
      .control-agent-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 6px;
      }
      .control-agent-meta span {
        padding: 4px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
        font-size: 11px;
        color: rgba(255, 250, 242, 0.8);
      }
      .control-agent-flow-inline {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .control-agent-note {
        min-width: 0;
        line-height: 1.4;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .control-agent-flow-inline .flow-pill {
        flex-shrink: 0;
        padding: 5px 9px;
        font-size: 11px;
      }
      .control-group-empty {
        padding: 14px 12px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.05);
        color: rgba(255, 250, 242, 0.68);
        text-align: center;
        font-size: 13px;
      }
      .control-board-manage-card {
        grid-column: 1 / -1;
      }
      .control-manage-grid {
        display: grid;
        grid-template-columns: 1.1fr 1.4fr;
        gap: 18px;
      }
      .control-manage-panel {
        background: rgba(255, 255, 255, 0.62);
      }
      .board-editor-card,
      .board-agent-config,
      .board-agent-editor-shell {
        padding: 14px;
        border-radius: 18px;
        background: rgba(255, 252, 246, 0.94);
      }
      .board-editor-card,
      .board-agent-editor-shell {
        border: 1px solid rgba(21, 37, 63, 0.08);
        overflow: hidden;
      }
      .board-editor-head,
      .board-agent-config-head,
      .compact-inline {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .board-agent-config-head {
        align-items: flex-start;
        margin-bottom: 10px;
      }
      .board-agent-config-head strong,
      .board-editor-head strong {
        display: block;
        margin-bottom: 4px;
      }
      .board-agent-config-head span,
      .compact-inline .muted {
        color: var(--ink-soft);
        font-size: 12px;
      }
      .board-editor-summary,
      .board-agent-editor-summary {
        list-style: none;
        cursor: pointer;
      }
      .board-editor-summary::-webkit-details-marker,
      .board-agent-editor-summary::-webkit-details-marker {
        display: none;
      }
      .board-editor-summary {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .board-editor-summary-copy,
      .board-agent-editor-summary-copy {
        min-width: 0;
      }
      .board-editor-summary-copy strong,
      .board-agent-editor-summary-copy strong {
        display: block;
        margin-bottom: 4px;
      }
      .board-editor-summary-copy span,
      .board-agent-editor-summary-copy span {
        color: var(--ink-soft);
        font-size: 13px;
        line-height: 1.45;
      }
      .board-editor-summary-meta,
      .board-agent-editor-summary-meta {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
      }
      .board-editor-body {
        margin-top: 14px;
        padding-top: 14px;
        border-top: 1px solid rgba(21, 37, 63, 0.08);
      }
      .board-agent-editor-shell {
        padding: 0;
      }
      .board-agent-editor-summary {
        display: grid;
        gap: 10px;
        padding: 16px;
      }
      .board-agent-editor-note {
        color: var(--ink-soft);
        font-size: 13px;
        line-height: 1.5;
      }
      .board-agent-config-form {
        margin-top: 0;
        border-top: 1px solid rgba(21, 37, 63, 0.08);
        border-radius: 0;
      }
      .board-mini-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        border-radius: 999px;
        background: rgba(239, 229, 214, 0.9);
        color: var(--ink);
        font-size: 12px;
        font-weight: 700;
      }
      .compact-form,
      .board-agent-config {
        gap: 10px;
      }
      .compact-actions,
      .compact-inline {
        margin-top: 8px;
      }
      .secondary-button {
        background: rgba(21, 37, 63, 0.08);
        color: var(--ink);
        border: 1px solid rgba(21, 37, 63, 0.12);
      }
      .drawer-card {
        align-self: start;
      }
      .drawer-pill {
        width: 100%;
        justify-content: center;
        margin-bottom: 14px;
      }
      .drawer-note {
        margin-bottom: 16px;
      }
      .agent-shell {
        background: rgba(255, 250, 244, 0.85);
        border: 1px solid var(--border);
        overflow: hidden;
      }
      .agent-shell-summary {
        list-style: none;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 18px 20px;
        cursor: pointer;
      }
      .agent-shell-summary::-webkit-details-marker { display: none; }
      .agent-shell-summary::after {
        content: "+";
        flex: 0 0 auto;
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border-radius: 999px;
        background: rgba(247, 190, 97, 0.2);
        color: #8b6318;
        font-size: 22px;
        line-height: 1;
      }
      .agent-shell[open] .agent-shell-summary::after { content: "−"; }
      .agent-shell-title strong {
        display: block;
        margin-bottom: 4px;
      }
      .agent-shell-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: flex-end;
      }
      .agent-body {
        border-top: 1px solid var(--border);
        border-radius: 0;
        background: transparent;
        box-shadow: none;
      }
      .tab-panel {
        grid-column: 1 / -1;
        display: none;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: 18px;
        animation: panel-in 220ms ease both;
      }
      .tab-panel.is-active {
        display: grid;
      }
      .tab-panel > * {
        min-width: 0;
      }
      .tab-panel.is-active > * {
        animation: card-in 260ms ease both;
      }
      .tab-panel.is-active > *:nth-child(2) { animation-delay: 30ms; }
      .tab-panel.is-active > *:nth-child(3) { animation-delay: 60ms; }
      .tab-panel.is-active > *:nth-child(4) { animation-delay: 90ms; }
      @keyframes panel-in {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes card-in {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      pre,
      code {
        font-family: "IBM Plex Mono", "SFMono-Regular", Menlo, Consolas, monospace;
        font-size: 0.92em;
      }
      pre {
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
      }
      @media (max-width: 1240px) {
        .shell-layout {
          grid-template-columns: 1fr;
        }
        .app-rail {
          position: static;
        }
        .wrap > * {
          grid-column: 1 / -1 !important;
        }
      }
      @media (max-width: 780px) {
        .shell-layout {
          padding: 14px;
        }
        .stat-strip,
        .toolbar {
          grid-template-columns: 1fr;
        }
        .hero-head,
        .agent-shell-summary {
          flex-direction: column;
          align-items: stretch;
        }
        .hero-side {
          min-width: 0;
        }
        .matrix-chip-grid,
        .mini-meta,
        .jump-grid {
          grid-template-columns: 1fr;
        }
        .agent-shell-pills {
          justify-content: flex-start;
        }
      }
      @media (max-width: 1080px) {
        .overview-command-toolbar,
        .overview-issue-stack,
        .gateway-fact-row,
        .gateway-detail-grid,
        .overview-grid,
        .provider-shell,
        .provider-lower-grid,
        .control-manage-grid {
          display: grid;
          grid-template-columns: 1fr;
        }
        .overview-command-actions {
          grid-template-columns: 1fr;
        }
        .overview-stack {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <div class="shell-layout">
      <aside class="app-rail">
        <div class="rail-brand">
          <strong>AA LOCAL AGENT</strong>
          <span>方案 A · 双栏工作台</span>
        </div>
        <nav class="rail-nav">
          <a href="#overview" data-tab-target="overview" class="is-active">概览总控</a>
          <a href="#provider-matrix" data-tab-target="providers">模型提供商</a>
          <a href="#custom-provider" data-tab-target="custom">自定义 API</a>
          <a href="#connect" data-tab-target="access">本地 / 网关接入</a>
          <a href="#agents" data-tab-target="agents">Agent 管理</a>
          <a href="#diagnostics" data-tab-target="diagnostics">诊断中心</a>
        </nav>
        <div class="rail-note">
          <span>当前核心目标</span>
          <strong>先把可用性修稳，再把操作收成清晰标签</strong>
          <p>左侧只保留一套导航。点哪里，就只看那一块；表单和动作保持原样不丢。</p>
        </div>
      </aside>
      <main class="wrap">
      <section class="hero" id="overview">
        <div class="hero-head">
          <div class="hero-copy">
            <span class="eyebrow">方案 A</span>
            <h1>Agent 管理台</h1>
            <p>把“总览、模型、账号、接入”拆成横向标签，不再一整页往下拉。</p>
          </div>
          <div class="hero-side">
            <span class="hero-chip">生成时间：${htmlEscape(snapshot.generatedAt)}</span>
            <span class="hero-chip">自动刷新：${pluginCfg.refreshIntervalSec} 秒</span>
          </div>
        </div>
        ${flashMessage ? `<div class="flash">${htmlEscape(flashMessage)}</div>` : ""}
        <div class="toolbar">
          <a class="action" id="refresh-link" href="${htmlEscape(refreshHref)}">刷新页面</a>
          <a class="action" id="status-link" href="${htmlEscape(statusHref)}">打开 JSON 状态</a>
          <form method="post" action="${PLUGIN_ROUTE}/actions/restart">
            ${tokenField}
            <button type="submit">重启 Gateway</button>
          </form>
        </div>
        <div class="hero-meta">
          <span class="pill">Agent：${snapshot.agents.length}</span>
          <span class="pill">可用提供商：${activeProviderCount}</span>
          <span class="pill">登录入口：${loginReadyCount}</span>
          <span class="pill">诊断提醒：${issueCount}</span>
        </div>
      </section>
      <section class="tab-panel is-active" data-tab-panel="overview">
      ${overviewCommandCard}
      ${gatewayOverviewCard}
      ${statsStrip}
      ${controlBoardSection}
      ${controlBoardManageSection}
      </section>

      <section class="tab-panel" data-tab-panel="agents" id="agents">
      <section class="card robot-card" data-tab-panel="agents" id="agents-setup">
        <h2>新增机器人</h2>
        <p class="muted">这里会创建新的 Telegram 账号配置、绑定新的 agent，并建立独立 workspace 和 agentDir。它不会直接改 GPT 的 OAuth token。</p>
        <form method="post" action="${PLUGIN_ROUTE}/actions/add-robot" class="stack">
          ${tokenField}
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>基础信息</strong>
                <span class="muted">先确定机器人自己的 ID、显示名和默认模型。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>Agent ID</span>
                <input type="text" name="agentId" placeholder="robot3" required />
              </label>
              <label>
                <span>显示名称</span>
                <input type="text" name="displayName" placeholder="机器人3号" />
              </label>
              <label>
                <span>模型</span>
                <select name="model">${defaultModelOptions}</select>
              </label>
              <label>
                <span>工作目录（可选）</span>
                <input type="text" name="workspace" placeholder="${htmlEscape(path.join(STATE_DIR, "workspace-robot3"))}" />
              </label>
            </div>
          </div>
          <div class="field-group">
            <div class="field-group-head">
              <div>
                <strong>Telegram 绑定</strong>
                <span class="muted">这里填 BotFather 给你的账号 ID 和 token。</span>
              </div>
            </div>
            <div class="subgrid">
              <label>
                <span>Telegram 账号 ID</span>
                <input type="text" name="telegramAccountId" placeholder="bot3" required />
              </label>
              <label>
                <span>Telegram Bot Token</span>
                <input type="password" name="botToken" placeholder="123456:AA..." required />
              </label>
            </div>
          </div>
          <button type="submit">创建机器人并重启 Gateway</button>
        </form>
      </section>
      </section>

      <section class="tab-panel" data-tab-panel="providers">
      <section class="card provider-matrix-card" id="provider-matrix" data-tab-panel="providers">
        <div class="section-intro">
          <h2>模型提供商矩阵</h2>
          <p class="muted">这里保留全部提供商入口。先选提供商，再决定是“直接应用”、“网页登录”还是“写入 API Key”。</p>
        </div>
        <div class="provider-browser">
          <div class="provider-browser-head">
            <div>
              <strong>全部提供商</strong>
              <p class="muted">不再只显示前几个。0 个模型的入口也保留，只是会明确告诉你下一步该怎么接。</p>
            </div>
            <span class="pill">共 ${vendorProviders.length} 个</span>
          </div>
          <div class="matrix-chip-grid">
            ${providerMatrixChips}
          </div>
        </div>
        <div class="provider-shell">
          <form method="post" action="${PLUGIN_ROUTE}/actions/apply-catalog-model" class="stack" id="catalog-form">
            ${tokenField}
            <input type="hidden" name="providerId" id="catalog-provider-id" />
            <div class="field-group">
              <div class="field-group-head">
                <div>
                  <strong>选择范围</strong>
                  <span class="muted">先选提供商、模型和目标 Agent。</span>
                </div>
              </div>
              <div class="subgrid">
                <label>
                  <span>模型提供商</span>
                  <select id="catalog-provider" name="vendorId">${providerOptions}</select>
                </label>
                <label>
                  <span>模型</span>
                  <select id="catalog-model" name="model"></select>
                </label>
                <label>
                  <span>应用到哪个 Agent</span>
                  <select id="catalog-agent" name="agentId">${targetAgentOptions}</select>
                </label>
                <label>
                  <span>网页登录方式</span>
                  <select id="catalog-auth-method" name="methodId"></select>
                </label>
              </div>
            </div>
            <div class="helper">
              <div class="helper-head">
                <strong>当前模型状态</strong>
                <span class="muted">根据你选中的模型实时更新</span>
              </div>
              <p id="catalog-model-info" class="muted">请先选择一个模型提供商。</p>
            </div>
            <div class="actions-row">
              <button type="submit" id="catalog-apply-button">应用这个模型到 Agent</button>
              <button type="submit" id="catalog-login-button" formaction="${PLUGIN_ROUTE}/actions/start-provider-login">
                开始网页登录流程并绑定到 Agent
              </button>
            </div>
          </form>

          <aside class="status-card">
            <span class="eyebrow">当前提供商</span>
            <h3 id="provider-summary-title">先选择一个模型提供商</h3>
            <p class="muted" id="provider-summary-status">这里会显示可用模型数、认证方式和模型家族分布。</p>
            <div class="status-grid">
              <div><dt>模型可用率</dt><dd id="provider-summary-counts">-</dd></div>
              <div><dt>认证方式</dt><dd id="provider-summary-auth">-</dd></div>
              <div><dt>接入提示</dt><dd id="provider-summary-hint">-</dd></div>
            </div>
            <div>
              <strong>模型家族</strong>
              <div class="chip-cloud" id="provider-family-cloud">
                <span class="cloud-chip">尚未选择</span>
              </div>
            </div>
          </aside>
        </div>

        <div class="provider-lower-grid">
          <div class="panel stack">
            <div class="helper">
              <div class="helper-head">
                <strong>API Key 绑定</strong>
                <span class="muted" id="catalog-api-capability">请选择模型提供商和模型后查看。</span>
              </div>
              <p id="catalog-api-info" class="muted">如果当前模型家族走 API Key，这里会显示应该填写的变量名，并把 Key 直接写进你选中的 Agent 登录目录。</p>
            </div>
            <form method="post" action="${PLUGIN_ROUTE}/actions/set-provider-api-key" class="stack" id="catalog-api-form">
              ${tokenField}
              <input type="hidden" name="providerId" id="catalog-api-provider" />
              <input type="hidden" name="model" id="catalog-api-model" />
              <input type="hidden" name="agentId" id="catalog-api-agent" />
              <label>
                <span>API Key</span>
                <input
                  type="password"
                  name="apiKey"
                  id="catalog-api-key"
                  placeholder="如果当前模型家族使用 API Key，就在这里输入"
                  autocomplete="off"
                />
              </label>
              <button type="submit" id="catalog-api-button">保存 API Key 到当前模型家族并绑定到 Agent</button>
            </form>
          </div>

          <div class="panel stack">
            <div class="helper">
              <div class="helper-head">
                <strong>怎么判断下一步</strong>
                <span class="muted">把几个容易混淆的动作拆开</span>
              </div>
              <ul class="helper-list">
                <li>模型已经显示“可用”时，直接点“应用这个模型到 Agent”。</li>
                <li>模型不可用，但显示有网页登录方式时，先走“开始网页登录流程”。</li>
                <li>模型不可用，但显示支持 API Key 时，先在下面写入 Key。</li>
                <li>模型没有可用认证入口时，去“本地 / 网关接入”或“自定义 API”继续处理。</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      ${rawLoginSection ? `<div class="login-card-wrap" data-tab-panel="providers">${rawLoginSection}</div>` : ""}
      </section>

      <section class="tab-panel" data-tab-panel="diagnostics">
      <section class="card diagnostics-card" id="diagnostics" data-tab-panel="diagnostics">
        <div class="section-intro">
          <h2>诊断信息</h2>
          <p class="muted">这里只放真实检测出来的问题，不再塞多余说明。先看这里，再决定去模型、接入还是 Agent 页面处理。</p>
        </div>
        <ul class="health-list">${diagnostics}</ul>
        <div class="jump-grid" style="margin-top:16px;">
          <button type="button" class="jump-button" data-jump-tab="providers">去模型提供商</button>
          <button type="button" class="jump-button" data-jump-tab="access">去本地 / 网关接入</button>
        </div>
      </section>
      </section>

      <section class="tab-panel" data-tab-panel="access">
      ${quickConnectSection}
      </section>

      <section class="tab-panel" data-tab-panel="custom">
      ${customProviderSection}
      </section>

      <section class="tab-panel" data-tab-panel="agents">
      <section class="card agent-overview-card" data-tab-panel="agents">
        <div class="section-intro">
          <span class="eyebrow">Agent 总览</span>
          <h2>先看概览，再展开细节</h2>
          <p class="muted">上面的小卡片帮你快速看模型、绑定和已识别的认证供应商。下面每个 Agent 再按折叠面板展开。</p>
        </div>
        <div class="subgrid">
          ${agentOverviewCards}
        </div>
      </section>

      ${agentCards}
      </section>
    </main>
    <div class="busy-overlay" id="busy-overlay" hidden>
      <div class="busy-card">
        <div class="busy-spinner"></div>
        <strong id="busy-label">正在处理，请稍等…</strong>
      </div>
    </div>
        <script>
      const pluginRouteBase = ${JSON.stringify(PLUGIN_ROUTE)};
      const gatewayTokenForHttp = ${JSON.stringify(routeToken)};
      const activeLoginSessionId = ${JSON.stringify(activeLogin ? activeLogin.id : "")};
      const activeTabStorageKey = "aa-local-agent-manager.activeTab";
      const gatewayTokenStorageKey = "aa-local-agent-manager.gateway-token";
      const vendorProviders = ${vendorPayload};
      const quickConnectTemplates = ${quickConnectPayload};
      const tabLinks = Array.from(document.querySelectorAll("[data-tab-target]"));
      const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));
      const providerShortcutButtons = Array.from(document.querySelectorAll("[data-provider-shortcut]"));
      const refreshLink = document.getElementById("refresh-link");
      const statusLink = document.getElementById("status-link");
      const busyOverlay = document.getElementById("busy-overlay");
      const busyLabel = document.getElementById("busy-label");
      const providerSelect = document.getElementById("catalog-provider");
      const modelSelect = document.getElementById("catalog-model");
      const agentSelect = document.getElementById("catalog-agent");
      const authMethodSelect = document.getElementById("catalog-auth-method");
      const modelInfo = document.getElementById("catalog-model-info");
      const applyButton = document.getElementById("catalog-apply-button");
      const loginButton = document.getElementById("catalog-login-button");
      const catalogProviderField = document.getElementById("catalog-provider-id");
      const apiProviderField = document.getElementById("catalog-api-provider");
      const apiModelField = document.getElementById("catalog-api-model");
      const apiAgentField = document.getElementById("catalog-api-agent");
      const apiKeyInput = document.getElementById("catalog-api-key");
      const apiButton = document.getElementById("catalog-api-button");
      const apiInfo = document.getElementById("catalog-api-info");
      const apiCapability = document.getElementById("catalog-api-capability");
      const providerSummaryTitle = document.getElementById("provider-summary-title");
      const providerSummaryStatus = document.getElementById("provider-summary-status");
      const providerSummaryCounts = document.getElementById("provider-summary-counts");
      const providerSummaryAuth = document.getElementById("provider-summary-auth");
      const providerSummaryHint = document.getElementById("provider-summary-hint");
      const providerFamilyCloud = document.getElementById("provider-family-cloud");
      const quickConnectTemplate = document.getElementById("quick-connect-template");
      const quickConnectProviderId = document.getElementById("quick-connect-provider-id");
      const quickConnectBaseUrl = document.getElementById("quick-connect-base-url");
      const quickConnectApi = document.getElementById("quick-connect-api");
      const quickConnectApiKey = document.getElementById("quick-connect-api-key");
      const quickConnectTemplateLabel = document.getElementById("quick-connect-template-label");
      const quickConnectTemplateHelp = document.getElementById("quick-connect-template-help");

      if (gatewayTokenForHttp) {
        try {
          window.sessionStorage.setItem(gatewayTokenStorageKey, gatewayTokenForHttp);
        } catch (error) {
        }
        try {
          const cleanUrl = new URL(window.location.href);
          if (cleanUrl.searchParams.has("token")) {
            cleanUrl.searchParams.delete("token");
            window.history.replaceState(null, "", cleanUrl.toString());
          }
        } catch (error) {
        }
      }

      function escapeHtml(value) {
        return String(value)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;")
          .replaceAll('"', "&quot;");
      }

      function currentQuickConnectTemplate() {
        return quickConnectTemplates.find(function(item) {
          return item.id === (quickConnectTemplate ? quickConnectTemplate.value : "");
        }) || quickConnectTemplates[0] || null;
      }

      function renderQuickConnectTemplate(forceFill) {
        const template = currentQuickConnectTemplate();
        if (!template) return;
        if (quickConnectTemplateLabel) quickConnectTemplateLabel.textContent = template.label;
        if (quickConnectTemplateHelp) quickConnectTemplateHelp.textContent = template.description || "";
        if (quickConnectProviderId) {
          quickConnectProviderId.placeholder = template.defaultProviderId || "";
          if (forceFill || !quickConnectProviderId.value.trim()) {
            quickConnectProviderId.value = template.defaultProviderId || "";
          }
        }
        if (quickConnectBaseUrl) {
          quickConnectBaseUrl.placeholder = template.defaultBaseUrl || "";
          if (forceFill || !quickConnectBaseUrl.value.trim()) {
            quickConnectBaseUrl.value = template.defaultBaseUrl || "";
          }
        }
        if (quickConnectApi) {
          quickConnectApi.value = template.api || "openai-completions";
        }
        if (quickConnectApiKey) {
          quickConnectApiKey.disabled = template.supportsApiKey === false;
          quickConnectApiKey.placeholder = template.supportsApiKey === false ? "这个类型通常不需要 API Key" : "只有网关需要时再填";
          if (template.supportsApiKey === false) {
            quickConnectApiKey.value = "";
          }
        }
      }

      function currentVendor() {
        return vendorProviders.find(function(item) {
          return item.id === (providerSelect ? providerSelect.value : "");
        }) || null;
      }

      function sortedVendorModels(vendor) {
        const models = vendor && Array.isArray(vendor.models) ? vendor.models.slice() : [];
        return models.sort(function(left, right) {
          const availableSort = Number(Boolean(right.available)) - Number(Boolean(left.available));
          if (availableSort !== 0) return availableSort;
          const familySort = String(left.providerLabel || left.providerId || "").localeCompare(String(right.providerLabel || right.providerId || ""));
          if (familySort !== 0) return familySort;
          return String(left.name || left.key || "").localeCompare(String(right.name || right.key || ""));
        });
      }

      function currentModel() {
        const vendor = currentVendor();
        if (!vendor) return null;
        return (vendor.models || []).find(function(item) {
          return item.key === (modelSelect ? modelSelect.value : "");
        }) || null;
      }

      function currentModelProviderId() {
        const model = currentModel();
        return model ? model.providerId || "" : "";
      }

      function currentLoginChoices() {
        const vendor = currentVendor();
        if (!vendor) return [];
        const modelProviderId = currentModelProviderId();
        const allChoices = Array.isArray(vendor.loginEntries) ? vendor.loginEntries : [];
        return modelProviderId
          ? allChoices.filter(function(item) { return item.providerId === modelProviderId; })
          : allChoices;
      }

      function currentApiEntry() {
        const vendor = currentVendor();
        const modelProviderId = currentModelProviderId();
        if (!vendor || !modelProviderId) return null;
        return (vendor.apiEntries || []).find(function(item) {
          return item.providerId === modelProviderId;
        }) || null;
      }

      function vendorAvailabilityLabel(vendor) {
        if (!vendor) return "尚未选择";
        if (Number(vendor.totalCount || 0) > 0) {
          return String(vendor.availableCount || 0) + "/" + String(vendor.totalCount || 0) + " 可用";
        }
        return vendor.statusLabel || "当前还没有模型";
      }

      function renderVendorSummary() {
        const vendor = currentVendor();
        if (!providerSummaryTitle || !providerSummaryStatus || !providerSummaryCounts || !providerSummaryAuth || !providerSummaryHint || !providerFamilyCloud) {
          return;
        }

        if (!vendor) {
          providerSummaryTitle.textContent = "先选择一个模型提供商";
          providerSummaryStatus.textContent = "这里会显示可用模型数、认证方式和模型家族分布。";
          providerSummaryCounts.textContent = "-";
          providerSummaryAuth.textContent = "-";
          providerSummaryHint.textContent = "-";
          providerFamilyCloud.innerHTML = '<span class="cloud-chip">尚未选择</span>';
          return;
        }

        const authParts = [];
        if ((vendor.loginEntries || []).length) authParts.push((vendor.loginEntries || []).length + " 个网页登录入口");
        if ((vendor.apiEntries || []).length) authParts.push((vendor.apiEntries || []).length + " 个 API Key 入口");
        if (!authParts.length) authParts.push("暂时没有内建认证入口");

        providerSummaryTitle.textContent = vendor.displayLabel || vendor.label || vendor.id;
        providerSummaryStatus.textContent = vendor.emptyHint || "这里显示的是当前提供商下所有模型家族的综合状态。";
        providerSummaryCounts.textContent = vendorAvailabilityLabel(vendor);
        providerSummaryAuth.textContent = authParts.join(" · ");
        providerSummaryHint.textContent = vendor.totalCount > 0
          ? "先选模型，再决定是直接应用、网页登录还是写入 API Key。"
          : (vendor.statusLabel || "当前还没列出模型，可以走本地接入或自定义 API。");

        const families = Array.isArray(vendor.families) ? vendor.families : [];
        providerFamilyCloud.innerHTML = families.length
          ? families.map(function(family) {
              return '<span class="cloud-chip">' + escapeHtml(family.label || family.id) + '<strong>' + escapeHtml(String(family.modelCount || 0) + ' 个模型') + '</strong></span>';
            }).join("")
          : '<span class="cloud-chip">这个提供商当前没有模型家族</span>';
      }

      function syncProviderShortcutState() {
        const selectedVendorId = providerSelect ? providerSelect.value : "";
        providerShortcutButtons.forEach(function(button) {
          const isActive = button.getAttribute("data-provider-shortcut") === selectedVendorId;
          button.classList.toggle("is-selected", isActive);
        });
      }

      function syncFormFields() {
        const providerId = currentModelProviderId();
        if (catalogProviderField) catalogProviderField.value = providerId;
        if (apiProviderField) apiProviderField.value = providerId;
        if (apiModelField && modelSelect) apiModelField.value = modelSelect.value || "";
        if (apiAgentField && agentSelect) apiAgentField.value = agentSelect.value || "";
      }

      function syncReturnTabFields() {
        const activeTab = document.documentElement.getAttribute("data-active-tab") || "overview";
        document.querySelectorAll("form").forEach(function(form) {
          let field = form.querySelector('input[name="activeTab"]');
          if (!field) {
            field = document.createElement("input");
            field.type = "hidden";
            field.name = "activeTab";
            form.appendChild(field);
          }
          field.value = activeTab;
        });
      }

      function setBusyState(nextBusy, submitter, labelText) {
        if (busyOverlay) {
          busyOverlay.hidden = !nextBusy;
        }
        if (busyLabel && labelText) {
          busyLabel.textContent = labelText;
        }
        if (!submitter) return;
        if (nextBusy) {
          submitter.dataset.loadingLabel = submitter.textContent || "";
          submitter.classList.add("is-loading");
          submitter.disabled = true;
        } else {
          submitter.classList.remove("is-loading");
          submitter.disabled = false;
          if (submitter.dataset.loadingLabel) {
            submitter.textContent = submitter.dataset.loadingLabel;
          }
        }
      }

      function normalizeActionForms() {
        document.querySelectorAll("form").forEach(function(form) {
          const rawAction = form.getAttribute("action") || "";
          if (!rawAction) {
            form.setAttribute("action", pluginRouteBase);
          }
        });
      }

      function wirePluginForms() {
        if (!gatewayTokenForHttp) return;
        document.querySelectorAll("form").forEach(function(form) {
          const rawAction = form.getAttribute("action") || "";
          if (!rawAction.startsWith(pluginRouteBase)) return;
          if (form.dataset.pluginSubmitBound === "true") return;
          form.dataset.pluginSubmitBound = "true";
          form.addEventListener("submit", function(event) {
            event.preventDefault();
            syncReturnTabFields();
            const formData = new FormData(form);
            const body = new URLSearchParams();
            formData.forEach(function(value, key) {
              body.append(key, String(value));
            });

            const submitter = document.activeElement;
            if (submitter && submitter instanceof HTMLButtonElement && submitter.name) {
              body.append(submitter.name, submitter.value || "");
            }
            const busyText = submitter && submitter instanceof HTMLButtonElement
              ? ((submitter.textContent || "").trim() || "正在处理，请稍等…")
              : "正在处理，请稍等…";

            const actionPrefix = pluginRouteBase + "/actions/";
            const routeAction = rawAction.startsWith(actionPrefix) ? rawAction.slice(actionPrefix.length) : "";
            if (routeAction) {
              body.set("routeAction", routeAction);
            }

            if (submitter && submitter instanceof HTMLButtonElement) {
              setBusyState(true, submitter, busyText);
            } else {
              setBusyState(true, null, busyText);
            }

            fetch(pluginRouteBase, {
              method: "POST",
              headers: {
                Authorization: "Bearer " + gatewayTokenForHttp,
                "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
              },
              body: body.toString(),
              credentials: "same-origin",
            })
              .then(function(response) {
                return response.text().then(function(text) {
                  return { ok: response.ok, text: text, contentType: response.headers.get("content-type") || "" };
                });
              })
              .then(function(result) {
                if (result.contentType.includes("text/html")) {
                  document.open();
                  document.write(result.text);
                  document.close();
                  return;
                }
                if (!result.ok) {
                  throw new Error(result.text || "请求失败");
                }
                window.location.reload();
              })
              .catch(function(error) {
                if (submitter && submitter instanceof HTMLButtonElement) {
                  setBusyState(false, submitter);
                } else {
                  setBusyState(false, null);
                }
                window.alert("操作失败: " + (error && error.message ? error.message : error));
              });
          });
        });
      }

      function setActiveTab(nextTab, persist) {
        const fallback = "overview";
        const normalized = tabPanels.some(function(panel) {
          return panel.getAttribute("data-tab-panel") === nextTab;
        }) ? nextTab : fallback;

        document.documentElement.setAttribute("data-active-tab", normalized);
        tabPanels.forEach(function(panel) {
          const isActive = panel.getAttribute("data-tab-panel") === normalized;
          panel.hidden = !isActive;
          panel.classList.toggle("is-active", isActive);
        });
        tabLinks.forEach(function(link) {
          const isActive = link.getAttribute("data-tab-target") === normalized;
          link.classList.toggle("is-active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });

        if (persist !== false) {
          try {
            window.localStorage.setItem(activeTabStorageKey, normalized);
          } catch (error) {
          }
        }

        try {
          const url = new URL(window.location.href);
          url.searchParams.set("tab", normalized);
          window.history.replaceState(null, "", url.toString());
        } catch (error) {
        }

        syncReturnTabFields();
      }

      function initialTabId() {
        try {
          const url = new URL(window.location.href);
          const fromUrl = url.searchParams.get("tab");
          if (fromUrl) return fromUrl;
        } catch (error) {
        }
        if (activeLoginSessionId) return "providers";
        try {
          return window.localStorage.getItem(activeTabStorageKey) || "overview";
        } catch (error) {
          return "overview";
        }
      }

      function renderAuthMethods() {
        const vendor = currentVendor();
        const methods = currentLoginChoices();
        const previousValue = authMethodSelect ? authMethodSelect.value : "";

        if (!authMethodSelect) return;

        if (!vendor) {
          authMethodSelect.innerHTML = '<option value="">请先选择模型提供商</option>';
          authMethodSelect.disabled = true;
          return;
        }

        if (!currentModel()) {
          authMethodSelect.innerHTML = '<option value="">先选模型后显示登录方式</option>';
          authMethodSelect.disabled = true;
          return;
        }

        authMethodSelect.innerHTML = methods.length
          ? methods.map(function(method) {
              const prefix = method.providerLabel ? method.providerLabel + " / " : "";
              const suffix = method.hint ? " - " + method.hint : "";
              return '<option value="' + escapeHtml(method.methodId) + '">' + escapeHtml(prefix + method.methodLabel + suffix) + '</option>';
            }).join("")
          : '<option value="">当前模型家族没有网页登录入口</option>';

        authMethodSelect.disabled = methods.length === 0;
        if (methods.some(function(method) { return method.methodId === previousValue; })) {
          authMethodSelect.value = previousValue;
        }
      }

      function renderApiKeyState() {
        syncFormFields();
        const vendor = currentVendor();
        const model = currentModel();
        const apiEntry = currentApiEntry();

        if (!vendor) {
          apiCapability.textContent = "请先选择模型提供商。";
          apiInfo.textContent = "选中模型提供商后，这里会告诉你当前模型家族是否支持 API Key。";
          apiButton.disabled = true;
          apiKeyInput.disabled = true;
          apiKeyInput.placeholder = "请先选择模型";
          return;
        }

        if (!model) {
          apiCapability.textContent = vendor.statusLabel ? "当前状态: " + vendor.statusLabel : "当前供应商还没有模型";
          apiInfo.textContent = vendor.emptyHint || "这个供应商可以先接入模型，接入后再绑定 API Key。";
          apiButton.disabled = true;
          apiKeyInput.disabled = true;
          apiKeyInput.value = "";
          apiKeyInput.placeholder = "先选择模型后再填写 API Key";
          return;
        }

        if (!apiEntry) {
          apiCapability.textContent = "当前模型家族不走 API Key。";
          apiInfo.textContent = (vendor.apiEntries || []).length
            ? "这个提供商支持 API Key，但不作用于当前模型家族。"
            : "这个提供商当前没有接入可写入的 API Key。";
          apiButton.disabled = true;
          apiKeyInput.disabled = true;
          apiKeyInput.value = "";
          apiKeyInput.placeholder = "当前模型家族不支持 API Key";
          return;
        }

        const envNames = Array.isArray(apiEntry.envVars) ? apiEntry.envVars.filter(Boolean) : [];
        apiCapability.textContent = "当前模型家族: " + (model.providerLabel || model.providerId);
        apiInfo.textContent = envNames.length
          ? "请填写 " + envNames.join(", ") + "。保存后会写入当前选中 Agent 的登录目录。"
          : "保存后会直接写入当前选中 Agent 的登录目录。";
        apiButton.disabled = false;
        apiKeyInput.disabled = false;
        apiKeyInput.placeholder = envNames.length ? "请输入 " + envNames[0] : "请输入 API Key";
      }

      function renderModelInfo() {
        const vendor = currentVendor();
        const model = currentModel();
        const loginChoices = currentLoginChoices();
        const apiEntry = currentApiEntry();
        syncFormFields();

        if (!vendor) {
          modelInfo.textContent = "请先选择一个模型提供商。";
          applyButton.disabled = true;
          loginButton.disabled = true;
          applyButton.textContent = "先选择提供商和模型";
          loginButton.textContent = "先选择模型后再登录";
          renderApiKeyState();
          return;
        }

        if (!model) {
          modelInfo.textContent = vendor.emptyHint || vendor.statusLabel || "当前供应商还没有可显示的模型。";
          applyButton.disabled = true;
          loginButton.disabled = true;
          applyButton.textContent = "当前还没有可应用的模型";
          loginButton.textContent = "先选择模型后再登录";
          renderApiKeyState();
          return;
        }

        const pieces = [];
        pieces.push("模型家族: " + (model.providerLabel || model.providerId));
        pieces.push(model.available ? "当前已经可直接应用。" : "当前还不能直接使用，需要先完成认证或接入。");
        if (model.input) pieces.push("输入类型: " + model.input);
        if (model.contextWindow) pieces.push("上下文: " + model.contextWindow);
        if (Array.isArray(model.tags) && model.tags.length) pieces.push("标签: " + model.tags.join(", "));

        if (loginChoices.length) {
          const selectedOption = authMethodSelect && authMethodSelect.selectedIndex >= 0
            ? authMethodSelect.options[authMethodSelect.selectedIndex]
            : null;
          pieces.push("支持网页登录: " + (selectedOption ? selectedOption.text : "网页登录"));
        } else if ((vendor.loginEntries || []).length) {
          pieces.push("这个提供商支持网页登录，但不作用于当前模型家族。");
        }

        if (apiEntry) {
          const envNames = Array.isArray(apiEntry.envVars) ? apiEntry.envVars.filter(Boolean) : [];
          pieces.push("支持 API Key" + (envNames.length ? ": " + envNames.join(", ") : ""));
        } else if ((vendor.apiEntries || []).length) {
          pieces.push("这个提供商支持 API Key，但不作用于当前模型家族。");
        }

        if (!loginChoices.length && !apiEntry && !model.available) {
          pieces.push("当前模型家族还没有接到可用的网页登录或 API Key 入口。");
        }

        modelInfo.textContent = pieces.join("  ");
        applyButton.disabled = !model.available;
        applyButton.textContent = model.available
          ? "应用这个模型到 Agent"
          : loginChoices.length
            ? "当前模型还不能直接应用，请先网页登录"
            : apiEntry
              ? "当前模型还不能直接应用，请先写入 API Key"
              : "当前模型暂时不能直接应用";
        loginButton.disabled = loginChoices.length === 0;
        loginButton.textContent = loginChoices.length ? "开始网页登录流程并绑定到 Agent" : "当前模型家族不支持网页登录";
        renderApiKeyState();
      }

      function renderModelOptions() {
        const vendor = currentVendor();
        const previousValue = modelSelect ? modelSelect.value : "";
        const models = sortedVendorModels(vendor);
        const multipleFamilies = Boolean(vendor && Array.isArray(vendor.families) && vendor.families.length > 1);

        if (!modelSelect) return;

        if (!vendor || !models.length) {
          modelSelect.disabled = true;
          modelSelect.innerHTML = '<option value="">' + escapeHtml(vendor ? (vendor.statusLabel || "当前没有模型") : "请先选择模型提供商") + '</option>';
          renderAuthMethods();
          renderModelInfo();
          renderVendorSummary();
          syncProviderShortcutState();
          return;
        }

        modelSelect.disabled = false;
        modelSelect.innerHTML = models.map(function(model) {
          const prefix = multipleFamilies ? (model.providerLabel || model.providerId || "") + " / " : "";
          const status = model.available ? "可用" : "需先认证";
          const title = model.name === model.key
            ? prefix + model.key
            : prefix + model.name + " (" + model.key + ")";
          return '<option value="' + escapeHtml(model.key) + '">' + escapeHtml(title) + ' - ' + escapeHtml(status) + '</option>';
        }).join("");

        const nextValue = models.some(function(model) { return model.key === previousValue; })
          ? previousValue
          : ((models.find(function(model) { return model.available; }) || models[0] || {}).key || "");
        modelSelect.value = nextValue;
        renderAuthMethods();
        renderModelInfo();
        renderVendorSummary();
        syncProviderShortcutState();
      }

      tabLinks.forEach(function(link) {
        link.addEventListener("click", function(event) {
          event.preventDefault();
          setActiveTab(link.getAttribute("data-tab-target"));
        });
      });

      providerShortcutButtons.forEach(function(button) {
        button.addEventListener("click", function() {
          if (providerSelect) {
            providerSelect.value = button.getAttribute("data-provider-shortcut") || providerSelect.value;
            renderModelOptions();
            providerSelect.focus();
          }
          setActiveTab("providers");
        });
      });

      document.querySelectorAll("form").forEach(function(form) {
        form.addEventListener("submit", function() {
          syncReturnTabFields();
          try {
            window.localStorage.setItem(activeTabStorageKey, document.documentElement.getAttribute("data-active-tab") || "overview");
          } catch (error) {
          }
        });
      });

      if (providerSelect) {
        providerSelect.addEventListener("change", renderModelOptions);
      }
      if (modelSelect) {
        modelSelect.addEventListener("change", function() {
          renderAuthMethods();
          renderModelInfo();
        });
      }
      if (agentSelect) {
        agentSelect.addEventListener("change", function() {
          syncFormFields();
          renderApiKeyState();
        });
      }
      if (authMethodSelect) {
        authMethodSelect.addEventListener("change", renderModelInfo);
      }
      if (quickConnectTemplate) {
        quickConnectTemplate.addEventListener("change", function() {
          renderQuickConnectTemplate(true);
        });
        renderQuickConnectTemplate(true);
      }

      normalizeActionForms();
      wirePluginForms();
      renderModelOptions();
      setActiveTab(initialTabId(), false);
      syncReturnTabFields();
    </script>
  </body>
</html>`;
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload, null, 2));
}

function sendHtml(res, statusCode, html) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(html);
}

function restartGatewaySoon(logger) {
  const child = spawn(CLI_PATH, ["gateway", "restart"], {
    detached: true,
    stdio: "ignore",
  });
  child.unref();
  logger.info?.(`${PLUGIN_ID}: scheduled gateway restart`);
}

async function switchModel(agentId, model, logger) {
  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) throw new Error(`Cannot read config: ${CONFIG_PATH}`);

  const agents = Array.isArray(root.agents?.list) ? root.agents.list : [];
  const entry = agents.find((item) => item.id === agentId);
  if (!entry) throw new Error(`Unknown agent: ${agentId}`);

  entry.model = model;
  const backupPath = await backupConfigFile();
  await writeJsonFileAtomically(CONFIG_PATH, root);
  logger.info?.(`${PLUGIN_ID}: updated ${agentId} model to ${model}`);
  return backupPath;
}

function buildTelegramAccountConfig(telegramConfig, botToken) {
  const defaultAccount = telegramConfig?.accounts?.default || {};
  return {
    dmPolicy: defaultAccount.dmPolicy || telegramConfig?.dmPolicy || "pairing",
    groupPolicy: defaultAccount.groupPolicy || telegramConfig?.groupPolicy || "open",
    streaming: defaultAccount.streaming || telegramConfig?.streaming || "partial",
    botToken,
  };
}

async function addRobot(input, logger) {
  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) throw new Error(`Cannot read config: ${CONFIG_PATH}`);

  const agentId = String(input.agentId || "").trim();
  const displayName = String(input.displayName || "").trim();
  const telegramAccountId = String(input.telegramAccountId || "").trim();
  const botToken = String(input.botToken || "").trim();
  const workspaceInput = String(input.workspace || "").trim();

  if (!isSafeId(agentId)) {
    throw new Error("Agent ID 只能包含字母、数字、点、横杠和下划线。");
  }
  if (!isSafeId(telegramAccountId)) {
    throw new Error("Telegram 账号 ID 只能包含字母、数字、点、横杠和下划线。");
  }
  if (!isLikelyTelegramToken(botToken)) {
    throw new Error("Telegram Bot Token 格式看起来不正确。");
  }

  const agents = Array.isArray(root.agents?.list) ? root.agents.list : [];
  if (agents.some((item) => item.id === agentId)) {
    throw new Error(`Agent 已存在: ${agentId}`);
  }

  const telegramConfig = (root.channels ||= {}).telegram || ((root.channels ||= {}).telegram = { enabled: true });
  const telegramAccounts = (telegramConfig.accounts ||= {});
  if (telegramAccounts[telegramAccountId]) {
    throw new Error(`Telegram 账号已存在: ${telegramAccountId}`);
  }

  const bindings = Array.isArray(root.bindings) ? root.bindings : [];
  if (bindings.some((item) => item?.match?.channel === TELEGRAM_CHANNEL && item?.match?.accountId === telegramAccountId)) {
    throw new Error(`已经有绑定在使用 Telegram 账号 ${telegramAccountId}`);
  }

  const allowedModels = collectAllowedModels(root, agents);
  const resolvedModel = String(input.model || "").trim() || root.agents?.defaults?.model?.primary || "";
  if (!resolvedModel || !allowedModels.includes(resolvedModel)) {
    throw new Error(`模型不在允许列表中: ${resolvedModel || "(空)"}`);
  }

  const workspace = workspaceInput || path.join(STATE_DIR, `workspace-${agentId}`);
  const agentRootDir = path.join(AGENTS_DIR, agentId);
  const agentDir = path.join(agentRootDir, "agent");
  if (await pathExists(agentRootDir)) {
    throw new Error(`磁盘上已经存在这个 Agent 目录: ${agentRootDir}`);
  }
  if (await pathExists(workspace)) {
    throw new Error(`磁盘上已经存在这个工作目录: ${workspace}`);
  }

  const backupPath = await backupConfigFile();
  const agentEntry = {
    id: agentId,
    workspace,
    agentDir,
    model: resolvedModel,
  };
  if (displayName) {
    agentEntry.name = displayName;
  }

  telegramConfig.enabled = telegramConfig.enabled !== false;
  telegramAccounts[telegramAccountId] = buildTelegramAccountConfig(telegramConfig, botToken);
  agents.push(agentEntry);
  root.bindings = bindings;
  root.bindings.push({
    type: "route",
    agentId,
    match: {
      channel: TELEGRAM_CHANNEL,
      accountId: telegramAccountId,
    },
  });

  try {
    await writeJsonFileAtomically(CONFIG_PATH, root);
    await fs.mkdir(agentDir, { recursive: true });
    await fs.mkdir(workspace, { recursive: true });
  } catch (error) {
    await fs.copyFile(backupPath, CONFIG_PATH).catch(() => {});
    await fs.rm(agentRootDir, { recursive: true, force: true }).catch(() => {});
    await fs.rm(workspace, { recursive: true, force: true }).catch(() => {});
    throw error;
  }

  logger.info?.(`${PLUGIN_ID}: created ${agentId} bound to telegram:${telegramAccountId}`);
  return {
    backupPath,
    agentId,
    telegramAccountId,
    workspace,
    agentDir,
  };
}

async function pinAuthProfile(agentId, providerId, profileId, logger) {
  await runOpenClaw(
    ["models", "auth", "order", "set", "--agent", agentId, "--provider", providerId, profileId],
    { timeoutMs: 45000 },
  );
  logger.info?.(`${PLUGIN_ID}: pinned ${providerId} profile ${profileId} for ${agentId}`);
}

async function clearAuthOrder(agentId, providerId, logger) {
  await runOpenClaw(["models", "auth", "order", "clear", "--agent", agentId, "--provider", providerId], {
    timeoutMs: 45000,
  });
  logger.info?.(`${PLUGIN_ID}: cleared ${providerId} order for ${agentId}`);
}

async function pinOpenAiProfile(agentId, profileId, logger) {
  await pinAuthProfile(agentId, OPENAI_PROVIDER, profileId, logger);
}

async function clearOpenAiOrder(agentId, logger) {
  await clearAuthOrder(agentId, OPENAI_PROVIDER, logger);
}

async function addAllowedModel(modelKey, logger) {
  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) throw new Error(`Cannot read config: ${CONFIG_PATH}`);

  const normalized = String(modelKey || "").trim();
  if (!normalized) {
    throw new Error("模型 ID 不能为空。");
  }

  const defaults = (root.agents ||= {}).defaults || ((root.agents ||= {}).defaults = {});
  const models = defaults.models && typeof defaults.models === "object" ? defaults.models : (defaults.models = {});
  const alreadyExists = Object.prototype.hasOwnProperty.call(models, normalized);
  if (!alreadyExists) {
    models[normalized] = {};
  }

  const backupPath = await writeConfigSnapshot(root, logger);
  logger.info?.(`${PLUGIN_ID}: ${alreadyExists ? "confirmed" : "added"} allowed model ${normalized}`);
  return { backupPath, changed: !alreadyExists, modelKey: normalized };
}

async function removeAllowedModel(modelKey, logger) {
  const root = await readJsonIfExists(CONFIG_PATH, null);
  if (!root) throw new Error(`Cannot read config: ${CONFIG_PATH}`);

  const normalized = String(modelKey || "").trim();
  if (!normalized) {
    throw new Error("模型 ID 不能为空。");
  }

  const agents = Array.isArray(root.agents?.list) ? root.agents.list : [];
  const usedByAgents = agents.filter((item) => item?.model === normalized).map((item) => item.id).filter(Boolean);
  if (usedByAgents.length) {
    throw new Error(`这个模型正在被这些 Agent 使用，不能删除: ${usedByAgents.join(", ")}`);
  }

  if (root.agents?.defaults?.model?.primary === normalized) {
    throw new Error("这个模型当前是默认主模型，先改默认模型后再删除。");
  }

  const defaults = root.agents?.defaults;
  const models = defaults?.models && typeof defaults.models === "object" ? defaults.models : null;
  if (!models || !Object.prototype.hasOwnProperty.call(models, normalized)) {
    throw new Error("这个模型不在可编辑的允许模型列表里，可能只是被当前配置临时引用。");
  }

  delete models[normalized];
  const backupPath = await writeConfigSnapshot(root, logger);
  logger.info?.(`${PLUGIN_ID}: removed allowed model ${normalized}`);
  return { backupPath, modelKey: normalized };
}

function collectAutoFixPlan(snapshot) {
  const activeAgentIds = new Set((snapshot.agents || []).map((agent) => agent.id).filter(Boolean));
  const orphanAgentDirs = (snapshot.diagnostics || [])
    .filter((item) => item.code === "orphan-agent-dir" && item.agentId && !activeAgentIds.has(item.agentId))
    .map((item) => item.agentId);
  const modelsToRestore = [...new Set(
    (snapshot.agents || [])
      .filter((agent) => agent.model && !snapshot.allowedModels.includes(agent.model))
      .map((agent) => agent.model),
  )];
  const manualIssues = (snapshot.diagnostics || []).filter((item) => !["orphan-agent-dir", "model-not-configured"].includes(item.code));
  return {
    orphanAgentDirs,
    modelsToRestore,
    fixableCount: orphanAgentDirs.length + modelsToRestore.length,
    manualIssues,
  };
}

async function autoFixCommonIssues(snapshot, logger) {
  const plan = collectAutoFixPlan(snapshot);
  const fixed = [];
  const skipped = plan.manualIssues.map((item) => `${item.code}: ${item.message}`);
  const backupPaths = [];
  let restartNeeded = false;

  if (plan.modelsToRestore.length) {
    const root = await readJsonIfExists(CONFIG_PATH, null);
    if (!root) {
      throw new Error(`Cannot read config: ${CONFIG_PATH}`);
    }
    const defaults = (root.agents ||= {}).defaults || ((root.agents ||= {}).defaults = {});
    const models = defaults.models && typeof defaults.models === "object" ? defaults.models : (defaults.models = {});
    let changed = false;
    for (const modelKey of plan.modelsToRestore) {
      if (!Object.prototype.hasOwnProperty.call(models, modelKey)) {
        models[modelKey] = {};
        changed = true;
      }
    }
    if (changed) {
      const backupPath = await writeConfigSnapshot(root, logger);
      backupPaths.push(backupPath);
      fixed.push(`已把 ${plan.modelsToRestore.length} 个正在使用的模型补回“可切换模型”列表`);
      restartNeeded = true;
    }
  }

  if (plan.orphanAgentDirs.length) {
    const archiveRoot = path.join(STATE_DIR, `${PLUGIN_ID}-archive`, "orphan-agents");
    await fs.mkdir(archiveRoot, { recursive: true });
    const moved = [];
    for (const agentId of plan.orphanAgentDirs) {
      const sourceDir = path.join(AGENTS_DIR, agentId);
      if (!(await pathExists(sourceDir))) continue;
      const targetDir = path.join(archiveRoot, `${agentId}-${Date.now()}`);
      await fs.rename(sourceDir, targetDir);
      moved.push(`${agentId} -> ${targetDir}`);
    }
    if (moved.length) {
      fixed.push(`已归档 ${moved.length} 个旧 agent 目录`);
    }
  }

  return {
    fixed,
    skipped,
    backupPaths,
    restartNeeded,
    fixableCount: plan.fixableCount,
  };
}

async function handleAction_legacy_unused(api, req, res, pluginCfg) {
  const body = parseFormEncoded(await readBody(req));
  const url = new URL(req.url || PLUGIN_ROUTE, "http://127.0.0.1");
  const access = checkAccess(api.config, req, url, body);
  if (!access.ok) {
    sendHtml(res, 401, renderUnlockHtml("Gateway token 缺失，或者填写错误。"));
    return true;
  }

  try {
    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/restart`)) {
      sendHtml(res, 200, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "Gateway 已安排重启。"));
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/switch-model`)) {
      if (!pluginCfg.allowModelSwitch) {
        sendHtml(res, 403, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "模型切换已被插件配置禁用。"));
        return true;
      }

      const snapshot = await buildSnapshot(api);
      const { agentId = "", model = "" } = body;
      if (!snapshot.allowedModels.includes(model)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `模型不在允许列表中: ${model}`));
        return true;
      }

      const backupPath = await switchModel(agentId, model, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已保存 ${agentId} -> ${model}。备份文件: ${backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/add-robot`)) {
      const result = await addRobot(body, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已创建 ${result.agentId}，并绑定到 telegram:${result.telegramAccountId}。备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/apply-catalog-model`)) {
      if (!pluginCfg.allowModelSwitch) {
        sendHtml(res, 403, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "模型切换已被插件配置禁用。"));
        return true;
      }

      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const modelKey = String(body.model || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }

      const catalogModel = (snapshot.modelCatalog?.providers || [])
        .flatMap((provider) => provider.models || [])
        .find((model) => model.key === modelKey);
      if (!catalogModel) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `模型目录里找不到这个模型: ${modelKey}`));
        return true;
      }
      if (!catalogModel.available) {
        sendHtml(
          res,
          400,
          renderHtml(snapshot, pluginCfg, access.token, `这个模型当前不可用，请先完成对应运营商的登录或配置: ${modelKey}`),
        );
        return true;
      }

      const backupPath = await switchModel(agentId, modelKey, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已把 ${catalogModel.name} (${catalogModel.key}) 应用到 ${agentId}。备份文件: ${backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/add-allowed-model`)) {
      const modelKey = String(body.manualModelKey || body.catalogModelKey || body.modelKey || "").trim();
      if (!modelKey) {
        sendHtml(res, 400, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "请先选择一个模型，或者手动输入模型 ID。"));
        return true;
      }

      const result = await addAllowedModel(modelKey, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          result.changed
            ? `已把 ${result.modelKey} 添加到“当前可切换模型”。备份文件: ${result.backupPath}`
            : `${result.modelKey} 已经在“当前可切换模型”里了。备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/remove-allowed-model`)) {
      const modelKey = String(body.modelKey || "").trim();
      const result = await removeAllowedModel(modelKey, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已从“当前可切换模型”移除 ${result.modelKey}。备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/pin-auth-profile`)) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const providerId = String(body.providerId || "").trim();
      const profileId = String(body.profileId || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      const profile = agent.auth.profiles.find((item) => item.id === profileId);
      if (!profile || profile.provider !== providerId) {
        sendHtml(
          res,
          400,
          renderHtml(snapshot, pluginCfg, access.token, `找不到这个 ${humanizeProviderId(providerId)} profile: ${profileId}`),
        );
        return true;
      }

      await pinAuthProfile(agentId, providerId, profileId, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已把 ${profileId} 固定到 ${agentId}。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/clear-auth-order`)) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const providerId = String(body.providerId || "").trim();
      if (!snapshot.agents.some((item) => item.id === agentId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      if (!providerId) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, "缺少 providerId。"));
        return true;
      }

      await clearAuthOrder(agentId, providerId, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已清除 ${agentId} 的 ${providerId} 固定关系。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/pin-openai-profile`)) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const profileId = String(body.profileId || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      if (!agent.auth.openaiProfiles.some((item) => item.id === profileId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 OpenAI profile: ${profileId}`));
        return true;
      }

      await pinAuthProfile(agentId, OPENAI_PROVIDER, profileId, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已把 ${profileId} 固定到 ${agentId}。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (req.url?.startsWith(`${PLUGIN_ROUTE}/actions/clear-openai-order`)) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      if (!snapshot.agents.some((item) => item.id === agentId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }

      await clearAuthOrder(agentId, OPENAI_PROVIDER, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已清除 ${agentId} 的 ${OPENAI_PROVIDER} 固定关系。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }
  } catch (error) {
    api.logger.error?.(`${PLUGIN_ID}: action failed`, error);
    sendHtml(
      res,
      500,
      renderHtml(await buildSnapshot(api), pluginCfg, access.token, `操作失败: ${error?.message || error}`),
    );
    return true;
  }

  return false;
}

function createRouteHandler_legacy_unused(api, pluginCfg) {
  return async (req, res) => {
    const url = new URL(req.url || PLUGIN_ROUTE, "http://127.0.0.1");
    const headerAction =
      typeof req.headers["x-aa-action"] === "string"
        ? req.headers["x-aa-action"]
        : Array.isArray(req.headers["x-aa-action"])
          ? req.headers["x-aa-action"][0] || ""
          : "";
    const access = checkAccess(api.config, req, url);

    if (req.method === "GET" && (url.pathname === `${PLUGIN_ROUTE}/status` || url.searchParams.get("format") === "json")) {
      if (!access.ok) {
        sendJson(res, 401, { error: { message: "未授权，请先提供 gateway token", type: "unauthorized" } });
        return true;
      }
      sendJson(res, 200, await buildSnapshot(api));
      return true;
    }

    if (req.method === "GET" && url.pathname.startsWith(PLUGIN_ROUTE) && headerAction) {
      if (!access.ok) {
        sendJson(res, 401, { error: { message: "未授权，请先提供 gateway token", type: "unauthorized" } });
        return true;
      }
      return await handleAction(api, req, res, pluginCfg);
    }

    if (req.method === "POST") {
      return await handleAction(api, req, res, pluginCfg);
    }

    if (req.method === "GET" && url.pathname.startsWith(PLUGIN_ROUTE)) {
      if (!access.ok) {
        sendHtml(res, 200, renderUnlockHtml(access.token ? "Gateway token 不正确。" : ""));
        return true;
      }
      sendHtml(res, 200, renderHtml(await buildSnapshot(api), pluginCfg, access.token));
      return true;
    }

    return false;
  };
}

function findCatalogProvider(snapshot, providerId) {
  return (snapshot.modelCatalog?.providers || []).find((item) => item.id === providerId) || null;
}

function findCatalogModel(provider, modelKey) {
  if (!provider) return null;
  return (provider.models || []).find((item) => item.key === modelKey) || null;
}

function findLoginProvider(snapshot, providerId) {
  return (snapshot.loginCatalog?.providers || []).find((item) => item.id === providerId) || null;
}

function findApiKeyProvider(snapshot, providerId) {
  return (snapshot.apiKeyCatalog?.providers || []).find((item) => item.id === providerId) || null;
}

function resolveLoginMethod(provider, methodId) {
  if (!provider) return null;
  const methods = Array.isArray(provider.methods) ? provider.methods : [];
  if (methodId) {
    return methods.find((item) => item.id === methodId) || null;
  }
  if (methods.length === 1) {
    return methods[0];
  }
  return methods[0] || null;
}

async function startProviderLoginSession(api, snapshot, params) {
  const agentId = String(params.agentId || "").trim();
  const providerId = String(params.providerId || "").trim();
  const methodId = String(params.methodId || "").trim();
  const modelKey = String(params.modelKey || "").trim();

  const agent = snapshot.agents.find((item) => item.id === agentId);
  if (!agent) {
    throw new Error(`找不到这个 agent: ${agentId}`);
  }

  const loginProvider = findLoginProvider(snapshot, providerId);
  if (!loginProvider) {
    throw new Error(`这个供应商当前没有可用的网页登录方式: ${providerId}`);
  }

  const loginMethod = resolveLoginMethod(loginProvider, methodId);
  if (!loginMethod) {
    throw new Error(`这个供应商当前没有可用的登录方式: ${providerId}`);
  }

  if (modelKey) {
    const catalogProvider = findCatalogProvider(snapshot, providerId);
    const model = findCatalogModel(catalogProvider, modelKey);
    if (!model) {
      throw new Error(`在 ${providerId} 下面找不到这个模型: ${modelKey}`);
    }
  }

  const session = createLoginSession({
    agentId,
    providerId,
    providerLabel: loginProvider.label || humanizeProviderId(providerId),
    methodId: loginMethod.id,
    methodLabel: loginMethod.label || loginMethod.id || "默认方式",
    modelKey,
  });
  pushLoginNote(
    session,
    "开始",
    modelKey
      ? `准备为 Agent ${agentId} 登录 ${loginProvider.label || providerId}，完成后自动应用模型 ${modelKey}。`
      : `准备为 Agent ${agentId} 登录 ${loginProvider.label || providerId}。`,
  );
  setTimeout(() => {
    executeLoginSession(api, session.id).catch((error) => {
      api.logger.error?.(`${PLUGIN_ID}: background login session failed`, error);
    });
  }, 0);
  return session;
}

async function waitForLoginSessionReady(sessionId, timeoutMs = 2500) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const session = LOGIN_SESSIONS.get(sessionId);
    if (!session) return;

    if (
      session.browserUrls.length ||
      session.prompt ||
      session.error ||
      ["waiting_browser", "waiting_input", "completed", "failed"].includes(session.status)
    ) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 120));
  }
}

async function handleAction(api, req, res, pluginCfg) {
  const url = new URL(req.url || PLUGIN_ROUTE, "http://127.0.0.1");
  const actionHeader =
    typeof req.headers["x-aa-action"] === "string"
      ? req.headers["x-aa-action"]
      : Array.isArray(req.headers["x-aa-action"])
        ? req.headers["x-aa-action"][0] || ""
        : "";
  const formBody = parseFormEncoded(await readBody(req));
  const headerEncoded =
    typeof req.headers["x-aa-form-urlencoded"] === "string"
      ? req.headers["x-aa-form-urlencoded"]
      : Array.isArray(req.headers["x-aa-form-urlencoded"])
        ? req.headers["x-aa-form-urlencoded"][0] || ""
        : "";
  const headerBody = parseFormEncoded(headerEncoded);
  const queryBody = Object.fromEntries(url.searchParams.entries());
  const body = { ...queryBody, ...headerBody, ...formBody };
  const access = checkAccess(api.config, req, url, body);
  if (!access.ok) {
    sendHtml(res, 401, renderUnlockHtml("Gateway token 缺失，或者填写错误。"));
    return true;
  }
  const routeAction = String(body.routeAction || actionHeader || "").trim().replace(/^\/+/, "");
  const actionTarget = routeAction ? `${PLUGIN_ROUTE}/actions/${routeAction}` : req.url || PLUGIN_ROUTE;
  const matchesAction = (name) => actionTarget.startsWith(`${PLUGIN_ROUTE}/actions/${name}`);

  try {
    if (matchesAction("restart")) {
      sendHtml(res, 200, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "Gateway 已安排重启。"));
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("detect-issues")) {
      const snapshot = await buildSnapshot(api);
      const autoFixPlan = collectAutoFixPlan(snapshot);
      sendHtml(
        res,
        200,
        renderHtml(
          snapshot,
          pluginCfg,
          access.token,
          `已重新检测：当前共有 ${snapshot.diagnostics.length} 项提醒，可自动修复 ${autoFixPlan.fixableCount} 项。`,
        ),
      );
      return true;
    }

    if (matchesAction("fix-common-issues")) {
      const snapshot = await buildSnapshot(api);
      const result = await autoFixCommonIssues(snapshot, api.logger);
      const parts = [];
      if (result.fixed.length) {
        parts.push(`已处理 ${result.fixed.length} 类问题：${result.fixed.join("；")}`);
      } else {
        parts.push("当前没有可自动处理的问题。");
      }
      if (result.skipped.length) {
        parts.push(`这些问题仍需手动处理：${result.skipped.slice(0, 3).join("；")}`);
      }
      if (result.backupPaths.length) {
        parts.push(`备份文件：${result.backupPaths.join("，")}`);
      }
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, parts.join(" ")),
      );
      if (result.restartNeeded) {
        setTimeout(() => restartGatewaySoon(api.logger), 350);
      }
      return true;
    }

    if (matchesAction("add-board-group")) {
      const snapshot = await buildSnapshot(api);
      const nextId = String(body.groupId || "").trim();
      const nextLabel = String(body.label || "").trim();
      if (!isSafeId(nextId) || nextId === "ungrouped") {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, "分组 ID 只能用字母、数字、点、横杠和下划线，且不能叫 ungrouped。"));
        return true;
      }
      if (!nextLabel) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, "分组名称不能为空。"));
        return true;
      }
      if (snapshot.boardConfig.groups.some((group) => group.id === nextId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `已经存在这个分组 ID: ${nextId}`));
        return true;
      }

      const nextBoard = {
        ...snapshot.boardConfig,
        groups: [
          ...snapshot.boardConfig.groups,
          {
            id: nextId,
            label: nextLabel,
            color: normalizeBoardColor(body.color, "#4f7ee8"),
            description: String(body.description || "").trim(),
            order: snapshot.boardConfig.groups.length,
          },
        ],
      };
      const result = await writeBoardConfigSnapshot(nextBoard, snapshot.agents);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已新增分组 ${nextLabel}。${result.backupPath ? ` 备份文件: ${result.backupPath}` : ""}`),
      );
      return true;
    }

    if (matchesAction("save-board-group")) {
      const snapshot = await buildSnapshot(api);
      const groupId = String(body.groupId || "").trim();
      const nextLabel = String(body.label || "").trim();
      const groups = snapshot.boardConfig.groups.map((group) => {
        if (group.id !== groupId) return group;
        return {
          ...group,
          label: nextLabel || group.label,
          color: normalizeBoardColor(body.color, group.color),
          description: String(body.description || "").trim(),
        };
      });
      if (!groups.some((group) => group.id === groupId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个分组: ${groupId}`));
        return true;
      }

      const result = await writeBoardConfigSnapshot({ ...snapshot.boardConfig, groups }, snapshot.agents);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已更新分组 ${groupId}。${result.backupPath ? ` 备份文件: ${result.backupPath}` : ""}`),
      );
      return true;
    }

    if (matchesAction("delete-board-group")) {
      const snapshot = await buildSnapshot(api);
      const groupId = String(body.groupId || "").trim();
      const boardGroup = snapshot.board.groups.find((group) => group.id === groupId);
      if (!boardGroup || groupId === "ungrouped") {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, "这个分组不能删除，或者当前不存在。"));
        return true;
      }
      if ((boardGroup.agents || []).length) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `分组 ${boardGroup.label} 里还有 Agent，先把它们挪走再删除。`));
        return true;
      }

      const nextBoard = {
        ...snapshot.boardConfig,
        groups: snapshot.boardConfig.groups.filter((group) => group.id !== groupId),
      };
      const result = await writeBoardConfigSnapshot(nextBoard, snapshot.agents);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已删除分组 ${groupId}。${result.backupPath ? ` 备份文件: ${result.backupPath}` : ""}`),
      );
      return true;
    }

    if (matchesAction("save-agent-board-meta")) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      const requestedGroupId = String(body.groupId || "").trim() || "ungrouped";
      const groupId = requestedGroupId === "ungrouped" || snapshot.boardConfig.groups.some((group) => group.id === requestedGroupId)
        ? requestedGroupId
        : "ungrouped";
      const nextBoard = {
        ...snapshot.boardConfig,
        agents: {
          ...snapshot.boardConfig.agents,
          [agentId]: {
            label: String(body.label || "").trim(),
            role: String(body.role || "").trim(),
            note: String(body.note || "").trim(),
            groupId,
            order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
          },
        },
      };
      const result = await writeBoardConfigSnapshot(nextBoard, snapshot.agents);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已更新 ${agentId} 的总控位置。${result.backupPath ? ` 备份文件: ${result.backupPath}` : ""}`),
      );
      return true;
    }

    if (matchesAction("switch-model")) {
      if (!pluginCfg.allowModelSwitch) {
        sendHtml(res, 403, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "模型切换已被插件配置禁用。"));
        return true;
      }

      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const model = String(body.model || "").trim();
      if (!snapshot.allowedModels.includes(model)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `模型不在允许列表中: ${model}`));
        return true;
      }

      const backupPath = await switchModel(agentId, model, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已保存 ${agentId} -> ${model}。备份文件: ${backupPath}`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("add-robot")) {
      const result = await addRobot(body, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已创建 ${result.agentId}，并绑定到 telegram:${result.telegramAccountId}。备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("connect-quick-provider")) {
      const result = await connectQuickProvider(body, api.logger);
      const bindMessage = result.boundModelRef ? `，并已绑定 ${result.boundModelRef}` : result.agentId ? "。当前导入了多个模型，请再从上面的“模型提供商”里选一个绑定到 Agent。" : "";
      const noteMessage = result.notes.length ? ` 探测说明: ${result.notes.join(" | ")}` : "";
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已接入 ${result.templateLabel} -> ${result.providerId}，导入 ${result.importedCount} 个模型${bindMessage}。备份文件: ${result.backupPath}${noteMessage}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("save-custom-provider")) {
      const result = await upsertCustomProvider(body, api.logger);
      const bindMessage = result.agentId ? `，并已绑定到 ${result.agentId}` : "";
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已保存 Custom Provider ${result.providerId} -> ${result.modelRef}${bindMessage}。备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("set-provider-api-key")) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const providerId = String(body.providerId || "").trim();
      const modelKey = String(body.model || "").trim();
      const apiKey = String(body.apiKey || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      if (!apiKey) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, "API Key 不能为空。"));
        return true;
      }

      const apiProvider = findApiKeyProvider(snapshot, providerId);
      if (!apiProvider) {
        sendHtml(
          res,
          400,
          renderHtml(
            snapshot,
            pluginCfg,
            access.token,
            `这个供应商当前没有可用的 API Key 写入能力: ${providerId}`,
          ),
        );
        return true;
      }

      let catalogModel = null;
      if (modelKey) {
        const catalogProvider = findCatalogProvider(snapshot, providerId);
        catalogModel = findCatalogModel(catalogProvider, modelKey);
        if (!catalogModel) {
          sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `在 ${providerId} 下找不到这个模型: ${modelKey}`));
          return true;
        }
      }

      const result = await saveProviderApiKey({
        agentId,
        agentDir: agent.agentDir,
        providerId,
        modelKey,
        apiKey,
        logger: api.logger,
      });
      const targetModelLabel = catalogModel ? `${catalogModel.name} (${catalogModel.key})` : "当前选择的模型";
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已把 ${humanizeProviderId(providerId)} 的 API Key 写入 ${agentId}。${modelKey ? `同时已绑定模型 ${targetModelLabel}。` : ""}备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("start-provider-login")) {
      const snapshot = await buildSnapshot(api);
      const session = await startProviderLoginSession(api, snapshot, {
        agentId: body.agentId,
        providerId: body.providerId,
        methodId: body.methodId,
        modelKey: body.model,
      });
      await waitForLoginSessionReady(session.id, 3200);
      const modelKey = String(body.model || "").trim();
      const message = modelKey
        ? `已开始网页登录。完成后会自动把 ${modelKey} 绑定到 ${body.agentId}。`
        : `已开始网页登录，目标 Agent: ${body.agentId}。`;
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, message, session.id),
      );
      return true;
    }

    if (matchesAction("login-session-input")) {
      const sessionId = String(body.sessionId || "").trim();
      const session = LOGIN_SESSIONS.get(sessionId);
      if (!session) {
        sendHtml(res, 400, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "这个登录流程已经失效，请重新开始。"));
        return true;
      }

      resolveSessionInput(session, body.value ?? "");
      await waitForLoginSessionReady(sessionId, 3200);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, "已收到输入，正在继续登录流程。", sessionId),
      );
      return true;
    }

    if (matchesAction("apply-catalog-model")) {
      if (!pluginCfg.allowModelSwitch) {
        sendHtml(res, 403, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "模型切换已被插件配置禁用。"));
        return true;
      }

      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const providerId = String(body.providerId || "").trim();
      const methodId = String(body.methodId || "").trim();
      const modelKey = String(body.model || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }

      const catalogProvider = findCatalogProvider(snapshot, providerId);
      if (!catalogProvider) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个供应商: ${providerId}`));
        return true;
      }

      const catalogModel = findCatalogModel(catalogProvider, modelKey);
      if (!catalogModel) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `在 ${providerId} 下找不到这个模型: ${modelKey}`));
        return true;
      }

      if (!catalogModel.available) {
        const loginProvider = findLoginProvider(snapshot, providerId);
        const apiProvider = findApiKeyProvider(snapshot, providerId);
        if (loginProvider) {
          const session = await startProviderLoginSession(api, snapshot, {
            agentId,
            providerId,
            methodId,
            modelKey,
          });
          await waitForLoginSessionReady(session.id, 3200);
          sendHtml(
            res,
            200,
            renderHtml(
              await buildSnapshot(api),
              pluginCfg,
              access.token,
              `这个模型当前还不能直接用，我已经开始为 ${catalogProvider.label} 登录。完成后会自动把 ${modelKey} 绑定到 ${agentId}。`,
              session.id,
            ),
          );
          return true;
        }
        if (apiProvider) {
          const envNames = Array.isArray(apiProvider.envVars) ? apiProvider.envVars.filter(Boolean) : [];
          sendHtml(
            res,
            400,
            renderHtml(
              snapshot,
              pluginCfg,
              access.token,
              `这个模型还不能直接应用，因为 ${catalogProvider.label} 当前走 API Key，不走网页登录。请在下面的 API Key 区域填写 ${envNames[0] || "API Key"}，再重新应用模型。`,
            ),
          );
          return true;
        }

        sendHtml(
          res,
          400,
          renderHtml(
            snapshot,
            pluginCfg,
            access.token,
            `这个模型当前不可用，而且 ${catalogProvider.label} 在本机运行时里既没有可用的网页登录方式，也没有可写入的 API Key 能力。`,
          ),
        );
        return true;
      }

      const backupPath = await switchModel(agentId, modelKey, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已把 ${catalogModel.name} (${catalogModel.key}) 应用到 ${agentId}。备份文件: ${backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("add-allowed-model")) {
      const modelKey = String(body.manualModelKey || body.catalogModelKey || body.modelKey || "").trim();
      if (!modelKey) {
        sendHtml(res, 400, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "请先选择一个模型，或者手动输入模型 ID。"));
        return true;
      }

      const result = await addAllowedModel(modelKey, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          result.changed
            ? `已把 ${result.modelKey} 添加到“当前可切换模型”。备份文件: ${result.backupPath}`
            : `${result.modelKey} 已经在“当前可切换模型”里了。备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("remove-allowed-model")) {
      const modelKey = String(body.modelKey || "").trim();
      const result = await removeAllowedModel(modelKey, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(
          await buildSnapshot(api),
          pluginCfg,
          access.token,
          `已从“当前可切换模型”移除 ${result.modelKey}。备份文件: ${result.backupPath}`,
        ),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("pin-auth-profile")) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const providerId = String(body.providerId || "").trim();
      const profileId = String(body.profileId || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      const profile = agent.auth.profiles.find((item) => item.id === profileId);
      if (!profile || profile.provider !== providerId) {
        sendHtml(
          res,
          400,
          renderHtml(snapshot, pluginCfg, access.token, `找不到这个 ${humanizeProviderId(providerId)} profile: ${profileId}`),
        );
        return true;
      }

      await pinAuthProfile(agentId, providerId, profileId, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已把 ${profileId} 固定到 ${agentId}。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("clear-auth-order")) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const providerId = String(body.providerId || "").trim();
      if (!snapshot.agents.some((item) => item.id === agentId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      if (!providerId) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, "缺少 providerId。"));
        return true;
      }

      await clearAuthOrder(agentId, providerId, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已清除 ${agentId} 的 ${providerId} 固定关系。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("pin-openai-profile")) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      const profileId = String(body.profileId || "").trim();
      const agent = snapshot.agents.find((item) => item.id === agentId);
      if (!agent) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }
      if (!agent.auth.openaiProfiles.some((item) => item.id === profileId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 OpenAI profile: ${profileId}`));
        return true;
      }

      await pinOpenAiProfile(agentId, profileId, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已把 ${profileId} 固定到 ${agentId}。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }

    if (matchesAction("clear-openai-order")) {
      const snapshot = await buildSnapshot(api);
      const agentId = String(body.agentId || "").trim();
      if (!snapshot.agents.some((item) => item.id === agentId)) {
        sendHtml(res, 400, renderHtml(snapshot, pluginCfg, access.token, `找不到这个 agent: ${agentId}`));
        return true;
      }

      await clearOpenAiOrder(agentId, api.logger);
      sendHtml(
        res,
        200,
        renderHtml(await buildSnapshot(api), pluginCfg, access.token, `已清除 ${agentId} 的 ${OPENAI_PROVIDER} 固定关系。`),
      );
      setTimeout(() => restartGatewaySoon(api.logger), 350);
      return true;
    }
  } catch (error) {
    api.logger.error?.(`${PLUGIN_ID}: action failed`, error);
    sendHtml(
      res,
      500,
      renderHtml(await buildSnapshot(api), pluginCfg, access.token, `操作失败: ${error?.message || error}`),
    );
    return true;
  }

  return false;
}

function createRouteHandler(api, pluginCfg) {
  return async (req, res) => {
    const url = new URL(req.url || PLUGIN_ROUTE, "http://127.0.0.1");
    const access = checkAccess(api.config, req, url);
    const headerAction =
      typeof req.headers["x-aa-action"] === "string"
        ? req.headers["x-aa-action"]
        : Array.isArray(req.headers["x-aa-action"])
          ? req.headers["x-aa-action"][0] || ""
          : "";
    const queryAction = String(url.searchParams.get("routeAction") || "").trim();

    if (req.method === "GET" && (url.pathname === `${PLUGIN_ROUTE}/status` || url.searchParams.get("format") === "json")) {
      if (!access.ok) {
        sendJson(res, 401, { error: { message: "未授权，请先提供 gateway token", type: "unauthorized" } });
        return true;
      }
      sendJson(res, 200, await buildSnapshot(api));
      return true;
    }

    if (req.method === "POST") {
      return await handleAction(api, req, res, pluginCfg);
    }

    if (req.method === "GET" && (headerAction || queryAction) && url.pathname.startsWith(PLUGIN_ROUTE)) {
      if (!access.ok) {
        sendHtml(res, 401, renderUnlockHtml("Gateway token 缺失，或者填写错误。"));
        return true;
      }
      return await handleAction(api, req, res, pluginCfg);
    }

    if (req.method === "GET" && url.pathname.startsWith(PLUGIN_ROUTE)) {
      if (!access.ok) {
        sendHtml(res, 200, renderUnlockHtml(access.token ? "Gateway token 不正确。" : ""));
        return true;
      }
      const activeLoginSessionId = String(url.searchParams.get("loginSession") || "").trim();
      sendHtml(res, 200, renderHtml(await buildSnapshot(api), pluginCfg, access.token, "", activeLoginSessionId));
      return true;
    }

    return false;
  };
}

export default {
  id: PLUGIN_ID,
  name: "AA Local Agent Manager",
  description: "Low-risk visual manager for OpenClaw agents, models, and auth diagnostics.",

  register(api) {
    const pluginCfg = normalizePluginConfig(api.pluginConfig);

    api.registerGatewayMethod(`${PLUGIN_ID}.status`, ({ respond }) => {
      buildSnapshot(api)
        .then((snapshot) => respond(true, snapshot))
        .catch((error) => respond(false, { error: String(error) }));
    });

    api.registerCommand({
      name: "agent-manager",
      description: "Show the local agent manager route.",
      handler: () => ({
        text: `Open ${PLUGIN_ROUTE}`,
      }),
    });

    api.registerHttpRoute({
      path: PLUGIN_ROUTE,
      auth: "plugin",
      match: "prefix",
      handler: createRouteHandler(api, pluginCfg),
    });
  },
};



