/**
 * BONNES ADRESSES – programme de la liste commune
 * Travaille dans l'onglet « Tableau1 » du Google Sheets « base app bonnes adresses ».
 * À coller dans : Google Sheets > Extensions > Apps Script
 * Puis : lancer « installer » une fois, et Déployer > Nouveau déploiement > Application Web.
 */

// Code secret pour le mode administrateur de l'appli (modifier/supprimer toutes les fiches).
// Remplacez-le par le code de votre choix, et gardez-le pour vous.
const CODE_ADMIN = 'A-CHANGER';

// Code d'invitation à donner à vos amis : nécessaire pour ajouter des fiches.
// Sans ce code, on peut seulement consulter la carte. Remplacez-le par le code de votre choix.
const CODE_INVITATION = 'INVITATION-A-CHANGER';

const FEUILLE = 'Tableau1';
// Colonnes utilisées (repérées par leur titre en ligne 1 ; celles qui manquent sont ajoutées à droite)
const TITRES = { id:'ID', adr:'adresse', cat:'CATEGORIE', ville:'VILLE', nom:'NOM', tel:'TELEPHONE',
                 spec:'SPECIALITE', par:'CONSEILLE PAR', gps:'GPS', note:'REMARQUE', auteur:'AUTEUR', maj:'MISE A JOUR' };

/** À lancer une seule fois depuis l'éditeur (bouton Exécuter) : prépare le tableau. */
function installer() {
  const t = tableau_();
  completerGps_(t);
  SpreadsheetApp.getActiveSpreadsheet().toast('Tableau prêt : ' + (t.sh.getLastRow() - 1) + ' lignes.');
}

function norm_(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase(); }

/** Ouvre l'onglet et trouve (ou crée) chaque colonne. Renvoie { sh, col:{cle:numeroDeColonne} } */
function tableau_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(FEUILLE);
  if (!sh) throw new Error("Onglet « " + FEUILLE + " » introuvable.");
  let titres = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
  const col = {};
  Object.keys(TITRES).forEach(k => {
    let i = titres.findIndex(x => norm_(x) === norm_(TITRES[k]));
    if (i < 0) {
      i = titres.length;
      sh.getRange(1, i + 1).setValue(TITRES[k]).setFontWeight('bold');
      titres.push(TITRES[k]);
      if (k === 'auteur') sh.hideColumns(i + 1);
    }
    col[k] = i + 1;
  });
  return { sh: sh, col: col, nb: titres.length };
}

function lignes_(t) {
  const n = t.sh.getLastRow() - 1;
  return n > 0 ? t.sh.getRange(2, 1, n, t.nb).getValues() : [];
}
function val_(t, r, k) { return r[t.col[k] - 1]; }
function num_(v) { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
function gps_(v) {
  const m = String(v).match(/(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  const lat = num_(m[1]), lon = num_(m[2]);
  return (lat !== null && lon !== null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) ? { lat: lat, lon: lon } : null;
}
function texte_(v, max) {
  let s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;   // empêche les formules
  return s;
}
function estMembre_(code) { return !!code && CODE_INVITATION !== 'INVITATION-A-CHANGER' && String(code).trim().toLowerCase() === CODE_INVITATION.toLowerCase(); }
function estAdmin_(code) { return !!code && CODE_ADMIN !== 'A-CHANGER' && String(code) === CODE_ADMIN; }
function nouvelId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 8); }
function sortie_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Donne un ID et des coordonnées GPS aux lignes saisies à la main (adresse seule, ou GPS = adresse). */
function completerGps_(t) {
  const data = lignes_(t);
  data.forEach((r, i) => {
    const row = i + 2;
    if (!String(val_(t, r, 'nom')).trim()) return;
    if (!String(val_(t, r, 'id')).trim()) t.sh.getRange(row, t.col.id).setValue(nouvelId_());
    if (!gps_(val_(t, r, 'gps'))) {
      const texte = String(val_(t, r, 'adr')).trim() || String(val_(t, r, 'gps')).trim() ||
                    (String(val_(t, r, 'nom')) + ', ' + String(val_(t, r, 'ville')));
      try {
        const res = Maps.newGeocoder().setRegion('fr').setLanguage('fr').geocode(texte);
        if (res.status === 'OK' && res.results.length) {
          const g = res.results[0].geometry.location;
          if (!String(val_(t, r, 'adr')).trim() && String(val_(t, r, 'gps')).trim()) t.sh.getRange(row, t.col.adr).setValue(texte);
          t.sh.getRange(row, t.col.gps).setValue(g.lat.toFixed(6) + ', ' + g.lng.toFixed(6));
        }
      } catch (e) {}
    }
  });
}

function versFiche_(t, r, me) {
  const s = k => String(val_(t, r, k) == null ? '' : val_(t, r, k)).replace(/^'/, '').trim();
  const p = gps_(val_(t, r, 'gps'));
  return {
    id: s('id'), cat: norm_(s('cat')).indexOf('HOT') === 0 ? 'HOTEL' : 'RESTAURANT',
    ville: s('ville'), nom: s('nom'), tel: s('tel'), spec: s('spec'), par: s('par'),
    note: s('note'), adr: s('adr'), lat: p ? p.lat : null, lon: p ? p.lon : null,
    mine: !!me && s('auteur') === String(me)
  };
}

/** Lecture de la liste : ?action=list&me=...&admin=... */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    const t = tableau_();
    // complète les lignes ajoutées à la main (au plus une fois toutes les 10 minutes)
    const cache = CacheService.getScriptCache();
    if (!cache.get('complet')) { completerGps_(t); cache.put('complet', '1', 600); }
    const items = lignes_(t).filter(r => String(val_(t, r, 'nom')).trim())
      .map(r => versFiche_(t, r, p.me)).filter(f => f.lat !== null);
    const admin = estAdmin_(p.admin);
    return sortie_({ ok: true, items: items, admin: admin, membre: admin || estMembre_(p.invit) });
  } catch (err) {
    return sortie_({ ok: false, err: String(err.message || err) });
  }
}

