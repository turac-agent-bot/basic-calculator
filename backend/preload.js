const { contextBridge, ipcRenderer } = require("electron");

/**
 * Preload script — exposes a safe API to the renderer (frontend).
 * Context isolation keeps Node.js out of the browser context.
 */
contextBridge.exposeInMainWorld("calculator", {
  evaluate: (expression) => ipcRenderer.invoke("calculate", expression),
  minimize: () => ipcRenderer.send("window:minimize"),
  close: () => ipcRenderer.send("window:close"),
});
