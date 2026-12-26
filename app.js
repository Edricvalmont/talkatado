'use strict';
/* Talkatado : aucune inscription, la progression reste dans le navigateur de l'élève. */

const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const melange = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEUIL = 2 / 3; // part de bonnes réponses, au premier essai, pour réussir une leçon

/* ---------- Progression ---------- */
const CLE = 'talkatado-2'; // 2 : nouveau parcours en 24 leçons
const vierge = () => ({ v: 1, lecons: {}, mots: {}, trad: null, clavier: null, muet: false, dates: {}, rang: 0 });
let memoire = vierge();
try { const lu = JSON.parse(localStorage.getItem(CLE)); if (lu && lu.v === 1 && lu.lecons && typeof lu.lecons === 'object') memoire = { ...memoire, ...lu }; for (const k of ['mots', 'dates']) if (!memoire[k] || typeof memoire[k] !== 'object') memoire[k] = {};
  // les premiers élèves gardent le rang obtenu quand le parcours comptait 24 leçons
  if (lu && lu.v === 1 && lu.rang === undefined) memoire.rang = [1, 4, 8, 16, 24].filter((x) => Object.values(memoire.lecons).filter((y) => y.reussie).length >= x).length; } catch (e) { /* stockage indisponible */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch (e) { /* on continue sans enregistrer */ } };
const reussie = (l) => !!(memoire.lecons[l.id] && memoire.lecons[l.id].reussie);
const nbReussies = () => LECONS.filter(reussie).length;
const ouverte = (l) => { const i = LECONS.indexOf(l); return i === 0 || reussie(l) || reussie(LECONS[i - 1]); };
const prochaine = () => LECONS.find((l) => !reussie(l));
const rangDe = (n) => RANGS.reduce((r, x, i) => (n >= x.des ? i : r), 0);
const rang = () => Math.max(memoire.rang || 0, rangDe(nbReussies())); // un rang obtenu ne se perd pas
const humeur = () => Math.floor(rang() / 2);
// Traduction affichée d'office jusqu'au rang d'Élève, puis à la demande, sauf choix de l'élève
const tradOuverte = () => (memoire.trad === null ? rang() < 2 : memoire.trad);
// Réponses écrites : 0 jamais, puis de plus en plus. Dès le rang d'Élève, sauf choix de l'élève dans « Votre rang »
const PLUME = 2;
const ecriture = () => (memoire.clavier === false ? 0 : Math.max(memoire.clavier ? 1 : 0, rang() - PLUME + 1));
const dis = (d) => { const r = RANGS[rang()]; return [d[0].replace('{elf}', r.elf.toLowerCase()).replace('{Elf}', r.elf), d[1].replace('{fr}', r.fr.toLowerCase()).replace('{Fr}', r.fr), d[2]].map((t) => t && t.replace('{nom}', nom)); };
// Pioche : chaque réplique passe une fois avant qu'une autre revienne, et jamais deux fois de suite la même
const sacs = new Map();
function pioche(nom, garde = () => true) {
  const t = DIT[nom], liste = Array.isArray(t[0][0]) ? t[humeur()] : t, cle = nom + humeur(); let sac = sacs.get(cle);
  if (!sac) sacs.set(cle, sac = { reste: [], derniere: null });
  const neuve = (x) => garde(x) && x !== sac.derniere;
  let i = sac.reste.findIndex(neuve);
  if (i < 0) { const neuf = melange(liste.filter((x) => !sac.reste.includes(x))); if (neuf.length > 1 && neuf[0] === sac.derniere) neuf.push(neuf.shift()); sac.reste.push(...neuf); i = sac.reste.findIndex(neuve); if (i < 0) i = sac.reste.findIndex(garde); }
  return (sac.derniere = sac.reste.splice(Math.max(i, 0), 1)[0]);
}
/* Le nom de l'élève et les provinces tirées au sort prennent leur place dans les leçons */
const MODELE = LECONS.map((l) => l.mots);
const nomPropre = (t) => { const n = t.replace(/[,;.!?«»{}<>]/g, '').trim().replace(/\s+/g, '\u00a0').slice(0, 24); return n.charAt(0).toUpperCase() + n.slice(1); };
const nom = () => (typeof memoire.nom === 'string' && nomPropre(memoire.nom)) || 'Nelleas';
const cles = new WeakMap(); // chaque mot garde sa clé d'origine, même quand le nom ou la province change
function habiller() {
  const [a, b] = melange(LIEUX), v = { nom: nom(), lieu: a[0], province: a[1], de: a[2], en: a[3], lieu2: b[0], province2: b[1], de2: b[2], en2: b[3] }, mettre = (t) => (Array.isArray(t) ? t.map(mettre) : t.replace(/\{(\w+)\}/g, (x, k) => v[k] || x));
  LECONS.forEach((l, i) => { l.mots = MODELE[i].map(mettre); l.mots.forEach((m, k) => cles.set(m, MODELE[i][k][0])); });
}
habiller();
const champNom = (bouton) => `<form class="nommer" novalidate><label for="nom">Votre nom</label><div><input id="nom" type="text" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" value="${memoire.nom ? esc(nom()) : ''}"><button type="submit" class="or">${bouton}</button></div></form>`;
const verrou = (l) => 'Réussissez d’abord « ' + LECONS[LECONS.indexOf(l) - 1].nom + ' »';

/* ---------- Mémoire des mots ----------
   Chaque mot appris avance de palier en palier : plus il est su, plus il revient tard. Une erreur le ramène au premier. */
const PALIERS = [1, 2, 4, 8, 16, 32]; // jours avant de revoir un mot, selon son palier
const SEANCE = 10; // mots par révision
const jour = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const fiche = (m) => { const f = memoire.mots[cles.get(m)]; return f && f.p >= 0 && Number.isFinite(f.j) ? f : { p: 0, j: 0 }; };
const appris = () => LECONS.filter(reussie).flatMap((l) => l.mots);
const aRevoir = () => appris().filter((m) => fiche(m).j <= jour());
const ranger = (m, p) => { p = Math.max(0, Math.min(PALIERS.length - 1, p)); memoire.mots[cles.get(m)] = { p, j: jour() + PALIERS[p] }; };
const pluriel = (n, un, des) => n + ' ' + (n > 1 ? des : un);
const boutonReviser = (c) => { const n = aRevoir().length; return n ? `<a class="${c}" href="#/revision">Réviser ${pluriel(Math.min(n, SEANCE), 'mot', 'mots')}</a>` : ''; };

/* ---------- Morceaux communs ---------- */
const objet = (n, c = '') => `<img class="${c || 'icone'}" src="images/accessoires/${n}.webp" alt="">`;
const image = (p) => 'images/emero/' + p + '.webp';
const entete = () => `<nav class="nav" aria-label="Navigation principale">
  <a class="logo" href="#/">${objet('embleme', 'embleme')}Talkatado</a>
  <div class="liens"><a href="#/lecons">${objet('icone_lecons')}Leçons</a><a href="#/carte">${objet('icone_carte')}<span>Carte<span class="long"> du ciel</span></span></a><a href="#/lexique">${objet('rang_2')}Lexique</a><a href="#/rang">${objet('icone_rang')}<span class="long">Votre rang : </span><b lang="x-ayleidoon">${RANGS[rang()].elf}</b></a></div></nav>`;
const boite = (d, suite = '') => `<section class="boite" aria-label="Emero"><p class="nom">Emero</p><div class="paroles"><p class="elf" lang="x-ayleidoon">${esc(d[0])}</p><p class="fr">${esc(d[1])}</p></div>${suite}</section>`;
const pied = () => `<footer class="pied"><div class="large"><div><p class="elf" lang="x-ayleidoon">Varla Cala</p><p>Que les étoiles vous guident.</p></div><div class="liens"><a href="#/lecons">Leçons</a><a href="#/carte">Carte du ciel</a><a href="#/lexique">Votre lexique</a><a href="#/rang">Votre rang</a></div><p class="credit">Musique : « A Single Drop of Magic », Borislav Slavov, bande originale de Divinity: Original Sin II, © Larian Studios. Site de fans, sans but commercial et sans lien avec Larian Studios.</p></div></footer>`;

