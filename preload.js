const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    // Tailleurs
    getTailleurs: () => ipcRenderer.invoke('get-tailleurs'),
    addTailleur: (data) => ipcRenderer.invoke('add-tailleur', data),
    updateTailleur: (id, data) => ipcRenderer.invoke('update-tailleur', id, data),
    deleteTailleur: (id) => ipcRenderer.invoke('delete-tailleur', id),
    getTailleurCommandes: (id) => ipcRenderer.invoke('get-tailleur-commandes', id),

    // Commandes
    addCommande: (data) => ipcRenderer.invoke('add-commande', data),
    getCommandes: (filters) => ipcRenderer.invoke('get-commandes', filters),
    getCommande: (id) => ipcRenderer.invoke('get-commande', id),
    updateCommande: (id, data) => ipcRenderer.invoke('update-commande', id, data),
    deleteCommande: (id) => ipcRenderer.invoke('delete-commande', id),
    getLastCommandeByPhone: (telephone) => ipcRenderer.invoke('get-last-commande-by-phone', telephone),
    chercherClients: (query) => ipcRenderer.invoke('chercher-clients', query),

    // Dashboard
    getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),

    // Solde / Recettes
    getRecettes: (periode) => ipcRenderer.invoke('get-recettes', periode),

    // Settings / PIN
    getSettings: () => ipcRenderer.invoke('get-settings'),
    setPinHash: (pinHash) => ipcRenderer.invoke('set-pin-hash', pinHash),
    verifyTelephone: (telephone) => ipcRenderer.invoke('verify-telephone', telephone),

    // Sauvegarde
    exportDatabase: () => ipcRenderer.invoke('export-database'),

    // Logo
    getLogoPath: () => ipcRenderer.invoke('get-logo-path'),
});
