/**
 * BONNES ADRESSES – programme de la liste commune (Google Sheets)
 * À coller dans : Google Sheets > Extensions > Apps Script
 * Puis : lancer « installer » une fois, et Déployer > Nouveau déploiement > Application Web.
 */

// Code secret pour le mode administrateur de l'appli (modifier/supprimer toutes les fiches).
// Remplacez-le par le code de votre choix, et gardez-le pour vous.
const CODE_ADMIN = 'A-CHANGER';

const FEUILLE = 'Adresses';
const COLONNES = ['ID','CATEGORIE','VILLE','NOM','TELEPHONE','SPECIALITE','CONSEILLE PAR','REMARQUE','LATITUDE','LONGITUDE','AUTEUR','MISE A JOUR'];
const C = {id:0,cat:1,ville:2,nom:3,tel:4,spec:5,par:6,note:7,lat:8,lon:9,auteur:10,maj:11};

// Liste d'origine (tableau base_app_bonnes_adresses), copiée dans la feuille à l'installation
const LISTE_ORIGINE = [["b01", "RESTAURANT", "MONPELLIER", "FILIKA", "09 85 07 29 12", "CUISINE GRECO TURQUE", "GERALD", 43.605682, 3.874878], ["b02", "RESTAURANT", "MONTLUCON", "IGUANE", "04 70 07 34 64", "TEX MEX", "GERALD", 46.340197, 2.604972], ["b03", "RESTAURANT", "AIGUES MORTES", "LE BISTROT DES PECHEURS", "04 66 88 24 31", "POISSON FRUITS DE MER", "DOMINIQUE", 43.570889, 4.19252], ["b04", "RESTAURANT", "NIMES", "Bar Tabacs des Fleurs", "04 66 67 39 16", "BRASSERIE", "PHILIPPE", 43.832633, 4.365707], ["b05", "RESTAURANT", "LYON", "LE COQ ET LA MULE", "09 52 78 36 51", "RESTAURANT ESPAGNOL", "PHILIPPE", 45.75676, 4.867007], ["b06", "RESTAURANT", "GRENOBLE", "Restaurant Tchoutchoura", "04 38 86 28 60", "spécialités bulgares et des Balkans", "JEREMIE", 45.188578, 5.718171], ["b07", "RESTAURANT", "VALENCE", "Chez Gayane", "06 64 09 63 66", "RESTAURANT ARMENIEN", "JEREMIE", 44.922094, 4.89082], ["b08", "RESTAURANT", "VALENCE", "Restaurant Le Cèdre", "04 75 56 57 76", "Restaurant libanais", "JEREMIE", 44.935128, 4.893482], ["b09", "RESTAURANT", "VIENNE", "Le plateau de mezzé", "07 69 14 33 65", "Restaurant libanais", "JEREMIE", 45.52721, 4.874764], ["b10", "RESTAURANT", "CLERMONT FERRAND", "La Tente Berbère", "04 73 90 42 42", "Restaurant marocain", "JEREMIE", 45.781915, 3.095025], ["b11", "RESTAURANT", "BESANCON", "La Petite Adresse", "03 81 82 35 09", "Restaurant français", "JEREMIE", 47.238983, 6.020098], ["b12", "RESTAURANT", "AVIGNON", "Le Vintage", "04 86 65 48 54", "Cuisine française moderne", "JEREMIE", 43.947933, 4.806638], ["b13", "RESTAURANT", "MARSEILLE", "Ashourya", "04 91 07 41 91", "Restaurant syrien", "JEREMIE", 43.301678, 5.387503], ["b14", "RESTAURANT", "MARSEILLE", "Le Petit Pondichery", "04 91 08 25 37", "Restaurant Indien", "JEREMIE", 43.303043, 5.39599], ["b15", "RESTAURANT", "MARSEILLE", "La Marche à Suivre", "04 91 48 16 44", "viande", "JEREMIE", 43.295198, 5.383861], ["b16", "RESTAURANT", "NICE", "Le Tchitchou", "09 83 32 15 30", "", "JEREMIE", 43.701649, 7.26285], ["b17", "RESTAURANT", "LYON", "Chez Micheline", "04 78 92 82 87", "BRASSERIE", "JEREMIE", 45.750522, 4.828671], ["b18", "RESTAURANT", "Aix-les-Bains", "Restaurant Le Rouet", "04 79 61 00 87", "CUISINE SAVOYARDE", "JEREMIE", 45.686995, 5.910047], ["b19", "RESTAURANT", "DIJON", "MY THAI", "03 45 08 10 26", "Restaurant thaï", "JEREMIE", 47.323577, 5.030685], ["b20", "RESTAURANT", "Saint-Étienne", "Taverne de Maître Kanter", "", "plats alsaciens", "", 45.442797, 4.398628], ["b21", "RESTAURANT", "Saint-Étienne", "la loco", "04 77 38 67 54", "menu traditionnel à base de produits du terroir", "JEREMIE", 45.442403, 4.398506], ["b22", "RESTAURANT", "CHAMOUSSET", "LA TABLE D'AURÉ", "04 79 36 42 06", "GASTRONOMIQUE", "JEAN MARC", 45.557224, 6.206094], ["b23", "RESTAURANT", "Neussargues en Pinatelle", "Chez Betty", "04 71 20 52 05", "traditionel", "LAURENT ET ERIC", 45.126275, 2.974908], ["b24", "RESTAURANT", "CANNES", "Côté Jardin by Christophe Ferré", "04 93 38 60 28", "Plats de brasserie d'inspiration méditerranéenne", "JEREMIE", 43.557029, 7.014725], ["b25", "RESTAURANT", "LYON", "LE 12/14", "04 72 34 10 30", "Plats variés", "", 45.758192, 4.865052], ["b26", "RESTAURANT", "SAILLAGOUSE", "CHEZ PLANES", "04 68 04 72 08", "cuisine raffinée aux influences Catalanes", "MICHEL", 42.460034, 2.038871], ["b27", "RESTAURANT", "AURILLAC", "CHEZ NONO", "04 71 62 58 55", "BRASSERIE", "DOMINIQUE", 44.928291, 2.445551], ["b28", "RESTAURANT", "MONTPELLIER", "GAZETTE CAFE", "04 67 59 07 59", "BRASSERIE", "DOMINIQUE", 43.607251, 3.877696], ["b29", "RESTAURANT", "MONTCHANIN", "LE P0ASSE TEMPS", "03 85 67 89 78", "PIZZERIA", "JEAN MARC", 46.737721, 4.477383], ["b30", "RESTAURANT", "BEZIER", "JPETTO", "04 67 93 33 10", "PIZZERIA", "JEAN LUC", 43.336614, 3.219968], ["b31", "RESTAURANT", "DIJON", "L EPICERIE", "03 80 30 70 69", "VIANDE", "FABRICE", 47.319017, 5.035606], ["b32", "RESTAURANT", "PERRIGNY SUR LOIRE", "LES BONS VIVANTS", "03 85 84 97 27", "Spécialités traditionnelles françaises", "JEAN MARC", 46.538881, 3.837535], ["b33", "RESTAURANT", "PERPIGNAN", "LE TIRE BOUCHON", "04 68 34 31 91", "CASSOULET", "GERALD", 42.69672, 2.881973], ["b34", "RESTAURANT", "GRENOBLE", "LA TABLE DE GORDES", "04 80 38 18 85", "Cuisine moderne aux ingrédients locaux", "PATRICK", 45.192019, 5.727554], ["b35", "RESTAURANT", "NARBONNE", "EN FACE", "04 68 75 16 17", "tradItionel", "ARNAUD", 43.182663, 3.005781], ["b36", "RESTAURANT", "CHAMBERY", "LE SAVOYARD", "04 79 33 36 55", "Cuisine Savoyarde", "PATRICK", 45.56319, 5.921224], ["b37", "RESTAURANT", "VILLEFRANCHE DE CONFLENT", "LE RELAIS DE VILLEFRANCHE", "04 68 96 31 63", "PRESENTER PASS CARMILLON", "PEV", 42.587196, 2.366994], ["b38", "RESTAURANT", "Bellefontaine", "la Chaumiere", "", "Jurassien", "Dominique", 46.557996, 6.064831]];