/* ---------- Accueil ---------- */
let onglet = null;
function alveoles() {
  return `<p class="but">${esc(CHAPITRES[onglet].but)}</p><div class="rangee">${LECONS.filter((x) => x.ch === onglet).map((x) => {
    const ok = ouverte(x), fait = reussie(x), corps = `<span class="hexa vue"><img src="images/lecons/${x.image}.webp" alt=""><span class="voile"></span></span>${ok ? '' : objet('icone_cadenas', 'cadenas')}<span class="titre"><b>${esc(x.nom)}</b><small>${fait ? 'Réussie' : ok ? 'À faire' : 'Fermée'}</small></span>`;
    return ok ? `<a class="hexa${fait ? ' fait' : ''}" href="#/lecon/${x.id}">${corps}</a>` : `<div class="hexa ferme">${corps}</div>`;
  }).join('')}</div>`;
}
function accueil(cible) {
  const n = nbReussies(), p = prochaine();
  if (onglet === null) onglet = p ? p.ch : 0;
  const d = n === 0 ? ['Auran, nedas. Admiarvoy etasae talka.', 'Bienvenue, humain. Apprenez notre langue.'] : p ? dis(pioche('accueil')) : RANGS[5].dit;
  const bouton = p ? `<a class="bouton" href="#/lecon/${p.id}">${n === 0 ? 'Commencer la première leçon' : 'Continuer : ' + esc(p.nom)}</a>` : '<a class="bouton" href="#/carte">Revoir une leçon</a>';
  $('#app').innerHTML = `<header class="hero"><img class="fond" src="images/decors/balfiera_nuit.jpg" alt=""><div class="ombre"></div>
    ${corps(d[2] || 'pose1_neutre').replace('aria-hidden="true"', 'role="img" aria-label="Emero, professeur elfe aux cheveux blancs, le visage peint de violet"')}${entete()}
    <div class="accroche"><h1>Apprenez l’elfique de Balfiera</h1><p>Emero, professeur de la Maison Orynvael, corrigera chacune de vos erreurs, avec l’humeur qui lui est propre.</p></div>${boite(d, `<div class="choisir">${boutonReviser('contour')}${bouton}</div>`)}</header>
  <main><section id="lecons" class="bloc"><div class="large"><h2 tabindex="-1">Que voulez-vous apprendre ?</h2><div class="onglets">${CHAPITRES.map((c, k) => `<button type="button" data-onglet="${k}" aria-pressed="${k === onglet}">${esc(c.nom)}</button>`).join('')}</div><div id="ruche">${alveoles()}</div></div></section>
  <section class="anciens"><div class="large"><div class="lecteur"><img src="${image('pose2_lit')}" alt="Emero lit sans lever les yeux"></div><div class="dits"><h2>Ce que disent les anciens</h2>${PROVERBES.map(([e, f]) => `<div><p class="elf" lang="x-ayleidoon">${esc(e)}</p><p>${esc(f)}</p></div>`).join('')}</div></div></section></main>${pied()}`;
  document.querySelectorAll('[data-onglet]').forEach((b) => b.addEventListener('click', () => {
    onglet = +b.dataset.onglet; document.querySelectorAll('[data-onglet]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#ruche').innerHTML = alveoles(); b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }));
  const actif = $('.onglets [aria-pressed=true]'); $('.onglets').scrollLeft = actif.offsetLeft - $('.onglets').offsetLeft - 20;
  if (cible) { $('#lecons').scrollIntoView(); $('#lecons h2').focus({ preventScroll: true }); }
}

/* ---------- Carte du ciel ---------- */
let choisie = null;
const CIEL = 24, NOMS_CIELS = [3, 4, 5]; // 24 étoiles par ciel ; le remplir donne le rang de ce numéro
const cielDe = (l) => Math.floor(LECONS.indexOf(l) / CIEL);
const point = (l) => { // une spirale : 3 leçons au centre, 8 sur l'anneau du milieu, 13 sur le dernier
  const i = LECONS.indexOf(l) % CIEL, [r, k, n, d] = i < 3 ? [18, i, 3, -90] : i < 11 ? [30, i - 3, 8, -68] : [42, i - 11, 13, -76], a = (d + k * 360 / n) * Math.PI / 180;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
};
function carte() {
  const l = choisie || prochaine() || LECONS[0], ok = ouverte(l), k = nbReussies(), c = cielDe(l), ici = LECONS.filter((x) => cielDe(x) === c);
  const chemin = LECONS.slice(c * CIEL, Math.min(k + 1, (c + 1) * CIEL, LECONS.length)).map((x) => point(x).map((v) => v.toFixed(2)).join(',')).join(' ');
  const non = ok ? null : dis(pioche('interdit')), pose = non ? non[2] : ['pose3_index', 'pose1_parle', 'pose1_sourcil', 'pose1_neutre', 'pose3_index', 'pose2_lit'][l.ch % 6];
  $('#app').innerHTML = `<div class="page">${entete()}<main class="ciel"><nav class="onglets ciels" aria-label="Les ciels">${NOMS_CIELS.slice(0, Math.ceil(LECONS.length / CIEL)).map((x, i) => { const t = LECONS.filter((y) => cielDe(y) === i); return `<button type="button" data-ciel="${i}" aria-pressed="${i === c}">Ciel du ${RANGS[x].fr} <small>${t.filter(reussie).length} sur ${t.length}</small></button>`; }).join('')}</nav><div class="cadre"><div class="astres"><img src="images/decors/carte_du_ciel.jpg" alt=""><svg viewBox="0 0 100 100" aria-hidden="true"><polyline points="${chemin}"/></svg>
    ${ici.map((x) => { const [a, b] = point(x), o = ouverte(x), f = reussie(x); return `<button type="button" class="astre${f ? ' fait' : o ? ' libre' : ' ferme'}${x.ch === l.ch ? ' ici' : ''}" data-id="${x.id}" aria-pressed="${x === l}" aria-label="${esc(x.nom)}, ${f ? 'réussie' : o ? 'à faire' : 'verrouillée'}" style="left:${a.toFixed(2)}%;top:${b.toFixed(2)}%">${objet(f ? 'etoile_pleine' : 'etoile_vide', 'etoile')}<span>${esc(x.nom)}</span></button>`; }).join('')}</div></div>
    <section class="fiche" aria-live="polite"><div class="portrait"><img class="mur" src="images/decors/salle_de_cours.jpg" alt=""><img class="buste" src="${image(pose)}" alt="Emero"></div>
    <div class="boite"><p class="nom">Emero</p><p class="chapitre">Chapitre ${l.ch + 1}, ${esc(CHAPITRES[l.ch].nom)}</p><h1>${esc(l.nom)}</h1>${ok ? `<dl>${l.mots.map((m) => `<div><dt lang="x-ayleidoon">${esc(m[0])}</dt><dd>${esc(m[1])}</dd></div>`).join('')}</dl><a class="bouton" href="#/lecon/${l.id}">${reussie(l) ? 'Refaire la leçon' : 'Commencer la leçon'}</a>` : `<p class="elf" lang="x-ayleidoon">${esc(non[0])}</p><p class="fr">${esc(non[1])}</p><p class="raison">${esc(verrou(l))}.</p>`}</div></section></main></div>`;
  document.querySelectorAll('[data-ciel]').forEach((b) => b.addEventListener('click', () => { const t = LECONS.filter((x) => cielDe(x) === +b.dataset.ciel); choisie = t.find((x) => !reussie(x)) || t[0]; carte(); $(`[data-ciel="${b.dataset.ciel}"]`).focus({ preventScroll: true }); }));
  const nav = $('.ciels'), actif = $('[aria-pressed=true]', nav); nav.scrollLeft = actif.offsetLeft - nav.offsetLeft - 20;
  const z = $('.cadre'); z.scrollLeft = z.scrollWidth * point(l)[0] / 100 - z.clientWidth / 2;
  document.querySelectorAll('.astre').forEach((b) => b.addEventListener('click', () => { const x = $('.cadre').scrollLeft; choisie = LECONS.find((y) => y.id === b.dataset.id); carte(); $('.cadre').scrollLeft = x; $(`[data-id="${choisie.id}"]`).focus({ preventScroll: true }); }));
}

