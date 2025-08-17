import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { FileInfo, FileBase64 } from '../shared/types';

const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow;

const createWindow = (): void => {
  mainWindow = new BrowserWindow({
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
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    app.quit();
  });
};

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('dialog:openDir', async (): Promise<string | null> => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  });

  if (result.canceled) {
    return null;
  }

  return result.filePaths[0];
});

ipcMain.handle('dialog:openFiles', async (): Promise<FileInfo[]> => {
  const result = await dialog.showOpenDialog(mainWindow, {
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

ipcMain.handle('fs:readFilesBase64', async (_, filePaths: string[]): Promise<FileBase64[]> => {
  const results: FileBase64[] = [];

  for (const filePath of filePaths) {
    try {
      const buffer = fs.readFileSync(filePath);
      const stats = fs.statSync(filePath);
      const ext = path.extname(filePath).toLowerCase();

      // Simple MIME type detection
      let mimeType = 'application/octet-stream';
      if (['.txt', '.md'].includes(ext)) mimeType = 'text/plain';
      else if (['.js', '.ts', '.tsx', '.jsx'].includes(ext)) mimeType = 'text/javascript';
      else if (['.json'].includes(ext)) mimeType = 'application/json';
      else if (['.pdf'].includes(ext)) mimeType = 'application/pdf';
      else if (['.png'].includes(ext)) mimeType = 'image/png';
      else if (['.jpg', '.jpeg'].includes(ext)) mimeType = 'image/jpeg';

      results.push({
        name: path.basename(filePath),
        type: mimeType,
        size: stats.size,
        base64: buffer.toString('base64'),
        dataBase64: buffer.toString('base64'),
      });
    } catch (error) {
      console.error(`Failed to read file ${filePath}:`, error);
    }
  }

  return results;
});

ipcMain.handle('app:openExternal', async (_, url: string): Promise<void> => {
  // Whitelist allowed URLs for security
  const allowedDomains = ['github.com', 'gitlab.com', 'localhost'];

  try {
    const urlObj = new URL(url);
    const isAllowed = allowedDomains.some(
      (domain) => urlObj.hostname === domain || urlObj.hostname.endsWith(`.${domain}`)
    );

    if (isAllowed) {
      await shell.openExternal(url);
    } else {
      console.warn(`Blocked opening external URL: ${url}`);
    }
  } catch (error) {
    console.error(`Invalid URL: ${url}`, error);
  }
});