/** À lancer une seule fois depuis l'éditeur (bouton Exécuter) : crée et remplit la feuille. */
function installer() {
  const sh = feuille_();
  SpreadsheetApp.getActiveSpreadsheet().toast('Feuille « ' + FEUILLE + ' » prête : ' + (sh.getLastRow() - 1) + ' adresses.');
}

function feuille_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(FEUILLE);
  if (!sh) sh = ss.insertSheet(FEUILLE);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, COLONNES.length).setValues([COLONNES]).setFontWeight('bold').setBackground('#f1e4e3');
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('@');
    sh.getRange('E:E').setNumberFormat('@');
    const maintenant = new Date();
    // colonnes : ID, CATEGORIE, VILLE, NOM, TELEPHONE, SPECIALITE, CONSEILLE PAR, (REMARQUE vide), LATITUDE, LONGITUDE, (AUTEUR vide), MISE A JOUR
    const lignes = LISTE_ORIGINE.map(r => r.slice(0, 7).concat(['', r[7], r[8], '', maintenant]));
    if (lignes.length) sh.getRange(2, 1, lignes.length, COLONNES.length).setValues(lignes);
    sh.autoResizeColumns(1, COLONNES.length);
    sh.hideColumns(C.auteur + 1);
  }
  return sh;
}

