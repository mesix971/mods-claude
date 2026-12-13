# Changelog

## publication

- **2026-10-29** — Le dépôt passe sous licence MIT (`LICENSE`).
- **2026-10-06** — Les mods s'installent depuis une marketplace
  (`.claude-plugin/marketplace.json`) : `claude plugin marketplace add
  mesix971/mods-claude`. README écrit pour le public, bande-annonce animée en
  tête, film publié sur GitHub Pages (`docs/`).

## présentation

- **2026-10-29** — La vidéo de présentation (`promo/video.mts`) : douze plans
  légendés en anglais (ses cartons, un diable à ressort, la fête et le petit
  nuage, les minis, la sueur et la visière, une montée de niveau, un numéro
  sur la bande d'atelier, vu de près), chaque image tirée du vrai moteur comme
  les GIF de la vitrine et prise au milieu de son intervalle : à la bascule
  entre deux poses, elles se chevauchent ou s'éteignent ensemble. 1280×720,
  20 images par seconde, 50 s, sans son ; la vidéo reste dans
  `promo/vitrine-travail/`, hors de git.
- **2026-10-29** — La description du dépôt GitHub passe en anglais.
- **2026-10-29** — La vitrine : le README montre 56 de ses scènes, chacune en
  SVG animé tiré du vrai moteur (`promo/vitrine.mts`), et trois numéros sur
  la bande d'atelier en GIF. Résumé en anglais en tête. Bande-annonce et film
  repris avec le nouveau moteur : la visière, les médailles, les jeux de
  cartons, les sorties des minis, la sueur ; dans la bande-annonce, chaque
  scène garde ses propres dessins repris.
- **2026-10-11** — Film et bande-annonce : dans le chapitre « Sous-agents »,
  chaque mini-Clawd a la couleur de son modèle (Haiku, Sonnet, Fable).
- **2026-10-08** — Film : nouveau chapitre « Compactage ».
- **2026-10-08** — Film et bande-annonce régénérés : la boucle des trois
  cartons, et la bulle au-dessus de Clawd dans la scène du boulot. Textes du
  film et du README mis à jour.
- **2026-10-07** — Film et bande-annonce régénérés avec les nouveaux cartons.
  Dans la bande-annonce, la scène est décalée vers la droite pour que la pile
  de cartons ne touche pas le texte des jauges.
- **2026-10-06** — Film « Adopte un Clawd » (`promo/`) :
  - nouvelle scène sur les jauges de quotas ;
  - mise en page refaite pour qu'aucun texte ne chevauche l'interface, à
    toutes les largeurs ;
  - format portrait sur mobile ;
  - généré depuis le code des mods.

## clawd

- **0.25.0** — 2026-12-13 — Le jour de grâce de la série est limité à un par
  semaine : manquer un jour sur deux ne la garde plus. Le ciel de son feu en
  fond de l'app suit l'heure réelle : nuit étoilée, aube rosée, jour clair sans
  étoiles, soir orangé où le feu luit le plus.

- **0.24.0** — 2026-12-12 — Son feu de camp grandit pour de bon avec la
  série : la flamme de la bande est bien plus haute à une semaine et à un
  mois, et le grand feu en fond de l'app grandit aussi (flammes, lueur et
  braises). Son aura n'apparaît plus qu'en pause : elle s'efface pendant que
  Claude travaille.

- **0.23.0** — 2026-12-06 — Un jour de grâce pour sa série : un jour manqué ne
  la casse plus. Ce jour-là, son feu baisse d'un palier sans s'éteindre, puis
  la série reprend à ton retour (le jour manqué ne compte pas). Deux jours
  manqués la cassent toujours.

