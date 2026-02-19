const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const Database = require('./database');

let mainWindow;
let db;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    icon: path.join(__dirname, 'assets', 'logo.jpg'),
    title: 'SARKIN WANKA - Gestion d\'Atelier de Couture',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  mainWindow.setMenuBarVisibility(false);
}

app.whenReady().then(() => {
  db = new Database();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ======== IPC HANDLERS ========

// --- Tailleurs ---
ipcMain.handle('get-tailleurs', () => db.getTailleurs());
ipcMain.handle('add-tailleur', (e, data) => db.addTailleur(data));
ipcMain.handle('update-tailleur', (e, id, data) => db.updateTailleur(id, data));
ipcMain.handle('delete-tailleur', (e, id) => db.deleteTailleur(id));
ipcMain.handle('get-tailleur-commandes', (e, id) => db.getTailleurCommandes(id));

// --- Commandes ---
ipcMain.handle('add-commande', (e, data) => db.addCommande(data));
ipcMain.handle('get-commandes', (e, filters) => db.getCommandes(filters));
ipcMain.handle('get-commande', (e, id) => db.getCommande(id));
ipcMain.handle('update-commande', (e, id, data) => db.updateCommande(id, data));
ipcMain.handle('delete-commande', (e, id) => db.deleteCommande(id));
ipcMain.handle('get-last-commande-by-phone', (e, telephone) => db.getLastCommandeByPhone(telephone));
ipcMain.handle('chercher-clients', (e, query) => db.chercherClients(query));

// --- Dashboard ---
ipcMain.handle('get-dashboard-stats', () => db.getDashboardStats());

// --- Solde / Recettes ---
ipcMain.handle('get-recettes', (e, periode) => db.getRecettes(periode));

// --- Settings / PIN ---
ipcMain.handle('get-settings', () => db.getSettings());
ipcMain.handle('set-pin-hash', (e, pinHash) => db.setPinHash(pinHash));
ipcMain.handle('verify-telephone', (e, telephone) => db.verifyTelephone(telephone));


// --- Sauvegarde ---
ipcMain.handle('export-database', async () => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Exporter la base de données',
    defaultPath: 'sarkin_wanka_backup.db',
    filters: [{ name: 'SQLite Database', extensions: ['db'] }]
  });
  if (!result.canceled && result.filePath) {
    const dbPath = db.getDbPath();
    fs.copyFileSync(dbPath, result.filePath);
    return { success: true, path: result.filePath };
  }
  return { success: false };
});

// --- Logo path ---
ipcMain.handle('get-logo-path', () => {
  return path.join(__dirname, 'assets', 'logo.jpg');
});
