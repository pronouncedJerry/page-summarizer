const api = typeof browser !== "undefined" ? browser : chrome;
const $ = (id) => document.getElementById(id);
let settings;
let explanations; // working copy [{id,label,instruction}]

const uid = () => "x" + Math.random().toString(36).slice(2, 8);

function say(text, isError) { $("msg").textContent = text; $("msg").className = "hint" + (isError ? " err" : ""); }

function fillProvider() {
  const p = $("provider").value;
  const d = Providers.DEFAULTS[p];
  const cur = settings.providers[p];
  $("urlRow").hidden = p !== "custom";
  $("baseUrl").value = cur.baseUrl || "";
  $("apiKey").value = cur.apiKey || "";
  $("keyHint").textContent = p === "custom" ? "(optional for local servers)" : "";
  $("model").value = cur.model || d.model;
  $("modelList").replaceChildren();
  $("modelMsg").textContent = "";
}

function stashProvider(p) { // keep what's in the form for the provider it belongs to
  settings.providers[p] = { apiKey: $("apiKey").value.trim(), model: $("model").value.trim(), baseUrl: $("baseUrl").value.trim() || Providers.DEFAULTS[p].baseUrl };
}

let shownProvider;
$("provider").addEventListener("change", () => { stashProvider(shownProvider); shownProvider = $("provider").value; fillProvider(); });

$("loadModels").addEventListener("click", async () => {
  stashProvider(shownProvider);
  $("modelMsg").className = "hint";
  $("modelMsg").textContent = "Loading…";
  try {
    const cfg = { provider: shownProvider, ...settings.providers[shownProvider] };
    const ids = await Providers.listModels(cfg);
    $("modelList").replaceChildren(...ids.map((id) => Object.assign(document.createElement("option"), { value: id })));
    $("modelMsg").textContent = `${ids.length} models available. Click the Model field to pick one.`;
  } catch (e) {
    $("modelMsg").className = "hint err";
    $("modelMsg").textContent = e.message;
  }
});

function renderExplanations() {
  $("explanations").replaceChildren(...explanations.map((ex, i) => {
    const card = document.createElement("div");
    card.className = "card";
    const top = document.createElement("div");
    top.className = "top";
    const label = Object.assign(document.createElement("input"), { type: "text", value: ex.label, placeholder: "Title, e.g. Explain like I'm 5" });
    label.addEventListener("input", () => { ex.label = label.value; });
    const btn = (text, title, fn, disabled) => {
      const b = Object.assign(document.createElement("button"), { type: "button", className: "icon", textContent: text, title, disabled: !!disabled });
      b.addEventListener("click", fn);
      return b;
    };
    top.append(
      label,
      btn("↑", "Move up", () => { [explanations[i - 1], explanations[i]] = [explanations[i], explanations[i - 1]]; renderExplanations(); }, i === 0),
      btn("↓", "Move down", () => { [explanations[i + 1], explanations[i]] = [explanations[i], explanations[i + 1]]; renderExplanations(); }, i === explanations.length - 1),
      btn("✕", "Delete", () => { explanations.splice(i, 1); renderExplanations(); }),
    );
    const text = Object.assign(document.createElement("textarea"), { value: ex.instruction, placeholder: "What should the model write? e.g. Explain the page to a five-year-old in two short sentences." });
    text.addEventListener("input", () => { ex.instruction = text.value; });
    card.append(top, text);
    return card;
  }));
}

$("addExplanation").addEventListener("click", () => {
  explanations.push({ id: uid(), label: "", instruction: "" });
  renderExplanations();
  $("explanations").lastElementChild.querySelector("input").focus();
});
$("resetExplanations").addEventListener("click", () => { explanations = structuredClone(Providers.DEFAULT_EXPLANATIONS); renderExplanations(); });

$("save").addEventListener("click", async () => {
  stashProvider(shownProvider);
  const cleaned = explanations.filter((e) => e.label.trim() || e.instruction.trim());
  if (cleaned.some((e) => !e.label.trim() || !e.instruction.trim())) return say("Each explanation needs both a title and instructions.", true);
  const next = { ...settings, useSelection: $("useSelection").checked, provider: shownProvider, explanations: cleaned.map((e) => ({ id: e.id, label: e.label.trim(), instruction: e.instruction.trim() })), consented: $("consent").checked };
  const bad = Providers.problem(next);
  if (bad) return say(bad, true);
  settings = next;
  await api.storage.local.set({ settings });
  await api.storage.local.remove(["apiKey", "role"]); // legacy keys from the first version
  say("Saved. New settings apply the next time a page is summarized (use ↻ to redo a page).");
});

(async () => {
  settings = await Providers.loadSettings(api.storage.local);
  $("provider").replaceChildren(...Object.entries(Providers.DEFAULTS).map(([k, v]) => Object.assign(document.createElement("option"), { value: k, textContent: v.name })));
  $("provider").value = settings.provider;
  shownProvider = settings.provider;
  explanations = structuredClone(settings.explanations);
  $("consent").checked = !!settings.consented;
  $("useSelection").checked = settings.useSelection !== false;
  fillProvider();
  renderExplanations();
})();
