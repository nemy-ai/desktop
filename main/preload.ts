import { contextBridge, ipcRenderer } from 'electron';
import { IpcApi, FileInfo, FileBase64 } from '@/types';

const api: IpcApi = {
  dialog: {
    openDir: (): Promise<string | null> => 
      ipcRenderer.invoke('dialog:openDir'),
    openFiles: (): Promise<FileInfo[]> => 
      ipcRenderer.invoke('dialog:openFiles'),
  },
  fs: {
    readFilesBase64: (filePaths: string[]): Promise<FileBase64[]> => 
      ipcRenderer.invoke('fs:readFilesBase64', filePaths),
  },
  app: {
    openExternal: (url: string): Promise<void> => 
      ipcRenderer.invoke('app:openExternal', url),
  },
};

contextBridge.exposeInMainWorld('electronAPI', api);
