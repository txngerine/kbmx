const { contextBridge, ipcRenderer } = require("electron");
const { ACTIONS, DEFAULTS } = require("./defaults");

contextBridge.exposeInMainWorld("kbmxApi", {
  actions: ACTIONS,
  defaults: DEFAULTS,
  get: () => ipcRenderer.invoke("settings:get"),
  save: (s) => ipcRenderer.invoke("settings:save", s),
});
