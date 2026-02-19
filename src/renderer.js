// ==========================================
// SARKIN WANKA - Application Frontend Logic
// ==========================================

// --- Navigation ---
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initForm();
  chargerDashboard();
  chargerTailleurs();
  setDateAujourdhui();
  initPinSystem();

  // Écouteur pour le téléphone (Auto-remplissage des mesures)
  const phoneInput = document.getElementById('client_telephone');
  if (phoneInput) {
    phoneInput.addEventListener('blur', rechercherAnciennesMesures);
  }
});

function initNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const section = item.dataset.section;
      naviguerVers(section);
    });
  });
}

function naviguerVers(section) {
  // Cas spécial : Solde protégé par PIN
  if (section === 'solde') {
    verifierAccesSecurise(() => {
      exécuterNavigation(section);
    });
    return;
  }

  exécuterNavigation(section);
}

function exécuterNavigation(section) {
  // Update nav
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  document.querySelector(`.nav-item[data-section="${section}"]`).classList.add('active');

  // Update sections
  document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
  document.getElementById(`section-${section}`).classList.add('active');

  // Load data
  if (section === 'dashboard') chargerDashboard();
  if (section === 'historique') chargerHistorique();
  if (section === 'solde') chargerSolde('semaine');
  if (section === 'tailleurs') chargerTailleursListe();
}


function setDateAujourdhui() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('date_depot').value = today;
}

// --- Formulaire Commande ---
function initForm() {
  document.getElementById('formCommande').addEventListener('submit', async (e) => {
    e.preventDefault();
    await sauvegarderCommande();
  });
}

function calculerReste() {
  const prix = parseFloat(document.getElementById('prix_total').value) || 0;
  const avance = parseFloat(document.getElementById('avance').value) || 0;
  const toutPaye = document.getElementById('tout_paye').checked;

  const reste = toutPaye ? 0 : Math.max(0, prix - avance);
  document.getElementById('reste').value = reste;
}

function toggleToutPaye() {
  const toutPaye = document.getElementById('tout_paye').checked;
  if (toutPaye) {
    const prix = parseFloat(document.getElementById('prix_total').value) || 0;
    document.getElementById('avance').value = prix;
    document.getElementById('reste').value = 0;
  }
  calculerReste();
}

function toggleLivraison() {
  const livraison = document.getElementById('livraison').checked;
  document.getElementById('livraisonFields').style.display = livraison ? 'grid' : 'none';
}

async function sauvegarderCommande() {
  const editId = document.getElementById('edit-id').value;

  const data = {
    client_nom: document.getElementById('client_nom').value,
    client_telephone: document.getElementById('client_telephone').value,
    date_depot: document.getElementById('date_depot').value,
    cou: parseFloat(document.getElementById('cou').value) || 0,
    dos: parseFloat(document.getElementById('dos').value) || 0,
    bras: parseFloat(document.getElementById('bras').value) || 0,
    cuisse: parseFloat(document.getElementById('cuisse').value) || 0,
    longueur_chemise: parseFloat(document.getElementById('longueur_chemise').value) || 0,
    poitrine: parseFloat(document.getElementById('poitrine').value) || 0,
    longueur_pantalon: parseFloat(document.getElementById('longueur_pantalon').value) || 0,
    ceinture: parseFloat(document.getElementById('ceinture').value) || 0,
    type_tissu: document.getElementById('type_tissu').value,
    tailleur_id: document.getElementById('tailleur_id').value ? parseInt(document.getElementById('tailleur_id').value) : null,
    prix_total: parseFloat(document.getElementById('prix_total').value) || 0,
    avance: parseFloat(document.getElementById('avance').value) || 0,
    tout_paye: document.getElementById('tout_paye').checked,
    date_rdv: document.getElementById('date_rdv').value,
    statut: document.getElementById('statut').value,
    livraison: document.getElementById('livraison').checked,
    adresse_livraison: document.getElementById('adresse_livraison').value,
    frais_livraison: parseFloat(document.getElementById('frais_livraison').value) || 0,
  };

  try {
    if (editId) {
      await window.api.updateCommande(parseInt(editId), data);
      showToast('Commande modifiée avec succès !', 'success');
    } else {
      await window.api.addCommande(data);
      showToast('Commande enregistrée avec succès !', 'success');
    }
    document.getElementById('formCommande').reset();
    document.getElementById('edit-id').value = '';
    document.getElementById('btnAnnuler').style.display = 'none';
    document.getElementById('btnSubmitCommande').querySelector('span').textContent = '✅ Enregistrer la Commande';
    setDateAujourdhui();
    await chargerTailleurs();
  } catch (err) {
    showToast('Erreur : ' + err.message, 'error');
  }
}

