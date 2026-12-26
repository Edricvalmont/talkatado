/* Emero respire, cligne des yeux, et ses mèches bougent.
   Rien n'est redessiné : une toile WebGL recopie l'image affichée (pose, bouche, page) en la déformant à peine.
   Sans WebGL 2, ou si l'on préfère moins d'animations, l'image fixe reste en place. */
const YEUX = {
  pose1_neutre: [420, 227, 120, 57],
  pose1_sourcil: [420, 226, 120, 58],
  pose2_attend: [427, 223, 131, 56],
  pose2_lit: [428, 245, 125, 53],
  pose2_lit_page1: [428, 245, 125, 53],
  pose2_lit_page2: [428, 245, 125, 53],
  pose3_index: [421, 190, 121, 54],
  pose4_mepris: [420, 178, 130, 61],
  pose4_moquerie: [419, 180, 129, 59],
  pose5_sourire: [379, 190, 90, 46],
  pose5_surprise: [378, 181, 96, 53]
};
const VIE = { souffle: 4.6, montee: 5.5, meche: 6.5, cadence: 30 }; // secondes par respiration, amplitudes en pixels sur 1024 × 1536, images par seconde
const LOCAL = location.protocol === 'file:'; // sans serveur, le navigateur interdit ces images à WebGL : on lit leur copie intégrée
const cheminYeux = (p) => `images/emero/vie/${p}_yeux.webp`, cheminMeches = (p) => `images/emero/vie/${p}_meches.png`;
const nomPose = (src) => decodeURIComponent(src).split('/').pop().replace(/\.webp.*$/, '');

const vie = { toile: null, gl: null, poses: new Map(), image: 0, avant: 0, depuis: 0, cible: null, morte: false, cligne: 0, double: false };
const integrees = (window.EMERO_INTEGRE = {}), scripts = {};
function charger(src) { // une image que WebGL accepte
  const ouvrir = (x) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = x; });
  if (!LOCAL) return ouvrir(src);
  const cle = src.includes('/magie/') ? 'magie' : nomPose(src).replace(/\.png$/, '').replace(/_(meches|yeux)$/, '');
  const paquet = src.includes('/bouches/') ? Object.keys(BOUCHES).find((p) => cle.startsWith(p)) : cle;
  scripts[paquet] = scripts[paquet] || new Promise((ok, non) => { const s = document.createElement('script'); s.src = `images/emero/vie/local/${paquet}.js`; s.onload = ok; s.onerror = non; document.head.append(s); });
  return scripts[paquet].then(() => (integrees[src] ? ouvrir(integrees[src]) : Promise.reject(new Error(src))));
}

