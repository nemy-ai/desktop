"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const isDev = process.env.NODE_ENV === 'development';
let mainWindow;
const createWindow = () => {
    mainWindow = new electron_1.BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 600,
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
            preload: path.join(__dirname, 'preload.js'),
        },
    });
    // Set CSP
    mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
        const csp = isDev
            ? "default-src 'self'; " +
                "img-src 'self' data: blob:; " +
                "style-src 'self' 'unsafe-inline'; " +
                "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
                "connect-src 'self' http://localhost:* https://localhost:* ws://localhost:* wss://localhost:*;"
            : "default-src 'self'; " +
                "img-src 'self' data:; " +
                "style-src 'self' 'unsafe-inline'; " +
                "script-src 'self'; " +
                "connect-src 'self' http://localhost:* https://localhost:* ws://localhost:* wss://localhost:*;";
        callback({
            responseHeaders: {
                ...details.responseHeaders,
                'Content-Security-Policy': [csp],
            },
        });
    });
    if (isDev) {
        mainWindow.loadURL('http://localhost:5176');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });
    mainWindow.on('closed', () => {
        electron_1.app.quit();
    });
};
electron_1.app.whenReady().then(() => {
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
// IPC Handlers
electron_1.ipcMain.handle('dialog:openDir', async () => {
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory'],
    });
    if (result.canceled) {
        return null;
    }
    return result.filePaths[0];
});
electron_1.ipcMain.handle('dialog:openFiles', async () => {
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        properties: ['openFile', 'multiSelections'],
    });
    if (result.canceled) {
        return [];
    }
    return result.filePaths.map((filePath) => {
        const stats = fs.statSync(filePath);
        return {
            name: path.basename(filePath),
            path: filePath,
            size: stats.size,
        };
    });
});
electron_1.ipcMain.handle('fs:readFilesBase64', async (_, filePaths) => {
    const results = [];
    for (const filePath of filePaths) {
        try {
            const buffer = fs.readFileSync(filePath);
            const stats = fs.statSync(filePath);
            const ext = path.extname(filePath).toLowerCase();
            // Simple MIME type detection
            let mimeType = 'application/octet-stream';
            if (['.txt', '.md'].includes(ext))
                mimeType = 'text/plain';
            else if (['.js', '.ts', '.tsx', '.jsx'].includes(ext))
                mimeType = 'text/javascript';
            else if (['.json'].includes(ext))
                mimeType = 'application/json';
            else if (['.pdf'].includes(ext))
                mimeType = 'application/pdf';
            else if (['.png'].includes(ext))
                mimeType = 'image/png';
            else if (['.jpg', '.jpeg'].includes(ext))
                mimeType = 'image/jpeg';
            results.push({
                name: path.basename(filePath),
                type: mimeType,
                size: stats.size,
                base64: buffer.toString('base64'),
                dataBase64: buffer.toString('base64'),
            });
        }
        catch (error) {
            console.error(`Failed to read file ${filePath}:`, error);
        }
    }
    return results;
});
electron_1.ipcMain.handle('app:openExternal', async (_, url) => {
    // Whitelist allowed URLs for security
    const allowedDomains = ['github.com', 'gitlab.com', 'localhost'];
    try {
        const urlObj = new URL(url);
        const isAllowed = allowedDomains.some((domain) => urlObj.hostname === domain || urlObj.hostname.endsWith(`.${domain}`));
        if (isAllowed) {
            await electron_1.shell.openExternal(url);
        }
        else {
            console.warn(`Blocked opening external URL: ${url}`);
        }
    }
    catch (error) {
        console.error(`Invalid URL: ${url}`, error);
    }
});
