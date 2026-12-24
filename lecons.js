/* Le parcours : tout ce qui se corrige sans toucher au code (les répliques d'Emero sont dans repliques.js).
   Un mot ou une phrase : [elfique, français, indice]. On peut ajouter en quatrième une liste de mauvaises réponses
   [[elfique, français], …], utile quand la phrase contient un nom ou un lieu. {nom} devient le nom donné par l'élève.
   {lieu} et {lieu2} deviennent deux provinces tirées au sort dans LIEUX à chaque leçon ({de} et {de2} : « de Cyrodiil », {en} et {en2} : « en Morrowind »). « regle » est la note de grammaire montrée avant les questions. */

const CHAPITRES = [
  { nom: 'Premiers échanges', but: 'Saluer, prendre des nouvelles, prendre congé, dire que vous n’avez rien compris.' },
  { nom: 'Se présenter', but: 'Dire qui vous êtes, votre nom, d’où vous venez, qui sont les vôtres.' },
  { nom: 'Parler de soi', but: 'Votre métier, votre âge, ce que vous voyez et comment c’est.' },
  { nom: 'Goûts et passions', but: 'Ce que vous aimez, ce que vous faites avec plaisir, ce que vous voulez.' },
  { nom: 'La vie de tous les jours', but: 'Le temps, le chemin, le marché, et les ordres qu’on vous donnera.' },
  { nom: 'La Maison Orynvael', but: 'Le foyer, la mer, le sacré et la parole des anciens.' }
];

// [elfique, nom français, « je viens … », « je vais … »]. L'espace insécable garde un nom en un seul morceau dans les exercices.
const LIEUX = [
  ['Cyrod', 'Cyrodiil', 'de Cyrodiil', 'en Cyrodiil'],
  ['Nedas\u00a0Fal-sol', 'Bordeciel', 'de Bordeciel', 'en Bordeciel'],
  ['Orod-Nedmer', 'Hauteroche', 'de Hauteroche', 'en Hauteroche'],
  ['Ra’gada-sol', 'Lenclume', 'de Lenclume', 'en Lenclume'],
  ['Chimeriil-sol', 'Morrowind', 'de Morrowind', 'en Morrowind'],
  ['Ethuil-sol', 'les Îles d’Été', 'des Îles d’Été', 'aux Îles d’Été'],
  ['Sylva-sol', 'Valenbois', 'de Valenbois', 'en Valenbois'],
  ['Ta’agriil-sol', 'Elsweyr', 'd’Elsweyr', 'en Elsweyr'],
  ['Sax’heils-sol', 'le Marais Noir', 'du Marais Noir', 'au Marais Noir']
];