- **0.22.1** — 2026-11-26 — Son thème est reposé quand une app s'attache à la
  session (ton téléphone qui l'ouvre après coup, par exemple), et
  `/clawd thème ?` dit où il en est : les apps attachées, et ce que l'app a
  répondu à la dernière pose.

- **0.22.0** — 2026-11-26 — Son feu de camp en fond de l'app. Derrière la
  conversation, une nuit chaude sous les étoiles (un crépuscule crème en
  mode clair), et son feu épinglé en bas à droite : flammes qui ondulent,
  braises qui montent, étoiles qui scintillent, le tout lentement. Il tient
  sur un écran large comme sur un téléphone. `/clawd thème` le retire avec
  les couleurs. Les tests suivent les types de Claude Code 2.1.331 : la
  validation stricte y passe.

- **0.21.0** — 2026-11-26 — L'app prend ses couleurs. Un thème « Clawd » sur
  toute l'app (bureau et mobile, Claude Code 2.1.331 ou plus récent) : son
  terracotta en accent, des gris chauds tirés de sa teinte, la nuit au coin
  du feu en sombre, du papier crème en clair. Posé à l'ouverture d'une
  session ; `/clawd thème` le retire ou le remet, et ton choix est gardé.

- **0.20.0** — 2026-11-22 — Son feu au naturel, et tout ce qu'il sait dans sa carte.
  - **Son feu** : plus de quota (une activité sur trois, c'était trop). Il
    sait que son feu est là et s'en sert pour une raison : une bûche quand il
    baisse (tous les quarts d'heure), un carton vide brûlé après son
    déménagement, ses pattes au chaud quand il est fatigué, le soir ou tôt le
    matin, sa guimauve quand il a faim.
  - **Sa carte, onglet 🎓** : tout ce qu'il sait faire, par famille (au
    repos, ses danses, autour du feu, dans sa tête, ses cartons, avec toi et
    Claude, sur toute la bande). Une pastille cliquée le montre en direct, et
    il le rejoue sur sa bande. La version qui apprend la nuit garde ses
    leçons du soir à part, au-dessus.

- **0.19.3** — 2026-11-22 — Il vit davantage autour de son feu. Quand il brûle
  (ta série de jours), une activité sur trois se passe près de lui : une bûche
  à remettre, un carton à brûler, ses pattes à réchauffer (avant, une sur sept
  environ). Et quand il a faim, il grille le plus souvent une guimauve plutôt
  que de sortir un cookie.

- **0.19.2** — 2026-11-19 — Il se dessine de nouveau avec toutes les versions de
  l'app. Le correctif 0.19.1 n'avait qu'un crochet, filtré sur deux noms de
  rangée ; un moteur d'avant 2.1.325 (sans rangées par mod) ne le reconnaissait
  pas, et Clawd ne s'y dessinait plus. Deux crochets désormais : le sien, et
  celui de la rangée d'atelier.

- **0.19.1** — 2026-11-15 — Il retrouve sa place à droite des lignes d'atelier.
  Depuis Claude Code 2.1.325, l'app dessine une rangée par mod et les empile :
  son coin tombait sous les lignes d'atelier, et la bande doublait de hauteur.
  Il se dessine maintenant dans la rangée d'atelier, et la sienne s'efface ;
  sans atelier, il garde la sienne.

- **0.19.0** — 2026-11-10 — Il a une conscience.
  - **Ses besoins** : sa faim, sa soif, son envie de bouger et sa curiosité
    montent avec le temps. Quand l'un presse, il y pense (une bulle, son
    cookie dedans), puis fait ce qui le comble. Te regarder travailler nourrit
    sa curiosité. Il ne mange et ne boit plus que par besoin : ni le hasard
    ni ton 🎲 ne lui sortent plus un cookie ou un café.
  - **Ses émotions durent** : fier dix minutes après un push, une délivrance
    ou un niveau ; inquiet tant que les échecs s'enchaînent ; vexé si tu le
    zappes trois fois de suite (il te tourne le dos, une caresse l'apaise).
    Elles colorent ce qu'il choisit de faire, et il y repense au repos.
  - **Ton rythme** : au bout de trois jours, il connaît tes heures. Endormi,
    il se lève tout seul dix minutes avant la tienne et te guette ; il t'attend
    si tu tardes, et bâille à ton heure de fin. Il note pour ça l'heure de ton
    premier et de ton dernier signe de vie de chaque jour (une session
    ouverte, un message), sur quatorze jours, dans le stockage du mod.
  - **Ses pensées** : 💭 au survol, `/clawd` et sa carte disent en une phrase
    ce qui lui passe par la tête. Endormi, ce dont il rêve.
  - Huit scènes de pensée (91 en tout) : `faim`, `soif`, `bougeotte`,
    `curieux`, `fier`, `inquiet`, `boude`, `guette`.

- **0.18.4** — 2026-11-09 — Endormi, il se réveille quand tu lui demandes de
  rejouer une leçon depuis sa carte.

- **0.18.3** — 2026-11-09 — Ses leçons en numéro se voient enfin.
  - Dans l'onglet 🎓 de sa carte, un numéro se joue en direct sur une bande
    d'exemple arrangée pour lui. Ta bande n'a pas toujours ce qu'il lui faut :
    deux étapes pour le jongleur, un build vert pour la réconciliation…
    Le bouton « ↻ Revoir ici » le relance.
  - « Qu'il la joue sur sa bande » dit maintenant la vraie raison d'un refus :
    ce qui manque à ta bande (le numéro est alors rejoué dans la carte).
  - Occupé par une petite scène, il la finit puis joue le numéro, au lieu de
    te dire de réessayer.

- **0.18.2** — 2026-11-09 — Plus rien ne sort de sa toile.
  - Une scène qui interrompt son déménagement se jouait là où il s'était
    arrêté, jusqu'à 24 unités à droite ou 100 à gauche de chez lui : ce qu'il
    tient (sa feuille, sa fusée, sa canne à pêche…) sortait de sa toile, coupé.
    Il fait maintenant quelques pas jusqu'à l'endroit le plus proche où toute
    sa scène tient, ses cartons restant posés. Jusqu'où va chaque scène est
    calculé d'après son dessin (vérifié dans un navigateur, scène par scène).
  - Son yoyo ne descend plus sous le sol.
- **0.18.1** — 2026-11-09 — Ses pastilles de leçons se distinguent.
  - Deux leçons du même jour ne se confondent plus : chaque pastille porte
    son numéro (« n° 2 · 15/10 »). Une leçon corrigée (texte, scène) se
    redessine aussitôt dans la carte ouverte.
- **0.18.0** — 2026-11-09 — Un onglet 🎓 pour ses leçons, dans sa carte.
  - Quand une version qui le fait apprendre lui en fournit (`carteEnPlus.lecons`),
    sa carte gagne l'onglet « 🎓 Ses leçons » : une pastille par date, la plus
    récente d'abord ; la leçon choisie se rejoue en direct dans la carte (sa
    scène, avec le déguisement qui va avec), et « ▶ Qu'il la joue sur sa
    bande » la lui fait jouer en vrai (une scène ou un numéro sur toute la
    bande). Sans leçon, rien ne change.
- **0.17.0** — 2026-11-09 — Une Clawdette lui rend visite.
  - Une nouvelle visite rare au repos, une sur trois, de jour comme de
    nuit : une petite Clawdette rose, un nœud rouge sur la tête, arrive en
    trottinant. Il ouvre de grands yeux et rougit ; ils s'assoient côte à
    côte, un cœur monte entre eux, elle lui fait un bisou (des cœurs dans
    ses yeux), puis elle repart et il la salue de la patte. Elle garde son
    rose quelle que soit la teinte de Clawd.
- **0.16.6** — 2026-11-08 — Son déménagement ne passe plus dans son feu.
  - Son feu est dessiné devant ses chorégraphies : lui et ses cartons passent
    derrière, jamais dedans. Le carton posé juste derrière le feu roussit
    petit à petit (une tache brune qui s'étend, un cœur noirci, un filet de
    fumée), et il part ainsi avec la pile qu'il pousse.
- **0.16.5** — 2026-11-04 — Son feu de camp, plus joli.
  - Une flamme ronde et pleine (rouge dehors, jaune au cœur, dégradé doux),
    posée sur un tas de bûches clair avec son creux, entre deux pierres,
    plus lisible que la flamme effilée de la 0.16.4.
- **0.16.4** — 2026-11-04 — Son étoile et son feu, tout en douceur.
  - Plus de bords nets : son étoile (niveau 20) n'a plus de trait sombre, ses
    branches sont arrondies et floues, une ombre brune diffuse la détache de
    son corps. Son feu de camp aussi : flammes en gouttes lisses (rouge,
    jaune, cœur blanc) qui se fondent l'une dans l'autre au lieu de
    clignoter, lueur dorée, bûches arrondies, pierres, étincelles rondes.
    Ses scènes autour du feu (carton, bûche) suivent.
- **0.16.3** — 2026-11-04 — Son étoile du torse (niveau 20), lisse.
  - Une vraie étoile à cinq branches, plus grande, au liseré foncé et au
    reflet blanc, à la place de ses petits carrés : on la voit bien, sur
    toutes ses couleurs. Elle sert aussi à la médaille de sa cérémonie.
- **0.16.2** — 2026-11-04 — Sa bulle 💬 (son mot de la nuit à lire).
  - Sur le bureau, une bulle de parole en pixel art qui flotte, trois points
    qui s'allument l'un après l'autre, au lieu d'un emoji figé ; un bouton
    sans dessin par-dessus pour la lire. Au terminal, l'emoji reste.
  - Un clic l'efface toujours : sa bulle s'en va d'abord, puis le mot est
    retenu comme lu (une écriture ratée réessaie). Avant, une écriture ratée
    la laissait à l'écran.
  - Lue dans une session, elle s'en va aussi des autres sessions ouvertes au
    tic suivant ; avant, elle y restait.
- **0.16.1** — 2026-11-02 — Ses numéros sur la bande ne le font plus sauter.
  Une cible qui quitte la bande en route (un plan vidé en fin de tour) ne
  coupe plus son numéro : coupé, il passait d'un coup de la bande à son coin.
  Son coin ne se vide qu'une fois le dessin de son numéro posé, et à la fin ce
  dessin s'efface avant que son coin revienne : plus d'instant sans lui, ni
  deux Clawd à la fois.
- **0.16.0** — 2026-11-02 — Il s'occupe de son feu de camp. Quand son feu
  brûle, quatre activités s'ajoutent à son tirage au repos : 🔥 il y jette un
  de ses cartons (qui flambe, il recule ébloui, puis se réchauffe aux braises),
  🪵 il y remet une bûche (étincelles), ♨ il s'y réchauffe les pattes, 🍡 il y
  fait griller une guimauve qu'il croque, les yeux en cœur.
- **0.15.1** — 2026-11-02 — Sa série devient un feu de camp : la flamme sur
  son ventre faisait trop avec sa médaille. Un petit feu (bûches, pierres) au
  sol à sa droite, chez lui, qui grandit à une semaine et à un mois ; il reste
  allumé la nuit et pendant qu'il rentre à pied.
- **0.15.0** — 2026-11-02 — Son aura de Légende.
  - Au niveau 50, une lumière douce et translucide l'entoure : un halo qui
    respire, des flammes floues qui ondulent, des orbes qui gravitent autour
    de lui (devant son ventre, derrière son dos) et des étincelles. Elle le
    suit partout : de face, de profil, en sautant, endormi, dans ses numéros
    et sur sa carte. Jamais sur ses minis. Son trait sombre ne se pose plus
    que sur ses pixels pleins, pour ne pas la ternir.
  - Elle s'accentue : une couronne d'orbes et des flammes plus hautes au 60,
    le cœur blanc au 75, l'arc-en-ciel et des braises au 100. Le toast de son
    niveau le dit (« Une aura l'entoure ✨ », « Son aura s'intensifie ✨ »).
- **0.14.0** — 2026-11-02 — Sa carte, et ses mots en entier.
  - ⭐ au survol (ou `/clawd carte`) : sa carte à collectionner, dans un
    panneau. On y voit son portrait vivant en grand, son grade et son modèle,
    son expérience, ses performances, ses qualités en étoiles (ardeur,
    ténacité, fidélité, tendresse), son humeur et ses hauts faits. Le cadre
    suit son grade, holographique pour une Légende. Un second clic la range.
  - 💬 (ou `/clawd mots`) : son mot de la nuit en entier, dans l'onglet « Ses
    mots » de sa carte, au lieu d'un toast qui le coupait ; il y reste à
    relire.
  - Là où l'app n'ouvre pas de panneau, la carte s'ouvre dans sa bande,
    au-dessus de lui, avec ✕ pour la ranger.

- **0.13.1** — 2026-11-02 — Sa flamme de série, et une série qui ne recule plus.
  - Une petite flamme vacille sur son ventre, en face de sa médaille, dès 2
    jours de suite ensemble ; elle grandit à une semaine, puis à un mois.
  - Sa série ne recule plus : une session se compte le jour où on la voit, et
    un jour plus ancien que le dernier compté ne la fait jamais retomber.

- **0.13.0** — 2026-11-02 — Ses grades et sa reconnaissance.
  - Des grades nommés : Apprenti (1), Compagnon (5), Artisan (10), Maître
    (20), Grand Maître (30), Légende (50). Un grade franchi a sa cérémonie
    (une grande médaille descend jusqu'à son cou), à la place de l'étoile.
  - Plus de paliers sur son ventre : un ruban (3), deux étoiles (30), l'étoile
    dans ses lauriers (40), des lauriers qui rayonnent (50).
  - Ses hauts faits (table `FAITS`, grades.ts) : délivrance, phénix, 1 000
    et 10 000 outils, cent caresses, cent sessions, noctambule, une semaine
    et un mois de suite, un mois et un an ensemble ; fêtés une fois (la
    cérémonie pour un épique ou un légendaire), gardés avec leur date.
  - Sa série de jours ensemble et sa date d'adoption. `/clawd livret` : ses
    grades, ses hauts faits, votre vie commune ; ⭐ dit son grade, le
    prochain, sa série et ses hauts faits.
- **0.12.0** — 2026-10-31 — Il réagit à plus de choses, et ses minis ont du
  caractère.
  - Git : un pull qui ramène des nouveautés, un colis tombe du ciel et il
    l'ouvre (une réussite comme une fête : humeur, expérience) ; une branche
    nouvelle, il plante son drapeau.
  - Sur la bande : un quota qui repart (il souffle et fait la fête), une
    conversation qui coûte cher (il retourne ses poches), un sous-agent
    interrompu (il le console). Ses réactions sont une table (`REACTIONS`,
    bande.ts) : une ligne et un numéro en ajoutent une.
  - Ses minis selon leur modèle : Haiku est pressé, Opus posé, Fable
    scintille (dans son coin comme sur la bande).
- **0.11.0** — 2026-10-31 — Il a l'air de comprendre ce que tu fais.
  - Son regard : quand quelque chose change sur la bande d'atelier, ses yeux
    s'y tournent quelques secondes, quoi qu'il fasse (ses minis aussi).
  - Sa mémoire : il retient le moment fort de sa journée (une délivrance après
    une série d'échecs, une galère, un push). Le lendemain matin, après son
    réveil, il s'en souvient : le trophée dans sa bulle (`souvenir`), ou
    l'orage d'une galère pas finie, et il serre les poings (`revanche`).
  - Le coup de pouce : des modifs attendent un commit depuis 30 min (atelier
    0.13.0) ; il va se planter à côté du bouton, le montre, tape du pied bras
    croisés, et rentre. Il ne clique jamais. Au plus une fois toutes les 20 min.
- **0.10.2** — 2026-10-31 — Chaque mini va à la pastille de SON sous-agent
  (d'après son identifiant), depuis sa vraie case : plus de supposition sur
  l'ordre des pastilles d'atelier.
- **0.10.1** — 2026-10-31 — La sieste sur une pastille souffle des bulles en
  pixels au lieu de « zzz » écrits : sur la bande, pas un mot (vérifié par un
  test sur tous les numéros).
- **0.10.0** — 2026-10-31 — Plus fluide, plus d'actions.
  - Fluidité : il prend son élan et freine (sa silhouette de profil, tassée), et
    fait demi-tour (profil, face, profil) au lieu de se retourner d'un coup ;
    ses pattes suivent sa vitesse réelle ; chaque numéro tire une variante au
    lancement (salto simple ou double, ordre du pop-corn, roulades du petit…).
  - Il réagit à la bande en direct : un build raté (il tape dessus), un quota
    au rouge (il le retient), un sous-agent fini (il contrôle son travail),
    une étape faite (il la félicite), au plus une fois toutes les 90 s.
  - Ses minis jouent entre eux pendant que leurs sous-agents travaillent :
    saute-mouton, pyramide, passe à deux ; ceux qui ne jouent pas regardent
    depuis leurs cases au lieu de disparaître le temps d'un numéro.
  - Quand il s'ennuie : le funambule sur une jauge, la sieste sur une pastille.
- **0.9.0** — 2026-10-31 — L'équipe : ses minis sortent sur la bande. Chacun
  court à la pastille de son sous-agent, dans la couleur de son modèle, la
  tapote, la soulève au-dessus de sa tête, sautille avec et rentre dans sa
  case ; Clawd les envoie et les encourage depuis son coin (tiré deux fois plus
  souvent). La grande scène sait faire jouer plusieurs acteurs à la fois
  (`Numero.copains`).
- **0.8.0** — 2026-10-30 — Deux numéros de plus sur la bande : le petit (il
  rapetisse, saute d'une pastille à l'autre et court sur l'orbe qui roule sous
  lui ; tiré deux fois plus souvent que les autres) et le géant (il grandit, fait
  trembler les pastilles et en chiquenaude une très haut). Un numéro peut avoir
  un `poids` dans le tirage.
- **0.7.2** — 2026-10-29 — Ce que l'annuaire d'Anthropic sait lire : `$`
  n'est plus le nom d'un type, `h` (que le JSX appelle) et `e` ne nomment plus
  de variables, et le crochet des permissions rend la demande
  telle quelle (`return next(e)`) après avoir levé sa patte. Quand une règle
  tranche la demande, sa patte retombe à la fin de l'action. Le README dit ce
  que font ses crochets. Icône réduite à 256 couleurs (152 Ko au lieu de 326).
  `plugin.json` donne les liens de sa fiche : confidentialité (la section du
  README qui dit ce qu'il lit et garde), assistance (les issues), documentation.
- **0.7.1** — 2026-10-29 — Prêt pour l'annuaire officiel d'Anthropic : un
  README en anglais dans son dossier (ce qu'il fait, ce qu'il lit, lance et
  garde), la licence MIT et les liens du dépôt dans `plugin.json`, sa
  description en anglais, et son icône (`promo/icones.mts`).
- **0.7.0** — 2026-10-29 — Le Clawd de ce dépôt rattrape sa version de
  développement : 73 scènes au lieu de 46.
  - Son humeur (énergie, ennui, joie) choisit ses activités ; il fait la
    sieste à plat, et la nuit il dort jusqu'à ton retour.
  - De nouvelles scènes :
    - au réveil, une glace, ses danses (🕺) ;
    - une série d'échecs puis la délivrance, une pause au bout de deux heures ;
    - un conflit git (il se cache, puis il est soulagé), tes retrouvailles ;
    - les visites rares (un chat, une étoile filante) ;
    - ses déguisements du jour : citrouille le 31 octobre, lunettes le
      vendredi soir, cernes le lundi matin.
  - Ses minis rendent leur travail au chef, puis repartent chacun à leur
    façon (5 sorties). À partir de trois, il sort le sifflet.
  - Ses jeux de cartons au travail : diable à ressort, gigognes, tambour,
    podium.
  - La grande scène : avec atelier, il joue des numéros sur toute la bande.
    Il chipe l'orbe, fait le pop-corn, bouscule les quotas, fait sa tournée,
    échange deux pastilles, inspecte les quotas, ou vient montrer 🆕 et
    Installer. Il rend toujours tout.
  - Sa tenue :
    - sa visière de pilote automatique en mode auto ou bypass ;
    - de la sueur quand le contexte se remplit ;
    - son expérience (gardée d'une session à l'autre) et ses niveaux, avec
      une médaille sur le ventre (bronze, argent, or, l'étoile).
  - Au survol, 🕺 et ⭐ rejoignent ♥ et 🎲 ; tes gestes passent tout de suite.
  - `/clawd` donne son niveau et son humeur ; `/clawd montre <numéro |
    bande | scène>` ; `/clawd voit`.
  - Jamais de saut : il marche d'une scène à l'autre, et ses animations
    reprennent là où elles en étaient quand l'app recrée son image.
- **0.6.0** — 2026-10-11 — Chaque mini-Clawd prend la couleur du modèle de son
  sous-agent (pistache pour Haiku, abricot pour Sonnet, terracotta pour Opus,
  corail pour Fable), même quand il n'utilise pas celui de la conversation.
  Sans modèle connu, il garde la couleur de Clawd. En terminal, chaque mini
  devient un ▪ à sa couleur.
- **0.5.0** — 2026-10-08 — De nouvelles réactions :
  - compactage : quand la conversation se compacte (`/compact` ou
    automatiquement), il saute sur une pile de feuilles pour la tasser, et
    elle rebondit à chaque fois, tant que ça dure. Ensuite, il montre le
    petit paquet ficelé qu'il en a fait, et pourra de nouveau avoir le vertige ;
  - permission : quand Claude attend ta réponse, il lève la patte et tape du
    pied, un petit cadenas à côté, jusqu'à ce que l'action soit faite. Les
    commandes qui durent (build, tests…) gardent leur scène ;
  - question : il brandit une pancarte « ? » tant que tu n'as pas répondu ;
  - installation de dépendances (`flutter pub get`, `npm install`,
    `pip install`…) : il déballe un carton et lance ce qu'il y trouve ;
  - sa couleur suit le modèle : Haiku en vert pistache, Sonnet en abricot
    pâle, Opus dans le terracotta d'origine, Fable en corail vif.
- **0.4.1** — 2026-10-08 — On voit tout :
  - bulles plus grosses (une fois et demie, toute la hauteur libre au-dessus
    de sa tête) et bordées de gris, pour bien les voir aussi sur un thème
    clair ;
  - il retient où en est son déménagement, même après un rechargement du
    mod ou dans une nouvelle session : il finit ses allers-retours au lieu
    de toujours recommencer par l'aller ;
  - boucle un peu plus rapide (39 s au lieu de 48) : le retour commence au
    bout de 19 s.
- **0.4.0** — 2026-10-08 — Une boucle sans couture, et des bulles :
  - une vraie boucle : trois cartons en pyramide chez lui, qu'il apporte un
    par un de l'autre côté (le dernier hissé sur les deux autres), puis
    qu'il rapporte un par un, et ainsi de suite ;
  - des gestes qui s'enchaînent : il se retourne image par image (profil,
    trois quarts, face) avec le carton qui le suit au lieu de sauter, et
    soulève ou pose en quatre temps ;
  - au travail, les petites réactions (loupe, crayon, ?!, note, cœur)
    s'affichent en bulle au-dessus de sa tête, sans l'interrompre ; les
    grosses (build, tests, push, install, fête, nuage…) gardent leur scène ;
  - après une grosse réaction, il reprend là où il en était au lieu de tout
    recommencer : ses cartons restent où il les a laissés.
- **0.3.1** — 2026-10-07 — De vrais cartons :
  - carton de déménagement vu de trois quarts : couleur kraft, dessus
    éclairé, côté à l'ombre, scotch sur les rabats, étiquette ;
  - il le soulève en s'accroupissant, le tient à deux pinces devant lui et le
    porte plus lentement (le carton cahote à chaque pas) ;
  - il le pose à côté de la pile déjà livrée, souffle, puis repart en
    chercher un autre ;
  - les mini-Clawds portent leur carton devant eux.
- **0.3.0** — 2026-10-06 — Plus vivant :
  - au repos, une vraie balade chorégraphiée sur sa petite scène : il marche,
    regarde autour, saute, s'assoit en balançant les pattes, fait coucou,
    revient, fait une pirouette ;
  - au travail, il fait des allers-retours avec des cartons ;
  - mouvements plus amples (danse, fête, sauts) ;
  - quand il écrit, la patte tient et suit le crayon ;
  - un mini-Clawd par sous-agent, qui mime ce que fait son agent (carton,
    loupe, écriture, marteau), avec Clawd en chef de chantier.
- **0.2.0** — 2026-10-06 — Intégration propre :
  - fond transparent (plus de cadre blanc) ;
  - taille du Clawd natif de l'app, placé à droite du bandeau ;
  - contour fin et ombre au sol qui suivent le thème clair ou sombre ;
  - plus aucun texte ;
  - boutons ♥ et 🎲 visibles seulement au survol.
- **0.1.0** — 2026-10-06 — Première version : Clawd en pixel art au-dessus du
  prompt (vue de face et de profil relevées sur les captures), 38 scènes
  animées image par image. Au repos, il enchaîne 19 activités tirées au sort
  (café, jonglage, pêche, guitare, corde à sauter, lecture, papillon,
  arrosage, yoyo, méditation…). Il réagit aussi à la session : écrit, loupe,
  marteau, tests, push, install sur le tel, mini-copain pour les agents,
  fête, nuage triste, alerte, vertige, dodo, rappel nocturne. Boutons ♥
  (compteur de caresses gardé entre les sessions) et 🎲 (nouvelle activité).

## atelier

- **0.13.1** — 2026-11-26 — Ses tests suivent les types de Claude Code
  2.1.331 : la validation stricte et tous ses tests y passent. Sur le
  terminal, la bande vide ne demande plus l'heure pour rien. Aucun
  changement visible.

- **0.13.0** — 2026-10-31 — La bande partagée publie aussi le bouton de la
  ligne git (Commit + push, Commit, Pull, Push), juste après 🆕 : « à montrer »
  quand des modifs attendent un commit depuis 30 min, sans build raté ni en
  cours. Clawd vient alors le montrer, sans jamais cliquer.
- **0.12.0** — 2026-10-30 — Nouvelle option `push_sans_demande` (dans
  `/config`, désactivée par défaut) : activée, un push que tu n'as pas
  demandé passe sans question. Les secrets en partance demandent toujours.
- **0.11.0** — 2026-10-29 — `GARDE_FOU_OK=1` ne compte plus que si tu
  actives l'option `garde_fou_ok` (dans `/config`, désactivée par défaut).
  Jusqu'ici, n'importe quelle commande pouvait le poser pour sauter le
  contrôle des secrets. Désactivée, atelier ignore le drapeau, et ton
  « Autoriser » ne l'ajoute plus à la commande : un garde-fou global qui le
  lit te redemandera. Activée, rien ne change, et `export GARDE_FOU_OK=1; …`
  (la forme qu'atelier écrit lui-même) compte aussi.
- **0.10.20** — 2026-10-29 — Ce que l'annuaire d'Anthropic sait lire : `$`
  n'est plus le nom d'un type, ni `h` (que le JSX appelle) celui d'une
  variable. Le README détaille tout ce qu'il lance (les
  commandes git et adb exactes), ce qu'il envoie et où (Haiku, les demandes
  des boutons git, `/suite` ou `/clear`) et ce que changent ses crochets.
  Icône réduite à 256 couleurs (100 Ko). `plugin.json` donne les liens de sa
  fiche : confidentialité (la section du README sur ce qu'il lance, envoie et
  lit), assistance (les issues), documentation.
- **0.10.19** — 2026-10-29 — Prêt pour l'annuaire officiel d'Anthropic : un
  README en anglais dans son dossier (le bandeau, les garde-fous, et tout ce
  qu'il lit, lance et envoie : git, adb, Haiku), la licence MIT et les liens
  du dépôt dans `plugin.json`, sa description en anglais, et son icône. La
  marketplace se décrit en anglais.
- **0.10.18** — 2026-10-27 — La place du bouton Installer est dans la bande
  partagée (`installer`, `a-montrer` quand il est jaune), pour que Clawd
  vienne le montrer quand un nouvel APK attend. La ligne 📱 est décrite comme
  la ligne git (`ligneAndroid` : ses textes, la version en gras mesurée en
  Segoe UI Semibold, ses boutons), et elle compte comme une rangée de boutons
  quand elle en porte.

- **0.10.17** — 2026-10-27 — Une bande plus légère et plus utile :
  - « Installer » (ex « Installer sur le tel ») n'apparaît plus que quand il
    sert : en jaune quand le tel n'est pas à jour ou que l'appli n'y est pas,
    discret quand on ne peut pas l'affirmer (un APK à peine plus récent que
    l'install, une date d'install illisible) ;
  - un bouton « Pull » quand la branche est en retard sur GitHub (d'après le
    dernier fetch) : Claude tire les nouveautés en avance rapide, et dit ce
    qui diverge avant de fusionner quoi que ce soit. Sa demande ne vaut pas
    accord pour un push : le garde-fou pose toujours sa question ;
  - Commit, Pull et Push dans le même cadre fin que les autres boutons ;
  - le bouton 🆕 est toujours dans la bande partagée, `repos` ou `a-montrer`
    (Clawd ne vient le montrer que dans ce cas) : le cadre de Clawd
    l'encadre à chaque fois, une capture suffit pour vérifier sa place.

- **0.10.16** — 2026-10-27 — « Installer sur le tel » et « Lancer » ont le
  même cadre fin que « 🆕 New » sur le bureau. Celui d'Installer passe en
  jaune quand le tel n'est pas à jour (il remplace le bouton principal de
  l'app) ; le terminal garde ses boutons tels quels.

- **0.10.15** — 2026-10-27 — Le bouton devient « 🆕 New » et retrouve un
  cadre, le nôtre : une bordure fine aux couleurs du thème, sans marge en plus,
  à la place du cadre de l'app, plus large et plus foncé. Il fait 73 px de
  large au lieu de 104 ; sa rangée gagne 2 px. La bande partagée le compte.

- **0.10.14** — 2026-10-27 — 🆕 New conv sans cadre lui aussi, comme ↻ et
  Masquer, à la même place. Son libellé garde la taille que l'app donne à
  tous ses boutons (14 px, 10 px de bord) : un mod ne peut pas la changer.

- **0.10.13** — 2026-10-27 — La bande retrouve son allure d'avant la mise à
  jour de l'app : son texte en 13 px (la taille « footnote » ; l'app écrit
  maintenant en 14 px dans la zone du prompt), et Masquer sans cadre, comme ↻.
  Les boutons gardent leur nouvelle taille, c'est l'app qui la décide.

- **0.10.12** — 2026-10-26 — La vraie largeur de la bande : l'app la compte
  en largeurs de « 0 » de sa police (7,55 px depuis sa mise à jour, 7,9
  avant), arrondi vers le bas (lu dans son code, confirmé par le cadre de
  Clawd : 99 cases pour 752 px). Atelier la croyait 30 px plus large. Le
  numéro de Clawd est dessiné une case plus large : l'app le ramène pile à la
  bande, et son coin tombe sur le vrai.

- **0.10.11** — 2026-10-26 — Recalé sur la mise à jour de l'app qui a grossi
  la bande : le texte passe de 13 à 14 px (Segoe UI), et les boutons natifs
  ont 10 px de bord de chaque côté (New conv : 104 px de large au lieu de 87).
  Largeurs remesurées dans Chromium et vérifiées sur une capture, à 0,5 px
  près : la place du bouton 🆕 publiée pour Clawd reste juste, et les
  commandes passent à la ligne au bon moment.

- **0.10.10** — 2026-10-25 — Le numéro de Clawd ne recommence plus en route :
  l'app recrée son image quand la bande change, et elle repartait du début
  (il retraversait la bande, puis sautait à son coin une fois le temps
  écoulé). Avec son début (`grandeScene.debut`), atelier recale le dessin à
  chaque fois qu'il le pose (`--t0` à sa racine, au dixième de seconde).

- **0.10.9** — 2026-10-25 — La bande partagée publie la hauteur réelle de
  chaque rangée (`bas`, `rangee`, en px) : celle des boutons natifs est plus
  haute que celle des dessins (relevé sur une capture). Un mod qui pose une
  copie d'élément la met pile sur l'original au lieu de quelques px au-dessus,
  ce qui donnait un texte doublé, flou.

- **0.10.8** — 2026-10-24 — Les largeurs de la bande calées sur une vraie capture :
  le texte est en Segoe UI 13 px (pas en chasse fixe), mesuré caractère par
  caractère. La place de 🆕 annoncée à Clawd tombe à moins d’un pixel (elle était
  près de 100 px trop à droite), les boutons font leur texte plus 12 px.

- **0.10.7** — 2026-10-24 — Ton « Autoriser » pour des secrets passe au garde-fou
  global (`GARDE_FOU_OK=1` ajouté à la commande) : plus de deuxième refus suivi
  d’une deuxième question. Masquer compte dans la place des commandes (il est
  dans la rangée sur le bureau) : 🆕 n’est plus annoncé une rangée trop bas

- **0.10.6** — 2026-10-24 — Chasse aux bugs (audit de 181 agents, constats
  revérifiés). Garde-fous : la commande est lue comme le shell la lit (module
  `commande.ts`), une règle ne vise que son outil — plus de question pour un
  `gh … -f`, un `grep connectedCheck` ou un message de commit, chacune
  bloquait le tour ; secrets cherchés dans le bon dépôt, suppressions et
  `GARDE_FOU_OK=1` respectés ; ta réponse sous « Other » transmise ; seule ta
  demande autorise un push. Plus de raccourcis clavier sur les boutons (un « c »
  tapé lançait le commit + push). Bande : les commandes ont leur rangée quand
  elles ne tiennent pas, la conso ne fait plus changer les rangées à chaque
  tour, rien de coupé n'est publié pour Clawd, la largeur suit la fenêtre la plus
  étroite. État : git sans verrou (plus de commit de Claude qui échoue), git lent
  sans perte de la ligne, en retard / branche supprimée / HEAD détachée, Commit
  seul sans remote, orbe et « ⏳ » orphelins nettoyés au rechargement, un build
  échoué montre sa croix rouge, pas de double /suite, rangement différé pendant
  un numéro de Clawd, heures passées avec leur jour, heure du tel juste au
  changement d'heure, rappels et toasts pas rejoués après un rechargement.
- **0.10.5** — 2026-10-22 — Le coin de Clawd n'est plus jamais poussé hors de
  la bande. Quand jauges, conso et conseil ne tiennent pas à côté de lui, la
  conso et le conseil passent sur la rangée du dessous (ligne `suite` de la bande
  partagée), avec 🆕, ↻ et Masquer ; et nos lignes rétrécissent plutôt que de le
  pousser. La bande partagée est republiée dès que la largeur change.
- **0.10.4** — 2026-10-22 — Le bouton 🆕 « New conv » ne bouge plus jamais :
  toujours au bout de la ligne git (sinon des jauges), en tête de ↻ et Masquer,
  toujours discret. Quand il est temps de changer, seule la bande partagée publie
  sa place, calculée sur les textes de la ligne, pour qu'un mod comme Clawd
  vienne le montrer. « Commit
  + push » passe après lui, pour ne plus le décaler à chaque fin de tour.
- **0.10.3** — 2026-10-22 — Le bouton 🆕 s'écrit toujours « New conv » et ne
  clignote plus. Quand il est temps de changer, il se pose toujours après les
  jauges et la bande partagée publie sa place (état `a-montrer`) : l'idée est
  que Clawd vienne le montrer de temps en temps, pas encore fait.
- **0.10.2** — 2026-10-22 — Le bouton 🆕 clignote moins vite : il faut maintenant
  un contexte d'au moins 300 k (avant 150 k) et un gâchis d'au moins 4 M tokens
  sur le tour (avant 1,5 M), ou 400 k relus par requête. Sur une fenêtre de 1 M,
  les anciens seuils s'allumaient dès qu'une session avait un peu travaillé.
- **0.10.1** — 2026-10-22 — Bouton 🆕, vérifié sur de vraies sessions et sur
  l'app : sur le bureau c'est un bouton natif (son libellé seul, « 🆕 Nouvelle
  conv. ») qui clignote en passant de mis en avant à normal ; il se pose après
  les pastilles (sinon après les jauges) seulement s'il y tient, sans passer à
  la ligne ; une conversation neuve est estimée à 80 k par requête (relevé), et
  l'alerte reste allumée tant que le contexte reste gros ; /clear ou /compact
  l'éteint ; plus de raccourci « n », pas de /clear sans confirmation ni de
  double envoi.
- **0.10.0** — 2026-10-22 — Bouton 🆕 « Nouvelle conversation » sur la bande :
  il lance `/suite` si elle existe (une session neuve avec une note de
  passation), sinon `/clear`. Il clignote quand continuer ici coûte trop : le
  dernier tour a relu au moins 1,5 M tokens de plus qu'une conversation neuve
  (sur un contexte d'au moins 150 k), ou chaque requête relit déjà 400 k ; il
  affiche alors ce gâchis par tour (« −2,1 M/tour »). À ce moment-là, il se pose
  juste après les jauges, et la bande partagée publie sa place (un élément
  `nouvelle`, genre `bouton`) pour que Clawd puisse le montrer.
- **0.9.3** — 2026-10-21 — Bande vide ou masquée : atelier publie une bande
  partagée sans élément (et non plus rien), dès l'ouverture, et pose lui-même
  le numéro de Clawd sur toute la largeur. Avant, depuis la 0.9.1, un numéro
  joué bande vide ne couvrait que le coin de Clawd. Un build interrompu
  (Échap) se lit dans le texte de l'erreur : « interrompu », et non plus un
  échec.
- **0.9.2** — 2026-10-21 — Un commit ne demande plus ton accord, même non
  demandé : il se défait facilement. Seul un push non demandé le demande
  encore. Les secrets restent bloqués au commit comme au push.
- **0.9.1** — 2026-10-21 — Ce que dessine un autre mod sous la bande (Clawd)
  reste toujours au même endroit de l'arbre, bande vide, pleine ou masquée.
  Avant, l'apparition de la première ligne (une pastille de conseil, les
  quotas) le déplaçait : l'app recréait son image et son animation en cours
  repartait d'un vieux point (ses cartons sautaient, sa bulle ne le suivait
  plus).
- **0.9.0** — 2026-10-18 — La bande partagée donne aussi le dessin de chaque
  élément (`dessin`, le SVG d'atelier à l'identique, sans son infobulle) :
  un mod qui joue avec la bande promène une copie exacte de l'original. Ni le
  nom des étapes ni la mission des sous-agents n'y figurent ; l'orbe en cours
  (~24 Ko) n'en a pas.
  Les dessins du bandeau sont posés à 17 px de haut : l'app les réduisait
  (une ligne de texte fait ~17,2 px), et les places publiées glissaient de
  4 % vers la droite. Ce que Clawd emprunte est dit dans le texte alternatif.
  La puce 💡 du conseil de modèle est publiée elle aussi (`conseil`).
- **0.8.0** — 2026-10-18 — Le conseil de modèle : à chaque demande que tu tapes, Haiku
  la lit (avec le projet, le plan, le build, les sous-agents et les quotas) et
  dit quel modèle et quel effort suffisent pour la suite. Une puce « 💡 Sonnet · Moyen »
  après la conso, seulement quand ce n'est pas ce qui tourne, la raison au
  survol ; c'est toi qui changes. Les efforts sont nommés comme dans le
  sélecteur de l'app (Faible, Moyen, Élevé, Extra, Max). Aussi :
  - ↻ et « Masquer » passent au bout de la ligne git : sur celle des quotas,
    ils la faisaient passer à la ligne ;
  - le numéro de Clawd est posé à la largeur de la bande.
- **0.7.0** — 2026-10-18 — Au survol d'un quota qui file trop vite (la barre
  dépasse le trait) : la pause sans Claude pour revenir dans le rythme, et
  jusqu'à quelle heure (le temps que le trait rattrape la barre).
- **0.6.0** — 2026-10-17 — La bande partagée, pour que Clawd joue avec :
  - atelier publie ce qu'il dessine et où (son état `atelier.scene`) : les
    jauges, la conso, chaque pastille, avec sa place en px et sa ligne ;
  - ce que Clawd tient en ce moment (son état `clawd.emprunts`) n'est plus
    dessiné : la place reste vide jusqu'à ce qu'il le rende, ou jusqu'à
    l'échéance de l'emprunt (un Clawd planté ne cache rien longtemps) ;
  - son numéro (son état `clawd.grandeScene`, un dessin qu'il prépare) est
    posé par-dessus toute la bande : c'est la rangée d'atelier qui la couvre ;
  - le dessin et la bande partagée suivent le même plan (`scene.ts`).
- **0.5.0** — 2026-10-17 — Le bandeau en dit plus :
  - la conso du tour en direct, après les jauges : ses tokens et ce qu'il
    coûterait au tarif de l'API, en euros (d'après `/cost`, sinon estimé avec
    les tarifs du 17/10/2026 et le taux BCE du 16/10/2026). Le survol donne le
    détail et le total de la session. Elle passe à l'ambre quand chaque
    réponse relit plus de 400 k tokens, avec le conseil d'ouvrir une
    conversation neuve ;
  - la projection des quotas au survol des jauges : à ce rythme, 100 % vers
    telle heure avant le reset, ou « tu tiens » ;
  - le minuteur des étapes : au survol, depuis quand une étape avance, en
    combien de temps elle s'est faite ;
  - le build en pastille, dans la ligne Android : l'orbe pendant un
    `gradlew` ou un `flutter build`, même en tâche de fond, puis une coche
    avec sa durée, ou une croix rouge avec la tâche qui a échoué et sa
    première erreur au survol ;
  - les sous-agents en pastilles, à la couleur de leur modèle (comme les
    mini-Clawds), avec leur mission et leur durée au survol ;
  - le sonar : chaque fois qu'un sous-agent lance un outil, sa pastille émet
    une onde, et son survol dit le dernier outil lancé (jetons, mots de passe
    et clés d'API aux formats courants masqués) ;
  - « Masquer » dit comment faire revenir le bandeau : `/atelier` ;
  - les pastilles finies (verdict d'un build, même une croix rouge,
    sous-agents, liste de tâches faite) s'en vont 5 minutes après que tout est
    fini, au lieu de rester là indéfiniment.
- **0.4.1** — 2026-10-17 — Pastilles plus justes, et plus vivantes :
  - elles se cochent quand Claude a fini : s'il clôt son travail sans rien te
    laisser en suspens mais a oublié de cocher ses dernières étapes, le plan
    s'affiche quand même fini ; s'il te pose une question, les étapes
    restantes restent ouvertes, elles t'attendent ;
  - l'étape en cours devient l'orbe « breathing » de
    [thinking-orbs](https://github.com/Jakubantalik/thinking-orbs) (Jakub
    Antalik, licence MIT) : un anneau de points qui respire, porté en SVG
    animé sans script, immobile quand Claude ne travaille pas.
- **0.4.0** — 2026-10-16 — La liste de tâches de Claude en pastilles, sous les
  jauges :
  - un rond par étape : en pointillé tant qu'elle attend, qui tourne pendant
    qu'elle avance, coché en vert une fois faite ;
  - le nom de l'étape s'affiche au survol de sa pastille ;
  - elle suit la liste de l'app desktop, les tâches de Claude Code (`TaskCreate`,
    `TaskUpdate`, `TaskList`) et `TodoWrite` ; la liste d'un sous-agent ne remplace pas celle
    de la session ;
  - un plan entièrement fait laisse la place au suivant dès ton message
    suivant ; en terminal, des ◌ ◐ ✔.
- **0.3.2** — 2026-10-08 — Version calculée bien lue :
  - quand le script Gradle calcule la version (`versionName = maVariable`), le
    bandeau la lit dans `version.properties` ou `gradle.properties` (`versionName`,
    ou `versionMajor` / `versionMinor` / `versionPatch`) ;
  - les commentaires du script sont ignorés : un exemple comme
    `// versionName = "$major.$minor.$patch"` ne s'affiche plus à la place de la
    version ;
  - une montée de version dans `version.properties` compte aussi pour l'alerte
    « CHANGELOG pas touché ».
- **0.3.1** — 2026-10-07 — Jauges à jour :
  - le bouton ↻ relit aussi les quotas ;
  - mise à jour automatique chaque minute et dès l'ouverture de session ;
  - une fenêtre dont l'heure de reset est passée affiche 0 % au lieu de
    l'ancien pourcentage.
- **0.3.0** — 2026-10-06 — Prêt pour tout le monde :
  - adb et le JBR d'Android Studio sont détectés tout seuls (Windows,
    macOS, Linux) au lieu de chemins codés en dur ;
  - un JBR d'Android Studio cassé est remplacé quel que soit son dossier ;
  - `JAVA_HOME` n'est ajouté que s'il manque vraiment ;
  - tests anonymisés.
- **0.2.0** — 2026-10-06 — Quotas et contexte en jauges :
  - couleur selon le niveau, barre qui pulse en critique ;
  - trait du temps écoulé, avec passage à l'ambre si le rythme fait tomber
    la limite avant le reset ;
  - heure du reset (avec le jour pour la fenêtre de 7 j) quand ça devient
    serré ;
  - en terminal, version en blocs ▰▱.
- **0.1.2** — 2026-10-06 — Ce que les autres mods dessinent (Clawd) se place
  à droite des lignes du bandeau au lieu d'en dessous.
- **0.1.1** — 2026-10-06 — Le bandeau s'empile au lieu de remplacer : ce que
  dessinent les autres mods au-dessus du prompt (Clawd) reste visible.
- **0.1.0** — 2026-10-03 — Première version : bandeau projet (APK / tel / git /
  quotas), boutons Installer, Lancer et Commit + push, garde-fous Bash et
  PowerShell (JBR, JAVA_HOME, commandes destructrices, secrets, commit non
  demandé, attentes bloquantes, bash WSL), rappel français, commandes `/tel`
  et `/atelier`.
