const api = window.kbmxApi;
let cfg;

const $ = (id) => document.getElementById(id);

function pretty(code) {
  if (!code) return "— unbound —";
  if (code.startsWith("Mouse")) return ["Left click", "Middle click", "Right click", "Mouse 4", "Mouse 5"][+code.slice(5)] || code;
  if (code === "WheelUp") return "Wheel up";
  if (code === "WheelDown") return "Wheel down";
  return code.replace(/^Key/, "").replace(/^Digit/, "").replace(/Left$/, " L").replace(/Right$/, " R");
}

function render() {
  $("sx").value = cfg.sensX; $("sxv").textContent = cfg.sensX;
  $("sy").value = cfg.sensY; $("syv").textContent = cfg.sensY;
  $("dz").value = cfg.deadzone; $("dzv").textContent = cfg.deadzone;
  $("inv").checked = cfg.invertY;
  $("toggleKey").textContent = pretty(cfg.toggleKey);

  const box = $("bindings");
  box.textContent = "";
  for (const [action, label] of api.actions) {
    const row = document.createElement("div");
    row.className = "row";
    const span = document.createElement("span");
    span.textContent = label;
    const btn = document.createElement("button");
    btn.textContent = pretty(cfg.bindings[action]);
    btn.dataset.action = action;
    row.append(span, btn);
    box.appendChild(row);
  }
}

function capture(btn) {
  const prev = btn.textContent;
  btn.textContent = "press input…";
  btn.classList.add("listening");

  const done = (code) => {
    cleanup();
    btn.classList.remove("listening");
    if (code === null) { btn.textContent = prev; return; }
    if (btn.dataset.toggle !== undefined) cfg.toggleKey = code;
    else {
      for (const k of Object.keys(cfg.bindings)) if (cfg.bindings[k] === code) cfg.bindings[k] = "";
      cfg.bindings[btn.dataset.action] = code;
    }
    render();
  };
  const onKey = (e) => { e.preventDefault(); done(e.code === "Escape" ? null : e.code); };
  const onMouse = (e) => { e.preventDefault(); done("Mouse" + e.button); };
  const onWheel = (e) => { e.preventDefault(); done(e.deltaY < 0 ? "WheelUp" : "WheelDown"); };
  const cleanup = () => {
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("mousedown", onMouse, true);
    window.removeEventListener("wheel", onWheel, true);
  };
  window.addEventListener("keydown", onKey, true);
  // Delay so the click that started capture isn't recorded itself.
  setTimeout(() => {
    window.addEventListener("mousedown", onMouse, true);
    window.addEventListener("wheel", onWheel, { capture: true, passive: false });
  }, 0);
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn || btn.classList.contains("listening")) return;
  if (btn.dataset.action || btn.dataset.toggle !== undefined) capture(btn);
});

for (const [id, key] of [["sx", "sensX"], ["sy", "sensY"], ["dz", "deadzone"]]) {
  $(id).addEventListener("input", () => {
    cfg[key] = parseFloat($(id).value);
    $(id + "v").textContent = cfg[key];
  });
}
$("inv").addEventListener("change", () => (cfg.invertY = $("inv").checked));
$("reset").addEventListener("click", () => { cfg = structuredClone(api.defaults); render(); });
$("save").addEventListener("click", async () => {
  cfg = await api.save(cfg);
  $("save").textContent = "Saved ✓";
  setTimeout(() => ($("save").textContent = "Save"), 1200);
});

api.get().then((s) => { cfg = s; render(); });