const LECONS = [
  /* ---- 1. Premiers échanges ---- */
  { id: 'saluts', ch: 0, nom: 'Les saluts', image: 'les_saluts', mots: [
    ['Av Arani', 'Bonjour', 'Mot à mot : face au roi.'],
    ['Auran', 'Bienvenue', 'Un hôte franchit votre porte.'],
    ['Va’calan', 'Merci', 'Mot à mot : vers la lumière.'],
    ['Av’ae', 'Pardon', 'Mot à mot : vers la paix.'],
    ['Vel', 'Oui', 'Il le dit rarement.'],
    ['Nei', 'Non', 'Il le dit souvent.'] ] },
  { id: 'nouvelles', ch: 0, nom: 'Prendre des nouvelles', image: 'astres_et_lumiere',
    regle: 'La phrase suit l’ordre du français : sujet, verbe, complément. Le verbe ne change jamais de forme.', mots: [
    ['Macerith vas illidh ?', 'Comment vas-tu ?', 'Mot à mot : comment tu vivre ?'],
    ['Ya illidh barhn', 'Je vais bien', 'Ya : je. Barhn : sûr.'],
    ['She vas, {nom} ?', 'Et toi, {nom} ?', 'She : et.',
      [['Mahir vas chim, {nom} ?', 'Où vas-tu, {nom} ?'], ['Maar vas cerith, {nom} ?', 'Que fais-tu, {nom} ?'], ['Vas illidh barhn, {nom} ?', 'Tu vas bien, {nom} ?']]],
    ['Ya cantar moraenmelia', 'Je suis fatigué', 'Mot à mot : j’ai le désir de nuit.'],
    ['Il vel', 'Peut-être', 'Mot à mot : si oui.'] ] },
  { id: 'comprendre', ch: 0, nom: 'Se faire comprendre', image: 'le_savoir',
    regle: '« Ne » se place devant le verbe : Ya admia, je comprends. Ya ne admia, je ne comprends pas.', mots: [
    ['Ya admia', 'Je comprends', 'Admia : comprendre.'],
    ['Ya ne admia', 'Je ne comprends pas', 'Cherchez la négation.'],
    ['Ya agea', 'Je sais', 'Agea : le savoir.'],
    ['Ya ne agea', 'Je ne sais pas', 'Une phrase qui vous servira.'],
    ['Marh', 'Encore', 'Il vous le dira souvent.'],
    ['Talkavoy ahelosis', 'Parlez lentement', 'Talka : parler.'] ] },
  { id: 'conge', ch: 0, nom: 'Prendre congé', image: 'mer_et_pierre', mots: [
    ['Varla cala', 'Au revoir', 'Mot à mot : que les étoiles te guident.'],
    ['Moraen barhn', 'Bonne nuit', 'Moraen : la nuit.'],
    ['Calana barhn', 'Bonne matinée', 'Calana : le matin.'],
    ['Kimeln vedui tessa', 'À bientôt', 'Mot à mot : revenir après peu.'],
    ['Varla cala, ahirar', 'Bonne route, étranger', 'Ahirar : celui qui n’est pas d’ici.'] ] },

  /* ---- 2. Se présenter ---- */
  { id: 'jesuis', ch: 1, nom: 'Je suis', image: 'les_saluts',
    regle: '« Eta » veut dire être, à toutes les personnes : ya eta, vas eta, kae eta.', mots: [
    ['Ya', 'Je', 'Celui qui parle.'],
    ['Vas', 'Tu', 'Celui à qui l’on parle.'],
    ['Kae', 'Vous', 'La seule façon dont Emero vous parle.'],
    ['Ya eta {nom}', 'Je suis {nom}', 'Eta : être.',
      [['Vas eta {nom}', 'Tu es {nom}'], ['Kae eta {nom}', 'Vous êtes {nom}'], ['Ya ne eta {nom}', 'Je ne suis pas {nom}']]],
    ['Ya eta admiarar', 'Je suis élève', 'Admiarar vient de admiar, apprendre.'],
    ['Vas eta mer', 'Tu es un elfe', 'Mer : elfe.'],
    ['Maves vas eta ?', 'Qui es-tu ?', 'Maves : qui.'] ] },
  { id: 'nom', ch: 1, nom: 'Mon nom', image: 'le_savoir',
    regle: 'Les possessifs : etaya, mon ; etavas, ton ; etaves, son ; etasae, notre ; etakae, votre.', mots: [
    ['Esse', 'Le nom', 'Tout le monde en a un.'],
    ['Maar etavas esse ?', 'Quel est ton nom ?', 'Maar : quoi. Etavas : ton.'],
    ['Etaya esse eta {nom}', 'Mon nom est {nom}', 'Etaya : mon.',
      [['Etavas esse eta {nom}', 'Ton nom est {nom}'], ['Etaves esse eta {nom}', 'Son nom est {nom}'], ['Etaya esse ne eta {nom}', 'Mon nom n’est pas {nom}']]],
    ['Etaves esse eta Emero', 'Son nom est Emero', 'Etaves : son.',
      [['Etaya esse eta Emero', 'Mon nom est Emero'], ['Etavas esse eta Emero', 'Ton nom est Emero'], ['Etakae esse eta Emero', 'Votre nom est Emero']]],
    ['Ya ne agea etavas esse', 'Je ne connais pas ton nom', 'Agea : savoir, connaître.'] ] },
  { id: 'origine', ch: 1, nom: 'Je viens de', image: 'mer_et_pierre',
    regle: '« Athrad » marque l’origine et « va » la direction : athrad Tamriel, de Tamriel ; va Tamriel, vers Tamriel.', mots: [
    ['Athrad mahir vas eln ?', 'D’où viens-tu ?', 'Mot à mot : depuis où tu arriver ?'],
    ['Ya eln athrad {lieu}', 'Je viens {de}', 'Athrad : depuis. {lieu} : {province}.',
      [['Ya eln athrad {lieu2}', 'Je viens {de2}'], ['Ya chim va {lieu}', 'Je vais {en}'], ['Ya chim va {lieu2}', 'Je vais {en2}']]],
    ['Ya aunelaï hir', 'J’habite ici', 'Aunel : la maison. Hir : ici.'],
    ['Mahir vas chim ?', 'Où vas-tu ?', 'Mahir : où. Chim : partir.'],
    ['Ya chim va {lieu2}', 'Je vais {en2}', 'Va : vers. {lieu2} : {province2}.',
      [['Ya chim va {lieu}', 'Je vais {en}'], ['Ya eln athrad {lieu2}', 'Je viens {de2}'], ['Ya eln athrad {lieu}', 'Je viens {de}']]],
    ['Ya eta ahirar', 'Je suis étranger', 'Ahirar : celui qui n’est pas d’ici.'] ] },
  { id: 'famille', ch: 1, nom: 'La famille', image: 'le_divin',
    regle: 'Un -a en fin de mot fait souvent le féminin : hanar, le frère ; hanara, la sœur.', mots: [
    ['Atar', 'Le père', 'Il commande au foyer.'],
    ['Anea', 'La mère', 'Atar she anea : les parents.'],
    ['Hanar', 'Le frère', 'Au féminin, on ajoute un -a.'],
    ['Hanara', 'La sœur', 'Pensez à hanar.'],
    ['Maranin', 'L’enfant', 'Vient de maran, naître.'],
    ['Et eta etaya hanar', 'C’est mon frère', 'Et : ce. Etaya : mon.'],
    ['Ya cantar tad hanara', 'J’ai deux sœurs', 'Cantar : avoir. Tad : deux.'] ] },

  /* ---- 3. Parler de soi ---- */
  { id: 'metier', ch: 2, nom: 'Le métier', image: 'les_biens',
    regle: 'La fin -ar désigne celui qui fait : vela, le navire ; velar, le marin.', mots: [
    ['Ceritha', 'Le travail', 'Vient de cerith, faire.'],
    ['Velar', 'Le marin', 'Vela : le navire.'],
    ['Damar', 'Le forgeron', 'Dam : le marteau.'],
    ['Estanasterar', 'Le marchand', 'Le métier de la Maison.'],
    ['Maar vas cerith ?', 'Que fais-tu ?', 'Cerith : faire.'],
    ['Ya eta damar', 'Je suis forgeron', 'Dam : le marteau.'] ] },
  { id: 'nombres', ch: 2, nom: 'Les nombres et l’âge', image: 'astres_et_lumiere',
    regle: 'On assemble les nombres : tad, deux, et pae, dix, donnent tadpae, vingt.', mots: [
    ['Es', 'Un', 'Le premier.'],
    ['Tad', 'Deux', 'Tadpae : vingt.'],
    ['Neled', 'Trois', 'Neledpae : trente.'],
    ['Pae', 'Dix', 'Autant que vos doigts.'],
    ['Tadpae', 'Vingt', 'Mot à mot : deux dix.'],
    ['Manahan aenil vas cantar ?', 'Quel âge as-tu ?', 'Mot à mot : combien d’années tu as ?'],
    ['Ya cantar tadpae aenil', 'J’ai vingt ans', 'Aenil : l’année.'] ] },
  { id: 'qualites', ch: 2, nom: 'Décrire', image: 'le_savoir',
    regle: 'L’adjectif vient après le nom : megil lorinen, une épée forte. A- au début inverse le sens : lorinen, fort ; alorinen, faible.', mots: [
    ['Alata', 'Grand', 'Le contraire de tessar.'],
    ['Tessar', 'Petit', 'Tessa : peu.'],
    ['Ilaina', 'Beau', 'Il le dit de notre langue.'],
    ['Lorinen', 'Fort', 'Comme une lame.'],
    ['Ahelosis', 'Lent', 'Il vous l’a déjà dit.'],
    ['Etavas aunel eta ilaina', 'Ta maison est belle', 'Aunel : la maison.'],
    ['Ya ne eta ahelosis', 'Je ne suis pas lent', 'À prouver.'] ] },
  { id: 'couleurs', ch: 2, nom: 'Les couleurs', image: 'le_divin',
    regle: 'La couleur suit aussi le nom : loth caran, une fleur rouge.', mots: [
    ['Agoria', 'Blanc', 'Le contraire de goria.'],
    ['Goria', 'Noir', 'Comme les cavernes.'],
    ['Caran', 'Rouge', 'Loth caran : la rose.'],
    ['Luin', 'Bleu', 'La couleur de la Maison, avec l’or.'],
    ['Wennaya', 'Vert', 'Comme les feuilles.'],
    ['Maillaren', 'Doré', 'Maillari : l’or.'],
    ['Ya damaï es loth caran', 'Je vois une fleur rouge', 'Damaï : voir. Loth : la fleur.'] ] },

  /* ---- 4. Goûts et passions ---- */
  { id: 'gouts', ch: 3, nom: 'J’aime, je déteste', image: 'le_divin',
    regle: '« Melia » veut dire aimer et « mileas » détester. Ce que l’on aime vient juste après.', mots: [
    ['Maar vas melia ?', 'Qu’aimes-tu ?', 'Maar : quoi.'],
    ['Ya melia lindil', 'J’aime la musique', 'Lind : le chant.'],
    ['Ya melia Varlais', 'J’aime les étoiles', 'Varlais : les étoiles.'],
    ['Ya ne melia gwin', 'Je n’aime pas le vin', 'Gwin : le vin.'],
    ['Ya mileas fala', 'Je déteste le froid', 'Fala : le froid.'],
    ['Ya lif', 'Moi aussi', 'Lif : aussi.'] ] },
  { id: 'passions', ch: 3, nom: 'Mes passions', image: 'les_biens',
    regle: 'Deux verbes se suivent sans rien entre eux : Ya melia lindaï, j’aime chanter.', mots: [
    ['Melianaur', 'La passion', 'Melia : l’amour. Naur : le feu.'],
    ['Lindaï', 'Chanter', 'Lind : le chant.'],
    ['Radchim', 'Voyager', 'Rad : le chemin.'],
    ['Ya melia tengwadamaï', 'J’aime lire', 'Mot à mot : voir les lettres.'],
    ['Ya melia radchim gwaith etaya hanar', 'J’aime voyager avec mon frère', 'Gwaith : avec.'],
    ['Etaya melianaur eta damcerith', 'Ma passion est la forge', 'Damcerith : forger.'] ] },
  { id: 'table', ch: 3, nom: 'À table', image: 'mer_et_pierre',
    regle: 'La faim et la soif se disent « avoir le désir de » : chulle melia, nen melia.', mots: [
    ['Chulle', 'La nourriture', 'Jamais mélangée.'],
    ['Nen', 'L’eau', 'Toutes les îles en sont entourées.'],
    ['Bas', 'Le pain', 'Le boulanger se dit basar.'],
    ['Ya cantar chulle melia', 'J’ai faim', 'Mot à mot : j’ai le désir de nourriture.'],
    ['Ya cantar nen melia', 'J’ai soif', 'Mot à mot : j’ai le désir d’eau.'],
    ['Chulle eta celwenen', 'Le plat est bon', 'Celwenen : bon.'],
    ['Va’calan gwaitha chulla', 'Merci pour le repas', 'Gwaitha : pour.'] ] },
  { id: 'vouloir', ch: 3, nom: 'Je veux, je peux, je dois', image: 'le_savoir',
    regle: 'Yavel, vouloir ; nyavel, pouvoir ; nerevar, devoir. Le second verbe suit directement.', mots: [
    ['Maar vas yavel ?', 'Que veux-tu ?', 'Yavel : vouloir.'],
    ['Ya yavel admiar', 'Je veux apprendre', 'Admiar : apprendre.'],
    ['Ya ne yavel', 'Je ne veux pas', 'Cherchez la négation.'],
    ['Vas nyavel eln ?', 'Peux-tu venir ?', 'Nyavel : pouvoir.'],
    ['Ya nerevar chim', 'Je dois partir', 'Nerevar : devoir.'] ] },

  /* ---- 5. La vie de tous les jours ---- */
  { id: 'temps', ch: 4, nom: 'Le jour et l’heure', image: 'astres_et_lumiere',
    regle: 'Le verbe ne se conjugue pas : c’est le mot de temps qui dit quand. Aen athradan, hier ; aen vedui, demain.', mots: [
    ['Et aen', 'Aujourd’hui', 'Mot à mot : ce jour.'],
    ['Aen athradan', 'Hier', 'Athradan : avant.'],
    ['Aen vedui', 'Demain', 'Vedui : après.'],
    ['Calana', 'Le matin', 'Calan : l’aube.'],
    ['Ethmoraena', 'Le soir', 'Moraen : la nuit.'],
    ['Sae chim calana', 'Nous partons au matin', 'Sae : nous.'],
    ['Aen vedui, ya kimeln', 'Demain, je reviendrai', 'Kimeln : revenir.'] ] },
  { id: 'chemin', ch: 4, nom: 'Demander son chemin', image: 'les_saluts', mots: [
    ['Rad', 'Le chemin', 'Radchim : voyager.'],
    ['Hair', 'À gauche', 'L’autre se dit forn.'],
    ['Forn', 'À droite', 'L’autre se dit hair.'],
    ['Hira', 'Là-bas', 'Hir : ici.'],
    ['Mahir eta gwinaunel ?', 'Où est la taverne ?', 'Mot à mot : la maison du vin.'],
    ['Rad eta hirasar ?', 'La route est longue ?', 'Hiras : loin.'],
    ['Ya acantagear ya', 'Je suis perdu', 'Mot à mot : je me perds.'] ] },
  { id: 'marche', ch: 4, nom: 'Au marché', image: 'les_biens',
    regle: '« Maillari », l’or, se retrouve partout : maillarcanta, acheter ; maillarestan, payer.', mots: [
    ['Maillari', 'L’or', 'Le marchand le compte.'],
    ['Manahan maillari ?', 'Combien ça coûte ?', 'Mot à mot : combien d’or ?'],
    ['Eta nahanes maillari', 'C’est trop cher', 'Nahanes : beaucoup.'],
    ['Ya maillarcanta et megil', 'J’achète cette épée', 'Megil : l’épée.'],
    ['Estanvoy ya bas', 'Donnez-moi du pain', 'Estan : donner.'],
    ['Vel, ya naster', 'Oui, j’accepte', 'Naster : recevoir.'] ] },
  { id: 'ordres', ch: 4, nom: 'Donner un ordre', image: 'le_savoir',
    regle: 'Pour ordonner, on ajoute -voy au verbe : adma, écouter ; admavoy, écoutez.', mots: [
    ['Elnvoy hir, {nom}', 'Venez ici, {nom}', 'Eln : arriver. Hir : ici.',
      [['Sotenvoy hir, {nom}', 'Attendez ici, {nom}'], ['Admavoy ya, {nom}', 'Écoutez-moi, {nom}'], ['Ofeyinvoy hir, {nom}', 'Asseyez-vous ici, {nom}']]],
    ['Sotenvoy', 'Attendez', 'Soten : attendre.'],
    ['Admavoy ya', 'Écoutez-moi', 'Adma : écouter.'],
    ['Tosaïvoy', 'Taisez-vous', 'Tosa : le silence.'],
    ['Altarvoy', 'Debout', 'Il commence souvent par là.'],
    ['Kervoy var-fen', 'Ouvrez la porte', 'Var-fen : la porte.'] ] },

  /* ---- 6. La Maison Orynvael ---- */
  { id: 'foyer', ch: 5, nom: 'Accueillir au foyer', image: 'les_saluts',
    regle: '« Suna » ouvre une bénédiction. « Ye » en tête de phrase exprime un souhait.', mots: [
    ['Aunel', 'La maison', 'Celle d’Orynvael, par exemple.'],
    ['Ye Altmeril bahr mor-ya', 'Ici est le foyer doré', 'Le plus poli des accueils.'],
    ['Aunel esar', 'La maison d’abord', 'Esar : premier.'],
    ['Suna chulle, suna Aunel', 'Bénis soient la nourriture et la maison', 'On le dit avant le repas.'],
    ['Suna etavas aunel', 'Bénie soit ta maison', 'Etavas : ton, ta.'] ] },
  { id: 'mer', ch: 5, nom: 'La mer et les navires', image: 'les_biens', mots: [
    ['Vela', 'Le navire', 'Velar : le marin.'],
    ['Velin', 'Le port', 'Vela : le navire.'],
    ['Nensol', 'L’île', 'Mot à mot : terre d’eau.'],
    ['Aethel', 'Le vent', 'Il gonfle les voiles.'],
    ['Valaethel', 'La tempête', 'Vous y entendrez le mot « vent ».'],
    ['Valaethel eln', 'Une tempête arrive', 'Eln : arriver.'],
    ['Vabria frensca, sa belle, sa baune, amaraldane aldmeris adonai', 'La vague écumante annonce les Elfes altiers', 'Il est question de la mer.'] ] },
  { id: 'sacre', ch: 5, nom: 'Le sacré et les exilés', image: 'le_divin', mots: [
    ['Ada', 'Les dieux', 'Ils sont au-dessus de tout.'],
    ['Anyammis', 'L’âme', 'Ce qui vous anime.'],
    ['Mathmeldis', 'Les exilés', 'Nous.'],
    ['Ye Ada daen vas', 'Que les dieux te protègent', 'Ye exprime le souhait. Daen : protéger.'],
    ['Suna Mathmeldiis', 'Que soient bénis les exilés', 'Suna ouvre les bénédictions.'],
    ['Calan kimeln', 'L’aube reviendra', 'Calan : l’aube.'] ] },
  { id: 'anciens', ch: 5, nom: 'La parole des anciens', image: 'mer_et_pierre', mots: [
    ['Barra agea ry sou karan', 'Portez le savoir comme une armure', 'Agea : le savoir. Karan : l’armure.'],
    ['Megil ne ranis', 'L’épée ne ment pas', 'Megil : l’épée.'],
    ['Ald ne thetnar', 'Ce qui est ancien ne meurt pas', 'Ald : ancien.'],
    ['Agea haelia ne jorane emero laloria', 'La sagesse acquise dans la souffrance jamais ne trahit', 'Haelia : ce qui est terrible.'],
    ['Va garlas agea, gravia ye goria, lattia mallari av malatu', 'Dans les cavernes du savoir, atroces et obscures, brille l’or de la vérité', 'Lattia : brille.'] ] }
];

