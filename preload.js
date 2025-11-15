const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  onMenuAction: (callback) => ipcRenderer.on('menu-action', callback),
  onNewQuotation: (callback) => ipcRenderer.on('menu-new-quotation', callback),
  onSave: (callback) => ipcRenderer.on('menu-save', callback),
  onExportPDF: (callback) => ipcRenderer.on('menu-export-pdf', callback),
  onDashboard: (callback) => ipcRenderer.on('menu-dashboard', callback),
  onInventory: (callback) => ipcRenderer.on('menu-inventory', callback),
  onCustomers: (callback) => ipcRenderer.on('menu-customers', callback),
  onSettings: (callback) => ipcRenderer.on('menu-settings', callback),

  // File dialogs
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),

  // Remove listeners
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});
