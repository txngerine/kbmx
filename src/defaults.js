// Shared defaults (CommonJS). Inputs are KeyboardEvent.code, Mouse0..4, WheelUp, WheelDown.
const ACTIONS = [
  ["ls_up", "Left stick up"], ["ls_down", "Left stick down"],
  ["ls_left", "Left stick left"], ["ls_right", "Left stick right"],
  ["rs_up", "Right stick up"], ["rs_down", "Right stick down"],
  ["rs_left", "Right stick left"], ["rs_right", "Right stick right"],
  ["a", "A"], ["b", "B"], ["x", "X"], ["y", "Y"],
  ["lb", "Left bumper (LB)"], ["rb", "Right bumper (RB)"],
  ["lt", "Left trigger (LT)"], ["rt", "Right trigger (RT)"],
  ["ls", "Left stick click (L3)"], ["rs", "Right stick click (R3)"],
  ["up", "D-pad up"], ["down", "D-pad down"], ["left", "D-pad left"], ["right", "D-pad right"],
  ["view", "View"], ["menu", "Menu"], ["guide", "Xbox button"],
];

const DEFAULTS = {
  toggleKey: "F8",
  sensX: 1.0,
  sensY: 1.0,
  invertY: false,
  deadzone: 0.15,
  bindings: {
    ls_up: "KeyW", ls_down: "KeyS", ls_left: "KeyA", ls_right: "KeyD",
    rs_up: "", rs_down: "", rs_left: "", rs_right: "",
    a: "Space", b: "KeyC", x: "KeyR", y: "KeyF",
    lb: "KeyQ", rb: "KeyE", lt: "Mouse2", rt: "Mouse0",
    ls: "ShiftLeft", rs: "Mouse1",
    up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight",
    view: "Tab", menu: "Enter", guide: "KeyG",
  },
};

function merge(saved) {
  const s = saved || {};
  return { ...DEFAULTS, ...s, bindings: { ...DEFAULTS.bindings, ...(s.bindings || {}) } };
}

module.exports = { ACTIONS, DEFAULTS, merge };
