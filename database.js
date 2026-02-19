const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');

class AppDatabase {
  constructor() {
    const userDataPath = app.getPath('userData');
    this.dbPath = path.join(userDataPath, 'sarkin_wanka.db');
    this.db = new Database(this.dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
    this.initTables();
  }

  getDbPath() {
    return this.dbPath;
  }

  initTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tailleurs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT NOT NULL,
        telephone TEXT,
        date_creation TEXT DEFAULT (datetime('now','localtime'))
      );

      CREATE TABLE IF NOT EXISTS commandes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_nom TEXT NOT NULL,
        client_telephone TEXT,
        date_depot TEXT NOT NULL,
        cou REAL, dos REAL, bras REAL, cuisse REAL,
        longueur_chemise REAL, poitrine REAL,
        longueur_pantalon REAL, ceinture REAL,
        type_tissu TEXT,
        tailleur_id INTEGER,
        prix_total REAL DEFAULT 0,
        avance REAL DEFAULT 0,
        reste REAL DEFAULT 0,
        tout_paye INTEGER DEFAULT 0,
        date_rdv TEXT,
        livraison INTEGER DEFAULT 0,
        adresse_livraison TEXT,
        frais_livraison REAL DEFAULT 0,
        statut TEXT DEFAULT 'en_attente',
        date_creation TEXT DEFAULT (datetime('now','localtime')),
        FOREIGN KEY (tailleur_id) REFERENCES tailleurs(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        pin_hash TEXT,
        telephone_recuperation TEXT DEFAULT '91038061',
        date_creation TEXT DEFAULT (datetime('now','localtime')),
        date_modification TEXT DEFAULT (datetime('now','localtime'))
      );
    `);

    // Initialiser les settings si vide
    const settingsExist = this.db.prepare('SELECT COUNT(*) as count FROM settings').get().count;
    if (settingsExist === 0) {
      this.db.prepare('INSERT INTO settings (id, telephone_recuperation) VALUES (1, ?)').run('91038061');
    }
  }

  // ======== SETTINGS / PIN ========
  getSettings() {
    return this.db.prepare('SELECT * FROM settings WHERE id = 1').get();
  }

  setPinHash(pinHash) {
    this.db.prepare(`UPDATE settings SET pin_hash = ?, date_modification = datetime('now','localtime') WHERE id = 1`).run(pinHash);
    return { success: true };
  }

  verifyTelephone(telephone) {
    const settings = this.getSettings();
    return settings && settings.telephone_recuperation === telephone;
  }


  // ======== TAILLEURS ========
  getTailleurs() {
    return this.db.prepare('SELECT * FROM tailleurs ORDER BY nom ASC').all();
  }

  addTailleur(data) {
    const stmt = this.db.prepare('INSERT INTO tailleurs (nom, telephone) VALUES (?, ?)');
    const result = stmt.run(data.nom, data.telephone || null);
    return { id: result.lastInsertRowid, ...data };
  }

  updateTailleur(id, data) {
    const stmt = this.db.prepare('UPDATE tailleurs SET nom = ?, telephone = ? WHERE id = ?');
    stmt.run(data.nom, data.telephone || null, id);
    return { id, ...data };
  }

  deleteTailleur(id) {
    this.db.prepare('DELETE FROM tailleurs WHERE id = ?').run(id);
    return { success: true };
  }

  // ======== COMMANDES ========
  addCommande(data) {
    const reste = data.tout_paye ? 0 : (data.prix_total || 0) - (data.avance || 0);
    const stmt = this.db.prepare(`
      INSERT INTO commandes (
        client_nom, client_telephone, date_depot,
        cou, dos, bras, cuisse, longueur_chemise, poitrine, longueur_pantalon, ceinture,
        type_tissu, tailleur_id,
        prix_total, avance, reste, tout_paye,
        date_rdv, livraison, adresse_livraison, frais_livraison, statut
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      data.client_nom, data.client_telephone || null, data.date_depot,
      data.cou || null, data.dos || null, data.bras || null, data.cuisse || null,
      data.longueur_chemise || null, data.poitrine || null, data.longueur_pantalon || null, data.ceinture || null,
      data.type_tissu || null, data.tailleur_id || null,
      data.prix_total || 0, data.avance || 0, reste, data.tout_paye ? 1 : 0,
      data.date_rdv || null, data.livraison ? 1 : 0, data.adresse_livraison || null, data.frais_livraison || 0,
      data.statut || 'en_attente'
    );
    return { id: result.lastInsertRowid };
  }

  getCommandes(filters = {}) {
    let query = `
      SELECT c.*, t.nom as tailleur_nom
      FROM commandes c
      LEFT JOIN tailleurs t ON c.tailleur_id = t.id
    `;
    const conditions = [];
    const params = [];

    if (filters.statut && filters.statut !== 'tous') {
      conditions.push('c.statut = ?');
      params.push(filters.statut);
    }
    if (filters.search) {
      conditions.push('(c.client_nom LIKE ? OR c.client_telephone LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }
    if (filters.date_debut) {
      conditions.push('c.date_depot >= ?');
      params.push(filters.date_debut);
    }
    if (filters.date_fin) {
      conditions.push('c.date_depot <= ?');
      params.push(filters.date_fin);
    }
    if (filters.paiement) {
      if (filters.paiement === 'impaye') {
        conditions.push('c.reste > 0');
      } else if (filters.paiement === 'paye') {
        conditions.push('c.reste = 0');
      }
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY c.date_creation DESC';

    return this.db.prepare(query).all(...params);
  }

  getCommande(id) {
    return this.db.prepare(`
      SELECT c.*, t.nom as tailleur_nom
      FROM commandes c
      LEFT JOIN tailleurs t ON c.tailleur_id = t.id
      WHERE c.id = ?
    `).get(id);
  }

  getLastCommandeByPhone(telephone) {
    return this.db.prepare(`
      SELECT * FROM commandes 
      WHERE client_telephone = ? 
      ORDER BY date_creation DESC 
      LIMIT 1
    `).get(telephone);
  }

  chercherClients(query) {
    return this.db.prepare(`
      SELECT DISTINCT client_nom, client_telephone 
      FROM commandes 
      WHERE client_nom LIKE ? OR client_telephone LIKE ?
      ORDER BY date_creation DESC 
      LIMIT 10
    `).all(`%${query}%`, `%${query}%`);
  }

  updateCommande(id, data) {
    const reste = data.tout_paye ? 0 : (data.prix_total || 0) - (data.avance || 0);
    const stmt = this.db.prepare(`
      UPDATE commandes SET
        client_nom = ?, client_telephone = ?, date_depot = ?,
        cou = ?, dos = ?, bras = ?, cuisse = ?,
        longueur_chemise = ?, poitrine = ?, longueur_pantalon = ?, ceinture = ?,
        type_tissu = ?, tailleur_id = ?,
        prix_total = ?, avance = ?, reste = ?, tout_paye = ?,
        date_rdv = ?, livraison = ?, adresse_livraison = ?, frais_livraison = ?, statut = ?
      WHERE id = ?
    `);
    stmt.run(
      data.client_nom, data.client_telephone || null, data.date_depot,
      data.cou || null, data.dos || null, data.bras || null, data.cuisse || null,
      data.longueur_chemise || null, data.poitrine || null, data.longueur_pantalon || null, data.ceinture || null,
      data.type_tissu || null, data.tailleur_id || null,
      data.prix_total || 0, data.avance || 0, reste, data.tout_paye ? 1 : 0,
      data.date_rdv || null, data.livraison ? 1 : 0, data.adresse_livraison || null, data.frais_livraison || 0,
      data.statut || 'en_attente',
      id
    );
    return { success: true };
  }

  deleteCommande(id) {
    this.db.prepare('DELETE FROM commandes WHERE id = ?').run(id);
    return { success: true };
  }

  // ======== DASHBOARD ========
  getDashboardStats() {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const in3days = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];

    const termineesAujourdhui = this.db.prepare(
      "SELECT COUNT(*) as count FROM commandes WHERE statut = 'termine' AND date(date_creation) = date('now','localtime')"
    ).get().count;

    const totalEnAttente = this.db.prepare(
      "SELECT COUNT(*) as count FROM commandes WHERE statut = 'en_attente'"
    ).get().count;

    const totalTermine = this.db.prepare(
      "SELECT COUNT(*) as count FROM commandes WHERE statut = 'termine'"
    ).get().count;

    const totalCommandes = this.db.prepare(
      "SELECT COUNT(*) as count FROM commandes"
    ).get().count;

    const aLivrerBientot = this.db.prepare(`
      SELECT c.*, t.nom as tailleur_nom
      FROM commandes c
      LEFT JOIN tailleurs t ON c.tailleur_id = t.id
      WHERE c.statut = 'en_attente' AND c.date_rdv IS NOT NULL AND c.date_rdv <= ?
      ORDER BY c.date_rdv ASC
      LIMIT 20
    `).all(in3days);

    const enRetard = this.db.prepare(`
      SELECT c.*, t.nom as tailleur_nom
      FROM commandes c
      LEFT JOIN tailleurs t ON c.tailleur_id = t.id
      WHERE c.statut = 'en_attente' AND c.date_rdv IS NOT NULL AND c.date_rdv < ?
      ORDER BY c.date_rdv ASC
    `).all(today);

    const suiviTailleurs = this.db.prepare(`
      SELECT t.id, t.nom,
        COUNT(c.id) as total_taches,
        SUM(CASE WHEN c.statut = 'termine' THEN 1 ELSE 0 END) as terminees,
        SUM(CASE WHEN c.statut = 'en_attente' THEN 1 ELSE 0 END) as en_attente
      FROM tailleurs t
      LEFT JOIN commandes c ON c.tailleur_id = t.id
      GROUP BY t.id
      ORDER BY t.nom ASC
    `).all();

    return {
      termineesAujourdhui,
      totalEnAttente,
      totalTermine,
      totalCommandes,
      aLivrerBientot,
      enRetard,
      suiviTailleurs
    };
  }

  getTailleurCommandes(tailleurId) {
    return this.db.prepare(`
      SELECT c.*, t.nom as tailleur_nom
      FROM commandes c
      LEFT JOIN tailleurs t ON c.tailleur_id = t.id
      WHERE c.tailleur_id = ?
      ORDER BY c.date_creation DESC
    `).all(tailleurId);
  }

  // ======== RECETTES / SOLDE ========
  getRecettes(periode) {
    let dateCondition = '';
    const now = new Date();

    if (periode === 'semaine') {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Lundi
      dateCondition = `AND date(c.date_depot) >= '${startOfWeek.toISOString().split('T')[0]}'`;
    } else if (periode === 'mois') {
      const startOfMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      dateCondition = `AND date(c.date_depot) >= '${startOfMonth}'`;
    } else if (periode === 'annee') {
      const startOfYear = `${now.getFullYear()}-01-01`;
      dateCondition = `AND date(c.date_depot) >= '${startOfYear}'`;
    }

    const totaux = this.db.prepare(`
      SELECT
        COALESCE(SUM(prix_total), 0) as total_prix,
        COALESCE(SUM(avance), 0) as total_avance,
        COALESCE(SUM(reste), 0) as total_reste,
        COALESCE(SUM(frais_livraison), 0) as total_frais_livraison,
        COUNT(*) as nombre_commandes
      FROM commandes c
      WHERE 1=1 ${dateCondition}
    `).get();

    const parJour = this.db.prepare(`
      SELECT
        date(date_depot) as jour,
        COALESCE(SUM(prix_total), 0) as total_prix,
        COALESCE(SUM(avance), 0) as total_avance,
        COUNT(*) as nombre_commandes
      FROM commandes c
      WHERE 1=1 ${dateCondition}
      GROUP BY date(date_depot)
      ORDER BY jour DESC
    `).all();

    return { totaux, parJour };
  }
}

module.exports = AppDatabase;