/* ---------- Rang ---------- */
function pageRang() {
  const n = nbReussies(), r = rang(), s = RANGS[r + 1], mots = appris();
  $('#app').innerHTML = `<div class="page">${entete()}<main class="large rang"><div class="visage"><img src="${image(RANGS[r].pose)}" alt="Emero"></div><div class="echelle"><p>Pour Emero, vous êtes</p><h1><span lang="x-ayleidoon">${RANGS[r].elf}</span> ${RANGS[r].fr}</h1><p class="avis">${esc(RANGS[r].avis)}</p>
    <p>${n} ${n > 1 ? 'leçons réussies' : 'leçon réussie'} sur ${LECONS.length}. ${s ? `Encore ${s.des - n} ${s.des - n > 1 ? 'leçons' : 'leçon'} avant « ${s.fr} ».${s.des > LECONS.length ? ' La suite de son enseignement arrive bientôt.' : ''}` : 'Il n’y a rien au-dessus. À part lui.'}</p>${r ? '<p class="vers-diplome"><a class="or" href="#/diplome">Votre diplôme</a></p>' : ''}
    <ol>${RANGS.map((x, i) => `<li class="${i < r ? 'passe' : i === r ? 'ici' : ''}"${i === r ? ' aria-current="step"' : ''}>${objet('rang_' + i, 'insigne')}<b lang="x-ayleidoon">${x.elf}</b><span>${x.fr}</span><small>${x.des === 0 ? 'Au départ' : i <= r && n < x.des ? 'Obtenu' : x.des + (x.des > 1 ? ' leçons' : ' leçon')}</small></li>`).join('')}</ol></div>
    <section class="reglages"><div class="oubli"><p>${mots.length ? `Votre lexique : <b>${pluriel(mots.length, 'mot ou phrase', 'mots et phrases')}</b>` : 'Votre lexique est vide pour l’instant.'}</p><a class="simple" href="#/lexique">Ouvrir le lexique</a></div>
    <div class="oubli" id="identite">${memoire.nom ? `<p>Votre nom dans les leçons : <b>${esc(nom())}</b></p><button type="button" class="simple" id="renommer">Changer de nom</button>` : '<p>Emero vous demandera votre nom à la première leçon.</p>'}</div>
    <div class="oubli" id="sons"><p>Sons et musique : <b>${memoire.muet ? 'non' : 'oui'}</b></p><button type="button" class="simple" id="sonner">${memoire.muet ? 'Activer les sons' : 'Couper les sons'}</button></div>
    <div class="oubli" id="plumes"><p>Réponses à écrire au clavier : <b>${memoire.clavier === false ? 'jamais' : ecriture() ? 'oui' : 'à partir du rang d’Élève'}</b></p><button type="button" class="simple" id="clavier">${ecriture() ? 'Ne plus écrire' : memoire.clavier === false ? 'Écrire à nouveau' : 'Commencer dès maintenant'}</button></div>
    <div class="oubli" id="oubli"><p>Votre progression est gardée dans ce navigateur, sur cet appareil.</p><button type="button" class="simple" id="effacer">Tout recommencer</button></div></section></main></div>${pied()}`;
  if (memoire.nom) $('#renommer').addEventListener('click', () => {
    $('#identite').innerHTML = champNom('Enregistrer'); $('#nom').focus();
    $('.nommer').addEventListener('submit', (ev) => { ev.preventDefault(); const n = nomPropre($('#nom').value); if (!n) { $('#nom').focus(); return; } memoire.nom = n; garder(); habiller(); pageRang(); $('#renommer').focus(); });
  });
  $('#sonner').addEventListener('click', () => { reglerSon(!!memoire.muet); pageRang(); if ($('#son')) { $('#son').outerHTML = boutonSon(); brancherSon(); } $('#sonner').focus({ preventScroll: true }); });
  $('#clavier').addEventListener('click', () => { memoire.clavier = !ecriture(); garder(); pageRang(); $('#clavier').focus({ preventScroll: true }); });
  $('#effacer').addEventListener('click', () => {
    $('#oubli').innerHTML = `<p>Effacer vos ${n} leçons et votre rang ? C’est définitif.</p><button type="button" class="bouton" id="oui">Tout effacer</button><button type="button" class="simple" id="non">Garder ma progression</button>`;
    $('#oui').addEventListener('click', () => { memoire = vierge(); garder(); habiller(); choisie = null; pageRang(); scrollTo(0, 0); });
    $('#non').addEventListener('click', pageRang); $('#non').focus();
  });
}

