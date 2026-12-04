const { app, BrowserWindow, session } = require("electron");
const path = require("path");

app.whenReady().then(() => {
  // Aucune connexion réseau : seuls les fichiers locaux sont autorisés.
  session.defaultSession.webRequest.onBeforeRequest((d, cb) =>
    cb({ cancel: !/^(file|blob|data|devtools):/.test(d.url) }));
  session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(false));
  const win = new BrowserWindow({
    width: 860, height: 900, autoHideMenuBar: true,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (e) => e.preventDefault());
  win.loadFile(path.join(__dirname, "..", "ui", "index.html"));
});
app.on("window-all-closed", () => app.quit());
