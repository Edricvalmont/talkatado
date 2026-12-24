/* Les sons et la musique. Le nombre est le volume de chacun, entre 0 et 1. */
const SONS = { juste: 0.075, faux: 0.075, page: 0.045, reussi: 0.09, rang: 0.095 };
const LECTEURS = {};
// iPhone et iPad ignorent le volume demandé par une page : on y passe par un réglage de gain
let audio = null;
function reglage(a) { // rend la fonction qui dose le volume de ce lecteur
  a.volume = 0.5; if (a.volume === 0.5 || !window.AudioContext || location.protocol === 'file:') return (v) => { a.volume = v; };
  audio = audio || new AudioContext(); const g = audio.createGain(); audio.createMediaElementSource(a).connect(g).connect(audio.destination); return (v) => { g.gain.value = v; };
}
const reveiller = () => { if (audio && audio.state !== 'running') audio.resume().catch(() => {}); };
const preparerSons = () => { if (!memoire.muet) for (const n in SONS) if (!LECTEURS[n]) { const a = LECTEURS[n] = new Audio(`sons/${n}.mp3`); a.preload = 'auto'; reglage(a)(SONS[n]); } };
const silence = () => Object.values(LECTEURS).forEach((a) => a.pause());
function jouer(n) {
  if (memoire.muet || document.hidden) return;
  preparerSons(); if (n !== 'page') silence(); // un son en remplace un autre, sauf la page qui se glisse dessous
  reveiller(); const a = LECTEURS[n]; a.currentTime = 0; const p = a.play(); if (p) p.catch(() => {}); // le navigateur peut refuser avant le premier clic
}
const reglerSon = (oui) => { memoire.muet = !oui; garder(); if (oui) jouer('juste'); else silence(); accorder(); };
const boutonSon = () => `<button type="button" id="son" aria-label="Sons" aria-pressed="${!memoire.muet}" title="${memoire.muet ? 'Activer les sons' : 'Couper les sons'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="corps" d="M3.5 9.5v5h3.6l5.4 4.4V5.1L7.1 9.5z"/>${memoire.muet ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.6a7.7 7.7 0 0 1 0 10.8"/>'}</svg></button>`;

/* La musique commence avec une leçon et continue sur les autres pages, jusqu'au retour à l'accueil */
const MUSIQUE = { fichier: 'sons/A Single Drop of Magic.mp3', volume: 0.06 };
let musique = null, ambiance = false, glisse = 0, regler = null, niveau = 0;
const doser = (v) => { niveau = v; regler(v); };
function ouvrirMusique() {
  musique = new Audio(encodeURI(MUSIQUE.fichier)); musique.loop = true; regler = reglage(musique);
  doser(0);
}
function accorder() { // met la musique en accord avec la page et le réglage, en fondu
  const voulue = ambiance && !memoire.muet && !document.hidden; if (!voulue && !musique) return;
  if (!musique) ouvrirMusique();
  if (voulue && musique.paused) { reveiller(); const p = musique.play(); if (p) p.catch(() => {}); }
  clearInterval(glisse); const but = voulue ? MUSIQUE.volume : 0, pas = MUSIQUE.volume / (voulue ? 50 : 16);
  glisse = setInterval(() => { doser(niveau < but ? Math.min(but, niveau + pas) : Math.max(but, niveau - pas)); if (niveau === but) { clearInterval(glisse); if (!but) { musique.pause(); if (!ambiance) musique.currentTime = 0; } } }, 50);
}
function ambiancer(enLecon, accueil) {
  if (enLecon) ambiance = true; else if (accueil) ambiance = false;
  accorder();
}
document.addEventListener('visibilitychange', accorder);
// un navigateur peut refuser la musique avant le premier geste : on réessaie à ce moment-là
for (const g of ['pointerup', 'keydown']) document.addEventListener(g, () => { if (ambiance && !memoire.muet && (!musique || musique.paused)) accorder(); });