function annulerEdition() {
  document.getElementById('formCommande').reset();
  document.getElementById('edit-id').value = '';
  document.getElementById('btnAnnuler').style.display = 'none';
  document.getElementById('btnSubmitCommande').querySelector('span').textContent = '✅ Enregistrer la Commande';
  document.getElementById('livraisonFields').style.display = 'none';
  setDateAujourdhui();
}

async function modifierCommande(id) {
  const commande = await window.api.getCommande(id);
  if (!commande) return;

  document.getElementById('edit-id').value = commande.id;
  document.getElementById('client_nom').value = commande.client_nom || '';
  document.getElementById('client_telephone').value = commande.client_telephone || '';
  document.getElementById('date_depot').value = commande.date_depot || '';
  document.getElementById('cou').value = commande.cou || '';
  document.getElementById('dos').value = commande.dos || '';
  document.getElementById('bras').value = commande.bras || '';
  document.getElementById('cuisse').value = commande.cuisse || '';
  document.getElementById('longueur_chemise').value = commande.longueur_chemise || '';
  document.getElementById('poitrine').value = commande.poitrine || '';
  document.getElementById('longueur_pantalon').value = commande.longueur_pantalon || '';
  document.getElementById('ceinture').value = commande.ceinture || '';
  document.getElementById('type_tissu').value = commande.type_tissu || '';
  document.getElementById('tailleur_id').value = commande.tailleur_id || '';
  document.getElementById('prix_total').value = commande.prix_total || '';
  document.getElementById('avance').value = commande.avance || '';
  document.getElementById('reste').value = commande.reste || '';
  document.getElementById('tout_paye').checked = commande.tout_paye === 1;
  document.getElementById('date_rdv').value = commande.date_rdv || '';
  document.getElementById('statut').value = commande.statut || 'en_attente';
  document.getElementById('livraison').checked = commande.livraison === 1;
  document.getElementById('adresse_livraison').value = commande.adresse_livraison || '';
  document.getElementById('frais_livraison').value = commande.frais_livraison || '';

  if (commande.livraison === 1) {
    document.getElementById('livraisonFields').style.display = 'grid';
  }

  document.getElementById('btnAnnuler').style.display = 'inline-flex';
  document.getElementById('btnSubmitCommande').querySelector('span').textContent = '💾 Modifier la Commande';

  naviguerVers('nouvelle-commande');
}

async function supprimerCommande(id) {
  verifierAccesSecurise(async () => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) return;
    try {
      await window.api.deleteCommande(id);
      showToast('Commande supprimée', 'success');
      chargerHistorique();
      chargerDashboard();
    } catch (err) {
      showToast('Erreur : ' + err.message, 'error');
    }
  });
}

async function marquerTermine(id) {
  const commande = await window.api.getCommande(id);
  if (!commande) return;
  commande.statut = 'termine';
  await window.api.updateCommande(id, commande);
  showToast('Commande marquée comme terminée !', 'success');
  chargerHistorique();
  chargerDashboard();
}

// --- Tailleurs ---
async function chargerTailleurs() {
  const tailleurs = await window.api.getTailleurs();
  const select = document.getElementById('tailleur_id');
  const currentVal = select.value;
  select.innerHTML = '<option value="">-- Sélectionner un tailleur --</option>';
  tailleurs.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.nom;
    select.appendChild(opt);
  });
  if (currentVal) select.value = currentVal;
}

