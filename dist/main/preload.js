"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const api = {
    dialog: {
        openDir: () => electron_1.ipcRenderer.invoke('dialog:openDir'),
        openFiles: () => electron_1.ipcRenderer.invoke('dialog:openFiles'),
    },
    fs: {
        readFilesBase64: (filePaths) => electron_1.ipcRenderer.invoke('fs:readFilesBase64', filePaths),
    },
    app: {
        openExternal: (url) => electron_1.ipcRenderer.invoke('app:openExternal', url),
    },
};
electron_1.contextBridge.exposeInMainWorld('electronAPI', api);
