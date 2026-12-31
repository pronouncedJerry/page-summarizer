// Model providers and settings, shared by the popup and the options page.
const Providers = (() => {
  const DEFAULTS = {
    anthropic: { name: "Anthropic (Claude)", model: "claude-haiku-5-5", baseUrl: "https://api.anthropic.com" },
    openai: { name: "OpenAI", model: "gpt-5-mini", baseUrl: "https://api.openai.com/v1" },
    gemini: { name: "Google Gemini", model: "gemini-3.5-flash-lite", baseUrl: "https://generativelanguage.googleapis.com" },
    custom: { name: "Custom (OpenAI-compatible)", model: "", baseUrl: "" },
  };

  const DEFAULT_EXPLANATIONS = [
    { id: "eli5", label: "Explain like I'm 5", instruction: "Explain the page to a five-year-old in two short sentences." },
  ];

  async function request(url, { method = "POST", headers = {}, body } = {}) {
    const resp = await fetch(url, {
      method,
      headers: { "content-type": "application/json", ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!resp.ok) throw new Error(`${new URL(url).host} returned ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
    return resp.json();
  }

  const trimSlash = (u) => u.replace(/\/+$/, "");

  // cfg: { provider, apiKey, model, baseUrl }
  async function complete(cfg, { system, messages, maxTokens }) {
    const base = trimSlash(cfg.baseUrl || DEFAULTS[cfg.provider].baseUrl);
    if (cfg.provider === "anthropic") {
      const data = await request(`${base}/v1/messages`, {
        headers: { "x-api-key": cfg.apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: { model: cfg.model, max_tokens: maxTokens, system, messages },
      });
      const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
      if (!text) throw new Error(`No answer returned (stop_reason: ${data.stop_reason})`);
      return text;
    }
    if (cfg.provider === "gemini") {
      const data = await request(`${base}/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`, {
        headers: { "x-goog-api-key": cfg.apiKey },
        body: {
          systemInstruction: { parts: [{ text: system }] },
          contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: maxTokens * 4 }, // headroom for models that think first
        },
      });
      const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const text = parts.map((p) => p.text || "").join("");
      if (!text) throw new Error("No answer returned" + (data.promptFeedback ? " (blocked by the provider)" : ""));
      return text;
    }
    // openai and custom OpenAI-compatible servers
    const body = { model: cfg.model, messages: [{ role: "system", content: system }, ...messages] };
    if (cfg.provider === "openai") body.max_completion_tokens = maxTokens * 4; // reasoning models spend tokens thinking
    else body.max_tokens = maxTokens;
    const data = await request(`${base}/chat/completions`, {
      headers: cfg.apiKey ? { authorization: `Bearer ${cfg.apiKey}` } : {},
      body,
    });
    const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!text) throw new Error("No answer returned");
    return text;
  }

  async function listModels(cfg) {
    const base = trimSlash(cfg.baseUrl || DEFAULTS[cfg.provider].baseUrl);
    if (cfg.provider === "anthropic") {
      const d = await request(`${base}/v1/models?limit=100`, { method: "GET", headers: { "x-api-key": cfg.apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" } });
      return (d.data || []).map((m) => m.id);
    }
    if (cfg.provider === "gemini") {
      const d = await request(`${base}/v1beta/models?pageSize=200`, { method: "GET", headers: { "x-goog-api-key": cfg.apiKey } });
      return (d.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace(/^models\//, ""));
    }
    const d = await request(`${base}/models`, { method: "GET", headers: cfg.apiKey ? { authorization: `Bearer ${cfg.apiKey}` } : {} });
    return (d.data || []).map((m) => m.id);
  }

  // Settings live in browser.storage.local under "settings".
  function blank() {
    const providers = {};
    for (const [k, v] of Object.entries(DEFAULTS)) providers[k] = { apiKey: "", model: v.model, baseUrl: v.baseUrl };
    return { provider: "anthropic", providers, explanations: structuredClone(DEFAULT_EXPLANATIONS), useSelection: true, consented: false };
  }

  async function loadSettings(storage) {
    const { settings, apiKey, role } = await storage.get(["settings", "apiKey", "role"]);
    if (settings) {
      const merged = { ...blank(), ...settings };
      for (const k of Object.keys(DEFAULTS)) merged.providers[k] = { ...blank().providers[k], ...(settings.providers || {})[k] };
      return merged;
    }
    const s = blank();
    if (apiKey) { // migrate from the first version: Anthropic key and an optional role
      s.providers.anthropic.apiKey = apiKey;
      s.consented = true;
      if (role) s.explanations.push({ id: "role", label: "Explain like I'm a PM", instruction: `In two short sentences, say what this page means for this reader: ${role}. Be specific to their work.` });
      await storage.set({ settings: s });
    }
    return s;
  }

  function activeConfig(s) {
    const p = s.providers[s.provider];
    return { provider: s.provider, apiKey: p.apiKey, model: p.model, baseUrl: p.baseUrl };
  }

  // Why the current settings can't be used yet, or null if they're fine.
  function problem(s) {
    const c = activeConfig(s);
    if (!s.consented) return "Tick “I understand” under “Before you start”, then save your settings.";
    if (s.provider !== "custom" && !c.apiKey) return `Add your ${DEFAULTS[s.provider].name} API key.`;
    if (!c.model) return "Choose a model.";
    if (s.provider === "custom" && !c.baseUrl) return "Enter the server's base URL.";
    return null;
  }

  return { DEFAULTS, DEFAULT_EXPLANATIONS, complete, listModels, loadSettings, activeConfig, problem };
})();
