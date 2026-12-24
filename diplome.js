/* Le diplôme : une image de 1600 × 900 dessinée dans le navigateur, à télécharger, copier ou partager.
   Le décor et les insignes sont dans diplome-images.js, chargé seulement quand on ouvre la page. */
const jourIso = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
const dater = (r) => { if (!memoire.dates[r]) memoire.dates[r] = jourIso(); };
let chargement = null;
const chargerDiplome = () => chargement || (chargement = new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'diplome-images.js'; s.onload = ok; s.onerror = () => { chargement = null; non(new Error('décor')); }; document.head.append(s); }));
const enImage = (src) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });

async function dessinerDiplome(r) {
  await chargerDiplome();
  await Promise.all(['60px Fondamento', '60px Marcellus', "30px 'Alegreya Sans'"].map((f) => document.fonts.load(f, 'Aé’ï')));
  const [fond, insigne] = await Promise.all([enImage(DIPLOME.fond), enImage(DIPLOME.insignes[r])]);
  const z = document.createElement('canvas'), c = z.getContext('2d'), R = RANGS[r], X = 510; z.width = 1600; z.height = 900; c.drawImage(fond, 0, 0);
  const elfe = 'Fondamento, Marcellus, serif', titre = 'Marcellus, Georgia, serif', texte = "'Alegreya Sans', 'Segoe UI', sans-serif", or = '#f3cf86', nacre = '#f2eff7', doux = '#cfc4da';
  const ecrire = (t, y, px, police, couleur, large = 820, x = X, bord = 'center') => { let p = px; do { c.font = `${p}px ${police}`; p -= 1; } while (c.measureText(t).width > large && p > 18); c.fillStyle = couleur; c.textAlign = bord; c.fillText(t, x, y); return c.measureText(t).width; };
  ecrire('Mappa Daeisa', 180, 84, elfe, or);
  ecrire('Diplôme d’elfique de Balfiera', 242, 32, texte, doux);
  ecrire('Emero, professeur de la Maison Orynvael, reconnaît à contrecœur que', 338, 30, texte, nacre);
  ecrire(nom(), 432, 88, titre, nacre);
  ecrire('a mérité le rang de', 492, 30, texte, nacre);
  // l'insigne, puis le rang dans les deux langues
  c.font = `76px ${elfe}`; const w1 = c.measureText(R.elf).width; c.font = `46px ${titre}`; const w2 = c.measureText(R.fr).width, total = 124 + 26 + w1 + 24 + w2, x0 = X - total / 2, k = Math.min(124 / insigne.width, 124 / insigne.height);
  c.drawImage(insigne, x0 + (124 - insigne.width * k) / 2, 578 - insigne.height * k / 2, insigne.width * k, insigne.height * k);
  ecrire(R.elf, 602, 76, elfe, or, 900, x0 + 150, 'left'); ecrire(R.fr, 602, 46, titre, nacre, 900, x0 + 150 + w1 + 24, 'left');
  ecrire(R.diplome[0], 706, 38, elfe, or); ecrire('« ' + R.diplome[1] + ' »', 744, 27, texte, doux);
  const [a, m, j] = memoire.dates[r].split('-').map(Number), jour1 = new Date(a, m - 1, j).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  ecrire('Le ' + jour1.replace(/^1 /, '1er '), 822, 26, texte, doux, 400, 120, 'left');
  ecrire(location.protocol.startsWith('http') ? (location.host + location.pathname).replace(/(index\.html)?$/, '').replace(/\/$/, '') : 'edricvalmont.github.io/talkatado', 822, 26, texte, doux, 520, 960, 'right');
  return z;
}

async function pageDiplome(demande) {
  const max = rang(), r = demande >= 1 && demande <= max ? Math.floor(demande) : max; dater(r); garder();
  $('#app').innerHTML = `<div class="page grimoire">${entete()}<main class="large diplome"><h1>Votre diplôme</h1><figure><img id="feuille" alt="Diplôme d’elfique de ${esc(nom())}, rang ${RANGS[r].elf}, ${RANGS[r].fr}"></figure>
    <div class="boutons" hidden><button type="button" class="or" id="prendre">Télécharger</button><button type="button" class="vide" id="copier">Copier l’image</button><button type="button" class="vide" id="partager">Partager</button></div><p class="etat" role="status">Emero cherche sa plume…</p>
    ${max > 1 ? `<nav class="rangs" aria-label="Vos diplômes">${RANGS.slice(1, max + 1).map((x, i) => `<a href="#/diplome/${i + 1}"${i + 1 === r ? ' aria-current="page"' : ''}>${x.fr}</a>`).join('')}</nav>` : ''}</main></div>${pied()}`;
  const ici = $('#feuille'), etat = (t) => { if (ici.isConnected) $('.etat').textContent = t; };
  let fichier;
  try {
    const z = await dessinerDiplome(r), b = await new Promise((ok) => z.toBlob(ok, 'image/png'));
    if (!ici.isConnected) return;
    fichier = new File([b], `diplome-talkatado-${plat(nom()).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'eleve'}-${RANGS[r].elf.toLowerCase()}.png`, { type: 'image/png' });
    ici.src = z.toDataURL('image/png');
  } catch (e) { etat('Le diplôme n’a pas pu être dessiné. Rechargez la page pour réessayer.'); return; }
  etat(''); $('.diplome .boutons').hidden = false;
  $('#prendre').addEventListener('click', () => { const u = URL.createObjectURL(fichier), a = document.createElement('a'); a.href = u; a.download = fichier.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); etat('Diplôme téléchargé.'); });
  if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) $('#copier').hidden = true;
  else $('#copier').addEventListener('click', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': fichier })]); etat('Image copiée. Collez-la sur Discord.'); } catch (e) { etat('La copie n’a pas marché. Téléchargez plutôt l’image.'); } });
  if (!(navigator.canShare && navigator.canShare({ files: [fichier] }) && matchMedia('(hover: none)').matches)) $('#partager').hidden = true;
  else $('#partager').addEventListener('click', async () => { try { await navigator.share({ files: [fichier], title: 'Mon diplôme d’elfique' }); } catch (e) { /* partage annulé */ } });
}