const SOMMETS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x, 1.-p.y); gl_Position = vec4(p*2.-1., 0., 1.); }`;
const PIXELS = `#version 300 es
precision highp float; in vec2 v; out vec4 c; uniform sampler2D dessin, meches; uniform float t, souffle, force; uniform vec2 ampl;
void main(){
  vec2 q = v*vec2(1024.,1536.), d = vec2(0.);
  // la poitrine se soulève : rien aux hanches, tout aux épaules, et la tête suit
  float haut = smoothstep(1010., 470., q.y), torse = smoothstep(1000., 760., q.y)*smoothstep(400., 560., q.y);
  d.y -= ampl.x*souffle*haut; d.x += (q.x-520.)*.007*souffle*torse;
  // la tête oscille imperceptiblement autour du cou
  float tete = smoothstep(440., 340., q.y), a = tete*(.0030*sin(t*.61)+.0016*sin(t*1.07+1.3));
  d += vec2(-(q.y-400.), q.x-540.)*a*vec2(1.,1.);
  // les mèches : un courant d'air lent, une rafale de temps en temps
  float w = texture(meches, v).r, air = .62+.38*sin(t*.37)*sin(t*.23+2.);
  d.x += w*ampl.y*air*(.75*sin(t*1.45+q.y*.013+q.x*.006)+.35*sin(t*2.7+q.y*.031-q.x*.017));
  d.y += w*ampl.y*air*(.32*sin(t*1.9+q.x*.021+.8));
  vec2 s = (q-d*force)/vec2(1024.,1536.);
  c = texture(dessin, s, -.6); if (s.y < 0. || s.x < 0. || s.x > 1.) c = vec4(0.); c.rgb *= .93;
}`;
function ouvrirToile() {
  if (vie.gl || vie.morte) return !!vie.gl;
  const z = document.createElement('canvas'), gl = z.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) { vie.morte = true; return false; }
  const pr = gl.createProgram();
  for (const [g, s] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, PIXELS]]) { const h = gl.createShader(g); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { vie.morte = true; return false; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  vie.u = {}; for (const n of ['dessin', 'meches', 't', 'souffle', 'force', 'ampl']) vie.u[n] = gl.getUniformLocation(pr, n);
  gl.uniform1i(vie.u.dessin, 0); gl.uniform1i(vie.u.meches, 1); gl.uniform2f(vie.u.ampl, VIE.montee, VIE.meche);
  z.addEventListener('webglcontextlost', () => { vie.gl = null; vie.poses.clear(); document.querySelectorAll('.emero.vivant').forEach((x) => x.classList.remove('vivant')); });
  vie.toile = z; vie.gl = gl; return true;
}
function texture(unite, image, fin) {
  const gl = vie.gl, x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unite === 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); if (fin) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fin ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  return x;
}
// Tout ce qu'il faut pour faire vivre une pose ; rend null tant que ce n'est pas chargé
function pose(e) {
  const plans = [...e.querySelectorAll('.plan')], cle = plans.map((x) => x.getAttribute('src')).join() + e.querySelectorAll('.piece').length;
  let o = vie.poses.get(cle); if (o) { vie.poses.delete(cle); vie.poses.set(cle, o); return o.pret ? o : null; }
  o = { pret: false, cle, images: {}, dessus: '', base: '' }; vie.poses.set(cle, o);
  const noms = plans.map((x) => nomPose(x.getAttribute('src'))), src = [...e.querySelectorAll('img')].map((x) => x.getAttribute('src')).concat(cheminMeches(noms[0]), noms.filter((n) => YEUX[n]).map(cheminYeux));
  Promise.all(src.map((s) => charger(s).then((i) => { o.images[s] = i; }))).then(() => { o.pret = true; }, () => { o.rate = true; });
  while (vie.poses.size > 4) { const [k, v] = vie.poses.entries().next().value; if (vie.gl) [v.dessin, v.meches].forEach((x) => x && vie.gl.deleteTexture(x)); vie.poses.delete(k); }
  return null;
}
const cadrer = (x) => ['left', 'top', 'width', 'height'].map((k, i) => Math.round(parseFloat(x.style[k]) / 100 * (i % 2 ? 1536 : 1024)));
// Recompose le dessin si la page, la bouche ou les paupières ont changé
function composer(e, o, paupiere) {
  const gl = vie.gl, plan = e.querySelector('.plan.vu') || e.querySelector('.plan'), base = plan.getAttribute('src'), nom = nomPose(base), calques = [...e.querySelectorAll('.piece.vu,.bouche.vu')].map((x) => [x.getAttribute('src'), cadrer(x)]);
  if (paupiere && YEUX[nom]) calques.push([cheminYeux(nom), YEUX[nom], paupiere - 1]);
  const dessus = calques.map((x) => x[0] + (x[2] || 0)).join(); if (base === o.base && dessus === o.dessus) return;
  if (base !== o.base) { if (o.dessin) gl.deleteTexture(o.dessin); o.dessin = texture(0, o.images[base], true); o.zones = []; }
  if (!o.meches) o.meches = texture(1, o.images[cheminMeches(nomPose(e.querySelector('.plan').getAttribute('src')))], false);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.dessin); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const zones = calques.map((x) => x[1]);
  for (const [x, y, w, h] of [...o.zones, ...zones]) { // on ne renvoie à la carte graphique que les petites zones touchées
    const z = document.createElement('canvas'), c = z.getContext('2d'); z.width = w; z.height = h; c.drawImage(o.images[base], x, y, w, h, 0, 0, w, h);
    for (const [s, [a, b, l, m], k] of calques) { const i = o.images[s]; if (k === undefined) c.drawImage(i, a - x, b - y, l, m); else c.drawImage(i, k * l, 0, l, m, a - x, b - y, l, m); }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, z);
  }
  if (zones.length || o.zones.length) gl.generateMipmap(gl.TEXTURE_2D);
  o.zones = zones; o.base = base; o.dessus = dessus;
}
function paupieres(h) { // 0 ouvert, 1 à demi, 2 fermé
  if (!vie.cligne) vie.cligne = h + 1500 + Math.random() * 2500;
  const t = h - vie.cligne; if (t < 0) return 0;
  if (t < 45) return 1; if (t < 135) return 2; if (t < 190) return 1;
  vie.double = !vie.double && Math.random() < 0.16; vie.cligne = h + (vie.double ? 130 : 2800 + Math.random() * 4200); return 0; // il cligne peu, parfois deux fois de suite
}
function battre(h) {
  vie.image = requestAnimationFrame(battre); if (h - vie.avant < 1000 / VIE.cadence - 4) return; vie.avant = h;
  const e = document.querySelector('.scene .emero.la:not(canvas), .hero .emero');
  if (!e) { if (!document.querySelector('.scene')) { cancelAnimationFrame(vie.image); vie.image = 0; } return; }
  const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
  const o = pose(e); if (!o || !ouvrirToile()) return;
  if (vie.cible !== e) { vie.cible = e; vie.depuis = h; }
  try { composer(e, o, paupieres(h)); } catch (x) { vie.morte = true; cancelAnimationFrame(vie.image); vie.image = 0; document.querySelectorAll('.emero.vivant').forEach((y) => y.classList.remove('vivant')); return; }
  const gl = vie.gl, k = Math.min(2, devicePixelRatio || 1), w = Math.min(1024, Math.round(r.width * k)), H = Math.round(w * 1.5), t = h / 1000, f = Math.min(1, (h - vie.depuis) / 1400);
  if (vie.toile.width !== w || vie.toile.height !== H) { vie.toile.width = w; vie.toile.height = H; }
  gl.viewport(0, 0, w, H); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.dessin); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.meches);
  gl.uniform1f(vie.u.t, t); gl.uniform1f(vie.u.souffle, (Math.exp(Math.sin(t * Math.PI * 2 / VIE.souffle)) - 0.368) / 2.35); gl.uniform1f(vie.u.force, f * f * (3 - 2 * f)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  let z = e.querySelector('canvas.vif'); if (!z) { z = document.createElement('canvas'); z.className = 'vif'; e.append(z); }
  if (z.width !== w || z.height !== H) { z.width = w; z.height = H; }
  const c = z.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(vie.toile, 0, 0); e.classList.add('vivant');
}
const vivre = () => { if (!vie.image && !vie.morte && !calme()) vie.image = requestAnimationFrame(battre); };