/* Rangs : à partir de combien de leçons réussies, titre, sens, avis d'Emero, réplique à la promotion, et mot d'Emero écrit sur le diplôme */
const RANGS = [
  { des: 0, elf: 'Nedas', fr: 'Humain', avis: 'Il vous a demandé votre nom, puis l’a oublié aussitôt.', pose: 'pose4_mepris' },
  { des: 1, elf: 'Ahirar', fr: 'Étranger', avis: 'Il vous tolère, à condition que vous restiez sur le seuil.', pose: 'pose1_neutre', diplome: ['Hir, neim av var-fen.', 'Ici, mais devant la porte.'], dit: ['Auran, ahirar. Akavelarvoy av var-fen.', 'Bienvenue, étranger. Restez devant la porte.', 'pose1_neutre'] },
  { des: 4, elf: 'Admiarar', fr: 'Élève', avis: 'Il soupire un peu moins quand vous entrez.', pose: 'pose3_index', diplome: ['Etaya law naegaï… tessa.', 'Mes oreilles souffrent… un peu.'], dit: ['Et aen, kae eta admiarar. Elnvoy hir.', 'Aujourd’hui, vous êtes un élève. Approchez.', 'pose3_index'] },
  { des: 8, elf: 'Eyavar', fr: 'Disciple', avis: 'Il a parlé de vous à quelqu’un. En bien, dit-on.', pose: 'pose1_sourcil', diplome: ['Ya admaï etaves esse. Es aera.', 'J’ai dit son nom. Une fois.'], dit: ['Etasae talka eta gwaitha kae, eyavar.', 'Notre langue est faite pour vous, disciple.', 'pose5_sourire'] },
  { des: 16, elf: 'Ageanar', fr: 'Savant', avis: 'Il vous demande votre avis, puis prétend le contraire.', pose: 'pose5_sourire', diplome: ['Ya soten et. Ne admaïvoy.', 'Je l’attendais. Ne le répétez pas.'], dit: ['Kae eta ageanar. Ne admaïvoy.', 'Vous êtes un savant. Ne le répétez pas.', 'pose5_surprise'] },
  { des: 24, elf: 'Laenaren', fr: 'Digne', avis: 'Il a posé son livre pour vous écouter.', pose: 'pose5_sourire', diplome: ['Etasae athradanari adma.', 'Nos ancêtres écoutent.'], dit: ['Kae eta laenaren. Auran gwaith Aunel Orynvael.', 'Vous êtes digne. Bienvenue dans la maison Orynvael.', 'pose5_sourire'] }
];

const PROVERBES = [
  ['Barra agea ry sou karan', 'Portez le savoir comme une armure.'],
  ['Agea haelia ne jorane emero laloria', 'La sagesse acquise dans la souffrance jamais ne trahit.'],
  ['Va garlas agea, gravia ye goria, lattia mallari av malatu', 'Dans les cavernes du savoir, atroces et obscures, brille l’or de la vérité.']
];