/** Écriture : corps JSON { action: add|update|delete, me, admin, item, id } */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const q = JSON.parse(e.postData.contents);
    const me = texte_(q.me, 80);
    const admin = estAdmin_(q.admin);
    if (!admin && !estMembre_(q.invit))
      return sortie_({ ok: false, code: 'invit', err: "Il faut le code d'invitation pour ajouter ou modifier des fiches." });
    const t = tableau_();
    const data = lignes_(t);
    const k = q.id == null ? -1 : data.findIndex(r => String(val_(t, r, 'id')) === String(q.id));
    const autorise = k >= 0 && (admin || (me && String(val_(t, data[k], 'auteur')) === me));

    if (q.action === 'add' || q.action === 'update') {
      const it = q.item || {};
      const lat = num_(it.lat), lon = num_(it.lon);
      if (!texte_(it.nom) || !texte_(it.ville) || lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180)
        return sortie_({ ok: false, err: 'Fiche incomplète (nom, ville et emplacement obligatoires).' });
      let row;
      if (q.action === 'add') {
        if (!me) return sortie_({ ok: false, err: 'Appareil non identifié.' });
        row = t.sh.getLastRow() + 1;
        t.sh.getRange(row, t.col.id).setValue(nouvelId_());
        t.sh.getRange(row, t.col.auteur).setValue(me);
      } else {
        if (k < 0) return sortie_({ ok: false, err: "Cette fiche n'existe plus." });
        if (!autorise) return sortie_({ ok: false, err: 'Seul le créateur de la fiche peut la modifier.' });
        row = k + 2;
      }
      const v = { cat: String(it.cat).toUpperCase() === 'HOTEL' ? 'HOTEL' : 'RESTAURANT',
        ville: texte_(it.ville, 100), nom: texte_(it.nom, 150), tel: texte_(it.tel, 40), spec: texte_(it.spec, 200),
        par: texte_(it.par, 100), note: texte_(it.note, 500), adr: texte_(it.adr, 200),
        gps: lat.toFixed(6) + ', ' + lon.toFixed(6), maj: new Date() };
      t.sh.getRange(row, t.col.tel).setNumberFormat('@');
      Object.keys(v).forEach(c => t.sh.getRange(row, t.col[c]).setValue(v[c]));
      const ligne = t.sh.getRange(row, 1, 1, t.nb).getValues()[0];
      return sortie_({ ok: true, item: versFiche_(t, ligne, me) });
    }

    if (q.action === 'delete') {
      if (k < 0) return sortie_({ ok: true });
      if (!autorise) return sortie_({ ok: false, err: 'Seul le créateur de la fiche peut la supprimer.' });
      t.sh.deleteRow(k + 2);
      return sortie_({ ok: true });
    }
    return sortie_({ ok: false, err: 'Action inconnue.' });
  } catch (err) {
    return sortie_({ ok: false, err: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}
