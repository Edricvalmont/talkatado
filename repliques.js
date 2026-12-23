/* Les répliques d'Emero : [elfique, français, pose].
   {nom} devient le nom de l'élève. {elf} et {fr} deviennent le rang de l'élève ({Elf} et {Fr} avec une majuscule).
   Une liste simple sert à tous les rangs. Une liste en trois parties suit son humeur :
   d'abord cruel (Humain, Étranger), puis sec (Élève, Disciple), puis presque aimable (Savant, Digne).
   Une réplique ne revient que lorsque toutes celles de sa liste ont été dites. Vous pouvez en ajouter autant que vous voulez. */

const N = 'pose1_neutre', S = 'pose1_sourcil', LIT = 'pose2_lit', ATT = 'pose2_attend', IDX = 'pose3_index',
  MEP = 'pose4_mepris', MOQ = 'pose4_moquerie', EXA = 'pose4_exasperation', SOU = 'pose5_sourire', SUR = 'pose5_surprise';

const DIT = {
  /* Avant la toute première leçon : il demande le nom, puis réagit */
  nom: [
    ['Maves kae eta ? Admaïvoy etakae esse.', 'Qui êtes-vous ? Dites votre nom.', S],
    ['Maar etakae esse ?', 'Quel est votre nom ?', N],
    ['Esar, etakae esse.', 'D’abord, votre nom.', IDX],
    ['Kae cantar es esse ?', 'Vous avez un nom ?', S],
    ['Tengwaïvoy etakae esse. Ahelosis.', 'Écrivez votre nom. Lentement.', ATT] ],
  nomRecu: [
    ['{nom}. Ya va garlas et vece.', '{nom}. Je l’ai déjà oublié.', MEP],
    ['{nom}… Et eta es esse ?', '{nom}… C’est un nom, cela ?', SUR],
    ['{nom}. Etaya calo cantar es esse ilaina.', '{nom}. Mon cheval, lui, a un beau nom.', MOQ],
    ['{nom}. Haelia.', '{nom}. Quelle horreur.', EXA],
    ['{nom}. Es esse tessar gwaitha es nedas tessar.', '{nom}. Un petit nom pour un petit humain.', MOQ],
    ['{nom}. Ya eta Emero. Cantadmarvoy.', '{nom}. Je suis Emero. Retenez-le.', N] ],
  nomVide: [
    ['Etakae esse, {elf}. Ya soten.', 'Votre nom, {fr}. J’attends.', ATT],
    ['Neia esse ? Marh.', 'Aucun nom ? Encore.', S],
    ['Tosa ne eta es esse.', 'Le silence n’est pas un nom.', EXA] ],
  nomPris: [
    ['Nei. Et eta etaya esse.', 'Non. Celui-là, c’est le mien.', MEP] ],

  /* Début de leçon */
  accueil: [
    [ ['Av Arani, {elf}. Altarvoy.', 'Bonjour, {fr}. Tenez-vous droit.', N],
      ['Kae kimeln. Haelia.', 'Vous revenez. Quelle horreur.', EXA],
      ['Av Arani. Ne camaïvoy etaya mappail.', 'Bonjour. Ne touchez pas à mon livre.', N],
      ['Ya tengwadamaï. Maar kae yavel ?', 'Je lis. Que voulez-vous ?', ATT],
      ['{Elf}. Etakae talhamp eta aragen.', '{Fr}. Vos chaussures sont sales.', MEP],
      ['Tosaïvoy, {elf}. Sae calanaï cerith.', 'Silence, {fr}. Nous commençons.', IDX] ],
    [ ['Av Arani, {elf}. Ofeyinvoy.', 'Bonjour, {fr}. Asseyez-vous.', N],
      ['Kae eln moraenar. Marh.', 'Vous arrivez tard. Encore.', S],
      ['Et aen, sae admiar.', 'Aujourd’hui, nous apprenons.', IDX],
      ['Kae kimeln. Celwenen.', 'Vous revenez. Bien.', N],
      ['Kervoy etakae law, {elf}.', 'Ouvrez vos oreilles, {fr}.', IDX],
      ['Ya soten kae. Tessa.', 'Je vous attendais. Un peu.', SOU] ],
    [ ['Auran, {nom}. Ofeyinvoy.', 'Bienvenue, {nom}. Asseyez-vous.', N],
      ['Av Arani, {nom}. Kae illidh barhn ?', 'Bonjour, {nom}. Vous allez bien ?', S],
      ['Ya kar etaya mappail. Talkavoy.', 'Je ferme mon livre. Parlez.', N],
      ['Etasae athradanari soten kae.', 'Nos ancêtres vous attendent.', N],
      ['Kae eln calanar. Celwenen.', 'Vous arrivez tôt. Bien.', SOU],
      ['Et aen, kae nathad ya.', 'Aujourd’hui, c’est vous qui m’enseignez.', SUR] ] ],

  /* Présentation des mots */
  apprendre: [
    ['Damaïvoy. Ya ne admaï marh.', 'Regardez bien. Je ne le répéterai pas.', IDX],
    ['Admavoy. Vedui, tosaïvoy.', 'Écoutez. Ensuite, taisez-vous.', IDX],
    ['Cantadmarvoy et talkini.', 'Retenez ces mots.', IDX],
    ['Et talkini eta ald. Eltharenaïvoy sota.', 'Ces mots sont anciens. Respectez-les.', IDX],
    ['Tengwadamaïvoy ahelosis.', 'Lisez lentement.', N],
    ['Et agea eta tessar. Gwaitha kae.', 'Cette leçon est courte. C’est pour vous.', S] ],

  /* Questions */
  sens: [
    ['Maar eta et talkin ?', 'Quel est ce mot ?', N],
    ['Maar eta ?', 'Qu’est-ce que c’est ?', S],
    ['Kae agea ?', 'Vous savez ?', S],
    ['Kimadmaïvoy.', 'Répondez.', N],
    ['Maar ya admaï ?', 'Qu’est-ce que je dis ?', N],
    ['Admarvoy, vedui talkavoy.', 'Pensez, puis parlez.', IDX] ],
  dire: [
    ['Talkavoy etasae talka.', 'Parlez notre langue.', S],
    ['Macerith sae admaï ?', 'Comment disons-nous ?', N],
    ['Maescantavoy.', 'Choisissez.', N],
    ['Etaya law soten.', 'Mes oreilles attendent.', S],
    ['Admaïvoy et… celwenen.', 'Dites-le… bien.', IDX],
    ['Ya adma kae.', 'Je vous écoute.', N] ],
  trou: [
    ['Es talkin eta daenaelen.', 'Un mot est caché.', IDX],
    ['Cantagearvoy talkin.', 'Trouvez le mot.', N],
    ['Maes talkin ?', 'Quel mot ?', S],
    ['Mahir eta talkin ?', 'Où est le mot ?', S],
    ['Cantadmarvoy.', 'Souvenez-vous.', N],
    ['Damaïvoy, vedui maescantavoy.', 'Regardez, puis choisissez.', IDX] ],
  ordre: [
    ['Cantasarilvoy talkil.', 'Construisez la phrase.', IDX],
    ['Aranvoy talkini.', 'Guidez les mots.', N],
    ['Es talkin, vedui es talkin.', 'Un mot, puis un mot.', S],
    ['Cerithvoy es talkil.', 'Faites une phrase.', N],
    ['Esar, vedui, sornar.', 'D’abord, ensuite, enfin.', IDX],
    ['Talkavoy ahelosis.', 'Parlez lentement.', N] ],

  /* L'élève demande un indice */
  indice: [
    ['Admavoy ya.', 'Écoutez-moi.', IDX],
    ['Ya gwaithcerith kae. Es aera.', 'Je vous aide. Une fois.', IDX],
    ['Marh ? Damaïvoy hir.', 'Encore ? Regardez ici.', IDX],
    ['Kae maadmaï… marh.', 'Vous demandez… encore.', EXA],
    ['Et eta es estana.', 'C’est un cadeau.', S],
    ['Kae ne agea. Ya agea.', 'Vous ne savez pas. Moi, je sais.', MOQ] ],

  /* Leçon encore fermée */
  interdit: [
    ['Neiestan.', 'C’est interdit.', MEP],
    ['Var-fen eta karen.', 'La porte est fermée.', MEP],
    ['Kae ne thaot.', 'Vous n’entrez pas.', EXA],
    ['Hir ne eta etakae hirin.', 'Ce n’est pas votre place.', MEP],
    ['Vedui, {elf}. Vedui.', 'Plus tard, {fr}. Plus tard.', MOQ] ],

  /* L'élève tarde à répondre */
  lent: [
    [ ['Gwaith et aera, sae sornaï agea unad.', 'Avec tout ce temps, je me demande si nous arriverons à la fin de la leçon.', ATT],
      ['Kae eta ahelosis. Nedas illidh tessa aera.', 'Vous êtes lent. Et les humains vivent si peu de temps.', ATT],
      ['Ya aldaï.', 'Je vieillis.', ATT],
      ['Kae moraenaï ?', 'Vous dormez ?', ATT],
      ['Magnus ofey. Kae soten.', 'Le soleil descend. Vous attendez.', ATT],
      ['Calan eln vece.', 'L’aube arrive déjà.', ATT] ],
    [ ['Gwaith et aera, sae sornaï agea unad.', 'Avec tout ce temps, je me demande si nous arriverons à la fin de la leçon.', ATT],
      ['Kae eta ahelosis. Ya soten.', 'Vous êtes lent. J’attends.', ATT],
      ['Ya tengwadamaï es mappa marh.', 'Je lis encore une page.', ATT],
      ['Admarvoy helosis.', 'Pensez vite.', ATT],
      ['Aera chim.', 'Le temps passe.', ATT],
      ['Kimadmaïvoy, {elf}.', 'Répondez, {fr}.', ATT] ],
    [ ['Ya soten, {nom}.', 'J’attends, {nom}.', ATT],
      ['Cantavoy etakae aera.', 'Prenez votre temps.', ATT],
      ['Ya eta sotenen. Et aen.', 'Je suis patient. Aujourd’hui.', ATT],
      ['Talkin eta hir. Alatageavoy.', 'Le mot est là. Cherchez.', ATT],
      ['Sae sornaï… vedui tessa ?', 'Nous finissons… bientôt ?', ATT] ] ],

  /* Bonne réponse (les surprises viennent à partir de trois d'affilée) */
  juste: [
    [ ['Vel. Kae admiar… tessa.', 'Oui. Vous apprenez… un peu.', SOU],
      ['Eta naoren. Tosaïvoy.', 'C’est juste. Taisez-vous.', SOU],
      ['Varlais daen kae.', 'Les étoiles veillent sur vous. Forcément.', SOU],
      ['Ya adma… es mer. Tessa.', 'J’entends… un elfe. Un peu.', SOU],
      ['Vel. Ne haelinvoy.', 'Oui. Ne souriez pas.', N],
      ['Eta naoren. Es aera.', 'C’est juste. Pour une fois.', SOU],
      ['Kae eta… agean ?', 'Vous êtes… intelligent ?', SUR],
      ['Naoren… Ya ne admia.', 'Juste… Je ne comprends pas.', SUR],
      ['Es nedas talka. Elnhelosis.', 'Un humain qui parle. Quelle surprise.', SUR] ],
    [ ['Vel. Marh.', 'Oui. Encore.', N],
      ['Eta naoren.', 'C’est juste.', SOU],
      ['Ceritha celwenen… tessa.', 'Bon travail… un peu.', SOU],
      ['Celwenen. Marhaïvoy.', 'Bien. Continuez.', N],
      ['Ya ne naegaï.', 'Je ne souffre pas.', SOU],
      ['Kae alataï.', 'Vous grandissez.', SOU],
      ['Va’calan. Etaya law velenaï.', 'Merci. Mes oreilles se reposent.', SUR],
      ['Kae agea… vece ?', 'Vous savez… déjà ?', SUR],
      ['Maves nathad kae ?', 'Qui vous a enseigné cela ?', SUR] ],
    [ ['Vel, {nom}.', 'Oui, {nom}.', SOU],
      ['Ceritha celwenen.', 'Bon travail.', SOU],
      ['Naoren. Sohan.', 'Juste. Comme toujours.', SOU],
      ['Etakae talka eta ilaina.', 'Votre langue est belle.', SOU],
      ['Ya agea. Kae lif.', 'Je le savais. Vous aussi.', SOU],
      ['Etakae oma eta celwen.', 'Votre voix est noble.', SUR],
      ['Etasae athradanari adma kae.', 'Nos ancêtres vous écoutent.', SUR],
      ['Ya admiar gwaith kae.', 'J’apprends avec vous.', SUR] ] ],

  /* Bonne réponse après un indice : aucune félicitation */
  aide: [
    [ ['Il ya gwaithcerith, kae nerevar cantagear.', 'Avec l’aide reçue, encore heureux que vous ayez trouvé.', MOQ],
      ['Ya cantagear. Ne kae.', 'C’est moi qui ai trouvé. Pas vous.', MEP],
      ['Es maranin kimadmaï lif.', 'Un enfant aurait répondu aussi.', MOQ],
      ['Vel. Neim ya admaï et.', 'Oui. Mais c’est moi qui l’ai dit.', S],
      ['Va’calanaïvoy ya.', 'Remerciez-moi.', MEP],
      ['Laenar eta etaya.', 'L’honneur est pour moi.', MOQ] ],
    [ ['Il ya gwaithcerith, kae nerevar cantagear.', 'Avec l’aide reçue, encore heureux que vous ayez trouvé.', S],
      ['Marh. Avo ya.', 'Encore. Sans moi, cette fois.', IDX],
      ['Ya gwaithcerith. Cantadmarvoy.', 'Je vous ai aidé. Souvenez-vous-en.', S],
      ['Naoren. Gwaith ya.', 'Juste. Grâce à moi.', S],
      ['Vel. Neim ya admaï et.', 'Oui. Mais c’est moi qui l’ai dit.', S],
      ['Kae adma. Celwenen.', 'Vous savez écouter. C’est déjà cela.', N] ],
    [ ['Avo ya, {elf}. Kae nyavel.', 'Sans moi, {fr}. Vous en êtes capable.', S],
      ['Vel. Neim kae agea et.', 'Oui. Mais vous le saviez.', S],
      ['Kae ne nerevar maadmaï.', 'Vous n’aviez pas à demander.', S],
      ['Sae cantagear gwaith.', 'Nous avons trouvé ensemble.', N],
      ['Marh. Avo ya.', 'Encore. Sans moi, cette fois.', IDX] ] ],

  /* Bonne réponse après avoir trop tardé */
  tardif: [
    [ ['Sornar !', 'Enfin !', EXA],
      ['Naoren. Neim ya eta aldar.', 'Juste. Mais je suis vieux, à présent.', S],
      ['Vel. Etasae athradanari soten lif.', 'Oui. Nos ancêtres attendaient aussi.', S],
      ['Kae kimadmaï. Moraen eln.', 'Vous répondez. La nuit tombe.', MOQ],
      ['Ahelosis, neim naoren.', 'Lent, mais juste.', N] ],
    [ ['Sornar.', 'Enfin.', N],
      ['Ahelosis, neim naoren.', 'Lent, mais juste.', N],
      ['Vel. Vedui, helosis.', 'Oui. La prochaine fois, plus vite.', S],
      ['Naoren. Ya sornaï etaya mappail.', 'Juste. J’ai fini mon livre.', S],
      ['Kae kimadmaï. Celwenen.', 'Vous répondez. Bien.', N] ],
    [ ['Sornar, {elf}.', 'Enfin, {fr}.', N],
      ['Admar ahelosis eta alatar.', 'Penser lentement est sage.', SOU],
      ['Vel. Ya soten gwaith sepredia.', 'Oui. J’attendais en paix.', N],
      ['Vel. Sotena eta laenar.', 'Oui. La patience est un honneur.', SOU],
      ['Ahelosis, neim naoren.', 'Lent, mais juste.', N] ] ],

  /* Mauvaise réponse */
  faux: [
    [ ['Nei. Kae eta eledanar.', 'Non. Vous êtes ignorant.', MEP],
      ['Etakae law eta nedasen.', 'Vos oreilles sont celles d’un humain.', MOQ],
      ['Haelia ! Etaya law eta harwar.', 'Ignoble ! Mes oreilles en sont blessées.', EXA],
      ['Kae eta nedas atalka.', 'Vous êtes un barbare.', MEP],
      ['Etaya calo agea et.', 'Mon cheval le sait.', MOQ],
      ['Unad. Unad.', 'Jamais. Jamais.', EXA] ],
    [ ['Nei. Marh.', 'Non. Encore.', MEP],
      ['Et talkin eta nedasen.', 'Ce mot est digne d’un humain.', MOQ],
      ['Admarvoy… ahelosis.', 'Pensez… lentement.', EXA],
      ['Kae va garlas. Vece.', 'Vous avez oublié. Déjà.', EXA],
      ['Kae harwaï etaya law.', 'Vous blessez mes oreilles.', MOQ],
      ['Inayen.', 'Faux.', MEP] ],
    [ ['Nei. Kae agea et talkin.', 'Non. Vous connaissez ce mot.', S],
      ['Etasae athradanari damaï kae.', 'Nos ancêtres vous regardent.', MEP],
      ['Marh, {elf}.', 'Encore, {fr}.', S],
      ['Ya ne adma et.', 'Je n’ai rien entendu.', S],
      ['Kae cantar moraenmelia ?', 'Vous êtes fatigué ?', MOQ],
      ['Nei. Es ageanar ne admaï et.', 'Non. Un savant ne dit pas cela.', MEP] ] ],

  /* Fin de leçon : ratée, réussie, sans faute */
  echec: [
    [ ['Kae eta nedas atalka. Kimelnvoy calana.', 'Vous êtes un barbare. Revenez demain matin.', EXA],
      ['Chimvoy. Kimelnvoy calana.', 'Partez. Revenez demain matin.', MEP],
      ['Ya lyraï.', 'J’en pleure.', EXA],
      ['Et ne eta talka. Eta naega.', 'Ce n’est pas une langue. C’est une souffrance.', EXA],
      ['Nedas. Sohan nedas.', 'Humain. Toujours humain.', MOQ] ],
    [ ['Nei. Kimelnvoy calana.', 'Non. Revenez demain matin.', EXA],
      ['Admiarvoy marh.', 'Apprenez encore.', MEP],
      ['Moraenaïvoy, vedui kimelnvoy.', 'Dormez, puis revenez.', EXA],
      ['Analat.', 'Quelle déception.', MEP],
      ['Alatcerithvoy marh.', 'Essayez encore.', S] ],
    [ ['Kimelnvoy vedui tessa, {elf}.', 'Revenez bientôt, {fr}.', S],
      ['Et aen ne eta celwenen.', 'Ce n’est pas un bon jour.', EXA],
      ['Velenaïvoy. Vedui, marh.', 'Reposez-vous. Ensuite, encore.', N],
      ['Alatcerithvoy marh, {elf}.', 'Essayez encore, {fr}.', S],
      ['Ageanar admiar sohan.', 'Un savant apprend toujours.', N] ] ],
  reussi: [
    [ ['Kae admiar… tessa. Kimelnvoy.', 'Vous apprenez… un peu. Revenez.', N],
      ['Sornar. Chimvoy.', 'Enfin. Partez.', EXA],
      ['Var-fen eta keren. Tessa.', 'La porte est ouverte. Un peu.', SOU],
      ['Ya ne lyraï et aen.', 'Je ne pleurerai pas aujourd’hui.', SOU],
      ['Eta… naoren.', 'C’est… juste.', SOU] ],
    [ ['Kae admiar. Varla cala.', 'Vous apprenez. Au revoir.', N],
      ['Var-fen eta keren.', 'La porte est ouverte.', N],
      ['Celwenen. Kimelnvoy calana.', 'Bien. Revenez demain matin.', SOU],
      ['Kae alataï, {elf}.', 'Vous grandissez, {fr}.', SOU],
      ['Agea eta sorna. Velenaïvoy.', 'La leçon est finie. Reposez-vous.', N] ],
    [ ['Ceritha celwenen. Varla cala, {nom}.', 'Bon travail. Que les étoiles vous guident, {nom}.', SOU],
      ['Etasae talka illidh va kae.', 'Notre langue vit en vous.', SOU],
      ['Varlais cala gwaitha kae.', 'Les étoiles brillent pour vous.', SOU],
      ['Var-fen eta keren gwaitha kae.', 'La porte vous est ouverte.', N],
      ['Ceritha celwenen. Kimelnvoy vedui tessa.', 'Bon travail. Revenez bientôt.', SOU] ] ],
  parfait: [
    [ ['Ceritha celwenen. Ya ne admaï marh.', 'Bon travail. Je ne le répéterai pas.', SOU],
      ['Anyavelen.', 'Impossible.', SUR],
      ['Maves gwaithcerith kae ?', 'Qui vous a aidé ?', S],
      ['Etaya law ne eta harwar. Elnhelosis.', 'Mes oreilles ne sont pas blessées. Quelle surprise.', SUR],
      ['Gilionalatar. Tosaïvoy.', 'Parfait. Taisez-vous.', SOU] ],
    [ ['Gilionalatar.', 'Parfait.', SOU],
      ['Ya haelin. Ne damaïvoy.', 'Je souris. Ne regardez pas.', SOU],
      ['Kae eta laenaren… tessa.', 'Vous êtes digne… un peu.', SOU],
      ['Ceritha celwenen. Ya ne admaï marh.', 'Bon travail. Je ne le répéterai pas.', SOU],
      ['Neia… neia naega.', 'Aucune… aucune souffrance.', SUR] ],
    [ ['Ya eta sariel. Tosaïvoy.', 'Je suis fier. Taisez-vous.', SUR],
      ['Gilionalatar, {nom}.', 'Parfait, {nom}.', SOU],
      ['Kae nathad ya.', 'C’est vous qui m’enseignez.', SUR],
      ['Ya sotas. Es aera.', 'Je m’incline. Une fois.', SUR],
      ['Ya haelin. Ne admaïvoy.', 'Je souris. Ne le répétez pas.', SOU] ] ]
};