async function chargerTailleursListe() {
  const tailleurs = await window.api.getTailleurs();
  const container = document.getElementById('tailleursTable');

  if (tailleurs.length === 0) {
    container.innerHTML = '<p class="empty-state">Aucun tailleur enregistré. Ajoutez-en un ci-dessus.</p>';
    return;
  }

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Nom</th>
          <th>Téléphone</th>
          <th>Date d'ajout</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${tailleurs.map(t => `
          <tr>
            <td><strong>${escapeHtml(t.nom)}</strong></td>
            <td>${escapeHtml(t.telephone || '-')}</td>
            <td>${formatDate(t.date_creation)}</td>
            <td>
              <div class="action-btns">
                <button class="btn-icon btn-delete" onclick="supprimerTailleur(${t.id})" title="Supprimer">🗑️</button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function ajouterTailleur() {
  const nom = document.getElementById('tailleur_nom').value.trim();
  const tel = document.getElementById('tailleur_tel').value.trim();

  if (!nom) {
    showToast('Veuillez entrer le nom du tailleur', 'error');
    return;
  }

  try {
    await window.api.addTailleur({ nom, telephone: tel });
    showToast('Tailleur ajouté avec succès !', 'success');
    document.getElementById('tailleur_nom').value = '';
    document.getElementById('tailleur_tel').value = '';
    chargerTailleursListe();
    chargerTailleurs();
  } catch (err) {
    showToast('Erreur : ' + err.message, 'error');
  }
}

async function supprimerTailleur(id) {
  verifierAccesSecurise(async () => {
    if (!confirm('Supprimer ce tailleur ?')) return;
    try {
      await window.api.deleteTailleur(id);
      showToast('Tailleur supprimé', 'success');
      chargerTailleursListe();
      chargerTailleurs();
    } catch (err) {
      showToast('Erreur : ' + err.message, 'error');
    }
  });
}

// --- Dashboard ---
async function chargerDashboard() {
  try {
    const stats = await window.api.getDashboardStats();

    document.getElementById('stat-terminees').textContent = stats.termineesAujourdhui;
    document.getElementById('stat-en-attente').textContent = stats.totalEnAttente;
    document.getElementById('stat-total-termine').textContent = stats.totalTermine;
    document.getElementById('stat-total').textContent = stats.totalCommandes;

    // Alertes retard
    const retardContainer = document.getElementById('alertesRetard');
    if (stats.enRetard.length > 0) {
      retardContainer.innerHTML = `
        <table>
          <thead>
            <tr><th>Client</th><th>Tailleur</th><th>Date RDV</th><th>Retard</th></tr>
          </thead>
          <tbody>
            ${stats.enRetard.map(c => {
        const jours = Math.ceil((new Date() - new Date(c.date_rdv)) / 86400000);
        return `<tr>
                <td><strong>${escapeHtml(c.client_nom)}</strong></td>
                <td>${escapeHtml(c.tailleur_nom || '-')}</td>
                <td>${formatDate(c.date_rdv)}</td>
                <td><span class="badge badge-retard">${jours} jour(s)</span></td>
              </tr>`;
      }).join('')}
          </tbody>
        </table>
      `;
    } else {
      retardContainer.innerHTML = '<p class="empty-state">Aucune commande en retard 🎉</p>';
    }

    // À livrer bientôt
    const livraisonContainer = document.getElementById('alertesLivraison');
    if (stats.aLivrerBientot.length > 0) {
      livraisonContainer.innerHTML = `
        <table>
          <thead>
            <tr><th>Client</th><th>Tailleur</th><th>Date RDV</th><th>Tissu</th></tr>
          </thead>
          <tbody>
            ${stats.aLivrerBientot.map(c => `
              <tr>
                <td><strong>${escapeHtml(c.client_nom)}</strong></td>
                <td>${escapeHtml(c.tailleur_nom || '-')}</td>
                <td>${formatDate(c.date_rdv)}</td>
                <td>${escapeHtml(c.type_tissu || '-')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else {
      livraisonContainer.innerHTML = '<p class="empty-state">Aucune livraison prévue dans les 3 prochains jours</p>';
    }

    // Suivi tailleurs
    const tailleursContainer = document.getElementById('suiviTailleurs');
    if (stats.suiviTailleurs.length > 0) {
      tailleursContainer.innerHTML = `
        <table>
          <thead>
            <tr><th>Tailleur</th><th>Total Tâches</th><th>Terminées</th><th>En Attente</th></tr>
          </thead>
          <tbody>
            ${stats.suiviTailleurs.map(t => `
              <tr onclick="voirDetailsTailleur(${t.id}, '${escapeHtml(t.nom)}')" style="cursor: pointer;" title="Cliquer pour voir les détails">
                <td><strong>${escapeHtml(t.nom)}</strong></td>
                <td>${t.total_taches}</td>
                <td><span class="badge badge-termine">${t.terminees || 0}</span></td>
                <td><span class="badge badge-en_attente">${t.en_attente || 0}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else {
      tailleursContainer.innerHTML = '<p class="empty-state">Aucun tailleur enregistré</p>';
    }
  } catch (err) {
    console.error('Erreur dashboard:', err);
  }
}

async function voirDetailsTailleur(id, nom) {
  try {
    const commandes = await window.api.getTailleurCommandes(id);
    const modal = document.getElementById('tailleurDetailsModal');
    const title = document.getElementById('tailleurDetailsTitle');
    const stats = document.getElementById('tailleurDetailsStats');
    const body = document.getElementById('tailleurDetailsBody');

    title.textContent = `Détails du Travail : ${nom}`;

    const total = commandes.length;
    const terminees = commandes.filter(c => c.statut === 'termine').length;
    const enAttente = total - terminees;

    stats.innerHTML = `Total : <strong>${total}</strong> couture(s) | Terminées : <span style="color: #2db87e;">${terminees}</span> | En attente : <span style="color: #e8913a;">${enAttente}</span>`;

    if (commandes.length === 0) {
      body.innerHTML = '<tr><td colspan="5" class="empty-state">Aucune couture enregistrée pour ce tailleur.</td></tr>';
    } else {
      body.innerHTML = commandes.map(c => `
        <tr>
          <td>${formatDate(c.date_depot)}</td>
          <td><strong>${escapeHtml(c.client_nom)}</strong></td>
          <td>${escapeHtml(c.type_tissu || '-')}</td>
          <td>${formatMontant(c.prix_total)}</td>
          <td><span class="badge badge-${c.statut}">${c.statut === 'en_attente' ? 'En Attente' : 'Terminé'}</span></td>
        </tr>
      `).join('');
    }

    modal.classList.add('active');
  } catch (err) {
    showToast('Erreur lors du chargement des détails : ' + err.message, 'error');
  }
}

function fermerTailleurDetails() {
  document.getElementById('tailleurDetailsModal').classList.remove('active');
}

// --- Historique ---
async function chargerHistorique() {
  const statut = document.getElementById('filterStatut').value;
  const search = document.getElementById('filterSearch').value;
  const dateDebut = document.getElementById('filterDateDebut').value;
  const dateFin = document.getElementById('filterDateFin').value;
  const paiement = document.getElementById('filterPaiement').value;

  try {
    const commandes = await window.api.getCommandes({ statut, search, date_debut: dateDebut, date_fin: dateFin, paiement });
    const container = document.getElementById('historiqueTable');

    if (commandes.length === 0) {
      container.innerHTML = '<p class="empty-state">Aucune commande trouvée</p>';
      return;
    }

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>N°</th>
            <th>Client</th>
            <th>Téléphone</th>
            <th>Date Dépôt</th>
            <th>Tailleur</th>
            <th>Prix Total</th>
            <th>Avance</th>
            <th>Reste</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${commandes.map(c => `
            <tr>
              <td>#${c.id}</td>
              <td><strong>${escapeHtml(c.client_nom)}</strong></td>
              <td>${escapeHtml(c.client_telephone || '-')}</td>
              <td>${formatDate(c.date_depot)}</td>
              <td>${escapeHtml(c.tailleur_nom || '-')}</td>
              <td>${formatMontant(c.prix_total)}</td>
              <td>${formatMontant(c.avance)}</td>
              <td style="color: ${c.reste > 0 ? '#e8913a' : '#2db87e'}; font-weight: 700;">${formatMontant(c.reste)}</td>
              <td><span class="badge badge-${c.statut}">${c.statut === 'en_attente' ? 'En Attente' : 'Terminé'}</span></td>
              <td>
                <div class="action-btns">
                  <button class="btn-icon btn-recu" onclick="afficherRecu(${c.id})" title="Reçu">📑</button>
                  <button class="btn-icon btn-edit" onclick="modifierCommande(${c.id})" title="Modifier">✏️</button>
                  ${c.statut === 'en_attente' ? `<button class="btn-icon btn-termine" onclick="marquerTermine(${c.id})" title="Marquer terminé">✅</button>` : ''}
                  <button class="btn-icon btn-delete" onclick="supprimerCommande(${c.id})" title="Supprimer">🗑️</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (err) {
    console.error('Erreur historique:', err);
  }
}

function resetFilters() {
  document.getElementById('filterStatut').value = 'tous';
  document.getElementById('filterSearch').value = '';
  document.getElementById('filterDateDebut').value = '';
  document.getElementById('filterDateFin').value = '';
  document.getElementById('filterPaiement').value = 'tous';
  chargerHistorique();
}

// --- Solde / Recettes ---
let activeSoldePeriod = 'semaine'; // Track active period

async function chargerSolde(periode) {
  activeSoldePeriod = periode;
  try {
    const data = await window.api.getRecettes(periode);

    document.getElementById('solde-total-prix').textContent = formatMontant(data.totaux.total_prix);
    document.getElementById('solde-total-avance').textContent = formatMontant(data.totaux.total_avance);
    document.getElementById('solde-total-reste').textContent = formatMontant(data.totaux.total_reste);
    document.getElementById('solde-nb-commandes').textContent = data.totaux.nombre_commandes;

    const container = document.getElementById('recettesParJour');
    if (data.parJour.length > 0) {
      container.innerHTML = `
        <table>
          <thead>
            <tr><th>Date</th><th>Commandes</th><th>Total Facturé</th><th>Total Encaissé</th></tr>
          </thead>
          <tbody>
            ${data.parJour.map(j => `
              <tr>
                <td><strong>${formatDate(j.jour)}</strong></td>
                <td>${j.nombre_commandes}</td>
                <td>${formatMontant(j.total_prix)}</td>
                <td style="color: #2db87e; font-weight: 600;">${formatMontant(j.total_avance)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else {
      container.innerHTML = '<p class="empty-state">Aucune donnée pour cette période</p>';
    }
  } catch (err) {
    console.error('Erreur solde:', err);
  }
}

function changerPeriode(periode, btn) {
  document.querySelectorAll('.periode-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  chargerSolde(periode);
}

function filtrerSolde(metric) {
  naviguerVers('historique');

  // Reset other filters
  document.getElementById('filterStatut').value = 'tous';
  document.getElementById('filterSearch').value = '';

  // Set Date Range based on activeSoldePeriod
  const now = new Date();
  let startDate = '';
  let endDate = ''; // Optional, but good for clarity. Current SQL doesn't strictly need end date for "since X".

  if (activeSoldePeriod === 'semaine') {
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1);
    startDate = startOfWeek.toISOString().split('T')[0];
  } else if (activeSoldePeriod === 'mois') {
    startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  } else if (activeSoldePeriod === 'annee') {
    startDate = `${now.getFullYear()}-01-01`;
  }

  document.getElementById('filterDateDebut').value = startDate;
  document.getElementById('filterDateFin').value = ''; // Open ended or today

  // Set Payment Filter based on clicked card
  const paiementSelect = document.getElementById('filterPaiement');
  if (metric === 'reste') {
    paiementSelect.value = 'impaye';
  } else {
    paiementSelect.value = 'tous';
  }

  chargerHistorique();
}

// --- Reçu ---
async function afficherRecu(id) {
  const commande = await window.api.getCommande(id);
  if (!commande) return;

  const recuHTML = `
    <div class="recu-content-wrapper">
        <div class="recu-header">
            <div class="recu-header-main">
                <img src="../assets/logo.jpg" class="recu-logo-small">
                <div class="recu-header-text">
                    <h2>SARKIN WANKA</h2>
                    <p>HAUTE COUTURE & DESIGN</p>
                </div>
            </div>
            <div class="recu-certificat-badge">CERTIFICAT DE CONFECTION N° ${commande.id}</div>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
            <div class="recu-section">
                <h4>👤 Client</h4>
                <div class="recu-row"><span class="label">Nom</span><span class="value">${escapeHtml(commande.client_nom)}</span></div>
                <div class="recu-row"><span class="label">Téléphone</span><span class="value">${escapeHtml(commande.client_telephone || '-')}</span></div>
                <div class="recu-row"><span class="label">Dépôt</span><span class="value">${formatDate(commande.date_depot)}</span></div>
                ${commande.date_rdv ? `<div class="recu-row"><span class="label">Rendez-vous</span><span class="value">${formatDate(commande.date_rdv)}</span></div>` : ''}
            </div>
            
            <div class="recu-section">
                <h4>📏 Mesures</h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div class="recu-row"><span class="label">Cou</span><span class="value">${commande.cou || '-'}</span></div>
                    <div class="recu-row"><span class="label">Dos</span><span class="value">${commande.dos || '-'}</span></div>
                    <div class="recu-row"><span class="label">Bras</span><span class="value">${commande.bras || '-'}</span></div>
                    <div class="recu-row"><span class="label">Cuisse</span><span class="value">${commande.cuisse || '-'}</span></div>
                </div>
            </div>
        </div>
        
        <div class="recu-section">
            <h4>🧵 Tissu & Tailleur</h4>
            <div class="recu-row"><span class="label">Type de Tissu</span><span class="value">${escapeHtml(commande.type_tissu || '-')}</span></div>
            <div class="recu-row"><span class="label">Maître Tailleur</span><span class="value">${escapeHtml(commande.tailleur_nom || '-')}</span></div>
        </div>
        
        <div class="recu-section recu-total">
            <div class="recu-row">
                <span class="label">PRIX TOTAL LUXE</span>
                <span class="value">${formatMontant(commande.prix_total)}</span>
            </div>
            <div class="recu-row" style="border-bottom: 1px solid rgba(212,168,53,0.2);">
                <span class="label">ACOMPTE VERSÉ</span>
                <span class="value" style="color: #2db87e;">${formatMontant(commande.avance)}</span>
            </div>
            <div class="recu-row" style="margin-top: 10px;">
                <span class="label">SOLDE À RÉGLER</span>
                <span class="value" style="color: ${commande.reste > 0 ? 'var(--gold)' : '#2db87e'};">
                    ${commande.reste > 0 ? formatMontant(commande.reste) : 'RÉGLÉ'}
                </span>
            </div>
        </div>
        
        <div class="recu-footer">
            <p>L'excellence dans chaque point. Merci pour votre confiance.</p>
            <p style="margin-top: 10px; letter-spacing: 2px;">SARKIN WANKA Fashion Design</p>
        </div>
    </div>
    `;

  document.getElementById('recuContent').innerHTML = recuHTML;
  document.getElementById('recuModal').classList.add('active');
}

function fermerRecu() {
  document.getElementById('recuModal').classList.remove('active');
}

function imprimerRecu() {
  window.print();
}

// --- Sauvegarde ---
async function exporterBDD() {
  try {
    const result = await window.api.exportDatabase();
    const resultDiv = document.getElementById('backupResult');
    if (result.success) {
      resultDiv.className = 'backup-result success';
      resultDiv.textContent = `✅ Base de données exportée avec succès vers : ${result.path}`;
    } else {
      resultDiv.className = 'backup-result';
      resultDiv.textContent = 'Exportation annulée.';
    }
  } catch (err) {
    const resultDiv = document.getElementById('backupResult');
    resultDiv.className = 'backup-result error';
    resultDiv.textContent = '❌ Erreur lors de l\'exportation.';
  }
}

// --- Utilitaires ---
function formatMontant(montant) {
  if (!montant && montant !== 0) return '0 F';
  return new Intl.NumberFormat('fr-FR').format(montant) + ' F';
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) toast.remove();
  }, 3000);
}

// ==========================================
// SYSTÈME DE SÉCURITÉ PIN
// ==========================================
let pinCallback = null;
let currentSettings = null;

async function initPinSystem() {
  try {
    currentSettings = await window.api.getSettings();
    if (!currentSettings || !currentSettings.pin_hash) {
      document.getElementById('pinConfigModal').classList.add('active');
      initPinInputs('pinConfig');
    }
  } catch (err) {
    console.error('Erreur init PIN:', err);
  }
}

function initPinInputs(prefix) {
  const inputs = [];
  for (let i = 1; i <= 6; i++) {
    const input = document.getElementById(prefix + i);
    if (!input) continue;
    inputs.push(input);

    // Clear previous listeners to avoid duplicates if re-initialized
    const newInput = input.cloneNode(true);
    input.parentNode.replaceChild(newInput, input);

    newInput.addEventListener('input', (e) => {
      if (e.target.value.length === 1 && i < 6) {
        document.getElementById(prefix + (i + 1)).focus();
      }
    });

    newInput.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && e.target.value.length === 0 && i > 1) {
        document.getElementById(prefix + (i - 1)).focus();
      }
      if (e.key === 'Enter' && i === 6) {
        if (prefix === 'pinConfig') confirmerConfigPin();
        if (prefix === 'pinEntry') verifierPin();
      }
    });
  }
  document.getElementById(prefix + '1').focus();
}

async function confirmerConfigPin() {
  let pin = '';
  for (let i = 1; i <= 6; i++) {
    pin += document.getElementById('pinConfig' + i).value;
  }

  if (pin.length < 6) {
    showToast('Veuillez entrer un code à 6 chiffres', 'error');
    return;
  }

  try {
    await window.api.setPinHash(pin);
    showToast('Code PIN configuré avec succès !', 'success');
    document.getElementById('pinConfigModal').classList.remove('active');
    currentSettings = await window.api.getSettings();
  } catch (err) {
    showToast('Erreur config PIN: ' + err.message, 'error');
  }
}

function verifierAccesSecurise(callback) {
  pinCallback = callback;
  document.getElementById('pinEntryModal').classList.add('active');
  resetPinInputs('pinEntry');
  initPinInputs('pinEntry');
}

function fermerPinEntry() {
  document.getElementById('pinEntryModal').classList.remove('active');
  pinCallback = null;
}

function resetPinInputs(prefix) {
  for (let i = 1; i <= 6; i++) {
    document.getElementById(prefix + i).value = '';
  }
  const errorDiv = document.getElementById('pinError');
  if (errorDiv) errorDiv.style.display = 'none';
}

async function verifierPin() {
  let pin = '';
  for (let i = 1; i <= 6; i++) {
    pin += document.getElementById('pinEntry' + i).value;
  }

  if (currentSettings && currentSettings.pin_hash === pin) {
    document.getElementById('pinEntryModal').classList.remove('active');
    if (pinCallback) {
      pinCallback();
      pinCallback = null;
    }
  } else {
    document.getElementById('pinError').style.display = 'block';
    resetPinInputs('pinEntry');
    document.getElementById('pinEntry1').focus();
  }
}

function ouvrirResetPin() {
  document.getElementById('pinEntryModal').classList.remove('active');
  document.getElementById('pinResetModal').classList.add('active');
  document.getElementById('telReset').value = '';
  document.getElementById('resetError').style.display = 'none';
  document.getElementById('telReset').focus();
}

function fermerResetPin() {
  document.getElementById('pinResetModal').classList.remove('active');
}

async function verifierTelReset() {
  const tel = document.getElementById('telReset').value.trim();
  try {
    const success = await window.api.verifyTelephone(tel);
    if (success) {
      showToast('Numéro vérifié. Redéfinissez votre PIN.', 'success');
      document.getElementById('pinResetModal').classList.remove('active');
      document.getElementById('pinConfigModal').classList.add('active');
      resetPinInputs('pinConfig');
      initPinInputs('pinConfig');
    } else {
      document.getElementById('resetError').style.display = 'block';
    }
  } catch (err) {
    showToast('Erreur vérification: ' + err.message, 'error');
  }
}

// --- Filtrage depuis le Dashboard ---
function filtrerDashboard(filtre) {
  naviguerVers('historique');
  const statusSelect = document.getElementById('filterStatut');
  const searchInput = document.getElementById('filterSearch');

  // Reset search
  searchInput.value = '';

  if (filtre === 'aujourdhui') {
    statusSelect.value = 'termine';
    // Note: On pourrait aussi filtrer par date du jour ici si chargerHistorique le permet
    // Pour l'instant on simule le clic sur le statut
  } else if (filtre === 'en_attente') {
    statusSelect.value = 'en_attente';
  } else if (filtre === 'termine') {
    statusSelect.value = 'termine';
  } else {
    statusSelect.value = 'tous';
  }

  chargerHistorique();
}

// ======== AUTO-REMPLISSAGE MESURES & NOM ========
async function rechercherAnciennesMesures() {
  const telephoneInput = document.getElementById('client_telephone');
  const telephone = telephoneInput.value.trim();
  if (!telephone || telephone.length < 5) return;

  // On ne recherche que si c'est une nouvelle commande (pas en mode édition)
  if (currentCommandeId) return;

  try {
    const ancienneCommande = await window.api.getLastCommandeByPhone(telephone);

    if (ancienneCommande) {
      // 1. Gérer le NOM
      const nomInput = document.getElementById('client_nom');
      if (nomInput && !nomInput.value) {
        nomInput.value = ancienneCommande.client_nom;
        nomInput.style.borderColor = 'var(--gold)';
        setTimeout(() => nomInput.style.borderColor = '', 2000);
      }

      // 2. Gérer les MESURES
      const mesures = [
        'cou', 'dos', 'bras', 'cuisse',
        'longueur_chemise', 'poitrine',
        'longueur_pantalon', 'ceinture'
      ];

      mesures.forEach(m => {
        const input = document.getElementById(m);
        if (input && ancienneCommande[m]) {
          input.value = ancienneCommande[m];
          // Petit effet visuel doré
          input.style.borderColor = 'var(--gold)';
          setTimeout(() => input.style.borderColor = '', 2000);
        }
      });

      showToast("✅ Client reconnu : Mesures récupérées !");
    }
  } catch (error) {
    console.error("Erreur lors de la recherche des mesures:", error);
  }
}

// ======== AUTOCOMPLETE CLIENT ========
async function gérerAutocomplete(type) {
  const input = document.getElementById(type === 'nom' ? 'client_nom' : 'client_telephone');
  const divSugg = document.getElementById(type === 'nom' ? 'suggestions_nom' : 'suggestions_telephone');
  const query = input.value.trim();

  // Cacher les autres suggestions
  document.querySelectorAll('.autocomplete-suggestions').forEach(el => {
    if (el !== divSugg) el.style.display = 'none';
  });

  if (query.length < 2) {
    divSugg.style.display = 'none';
    return;
  }

  try {
    const clients = await window.api.chercherClients(query);

    if (clients && clients.length > 0) {
      divSugg.innerHTML = clients.map(c => `
        <div class="suggestion-item" onclick="selectionnerSuggestion('${c.client_nom}', '${c.client_telephone}')">
          <div class="sugg-name">${escapeHtml(c.client_nom)}</div>
          <div class="sugg-phone">${escapeHtml(c.client_telephone || '')}</div>
        </div>
      `).join('');
      divSugg.style.display = 'block';
    } else {
      divSugg.style.display = 'none';
    }
  } catch (error) {
    console.error("Erreur autocomplete:", error);
  }
}

function selectionnerSuggestion(nom, telephone) {
  document.getElementById('client_nom').value = nom;
  document.getElementById('client_telephone').value = telephone;
  document.querySelectorAll('.autocomplete-suggestions').forEach(el => el.style.display = 'none');

  // Lancer la récupération des mesures
  rechercherAnciennesMesures();
}
