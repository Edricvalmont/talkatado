/* Emero applaudit sans lever le petit doigt. Enfin si, juste un.
   Tout est dessiné sur une toile posée à l'endroit exact de la pose, en coordonnées de 1024 × 1536. */
const SORT = { yeux: 500, doigt: 700, mains: 950, bat: 1600, periode: 1080, fois: 4 };
SORT.fin = SORT.bat + SORT.periode * SORT.fois; // les mains se dissipent, le doigt redescend, puis la fumée
SORT.stop = SORT.fin + 1900;
const DESSINS = {};
function preparerSort() { for (const n of ['main_g', 'main_d', 'main_g2', 'main_d2', 'mains_jointes', 'mains_choc', 'fumee']) if (!DESSINS[n]) { DESSINS[n] = new Image(); DESSINS[n].src = `images/emero/magie/${n}.webp`; } }

// La même fumée en violet soutenu : la nacre se perd sur des cheveux blancs
let fumeeViolette = null;
function teinter() { const i = DESSINS.fumee; if (fumeeViolette || !i.complete || !i.naturalWidth) return fumeeViolette; const z = document.createElement('canvas'), c = z.getContext('2d'); z.width = i.naturalWidth; z.height = i.naturalHeight; c.drawImage(i, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#7b4bb5'; c.fillRect(0, 0, z.width, z.height); return (fumeeViolette = z); }

function applaudir(scene) {
  const z = scene.querySelector('canvas.sort'), pieces = [...scene.querySelectorAll('[data-pose=pose6_applaudit] .piece')], c = z.getContext('2d');
  const borne = (x) => Math.max(0, Math.min(1, x)), doux = (x) => { x = borne(x); return x * x * (3 - 2 * x); };
  const montre = (yeux, doigt) => pieces.forEach((x) => x.classList.toggle('vu', x.dataset.p === 'yeux' ? yeux : +x.dataset.p === doigt));
  const image = (n, x, y, e, a) => { const i = DESSINS[n]; if (a <= 0.004 || !i.complete || !i.naturalWidth) return; c.globalAlpha = Math.min(1, a); c.drawImage(i, x, y, i.naturalWidth * e, i.naturalHeight * e); };
  function fumee(x, y, sens, t, force) { // une volute au coin de chaque œil, et une plus petite décalée
    const i = DESSINS.fumee; if (!i.complete || !i.naturalWidth) return;
    const violet = teinter();
    for (const [h, dec, a, r] of [[0.86, 0, 1, 0.5], [0.6, 17, 0.8, 0.95]]) {
      const k = (Math.floor(t / 62) + dec) % 40, suite = (k + 1) % 40, p = (t / 62) % 1;
      c.save(); c.translate(x, y); c.scale(sens, 1); c.rotate(r);
      for (const [n, q] of [[k, 1 - p], [suite, p]]) for (const [d, o] of [[violet, 1], [i, 0.55]]) { c.globalAlpha = force * a * q * o; c.drawImage(d, (n % 10) * 150, Math.floor(n / 10) * 309, 150, 309, -54.5 * h, -295 * h, 150 * h, 309 * h); }
      c.restore();
    }
    const v = 0.75 + 0.25 * Math.sin(t / 170 + x), g = c.createRadialGradient(x - sens * 14, y, 2, x - sens * 14, y, 58);
    g.addColorStop(0, `rgba(226,205,250,${0.42 * force * v})`); g.addColorStop(1, 'rgba(170,130,220,0)'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - 80, y - 60, 160, 120);
  }
  function mains(t) {
    const E = 0.98 * reduit, X = Math.max(16, bord + 14), Y = (reduit < 1 ? 268 : 190) + 7 * Math.sin(t / 620), a = doux((t - SORT.mains) / 560) * (1 - doux((t - SORT.fin) / 600)); if (a <= 0) return;
    const e = E * (0.9 + 0.1 * doux((t - SORT.mains) / 560) + 0.07 * doux((t - SORT.fin) / 600)), x0 = X + 142 * (E - e), y0 = Y + 240 * (E - e), u = e / 0.98;
    const b = t - SORT.bat, bat = b >= 0 && t < SORT.fin, p = bat ? (b % SORT.periode) / SORT.periode : 0;
    const CHOC = 0.4, ferme = !bat ? 0 : p < CHOC ? Math.pow(p / CHOC, 2.2) : 1 - doux((p - CHOC - 0.09) / 0.42); // lent à venir, las au retour
    const d = 17 * ferme * e, joint = doux((ferme - 0.8) / 0.18), apres = p >= CHOC, ec = apres ? (p - CHOC) * SORT.periode : 1e4, lueur = apres ? 1 - doux((ec - 130) / 480) : 0;
    image('main_g', x0 + d, y0, e, a * (1 - joint) * (1 - lueur)); image('main_d', x0 - d, y0, e, a * (1 - joint) * (1 - lueur));
    if (lueur > 0) { image('main_g2', x0 + (27 + 17 * ferme) * e, y0, e, a * (1 - joint) * lueur); image('main_d2', x0 - (10 + 17 * ferme) * e, y0, e, a * (1 - joint) * lueur); }
    const eclat = apres ? 1 - doux(ec / 300) : 0; image('mains_jointes', x0, y0, e, a * joint * (1 - eclat)); image('mains_choc', x0, y0, e, a * joint * eclat);
    if (ec < 620) { // l'onde du choc
      const q = ec / 620, r = (30 + 105 * (1 - Math.pow(1 - q, 3))) * u, cx = x0 + 142 * e, cy = y0 + 178 * e, g = c.createRadialGradient(cx, cy, r * 0.55, cx, cy, r);
      g.addColorStop(0, 'rgba(205,165,245,0)'); g.addColorStop(0.8, `rgba(214,180,250,${0.34 * (1 - q) * a})`); g.addColorStop(1, 'rgba(205,165,245,0)'); c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
    }
  }
  let bord = 0, reduit = 1; // sur un écran étroit, les mains se serrent dans la place qui reste à gauche du visage
  const taille = () => { const k = Math.min(2, devicePixelRatio || 1), w = Math.round(z.clientWidth * k), h = Math.round(z.clientHeight * k); if (z.width !== w || z.height !== h) { z.width = w; z.height = h; } c.setTransform(w / 1024, 0, 0, w / 1024, 0, 0); bord = Math.max(0, (scene.getBoundingClientRect().left - z.getBoundingClientRect().left) * 1024 / (z.clientWidth || 1)); reduit = bord > 60 ? Math.max(0.6, Math.min(1, (400 - bord) / 280)) : 1; };
  function dessiner(t) {
    taille(); c.clearRect(0, 0, 1024, 1536);
    const f = doux((t - SORT.yeux) / 900) * (1 - doux((t - SORT.fin - 500) / 1100));
    if (f > 0) { fumee(412, 231, -1, t, f * 0.9); fumee(566, 189, 1, t + 700, f * 0.9); }
    mains(t); c.globalAlpha = 1;
    // le doigt bat la mesure : il s'abaisse juste avant chaque choc
    const b = t - SORT.bat, p = b >= 0 && t < SORT.fin ? (b % SORT.periode) / SORT.periode : 1;
    montre(t > SORT.yeux && t < SORT.stop, t < SORT.doigt ? 0 : t < SORT.doigt + 130 ? 1 : t > SORT.fin + 750 ? 0 : t > SORT.fin + 620 ? 1 : p > 0.24 && p < 0.4 ? 1 : 2);
  }
  preparerSort();
  if (calme()) { const pose = () => dessiner(SORT.bat + SORT.periode * 0.9); pose(); Object.values(DESSINS).forEach((i) => i.complete || i.addEventListener('load', pose)); return () => {}; }
  let image0 = 0, debut = null;
  const pas = (h) => { if (debut === null) debut = h; const t = h - debut; dessiner(t); if (t < SORT.stop) image0 = requestAnimationFrame(pas); else c.clearRect(0, 0, 1024, 1536); };
  image0 = requestAnimationFrame(pas);
  return () => { cancelAnimationFrame(image0); c.clearRect(0, 0, 1024, 1536); montre(false, 0); };
}
