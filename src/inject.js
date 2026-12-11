// Runs in the xCloud page's main world. Emulates an Xbox controller from keyboard + mouse.
(() => {
  if (window.__kbmx) return;

  const BTN = {
    a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7,
    view: 8, menu: 9, ls: 10, rs: 11, up: 12, down: 13, left: 14, right: 15, guide: 16,
  };

  let cfg = window.KBMX_BOOT;
  let active = true;
  let connected = false;
  const held = new Set();
  let accX = 0, accY = 0, mouseRX = 0, mouseRY = 0;
  let stamp = performance.now();
  let hudEl, hudTimer;

  const inputToAction = () => {
    const m = new Map();
    for (const [action, input] of Object.entries(cfg.bindings)) if (input) m.set(input, action);
    return m;
  };
  let bound = inputToAction();

  const down = (a) => held.has(cfg.bindings[a]) && !!cfg.bindings[a];
  const clamp = (v) => Math.max(-1, Math.min(1, v));

  function stick(neg, pos, up, dn) {
    let x = (down(pos) ? 1 : 0) - (down(neg) ? 1 : 0);
    let y = (down(dn) ? 1 : 0) - (down(up) ? 1 : 0);
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return [x, y];
  }

  function snapshot(index) {
    const buttons = Object.keys(BTN).sort((p, q) => BTN[p] - BTN[q]).map((name) => {
      const p = active && down(name);
      return Object.freeze({ pressed: p, touched: p, value: p ? 1 : 0 });
    });
    const [lx, ly] = stick("ls_left", "ls_right", "ls_up", "ls_down");
    const [kx, ky] = stick("rs_left", "rs_right", "rs_up", "rs_down");
    return {
      id: "Xbox 360 Controller (XInput STANDARD GAMEPAD)",
      index,
      connected: true,
      mapping: "standard",
      timestamp: stamp,
      axes: [lx, ly, clamp(kx + mouseRX), clamp(ky + mouseRY)],
      buttons,
      vibrationActuator: null,
      hapticActuators: [],
    };
  }

  // ---- Gamepad API override ----
  const proto = Navigator.prototype;
  const realGet = proto.getGamepads;
  let slot = 0;
  Object.defineProperty(proto, "getGamepads", {
    configurable: true,
    writable: true,
    value: function () {
      let real = [];
      try { real = Array.from(realGet.call(this) || []); } catch (_) {}
      if (!active) return real;
      slot = real.findIndex((g) => !g);
      if (slot < 0) slot = real.length;
      real[slot] = snapshot(slot);
      return real;
    },
  });

  function fire(type) {
    try {
      window.dispatchEvent(new GamepadEvent(type, { gamepad: snapshot(slot) }));
    } catch (_) {}
  }
  function setConnected(on) {
    if (on === connected) return;
    connected = on;
    fire(on ? "gamepadconnected" : "gamepaddisconnected");
  }

  // ---- Per-frame mouse -> right stick ----
  function frame() {
    const locked = !!document.pointerLockElement;
    const dz = cfg.deadzone;
    const comp = (v) => (v === 0 ? 0 : Math.sign(v) * (dz + (1 - dz) * Math.min(1, Math.abs(v))));
    const f = 0.02;
    mouseRX = locked ? comp(clamp(accX * f * cfg.sensX)) : 0;
    mouseRY = locked ? comp(clamp(accY * f * cfg.sensY * (cfg.invertY ? -1 : 1))) : 0;
    accX = accY = 0;
    stamp = performance.now();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- Event capture ----
  const editable = (t) =>
    t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const swallow = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };

  window.addEventListener("keydown", (e) => {
    if (e.code === cfg.toggleKey) { swallow(e); if (!e.repeat) toggle(); return; }
    if (!active || e.metaKey || editable(e.target)) return;
    if (bound.has(e.code)) { held.add(e.code); swallow(e); }
  }, true);

  window.addEventListener("keyup", (e) => {
    if (held.delete(e.code) && active) swallow(e);
  }, true);

  window.addEventListener("blur", () => held.clear());

  window.addEventListener("mousedown", (e) => {
    if (!active) return;
    if (!document.pointerLockElement) {
      if (e.button === 0 && !e.target.closest("button,a,input,select,textarea,[role=button],[role=link]")
          && document.querySelector("video")) {
        swallow(e);
        document.documentElement.requestPointerLock();
      }
      return;
    }
    const code = "Mouse" + e.button;
    if (bound.has(code)) held.add(code);
    swallow(e);
  }, true);

  window.addEventListener("mouseup", (e) => {
    if (!active) return;
    if (held.delete("Mouse" + e.button)) swallow(e);
  }, true);

  window.addEventListener("mousemove", (e) => {
    if (active && document.pointerLockElement) { accX += e.movementX; accY += e.movementY; }
  }, true);

  window.addEventListener("contextmenu", (e) => { if (active) e.preventDefault(); }, true);

  window.addEventListener("wheel", (e) => {
    if (!active || !document.pointerLockElement) return;
    const code = e.deltaY < 0 ? "WheelUp" : "WheelDown";
    if (!bound.has(code)) return;
    e.preventDefault();
    held.add(code);
    setTimeout(() => held.delete(code), 90);
  }, { capture: true, passive: false });

  // ---- HUD ----
  function hud(text, sticky) {
    if (!document.body) return;
    if (!hudEl) {
      hudEl = document.createElement("div");
      hudEl.style.cssText =
        "position:fixed;left:16px;bottom:16px;z-index:2147483647;padding:8px 12px;border-radius:8px;" +
        "font:600 13px system-ui,sans-serif;color:#fff;background:rgba(16,124,16,.92);pointer-events:none;" +
        "transition:opacity .3s;";
      document.body.appendChild(hudEl);
    }
    hudEl.textContent = text;
    hudEl.style.background = active ? "rgba(16,124,16,.92)" : "rgba(90,90,90,.92)";
    hudEl.style.opacity = "1";
    clearTimeout(hudTimer);
    if (!sticky) hudTimer = setTimeout(() => (hudEl.style.opacity = "0"), 3000);
  }

  function toggle(force) {
    active = typeof force === "boolean" ? force : !active;
    held.clear();
    if (!active && document.pointerLockElement) document.exitPointerLock();
    setConnected(active);
    hud(active ? `Keyboard & mouse ON  (${cfg.toggleKey} to toggle, Esc frees mouse)` : "Keyboard & mouse OFF", false);
  }

  window.addEventListener("DOMContentLoaded", () => hud("Keyboard & mouse ON  (" + cfg.toggleKey + " to toggle, Esc frees mouse)"));
  setConnected(true);

  window.__kbmx = {
    set(next) { cfg = next; bound = inputToAction(); held.clear(); hud("Settings updated"); },
    toggle,
  };
})();
