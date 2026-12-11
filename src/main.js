const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron");
const fs = require("fs");
const path = require("path");
const { merge } = require("./defaults");

const START_URL = "https://www.xbox.com/play";
// Linux: use native Wayland when available (needed for reliable pointer lock) and X11 otherwise.
if (process.platform === "linux") {
  app.commandLine.appendSwitch("ozone-platform-hint", "auto");
}

const settingsFile = () => path.join(app.getPath("userData"), "settings.json");

let settings;
let mainWin = null;
let settingsWin = null;

function loadSettings() {
  try { return merge(JSON.parse(fs.readFileSync(settingsFile(), "utf8"))); }
  catch { return merge({}); }
}

// xCloud works best with a Windows Edge user agent.
function userAgent() {
  const v = process.versions.chrome;
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v} Safari/537.36 Edg/${v}`;
}

function createMainWindow() {
  mainWin = new BrowserWindow({
    width: 1280,
    height: 760,
    backgroundColor: "#101010",
    title: "KBMX – Xbox Cloud Gaming",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      sandbox: false, // preload reads inject.js from disk
      nodeIntegration: false,
    },
  });
  mainWin.webContents.setUserAgent(userAgent());
  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    // Keep Microsoft sign-in popups inside the app; open everything else externally.
    if (/^https:\/\/([\w-]+\.)*(live|microsoft|microsoftonline|xbox)\.com\//.test(url)) return { action: "allow" };
    shell.openExternal(url);
    return { action: "deny" };
  });
  mainWin.loadURL(START_URL);
  mainWin.on("closed", () => (mainWin = null));
}

function openSettings() {
  if (settingsWin) return settingsWin.focus();
  settingsWin = new BrowserWindow({
    width: 460,
    height: 720,
    title: "KBMX Settings",
    parent: mainWin || undefined,
    webPreferences: {
      preload: path.join(__dirname, "settings-preload.js"),
      contextIsolation: true,
      sandbox: false,
    },
  });
  settingsWin.setMenuBarVisibility(false);
  settingsWin.loadFile(path.join(__dirname, "settings.html"));
  settingsWin.on("closed", () => (settingsWin = null));
}

function buildMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    {
      label: "KBMX",
      submenu: [
        { label: "Controls & Settings…", accelerator: "CmdOrCtrl+,", click: openSettings },
        { label: "Toggle Keyboard & Mouse", click: () => mainWin && mainWin.webContents.send("kbmx:toggle") },
        { type: "separator" },
        { label: "Go to Xbox Cloud Gaming", click: () => mainWin && mainWin.loadURL(START_URL) },
        { role: "reload" },
        { role: "togglefullscreen" },
        ...(isMac ? [] : [{ role: "quit" }]),
      ],
    },
    { role: "editMenu" },
    { role: "windowMenu" },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

ipcMain.on("settings:get-sync", (e) => { e.returnValue = settings; });
ipcMain.handle("settings:get", () => settings);
ipcMain.handle("settings:save", (_e, next) => {
  settings = merge(next);
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2));
  if (mainWin) mainWin.webContents.send("settings:changed", settings);
  return settings;
});

app.whenReady().then(() => {
  settings = loadSettings();
  buildMenu();
  createMainWindow();
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createMainWindow(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