/* ---------- Lexique ---------- */
const plat = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’'\-\u00a0]/g, ' ').replace(/[,;:.!?…«»]/g, '').replace(/\s+/g, ' ').trim();
let cherche = '';
async function copier(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* page ouverte sans serveur : ancienne méthode */ }
  const z = document.createElement('textarea'); z.value = t; z.style.cssText = 'position:fixed;opacity:0'; document.body.append(z); z.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* tant pis */ } z.remove(); return ok;
}
function pageLexique() {
  const su = LECONS.filter(reussie), n = appris().length, tous = LECONS.reduce((k, l) => k + l.mots.length, 0), du = aRevoir().length;
  const d = !n ? ['Etakae mappail eta agoria.', 'Votre livre est blanc.', 'pose4_mepris'] : dis(pioche(du ? 'revision' : 'revisionBien'));
  const suite = du ? boutonReviser('bouton') : n ? '<a class="contour" href="#/revision">S’exercer quand même</a>' : `<a class="bouton" href="#/lecon/${LECONS[0].id}">Commencer la première leçon</a>`;
  $('#app').innerHTML = `<div class="page grimoire">${entete()}<main class="large lexique"><div class="tete"><div class="recherche"><h1>Votre lexique</h1><p>${n ? `${pluriel(n, 'mot ou phrase', 'mots et phrases')} sur ${tous}.` : `${tous} mots et phrases à découvrir.`}${n && !du ? ' Rien à revoir aujourd’hui.' : ''}</p>${n ? '<label for="cherche">Chercher en elfique ou en français</label><input id="cherche" type="search" autocomplete="off" autocapitalize="off" spellcheck="false">' : ''}</div><div class="conseil"><div class="tuteur"><img src="${image(d[2])}" alt=""></div>${boite(d, suite)}</div></div><div id="mots" aria-live="polite"></div></main></div>${pied()}`;
  const ligne = (m) => `<li><button type="button" class="mot" title="Copier l’elfique"><b lang="x-ayleidoon">${esc(m[0])}</b><span>${esc(m[1])}</span>${fiche(m).j <= jour() ? '<small>À revoir</small>' : ''}</button></li>`;
  const lister = () => {
    const c = plat(cherche), va = (m) => [m[0], m[1]].some((t) => plat(t).includes(c) || plat(t.replace(/[’']/g, '')).includes(c)); // « vacalan » trouve « Va’calan »
    if (!n) { $('#mots').innerHTML = '<p class="vide-lexique">Chaque leçon réussie y inscrit ses mots.</p>'; return; }
    if (!c) { $('#mots').innerHTML = su.map((l) => `<section><h2>${esc(l.nom)}</h2><ul>${l.mots.map(ligne).join('')}</ul></section>`).join(''); return; }
    const debute = (m) => (plat(m[0]).startsWith(c) || plat(m[1]).startsWith(c) ? 0 : 1), t = appris().filter(va).sort((a, b) => debute(a) - debute(b)), loin = LECONS.filter((l) => !reussie(l)).flatMap((l) => l.mots).filter(va).length;
    $('#mots').innerHTML = `<section><h2>${t.length ? pluriel(t.length, 'résultat', 'résultats') : 'Aucun mot appris ne correspond'}</h2>${t.length ? `<ul>${t.map(ligne).join('')}</ul>` : ''}${loin ? `<p class="loin">${loin > 1 ? loin + ' autres vous attendent' : 'Un autre vous attend'} dans les leçons à venir.</p>` : ''}</section>`;
  };
  lister(); if (!n) return;
  const z = $('#cherche'); z.value = cherche; z.addEventListener('input', () => { cherche = z.value; lister(); });
  $('#mots').addEventListener('click', async (ev) => {
    const b = ev.target.closest('.mot'); if (!b) return;
    const ok = await copier($('b', b).textContent), i = $('small', b) || b.appendChild(document.createElement('small')), av = b.dataset.etat || (b.dataset.etat = i.textContent || ' ');
    i.textContent = ok ? 'Copié' : 'Copie impossible'; clearTimeout(b.t); b.t = setTimeout(() => { if (av.trim()) i.textContent = av; else i.remove(); delete b.dataset.etat; }, 1400);
  });
}

/* ---------- Révision ---------- */
function seance() { // les mots à revoir d'abord, les plus fragiles en tête ; à défaut, les plus fragiles de tous
  habiller();
  const du = aRevoir(), pool = melange(du.length ? du : appris()).sort((a, b) => fiche(a).p - fiche(b).p || fiche(a).j - fiche(b).j);
  return { id: 'revision', revision: true, nom: 'Révision', ch: 2, mots: melange(pool.slice(0, SEANCE)) };
}

/* ---------- Leçon ---------- */
const net = (t) => t.replace(/[,;.!?«»]/g, '').trim();
const jetons = (t) => t.split(' ').map(net).filter(Boolean);
// Deux ordres se valent quand seul le mot de temps change de place : il est ramené à la fin avant de comparer
const TEMPS = ['et aen', 'aen vedui', 'aen athradan', 'calana'];
const range = (t) => { const x = t.toLowerCase(), d = TEMPS.find((k) => x.startsWith(k + ' ')); return d ? x.slice(d.length + 1) + ' ' + d : x; };
/* Réponse écrite : accents, apostrophes, traits d'union, majuscules et ponctuation ne comptent pas.
   Une seule lettre fausse passe aussi, sauf si elle donne un autre mot de la langue (hanar et hanara, par exemple). */
const lettres = (t) => range(plat(t.replace(/[’'\-]/g, '')));
function ecart1(a, b) { // une lettre changée, ajoutée, oubliée, ou deux voisines inversées
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
function comparer(q, c) { // 'juste', 'presque' ou 'faux'
  if (lettres(c) === lettres(q.bon) || range(plat(c)) === range(plat(q.bon))) return 'juste';
  const a = lettres(c).split(' '), b = lettres(q.bon).split(' ');
  if (a.length !== b.length) return a.join('') === b.join('') ? 'presque' : 'faux'; // un espace en trop ou en moins
  const mal = b.map((x, i) => i).filter((i) => a[i] !== b[i]);
  if (mal.length !== 1 || b[mal[0]].length < 4 || !ecart1(a[mal[0]], b[mal[0]])) return 'faux';
  const langue = new Set(LECONS.flatMap((l) => l.mots).flatMap((m) => [m, ...(m[3] || [])]).flatMap((m) => lettres(m[0]).split(' ')));
  return langue.has(a[mal[0]]) ? 'faux' : 'presque';
}
const juste = (q, c) => (q.type === 'ecrire' ? comparer(q, c) !== 'faux' : q.type === 'ordre' ? range(c) === range(q.bon) : c === q.bon);
/* Les mauvaises réponses ont la forme de la bonne : une question parmi des questions, un lieu parmi des lieux */
const FAMILLES = [
  ['maar', 'maves', 'mahir', 'macerith', 'manahan', 'madagal'],
  ['etaya', 'etavas', 'etaves', 'etasae', 'etakae'],
  ['vas', 'kae', 'sae', 'ves', 'sota'],
  ['eta', 'cantar', 'melia', 'mileas', 'yavel', 'nyavel', 'nerevar', 'cerith', 'agea', 'admia', 'chim', 'eln', 'illidh', 'damaï', 'aunelaï', 'kimeln', 'naster', 'maillarcanta', 'acantagear', 'ranis', 'thetnar', 'daen', 'alatagea', 'rafnaï', 'abagal', 'naegaï', 'chimhelosis', 'ofeyn', 'adma', 'cala', 'admaï', 'maadmaï', 'kimadmaï', 'pantaï', 'cantadmar', 'estan', 'soten', 'tengwaï', 'ranim', 'ornym', 'ofeyin'],
  ['lindaï', 'radchim', 'tengwadamaï', 'admiar', 'damcerith', 'talka', 'talaï', 'helosaï', 'moraenaï', 'haelaï', 'lyraï', 'tosaï', 'betalatagea'],
  ['es', 'tad', 'neled', 'pae', 'tadpae'],
  ['athrad', 'gwaith', 'gwaitha', 'av', 'pardaï', 'ladsaï', 'athradui'],
  ['alata', 'tessar', 'ilaina', 'lorinen', 'ahelosis', 'celwenen', 'caran', 'luin', 'goria', 'agoria', 'wennaya', 'maillaren', 'hirasar', 'falar', 'barhn', 'karen', 'nenar', 'naurar', 'helosis', 'chullemelien', 'calen', 'tosa', 'harwar', 'keren', 'lenvar', 'altorar', 'ahiras', 'abarhnar', 'sariel', 'langar', 'barrar', 'laenaren'],
  ['torim', 'laenar', 'trem-el', 'auri-vél', 'lenva', 'vaela'],
  ['garlas', 'haustaunel', 'karaunel', 'estanasteril', 'moraunel', 'orodaunel', 'turil', 'aranaunel', 'rielaunel'],
  ['mir', 'corma', 'mappail', 'talkin', 'lindin', 'talkarin', 'esse'],
  ['nathadar', 'eyavar', 'nedas', 'meriil', 'nedmer', 'arani', 'ranimar', 'angolar', 'leys', 'pellaril', 'athradanari', 'atorimari'],
  ['egidia', 'aranham', 'ornyma', 'angola', 'naorena', 'morangol', 'daeisa', 'veduia', 'altaril'],
  ['calo', 'hu', 'miue', 'rafnbet', 'ilinbet', 'raeth', 'thaaseth', 'brog', 'rusco', 'akun', 'axis', 'lhug', 'glorfin'],
  ['sarno', 'ham', 'haust', 'kerar', 'calaunel', 'coll', 'pyar', 'megil', 'aunelin', 'var-fen'],
  ['dol', 'thir', 'hen', 'heni', 'law', 'anto', 'finn', 'cam', 'ranc', 'tal', 'telch', 'hun'],
  ['echuil', 'ethuil', 'iavas', 'fal'],
  ['menel', 'magnus', 'massa', 'nenriel', 'raikon', 'raikonen', 'feithan', 'aethel', 'sylva', 'orod', 'aorod', 'sylvi'],
  ['admiarar', 'mer', 'ahirar', 'damar', 'velar', 'hanar', 'hanara', 'maranin']
];
const lieux = LIEUX.map((x) => x[0]);
const forme = (m) => [m[1].endsWith('?'), jetons(m[0]).includes(nom()), jetons(m[0]).includes('Emero'), jetons(m[0]).some((x) => lieux.includes(x))].join();
const debut = (t) => t.toLowerCase().split(/[\s’]/)[0];
const nie = (m) => / ne /.test(m[0]), article = (m) => /^(le |la |les |l’)/i.test(m[1]);
const casse = (mot, modele) => (modele[0] === modele[0].toUpperCase() ? mot[0].toUpperCase() : mot[0].toLowerCase()) + mot.slice(1);
function questionsDe(l) {
  const tous = LECONS.flatMap((x) => x.mots), vus = l.revision ? appris() : LECONS.slice(0, LECONS.indexOf(l) + 1).flatMap((x) => x.mots);
  const autres = (m, c) => {
    const pris = new Set([m[c]]), sortie = [], f = forme(m), n = jetons(m[c]).length, ordre = m[0].split(' ')[0].endsWith('voy');
    const seul = (x) => jetons(x[c]).length === 1 && !x[c].includes('-');
    const ecart = (x) => (seul(x) !== seul(m) ? 5 : 0) + 1.2 * Math.abs(jetons(x[c]).length - n) + (nie(x) !== nie(m) ? 1.6 : 0) + (article(x) !== article(m) ? 1.6 : 0) + (n > 1 && debut(x[0]) !== debut(m[0]) && debut(x[1]) !== debut(m[1]) ? 1.5 : 0) + (x[0].split(' ')[0].endsWith('voy') !== ordre ? 3 : 0) + (l.mots.includes(x) ? 0 : vus.includes(x) ? 0.8 : 2.5) + Math.random() * 1.5;
    const note = (liste) => liste.map((x) => [ecart(x), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    for (const x of [...melange(m[3] || []), ...note(tous.filter((y) => forme(y) === f)), ...melange(tous)]) { if (sortie.length === 3) break; if (!pris.has(x[c])) { pris.add(x[c]); sortie.push(x[c]); } }
    return sortie;
  };
  const choix = (m, type) => { const c = type === 'sens' ? 1 : 0; return { type, m, consigne: type === 'sens' ? 'Que veut dire' : 'Comment dit-on', mot: type === 'sens' ? m[0] : '« ' + m[1] + ' »', bon: m[c], choix: melange([m[c], ...autres(m, c)]) }; };
  const trou = (m) => {
    const t = m[0].split(' '), i = melange(t.map((_, k) => k).filter((k) => net(t[k]).length > 2 && net(t[k]) !== nom() && net(t[k]) !== 'Emero'))[0], bon = net(t[i]), la = jetons(m[0]).map((x) => x.toLowerCase());
    const famille = lieux.includes(bon) ? lieux : /voy$/.test(bon) ? tous.flatMap((x) => jetons(x[0])).filter((x) => /voy$/.test(x)) : FAMILLES.find((x) => x.includes(bon.toLowerCase())) || [], deja = new Set([...la, nom().toLowerCase()]), vocab = [];
    const connus = new Set(vus.flatMap((x) => jetons(x[0].toLowerCase()))), rares = new Set(FAMILLES.flat());
    const proches = melange(famille).sort((a, b) => connus.has(b.toLowerCase()) - connus.has(a.toLowerCase()));
    for (const x of [...proches, ...melange(vus.flatMap((y) => jetons(y[0])).filter((y) => !rares.has(y.toLowerCase()) && !/voy$/.test(y) && !lieux.includes(y) && y !== 'Emero')), ...melange(tous.flatMap((y) => jetons(y[0])))]) { if (vocab.length === 3) break; if (x.length > 2 && x.toLowerCase() !== 'emero' && !deja.has(x.toLowerCase())) { deja.add(x.toLowerCase()); vocab.push(casse(x, bon)); } }
    return { type: 'trou', m, consigne: 'Complétez', mot: t.map((x, k) => (k === i ? '…' + x.slice(net(x).length) : x)).join(' '), aide: m[1], bon, choix: melange([bon, ...vocab]) };
  };
  const ordre = (m) => {
    const j = jetons(m[0]).map((x, k) => (k || /^(Auri-El|Varlais)$/.test(x) ? x : x.toLowerCase())), la = j.map((x) => x.toLowerCase()), intrus = l.ch < 2 ? [] : melange(vus.flatMap((x) => jetons(x[0])).filter((x) => x !== nom() && !la.includes(x.toLowerCase()))).slice(0, 1).map((x) => (/^(Emero|Ada|Varlais|Orynvael|Auri-El|Cyrod)$/.test(x) || LIEUX.some((y) => y[0] === x) ? x : x.toLowerCase()));
    let p = melange([...j, ...intrus]); if (p.slice(0, j.length).join() === j.join()) p.reverse();
    return { type: 'ordre', m, consigne: 'Traduisez', mot: '« ' + m[1] + ' »', bon: j.join(' '), pieces: p };
  };
  const ecrire = (m) => ({ type: 'ecrire', m, consigne: 'Écrivez en elfique', mot: '« ' + m[1] + ' »', bon: m[0] }), niveau = ecriture(), aEcrire = (m) => niveau > 0 && jetons(m[0]).length < 6;
  if (l.revision) return l.mots.map((m) => {
    const k = jetons(m[0]).length, p = fiche(m).p; // un mot bien su se réécrit de mémoire
    if (aEcrire(m) && p > 0 && Math.random() < (p > 1 ? 0.75 : 0.4)) return ecrire(m);
    const types = fiche(m).p === 0 ? ['sens', 'dire'] : k > 2 ? ['trou', 'dire', ...(k < 7 ? ['ordre', 'ordre'] : [])] : ['dire', 'dire', 'sens'], t = melange(types)[0];
    return t === 'trou' ? trou(m) : t === 'ordre' ? ordre(m) : choix(m, t);
  });
  const mots = melange(l.mots), phrases = mots.filter((m) => jetons(m[0]).length > 2), courtes = phrases.filter((m) => jetons(m[0]).length < 7), pile = Math.floor(Math.random() * 2);
  const un = mots.map((m, i) => choix(m, (i + pile) % 2 ? 'dire' : 'sens'));
  const place = Math.max(9, Math.min(10, un.length + Math.min(3, courtes.length) + Math.min(2, phrases.length))) - un.length;
  const ecrits = melange(mots.filter(aEcrire)).slice(0, niveau ? Math.min(niveau + 1, 3) : 0), libres = (t) => t.filter((m) => !ecrits.includes(m));
  const deux = melange([...ecrits.map(ecrire), ...melange([...melange(libres(courtes)).slice(0, 3).map(ordre), ...melange(libres(phrases)).slice(0, 2).map(trou)])].slice(0, place));
  const trois = melange(mots.map((m, i) => choix(m, (i + pile) % 2 ? 'sens' : 'dire')));
  return [...un, ...deux, ...trois].slice(0, un.length + place);
}

/* Les bouches d'Emero : de petites images posées sur la pose, à l'endroit « zone » (x, y, largeur, hauteur sur 1024 × 1536).
   Chaque son prend la sienne : « a » ouverte, « o » arrondie, « mi » entrouverte, « ferme » entre deux mots.
   '' garde la bouche de la pose, « repos » est celle qui reste quand il se tait. Une pose absente d'ici ne bouge pas les lèvres. */
const BOUCHES = {
  pose1_neutre: { zone: [457, 300, 90, 78], repos: '', ferme: '', mi: 'parle', a: 'ouvert', o: 'rond' },
  pose1_sourcil: { zone: [457, 300, 90, 78], repos: '', ferme: '', mi: 'parle1', a: 'parle2', o: 'parle1' },
  pose2_attend: { zone: [467, 300, 90, 80], repos: '', ferme: '', mi: 'parle1', a: 'parle2', o: 'parle1' },
  pose3_index: { zone: [442, 252, 92, 86], repos: 'ferme', ferme: 'ferme', mi: '', a: 'ouvert', o: '' },
  pose4_mepris: { zone: [448, 245, 100, 86], repos: 'ferme', ferme: 'ferme', mi: '', a: 'ouvert', o: '' },
  pose4_moquerie: { zone: [442, 235, 126, 86], repos: '', ferme: '', mi: 'parle1', a: 'parle2', o: 'parle1' },
  pose4_exasperation: { zone: [447, 242, 98, 86], repos: '', ferme: '', mi: 'parle1', a: 'parle2', o: 'parle1' },
  pose6_applaudit: { zone: [447, 242, 98, 86], source: 'pose4_exasperation', repos: '', ferme: '', mi: 'parle1', a: 'parle2', o: 'parle1' }, // mêmes lèvres : la tête n'a pas bougé
  pose5_sourire: { zone: [373, 249, 90, 80], repos: '', ferme: '', mi: 'parle1', a: 'parle2', o: 'parle1' },
  pose5_surprise: { zone: [373, 248, 90, 86], repos: '', ferme: 'ferme', mi: '', a: 'ouvert', o: '' }
};
const PAGES = ['pose2_lit', 'pose2_lit_page1', 'pose2_lit_page2'];
const son = (t) => (/[aàâeéèêæ]/i.test(t) ? 'a' : /[oôuûw]/i.test(t) ? 'o' : /[iïîy]/i.test(t) || /[^mbp\s,;:.!?…’«»]/i.test(t) ? 'mi' : 'ferme');
function corps(p) {
  const b = BOUCHES[p], pc = (v, n) => (v / n * 100).toFixed(3) + '%';
  const images = p === 'pose2_lit' ? PAGES.map((x, i) => `<img class="plan${i ? '' : ' vu'}" src="${image(x)}" alt="">`).join('') : `<img class="plan vu" src="${image(b && b.source || p)}" alt="">`;
  const levres = b ? [...new Set([b.repos, b.ferme, b.mi, b.a, b.o])].filter(Boolean).map((x) => `<img class="bouche${x === b.repos ? ' vu' : ''}" data-b="${x}" src="images/emero/bouches/${b.source || p}_${x}.webp" alt="" style="left:${pc(b.zone[0], 1024)};top:${pc(b.zone[1], 1536)};width:${pc(b.zone[2], 1024)};height:${pc(b.zone[3], 1536)}">`).join('') : '';
  const pieces = p !== 'pose6_applaudit' ? '' : [['1', 'main1', 174, 599, 163, 161], ['2', 'main2', 174, 599, 163, 161], ['yeux', 'yeux_g', 397, 189, 85, 86], ['yeux', 'yeux_d', 481, 153, 103, 71]].map(([q, n, x, y, w, h]) => `<img class="piece" data-p="${q}" src="images/emero/magie/${n}.webp" alt="" style="left:${pc(x, 1024)};top:${pc(y, 1536)};width:${pc(w, 1024)};height:${pc(h, 1536)}">`).join('');
  return `<div class="emero" data-pose="${p}" aria-hidden="true">${images}${pieces}${levres}</div>${pieces ? `<canvas class="emero sort" data-pose="${p}" aria-hidden="true"></canvas>` : ''}`;
}

let arret = () => {};
const brancherSon = () => $('#son').addEventListener('click', () => { reglerSon(!!memoire.muet); if ($('#sonner')) pageRang(); $('#son').outerHTML = boutonSon(); brancherSon(); $('#son').focus({ preventScroll: true }); });
function lecon(l) {
  if (!l.revision) habiller();
  const e = { rates: new Set(), phase: 'accueil', file: questionsDe(l), i: 0, pris: null, bons: 0, serie: 0, note: '', faites: 0, aide: false, tard: false, pose: [] };
  let total = e.file.length; const avant = rang();
  let t1, t2, frappe, livre, sort = null, visible = tradOuverte();
  const poses = [...new Set(['pose1_neutre', 'pose1_sourcil', 'pose2_lit', 'pose2_attend', 'pose3_index', 'pose4_mepris', 'pose4_moquerie', 'pose4_exasperation', 'pose5_sourire', 'pose5_surprise', 'pose6_applaudit'])]; preparerSort();
  $('#app').innerHTML = `<main class="scene"><h1 class="cache">${l.revision ? 'Révision' : 'Leçon : ' + esc(l.nom)}</h1><img class="fond" src="images/decors/salle_de_cours.jpg" alt="">${poses.map(corps).join('')}
    <div class="haut"><div><a class="quitter" href="#/${l.revision ? 'lexique' : 'carte'}" aria-label="Quitter ${l.revision ? 'la révision' : 'la leçon'}">${objet('icone_quitter')}</a>${boutonSon()}<div class="etoiles" role="img"></div></div><p class="plaque">${l.revision ? `<b>Révision</b>${pluriel(total, 'mot', 'mots')}` : `<b>Leçon ${LECONS.indexOf(l) + 1}</b>${esc(l.nom)}`}</p></div>
    <div class="bas"><div id="jeu"></div><section class="boite" aria-label="Emero"><p class="nom">Emero</p><div class="paroles" aria-live="polite"><p class="elf" lang="x-ayleidoon"></p><p class="fr"></p></div><div class="actions"><button type="button" class="simple" id="trad"></button><span id="suite"></span></div></section></div></main>`;
  const cadre = (k) => document.querySelectorAll('.scene [data-pose=pose2_lit] .plan').forEach((x, i) => x.classList.toggle('vu', i === k));
  const lire = (k = 0) => { cadre(k); if (k === 1) jouer('page'); livre = setTimeout(lire, k === 0 ? 2600 + Math.random() * 2600 : k === 1 ? 190 : 480, (k + 1) % 3); }; // il lit, soulève la page, la pose
  const montrer = (p) => {
    clearTimeout(livre); cadre(0); document.querySelectorAll('.scene .emero').forEach((x) => x.classList.toggle('la', x.dataset.pose === p));
    if (sort) { sort(); sort = null; }
    if (p === 'pose2_lit' && !calme()) lire();
    if (p === 'pose6_applaudit') sort = applaudir($('.scene'));
  };
  const levres = (p, forme) => { const b = BOUCHES[p]; if (b) document.querySelectorAll(`.scene [data-pose=${p}] .bouche`).forEach((x) => x.classList.toggle('vu', x.dataset.b === b[forme])); };
  const etoiles = () => { const z = $('.etoiles'); z.setAttribute('aria-label', e.faites + ' questions réussies sur ' + total); z.innerHTML = Array.from({ length: total }, (_, k) => `<span class="${k < e.faites ? 'pleine' : ''}">${objet('etoile_vide', 'etoile')}${objet('etoile_pleine', 'etoile')}</span>`).join(''); };
  const traduire = () => { $('.scene .fr').hidden = !visible; $('#trad').textContent = visible ? 'Masquer la traduction' : 'Afficher la traduction'; $('#trad').setAttribute('aria-pressed', visible); };
  const parler = (brut) => {
    clearTimeout(frappe);
    const [elf, fr, pose] = dis(brut), z = $('.scene .elf'); $('.scene .fr').textContent = fr; z.setAttribute('aria-label', elf); levres(pose, 'repos'); montrer(pose);
    if (calme()) { z.textContent = elf; return; }
    let n = 0, avant = 'ferme';
    z.innerHTML = '<span></span><span class="reste" aria-hidden="true"></span>'; z.lastChild.textContent = elf;
    const syllabe = () => { // deux lettres à la fois : une forme de bouche, puis un silence à la ponctuation
      const t = elf.slice(n, n + 2); n += 2; z.firstChild.textContent = elf.slice(0, n); z.lastChild.textContent = elf.slice(n);
      let forme = son(t); if (forme === avant && forme !== 'ferme') forme = forme === 'mi' ? 'ferme' : 'mi'; avant = forme;
      levres(pose, forme);
      if (n >= elf.length) { frappe = setTimeout(levres, 110, pose, 'repos'); return; }
      const pauses = /[.!?…]/.test(t) ? 300 : /[,;:]/.test(t) ? 170 : 0;
      frappe = setTimeout(() => { if (!pauses) { syllabe(); return; } levres(pose, 'ferme'); frappe = setTimeout(syllabe, pauses); }, 96);
    };
    syllabe();
  };
  const patience = () => { const f = e.file[e.i].type === 'ecrire' ? 1.6 : 1; clearTimeout(t1); clearTimeout(t2); t1 = setTimeout(() => montrer('pose2_lit'), 9000 * f); t2 = setTimeout(() => { e.tard = true; parler(pioche('lent')); t1 = setTimeout(() => montrer('pose2_lit'), 9000); }, 20000 * f); };
  const pause = () => { clearTimeout(t1); clearTimeout(t2); };
  arret = () => { pause(); silence(); clearTimeout(frappe); clearTimeout(livre); if (sort) { sort(); sort = null; } arret = () => {}; };
  const suite = (texte, f, simple) => { $('#suite').innerHTML = texte ? `<button type="button" class="${simple ? 'contour' : 'bouton'}">${simple ? objet('icone_indice') : ''}${texte}</button>` : ''; if (texte) { const b = $('#suite button'); b.addEventListener('click', f); if (!simple) b.focus({ preventScroll: true }); } };
  const mots = (liste) => `<dl>${liste.map((m) => `<div><dt lang="x-ayleidoon">${esc(m[0])}</dt><dd>${esc(m[1])}</dd></div>`).join('')}</dl>`;

  const decouvrir = () => { parler(pioche('apprendre')); $('#jeu').innerHTML = `<section class="panneau" aria-label="À retenir"><h2>À retenir</h2>${l.regle ? `<p class="regle">${esc(l.regle)}</p>` : ''}${mots(l.mots)}</section>`; suite('Je suis prêt', poser); };
  function demanderNom() {
    parler(pioche('nom')); suite('');
    $('#jeu').innerHTML = `<section class="panneau" aria-label="Votre nom">${champNom('Donner mon nom')}</section>`;
    if (matchMedia('(hover: hover)').matches) $('#nom').focus({ preventScroll: true });
    $('.nommer').addEventListener('submit', (ev) => {
      ev.preventDefault(); const n = nomPropre($('#nom').value);
      if (!n || n.toLowerCase() === 'emero') { parler(pioche(n ? 'nomPris' : 'nomVide')); $('#nom').focus({ preventScroll: true }); return; }
      memoire.nom = n; garder(); habiller(); e.file = questionsDe(l); total = e.file.length; etoiles();
      $('#jeu').innerHTML = ''; parler(pioche('nomRecu')); suite('Continuer', decouvrir);
    });
  }
  function poser() {
    const q = e.file[e.i]; e.pris = null; e.note = q.aide || ''; e.aide = e.tard = e.presque = false; e.pose = []; e.saisie = ''; if (q.type === 'ecrire') e.note = 'Accents et apostrophes facultatifs'; parler(pioche(q.type)); dessiner(); patience();
    suite('Demander un indice', () => { e.aide = true; e.note = (q.aide ? q.aide + (/[?!.]$/.test(q.aide) ? ' ' : '. ') : '') + q.m[2] + (q.type === 'ecrire' ? (/[?!.]$/.test(q.m[2]) ? '' : '.') + ' Cela commence par « ' + q.bon.slice(0, q.bon.length > 5 ? 3 : 1) + ' ».' : ''); parler(pioche('indice')); dessiner(); suite(''); patience(); const b = $('.question input, .question button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); }, true);
  }
  function dessiner() {
    const q = e.file[e.i], fini = e.pris !== null, compose = q.type === 'ordre', plume = q.type === 'ecrire';
    const reponse = !compose ? '' : `<div lang="x-ayleidoon" class="phrase${fini ? (juste(q, e.pris) ? ' bon' : ' rate') : ''}" aria-live="polite">${e.pose.length ? e.pose.map((k) => `<button type="button" data-retire="${k}"${fini ? ' disabled' : ''}>${esc(q.pieces[k])}</button>`).join('') : '<span lang="fr">Touchez les mots dans l’ordre</span>'}</div>`;
    const cartes = plume ? `<form class="ecrire${fini ? (juste(q, e.pris) ? ' bon' : ' rate') : ''}" novalidate><input type="text" id="plume" lang="x-ayleidoon" maxlength="120" aria-label="Votre réponse en elfique" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" value="${esc(fini ? e.pris : e.saisie)}"${fini ? ' disabled' : ''}><button type="submit" class="valider" lang="fr"${fini ? ' disabled' : ''}>Valider</button></form>` : compose ? `<div class="pieces" lang="x-ayleidoon">${q.pieces.map((p, k) => `<button type="button" data-piece="${k}"${fini || e.pose.includes(k) ? ' disabled' : ''} class="${e.pose.includes(k) ? 'prise' : ''}">${esc(p)}</button>`).join('')}<button type="button" class="valider" id="valider" lang="fr"${fini || !e.pose.length ? ' disabled' : ''}>Valider</button></div>`
      : `<div class="choix"${q.type === 'sens' ? '' : ' lang="x-ayleidoon"'}>${q.choix.map((c, k) => `<button type="button" data-k="${k}"${fini ? ' disabled' : ''} class="${!fini ? '' : c === q.bon ? 'bon' : c === e.pris ? 'rate' : 'terne'}">${esc(c)}</button>`).join('')}</div>`;
    const fin = q.type === 'sens' || q.type === 'dire' ? (q.mot.endsWith('?') ? '' : ' ?') : '';
    $('#jeu').innerHTML = `<section class="question" aria-label="Question"><p class="enonce" aria-live="polite">${q.consigne} <b${q.type === 'sens' || q.type === 'trou' ? ' lang="x-ayleidoon"' : ''}>${esc(q.mot)}</b>${fin}<small>${esc(e.note)}</small></p>${reponse}${cartes}</section>`;
    if (fini) return;
    if (plume) {
      const z = $('#plume'); z.addEventListener('input', () => { e.saisie = z.value; patience(); });
      $('.ecrire').addEventListener('submit', (ev) => { ev.preventDefault(); const t = z.value.trim(); if (t) repondre(t); else z.focus({ preventScroll: true }); });
      if (matchMedia('(hover: hover)').matches) z.focus({ preventScroll: true }); // sur téléphone, le clavier attend qu'on touche le champ
      return;
    }
    const geste = (s, f) => document.querySelectorAll(s).forEach((b) => b.addEventListener('click', () => f(b)));
    geste('[data-k]', (b) => repondre(q.choix[+b.dataset.k]));
    geste('[data-piece]', (b) => { e.pose.push(+b.dataset.piece); dessiner(); patience(); ($('[data-piece]:not(:disabled)') || $('#valider')).focus({ preventScroll: true }); });
    geste('[data-retire]', (b) => { e.pose = e.pose.filter((k) => k !== +b.dataset.retire); dessiner(); patience(); $('[data-piece]:not(:disabled)').focus({ preventScroll: true }); });
    geste('#valider', () => repondre(e.pose.map((k) => q.pieces[k]).join(' ')));
  }
  function repondre(c) {
    const q = e.file[e.i]; if (e.pris !== null) return; pause(); e.pris = c;
    e.presque = q.type === 'ecrire' && comparer(q, c) === 'presque';
    if (!juste(q, c)) e.rates.add(q.m);
    if (l.revision && !q.reprise) { // un mot su avance d'un palier, avec un indice il attend, raté il repart du début
      const f = fiche(q.m), du = f.j <= jour();
      if (!juste(q, c)) ranger(q.m, 0); else if (du) { if (e.aide || e.presque) memoire.mots[cles.get(q.m)] = { p: f.p, j: jour() + 1 }; else ranger(q.m, f.p + 1); }
      garder();
    }
    jouer(juste(q, c) ? 'juste' : 'faux');
    if (juste(q, c)) {
      if (!q.reprise) e.bons++; e.faites++; e.note = q.type === 'ecrire' ? (e.presque ? 'Cela s’écrit : ' : '') + q.m[0] : q.type === 'trou' || q.type === 'ordre' ? q.m[0] : '';
      if (e.aide) { e.serie = 0; parler(pioche('aide')); } // trouvé grâce à l'indice : pas de félicitations
      else if (e.presque) { e.serie = 0; parler(pioche('presque')); } // une lettre de travers : accepté, pas applaudi
      else if (e.tard) { e.serie = 0; parler(pioche('tardif')); }
      else { e.serie++; const surpris = e.serie >= 3 && e.serie % 3 === 0; parler(pioche('juste', (d) => (d[2] === 'pose5_surprise') === surpris)); }
    } else {
      parler(pioche('faux')); e.serie = 0; e.note = 'Retenez : ' + q.m[0] + (q.m[0].endsWith('?') ? ' ' : ', ') + q.m[1].charAt(0).toLowerCase() + q.m[1].slice(1);
      e.file.push({ ...q, reprise: true, ...(q.pieces ? { pieces: melange(q.pieces) } : q.choix ? { choix: melange(q.choix) } : {}) });
    }
    etoiles(); dessiner(); suite('Continuer', () => { e.i++; if (e.i < e.file.length) poser(); else finir(); });
  }
  function finRevision() {
    const plein = e.bons === total, ok = e.bons / total >= SEUIL, reste = aRevoir().length, p = prochaine(), rates = [...e.rates];
    if (ok) jouer('reussi');
    const d = pioche(ok ? 'revisionBien' : 'revisionMal'); parler(plein && total >= 5 ? [d[0], d[1], 'pose6_applaudit'] : d);
    $('#jeu').innerHTML = `<section class="panneau" aria-label="Bilan"><h2>${e.bons} ${e.bons > 1 ? 'mots retrouvés' : 'mot retrouvé'} du premier coup sur ${total}</h2><p>${plein ? 'Ils reviendront plus tard, de moins en moins souvent.' : rates.length > 1 ? 'Ceux-ci reviendront demain :' : 'Celui-ci reviendra demain :'}</p>${mots(rates)}<div class="boutons">${reste ? `<a class="or" href="#/revision" id="encore">Encore ${pluriel(Math.min(reste, SEANCE), 'mot', 'mots')}</a>` : p ? `<a class="or" href="#/lecon/${p.id}">Leçon suivante : ${esc(p.nom)}</a>` : ''}<a class="vide" href="#/lexique">Votre lexique</a><a class="vide" href="#/">Accueil</a></div></section>`;
    if (reste) $('#encore').addEventListener('click', (ev) => { ev.preventDefault(); aller(); });
    suite('');
  }
  function finir() {
    if (l.revision) { finRevision(); return; }
    const ok = e.bons / total >= SEUIL, plein = e.bons === total, vieux = memoire.lecons[l.id] || {};
    memoire.lecons[l.id] = { reussie: !!vieux.reussie || ok, meilleur: Math.max(vieux.meilleur || 0, e.bons), sur: total, essais: (vieux.essais || 0) + 1 };
    if (reussie(l)) l.mots.forEach((m) => { if (e.rates.has(m)) ranger(m, 0); else if (!memoire.mots[cles.get(m)]) ranger(m, 1); });
    garder();
    const promu = rang() > avant; if (promu) { memoire.rang = rang(); dater(rang()); garder(); }
    const s = LECONS[LECONS.indexOf(l) + 1];
    if (ok) jouer('reussi');
    parler(pioche(!ok ? 'echec' : plein ? 'parfait' : 'reussi'));
    $('#jeu').innerHTML = `<section class="panneau" aria-label="Bilan"><h2>${e.bons} ${e.bons > 1 ? 'bonnes réponses' : 'bonne réponse'} du premier coup sur ${total}</h2><p>${ok ? 'Leçon réussie.' : 'Il en faut ' + Math.ceil(total * SEUIL) + ' pour réussir la leçon.'}</p>${mots(l.mots)}<div class="boutons">${ok && s ? `<a class="or" href="#/lecon/${s.id}">Leçon suivante : ${esc(s.nom)}</a>` : ''}<button type="button" class="${ok ? 'vide' : 'or'}" id="refaire">Refaire celle-ci</button><a class="vide" href="#/carte">Carte du ciel</a></div></section>`;
    $('#refaire').addEventListener('click', () => { arret(); lecon(l); });
    if (promu) suite('Emero a quelque chose à ajouter', promotion); else suite('');
  }
  function promotion() {
    jouer('rang'); const r = RANGS[rang()]; visible = true; traduire(); parler([r.dit[0], r.dit[1], 'pose6_applaudit']); const b = $('.panneau .boutons').outerHTML;
    $('#jeu').innerHTML = `<section class="panneau promu" aria-label="Nouveau rang">${objet('rang_' + rang(), 'medaille')}<p>Votre nouveau rang</p><h2><span lang="x-ayleidoon">${r.elf}</span> ${r.fr}</h2><p>${esc(r.avis)}</p>${rang() === PLUME && memoire.clavier === null ? '<p>Désormais, il vous demandera aussi d’écrire vos réponses.</p>' : ''}<a class="vide remis" href="#/diplome">Voir votre diplôme</a>${b}</section>`; suite('');
    $('#refaire').addEventListener('click', () => { arret(); lecon(l); }); const x = $('.panneau a, .panneau button'); if (x) x.focus({ preventScroll: true });
  }
  brancherSon(); preparerSons();
  $('#trad').addEventListener('click', () => { visible = !visible; memoire.trad = visible; garder(); traduire(); });
  etoiles(); traduire(); if (l.revision) { parler(pioche('revision')); suite('Commencer', poser); } else if (memoire.nom) { parler(pioche('accueil')); suite('Continuer', decouvrir); } else demanderNom();
}

// Les cadres colorés n'apparaissent qu'après une réponse : on les charge d'avance pour qu'ils ne clignotent pas
for (const n of ['bouton_juste', 'bouton_faux', 'bouton_mot', 'bouton_reponse', 'bouton_principal', 'panneau_sombre', 'etoile_pleine']) new Image().src = `images/accessoires/${n}.webp`;

/* ---------- Adresses ---------- */
function aller() {
  arret();
  const [, page, id] = location.hash.replace(/^#/, '').split('/');
  const l = page === 'lecon' && LECONS.find((x) => x.id === id);
  const revoir = page === 'revision' && appris().length > 0;
  const enLecon = (l && ouverte(l)) || revoir; document.body.className = enLecon ? 'en-lecon' : '';
  ambiancer(enLecon, !page || page === 'lecons'); const flottant = $('#flottant'); if (flottant) flottant.remove();
  if (revoir) { document.title = 'Révision | Talkatado'; scrollTo(0, 0); lecon(seance()); return; }
  if (page === 'revision') { location.replace('#/lexique'); return; }
  if (l && ouverte(l)) { document.title = l.nom + ' | Talkatado'; choisie = null; scrollTo(0, 0); lecon(l); return; }
  if (l) { choisie = l; location.replace('#/carte'); return; }
  if (page === 'diplome' && !rang()) { location.replace('#/rang'); return; }
  document.title = (page === 'carte' ? 'Carte du ciel | ' : page === 'rang' ? 'Votre rang | ' : page === 'lexique' ? 'Votre lexique | ' : page === 'diplome' ? 'Votre diplôme | ' : '') + 'Talkatado';
  if (page !== 'lecons') scrollTo(0, 0);
  if (page === 'carte') carte(); else if (page === 'rang') pageRang(); else if (page === 'lexique') pageLexique(); else if (page === 'diplome') pageDiplome(+id || rang()); else accueil(page === 'lecons');
  if (ambiance) { document.body.insertAdjacentHTML('beforeend', `<div id="flottant">${boutonSon()}</div>`); brancherSon(); } // la musique continue : on doit pouvoir la couper d'ici
  vivre();
}
addEventListener('hashchange', aller);
aller();
