// Preload for the xCloud window: injects the virtual controller into the page's main world.
const { webFrame, ipcRenderer } = require("electron");
const fs = require("fs");
const path = require("path");

const injectSrc = fs.readFileSync(path.join(__dirname, "inject.js"), "utf8");
const settings = ipcRenderer.sendSync("settings:get-sync");

webFrame.executeJavaScript(`window.KBMX_BOOT = ${JSON.stringify(settings)};\n${injectSrc}`);

ipcRenderer.on("settings:changed", (_e, s) => {
  webFrame.executeJavaScript(`window.__kbmx && window.__kbmx.set(${JSON.stringify(s)})`);
});
ipcRenderer.on("kbmx:toggle", () => {
  webFrame.executeJavaScript("window.__kbmx && window.__kbmx.toggle()");
});
