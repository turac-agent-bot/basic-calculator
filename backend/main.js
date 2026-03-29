const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { evaluate } = require("./calculator");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 580,
    minWidth: 320,
    minHeight: 500,
    resizable: true,
    frame: false,
    transparent: true,
    titleBarStyle: "hidden",
    trafficLightPosition: { x: 15, y: 15 },
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "..", "frontend", "index.html"));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// ── IPC Handlers (Backend Logic) ──────────────────────────────────────────

ipcMain.handle("calculate", async (_event, expression) => {
  try {
    const result = evaluate(expression);
    return { success: true, result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.on("window:minimize", () => mainWindow?.minimize());
ipcMain.on("window:close", () => mainWindow?.close());

// ── App Lifecycle ─────────────────────────────────────────────────────────

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