function sortie_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function num_(v) { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
function texte_(v, max) {
  let s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;   // empêche les formules
  return s;
}
function estAdmin_(code) { return !!code && CODE_ADMIN !== 'A-CHANGER' && String(code) === CODE_ADMIN; }
function versFiche_(r, me) {
  const s = v => String(v == null ? '' : v).replace(/^'/, '');
  return {
    id: String(r[C.id]), cat: String(r[C.cat] || 'RESTAURANT').toUpperCase().indexOf('HOT') === 0 ? 'HOTEL' : 'RESTAURANT',
    ville: s(r[C.ville]), nom: s(r[C.nom]), tel: s(r[C.tel]),
    spec: s(r[C.spec]), par: s(r[C.par]), note: s(r[C.note]),
    lat: num_(r[C.lat]), lon: num_(r[C.lon]),
    mine: !!me && String(r[C.auteur]) === String(me)
  };
}

/** Lecture de la liste : ?action=list&me=...&admin=... */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    const sh = feuille_();
    const n = sh.getLastRow() - 1;
    const data = n > 0 ? sh.getRange(2, 1, n, COLONNES.length).getValues() : [];
    // donne un identifiant aux lignes ajoutées à la main dans la feuille
    data.forEach((r, i) => {
      if (!String(r[C.id]).trim() && String(r[C.nom]).trim()) {
        r[C.id] = 'm' + Utilities.getUuid().slice(0, 8);
        sh.getRange(i + 2, C.id + 1).setValue(r[C.id]);
      }
    });
    const items = data.filter(r => String(r[C.nom]).trim()).map(r => versFiche_(r, p.me))
                      .filter(f => f.lat !== null && f.lon !== null);
    return sortie_({ ok: true, items: items, admin: estAdmin_(p.admin) });
  } catch (err) {
    return sortie_({ ok: false, err: String(err) });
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
    const sh = feuille_();
    const n = sh.getLastRow() - 1;
    const ids = n > 0 ? sh.getRange(2, C.id + 1, n, 1).getValues().map(r => String(r[0])) : [];
    const auteurs = n > 0 ? sh.getRange(2, C.auteur + 1, n, 1).getValues().map(r => String(r[0])) : [];

    if (q.action === 'add' || q.action === 'update') {
      const it = q.item || {};
      const lat = num_(it.lat), lon = num_(it.lon);
      if (!texte_(it.nom) || !texte_(it.ville) || lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180)
        return sortie_({ ok: false, err: 'Fiche incomplète (nom, ville et emplacement obligatoires).' });
      const cat = String(it.cat).toUpperCase() === 'HOTEL' ? 'HOTEL' : 'RESTAURANT';
      if (q.action === 'add') {
        if (!me) return sortie_({ ok: false, err: 'Appareil non identifié.' });
        const id = 'u' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
        const ligne = [id, cat, texte_(it.ville, 100), texte_(it.nom, 150), texte_(it.tel, 40), texte_(it.spec, 200),
                       texte_(it.par, 100), texte_(it.note, 500), lat, lon, me, new Date()];
        sh.getRange(sh.getLastRow() + 1, 1, 1, COLONNES.length).setValues([ligne]);
        return sortie_({ ok: true, item: versFiche_(ligne, me) });
      }
      const k = ids.indexOf(String(q.id));
      if (k < 0) return sortie_({ ok: false, err: "Cette fiche n'existe plus." });
      if (!admin && !(me && auteurs[k] === me)) return sortie_({ ok: false, err: 'Seul le créateur de la fiche peut la modifier.' });
      const row = k + 2;
      const valeurs = [cat, texte_(it.ville, 100), texte_(it.nom, 150), texte_(it.tel, 40), texte_(it.spec, 200),
                       texte_(it.par, 100), texte_(it.note, 500), lat, lon];
      sh.getRange(row, C.cat + 1, 1, valeurs.length).setValues([valeurs]);
      sh.getRange(row, C.maj + 1).setValue(new Date());
      return sortie_({ ok: true, item: versFiche_(sh.getRange(row, 1, 1, COLONNES.length).getValues()[0], me) });
    }

    if (q.action === 'delete') {
      const k = ids.indexOf(String(q.id));
      if (k < 0) return sortie_({ ok: true });
      if (!admin && !(me && auteurs[k] === me)) return sortie_({ ok: false, err: 'Seul le créateur de la fiche peut la supprimer.' });
      sh.deleteRow(k + 2);
      return sortie_({ ok: true });
    }
    return sortie_({ ok: false, err: 'Action inconnue.' });
  } catch (err) {
    return sortie_({ ok: false, err: String(err) });
  } finally {
    lock.releaseLock();
  }
}
