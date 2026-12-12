import type { LevelField } from './text';

/** French texts of the built-in levels, by level id. */
export const LEVELS_FR: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: "Pont coupé",
    goal: "Fais traverser le trou à la boule lourde, jusqu’au drapeau.",
    hint: "Une planche libre peut se poser en travers du trou. Cale son bout gauche sur la petite marche pour que la boule roule droit dessus.",
  },
  'basics-heavy-hop': {
    title: "Saut de poids lourd",
    goal: "Fais monter la boule lourde sur la corniche du haut.",
    hint: "Un trampoline fait rebondir même une boule lourde, mais seulement en la renvoyant par où elle est venue. Envoie d’abord sur le côté la boule qui tombe.",
  },
  'basics-missing-pieces': {
    title: "Il en manque deux",
    goal: "Fais tomber la grosse balle du bout de l’étagère, dans le seau.",
    hint: "Il manque deux dominos dans la rangée. Et la balle qui roule a besoin d’un chemin pour descendre sur l’étagère.",
  },
  'basics-wake-up': {
    title: "Debout là-dedans !",
    goal: "Réveille la boule lourde et fais-la tomber dans le seau.",
    hint: "La grosse balle ne peut pas monter la marche, mais un domino qui tombe passe par-dessus. D’abord, fais monter la grosse balle sur l’étagère.",
  },
  'basics-grand-chain': {
    title: "Réaction en chaîne",
    goal: "Fais monter la balle de tennis en haut de la tour.",
    hint: "La boule lourde sert de poids à la bascule : fais-la tomber de son perchoir comme tout à l’heure. La balle de tennis s’envole tout droit vers le haut, sauf si quelque chose la dévie.",
  },
  // Chapter 2: Strings attached
  'ropes-raise-the-gate': {
    title: "Lève la barrière",
    goal: "Laisse la grosse balle rouler jusque dans la cour.",
    hint: "Passe une corde de la barrière par-dessus les deux poulies. Accroche quelque chose de lourd à l’autre bout, et accroche-le en hauteur.",
  },
  'ropes-air-mail': {
    title: "Par avion",
    goal: "Livre la caisse sur l’étagère du haut.",
    hint: "Un ballon peut porter une caisse, et le toit le guide. Une aiguille lâche la caisse au bon endroit.",
  },
  'ropes-swing-shot': {
    title: "Coup de balancier",
    goal: "Fais tomber la boule lourde dans la fosse.",
    hint: "Rien ne tient au-dessus de la boule, alors frappe-la par le côté : un poids au bout d’une corde, ça se balance. Ensuite, donne à la boule un moyen de passer la clôture.",
  },
  'ropes-hot-drop': {
    title: "Ça chauffe !",
    goal: "Hisse le coffre-fort jusqu’à la zone marquée.",
    hint: "Le coffre-fort est trop lourd pour un seau vide. Y a-t-il dans le coin quelque chose de lourd que tu pourrais faire tomber dans un seau ?",
  },
  'ropes-snip-snap': {
    title: "Clic-clac",
    goal: "Propulse la balle de tennis vers le haut, à travers le cerceau.",
    hint: "Les ciseaux coupent toutes les cordes qui passent entre leurs lames quand quelque chose touche le bouton. À l’envers, seul un objet qui monte peut appuyer dessus.",
  },
  'ropes-tight-spot': {
    title: "Ça coince",
    goal: "Fais tomber la balle de tennis dans la fosse.",
    hint: "Aucune flamme ne tient à côté de cette corde courte, mais les lames des ciseaux peuvent l’atteindre. Encore faut-il que quelque chose appuie sur le bouton.",
  },
  'ropes-heavy-lifting': {
    title: "Haltérophilie",
    goal: "Hisse le coffre-fort jusqu’à la zone marquée.",
    hint: "Un seau vide est bien trop léger pour le coffre-fort. La boule lourde derrière la barrière ferait l’affaire, si elle pouvait entrer dans le seau.",
  },
  'ropes-chain-of-events': {
    title: "De fil en aiguille",
    goal: "Propulse la balle de tennis vers le haut, à travers le cerceau.",
    hint: "Seuls des ciseaux atteignent la corde courte, et suspendus à l’envers, seul un objet qui monte appuie sur leur bouton. Le bloc pourrait monter, si quelque chose de lourd tombait dans un seau.",
  },
  'ropes-iron-gate': {
    title: "La grille de fer",
    goal: "Laisse la grosse balle rouler dans la fosse.",
    hint: "La grille de fer est lourde : il faut au seau quelque chose de plus lourd qu’une balle de tennis. Le bloc dans la fente ferait l’affaire, une fois la corde courte coupée.",
  },
  'ropes-grand-tangle': {
    title: "Le grand sac de nœuds",
    goal: "Laisse la grosse balle rouler dans la fosse.",
    hint: "Pars de la fin : la grille de fer a besoin du bloc de la fente, la fente a besoin des ciseaux, des ciseaux à l’envers ont besoin d’un objet qui monte, et pour monter, il faut quelque chose de lourd qui tombe.",
  },
  // Chapter 3: Power up
  'power-porch-light': {
    title: "Lumière sur le perron",
    goal: "Allume la lampe du perron.",
    hint: "Un interrupteur ne laisse passer le courant qu’une fois que quelque chose a heurté son levier. Relie la lampe à l’interrupteur avec un fil, puis envoie la balle sur l’interrupteur.",
  },
  'power-mine-shaft': {
    title: "Au fond de la mine",
    goal: "Sors la boule lourde de la mine et mets-la dans le wagonnet.",
    hint: "Un tapis roulant transporte les objets tant que sa roue tourne. Une courroie partant du moteur qui ronronne la fera tourner.",
  },
  'power-candle-power': {
    title: "Bougie motrice",
    goal: "Mets la balle de tennis dans le panier.",
    hint: "Brûle la corde, et la caisse tombe sur l’interrupteur. Le tapis doit emporter la balle vers la gauche.",
  },
  'power-gearbox': {
    title: "Boîte de vitesses",
    goal: "Allume l’ampoule.",
    hint: "Des engrenages en prise tournent en sens inverse, et le tapis doit emporter la balle vers la gauche. Attention aussi au trou dans la rangée de dominos.",
  },
  'power-going-up': {
    title: "Ça monte !",
    goal: "Allume la lampe.",
    hint: "Fais tomber la boule lourde dans le seau, et le poids monte en passant devant l’interrupteur. Branché, le tapis tourne dans le mauvais sens.",
  },
  'power-spin-doctor': {
    title: "Ça tourne rond",
    goal: "Allume l’ampoule et garde-la allumée.",
    hint: "Une roue à aubes qui tourne peut faire tourner un générateur. Le sens dans lequel tourne la roue décide où va la balle ensuite.",
  },
  'power-balloon-post': {
    title: "Courrier en ballon",
    goal: "Allume l’ampoule.",
    hint: "Le dessous d’un tapis roulant défile dans le sens inverse du dessus.",
  },
  'power-double-feature': {
    title: "Deux pour le prix d’une",
    goal: "Allume les deux lampes avec une seule balle.",
    hint: "L’interrupteur pend assez bas pour qu’une boule lourde frôle son levier en passant. Ensuite, la boule a encore du travail.",
  },
  'power-fire-drill': {
    title: "Alerte au feu",
    goal: "Donne l’alerte : allume la lampe.",
    hint: "La bougie peut brûler la corde si le tapis l’emporte vers la droite. Compte les engrenages : chacun tourne dans l’autre sens.",
  },
  'power-plant': {
    title: "Centrale électrique",
    goal: "Mets la boule lourde dans le wagonnet et allume la lampe.",
    hint: "Pas de prise ici : fais tomber le poids sur la roue à aubes, et son générateur produit le courant. Dans la boîte de vitesses, chaque engrenage tourne dans l’autre sens.",
  },
  // Chapter 4: Hot air
  'air-make-a-wish': {
    title: "Fais un vœu",
    goal: "Souffle les trois bougies du gâteau.",
    hint: "Un ventilateur a besoin de courant : relie sa fiche à la prise murale avec un fil. Son souffle éteint les bougies, mais seulement de près.",
  },
  'air-quarry': {
    title: "Carrière",
    goal: "Mets le rocher dans le seau.",
    hint: "La dynamite explose un instant après qu’une flamme a touché sa mèche. Le tapis emporte les objets jusqu’au bout, l’un derrière l’autre.",
  },
  'air-up-and-over': {
    title: "Par-dessus le mur",
    goal: "Mets la caisse dans la zone de chargement, derrière le mur.",
    hint: "Un ballon peut porter une caisse. Ensuite, il lui faut juste une poussée dans la bonne direction.",
  },
  'air-going-up': {
    title: "Ascension",
    goal: "Mets la balle de tennis dans le panier.",
    hint: "Seul l’interrupteur a du courant, et seul un ballon peut l’atteindre. Les ballons glissent vers le haut des pentes comme les balles les descendent en roulant.",
  },
  'air-lighthouse': {
    title: "Le phare",
    goal: "Allume la lampe et fais atterrir le boulet de canon dans le seau.",
    hint: "Une explosion repousse les objets loin de la dynamite. Le boulet doit franchir le trou et rouler sur l’interrupteur.",
  },
  'air-candle-lift': {
    title: "Bougie ascenseur",
    goal: "Allume l’ampoule.",
    hint: "La bougie voyage dans un seau. Rends l’autre seau plus lourd, et la bougie monte.",
  },
  'air-dynamo': {
    title: "Dynamo",
    goal: "Fais éclater le ballon.",
    hint: "Pas de prise ici : un générateur produit du courant tant que sa roue tourne. Quelque chose de lourd peut faire tourner la roue à aubes.",
  },
  'air-parcel-bomb': {
    title: "Colis spécial",
    goal: "Mets le rocher dans le seau.",
    hint: "L’interrupteur sous la trémie met en marche le tapis, et seul le colis peut appuyer dessus. Il est enfermé, alors il va devoir voler.",
  },
  'air-power-plant': {
    title: "Centrale électrique",
    goal: "Allume l’ampoule.",
    hint: "Il n’y a pas de prise : le courant doit venir de la balle qui tombe, et seulement un instant. La bougie monte quand l’autre seau devient plus lourd.",
  },
  'air-birthday-bash': {
    title: "Bon anniv’ !",
    goal: "Allume les quatre bougies d’anniversaire et fais éclater le ballon de fête.",
    hint: "Le gâteau est un tapis roulant : il doit amener les bougies jusqu’à celle qui brûle, à gauche. Des engrenages en prise tournent en sens inverse.",
  },
  // Chapter 5: Grand contraptions
  'grand-wheelhouse': {
    title: "Moulin à l’envers",
    goal: "Allume l’ampoule.",
    hint: "La roue à aubes ne tourne que dans un sens, mais le tapis doit emporter la balle vers la gauche.",
  },
  'grand-candle-express': {
    title: "Bougie express",
    goal: "Allume l’ampoule et fais éclater le ballon.",
    hint: "La bougie brûle toutes les cordes devant lesquelles elle passe. Un poids qui tombe peut projeter une caisse en l’air, et le tapis en marche peut faire tourner un générateur.",
  },
  'grand-uphill': {
    title: "Ça grimpe",
    goal: "Mets la caisse dans le wagonnet.",
    hint: "Le tapis incliné est le seul moyen de monter, mais son propre moteur le ferait tourner vers le bas. Fais plutôt tourner sa roue avec un moteur à toi.",
  },
  'grand-quarry': {
    title: "Carrière",
    goal: "Mets le rocher dans le wagonnet de mine.",
    hint: "Fais rebondir la boule lourde par-dessus le mur. Branché, le tapis tournerait dans le mauvais sens. Et il faut quelque chose pour arrêter le rocher après le boum.",
  },
  'grand-air-ball': {
    title: "Appel d’air",
    goal: "Mets la grosse balle dans le seau.",
    hint: "Détache le ballon : il peut faire basculer l’interrupteur. Pour un ballon, une rampe s’utilise à l’envers, et il y a juste la place pour un ventilateur dans le tuyau.",
  },
  'grand-crane': {
    title: "Grutier",
    goal: "Fais éclater le ballon.",
    hint: "Seule la caisse peut atteindre l’interrupteur sur le toit. Une corde passée sur deux poulies transforme un poids qui tombe en grue.",
  },
  'grand-airlift': {
    title: "Pont aérien",
    goal: "Pose la caisse sur la corniche du haut.",
    hint: "Un ballon peut porter la caisse, et le vent peut le guider. Les deux prises murales sont occupées, mais le moteur en marche peut faire tourner un générateur.",
  },
  'grand-power-plant': {
    title: "Centrale électrique",
    goal: "Fais éclater le ballon.",
    hint: "Fais tourner la roue à aubes pour faire marcher le générateur et le tapis. Après le boum, le poids qui tombe peut hisser la caisse jusqu’à l’interrupteur.",
  },
  'grand-fireworks': {
    title: "Feu d’artifice",
    goal: "Fais éclater les trois ballons de fête.",
    hint: "Libère le petit ballon et guide-le vers le haut, jusqu’à l’interrupteur. Branché, le tapis tournerait dans le mauvais sens.",
  },
  'grand-showstopper': {
    title: "Le clou du spectacle",
    goal: "Allume l’ampoule et fais éclater le gros ballon.",
    hint: "La bougie libère le petit ballon en chemin vers la dynamite. Après le boum, un poids qui tombe peut hisser la caisse.",
  },
};
