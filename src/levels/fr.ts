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
  'air-tailwind': {
    title: "Vent arrière",
    goal: "Fais éclater le ballon.",
    hint: "Un ventilateur a besoin de courant : relie sa fiche à la pile. Le vent pousse les objets légers loin du ventilateur.",
  },
  'air-gentle-flame': {
    title: "Flamme douce",
    goal: "Fais tomber la caisse dans le seau, mais garde le ballon intact.",
    hint: "Une bougie brûle une corde qui reste un moment près de sa flamme. Garde la flamme loin du ballon.",
  },
  'air-windbreak': {
    title: "Coupe-vent",
    goal: "Fais tomber la caisse dans le seau.",
    hint: "Ce ventilateur va souffler la bougie. Les murs arrêtent le vent.",
  },
  'air-updraft': {
    title: "Courant ascendant",
    goal: "Monte la balle de tennis jusqu’au grenier.",
    hint: "Tourne un ventilateur pour qu’il souffle vers le haut.",
  },
  'air-drop': {
    title: "Largage",
    goal: "Fais tomber la caisse dans le seau.",
    hint: "Le vent emporte le ballon, et la caisse avec lui, le long du plafond. Fais éclater le ballon au bon endroit : la caisse continue de dériver en tombant.",
  },
  'air-fuse': {
    title: "Mèche courte",
    goal: "Fais sauter la dynamite.",
    hint: "Les ventilateurs poussent les objets légers, mais ils soufflent aussi les bougies proches.",
  },
  'air-defuse': {
    title: "Désamorçage",
    goal: "La mèche est allumée ! Garde la tour de caisses debout.",
    hint: "Souffle la dynamite hors de la tour, et bien loin, sans bouger les caisses.",
  },
  'air-maze': {
    title: "Par avion",
    goal: "Fais éclater le ballon sur l’aiguille en haut de la cheminée.",
    hint: "Les ballons montent tout seuls. Les ventilateurs les poussent là où ils ne monteraient pas.",
  },
  'air-crosswind': {
    title: "Vent de travers",
    goal: "Fais éclater le ballon sur l’aiguille en haut de la cheminée.",
    hint: "Un ventilateur qui souffle vers le bas maintient un ballon quelques blocs en dessous. Trois ventilateurs, trois directions.",
  },
  'air-clear-the-way': {
    title: "Place, place !",
    goal: "Fais éclater le ballon.",
    hint: "Le vent traverse les caisses, mais pas les ballons. Un seul ventilateur peut faire deux boulots.",
  },
  // Chapter 5: Grand contraptions
  'grand-wrong-way': {
    title: "Sens dessus dessous",
    goal: "Fais éclater le ballon.",
    hint: "Le tapis doit emmener la bougie vers la gauche. Des engrenages emboîtés tournent en sens inverse.",
  },
  'grand-updraft': {
    title: "Ça souffle !",
    goal: "Fais éclater le ballon.",
    hint: "Un trampoline peut faire rebondir la balle par-dessus le mur. L’interrupteur n’alimente qu’une seule chose : que ce soit un ventilateur.",
  },
  'grand-relay': {
    title: "Course de relais",
    goal: "Allume l’ampoule.",
    hint: "La balle qui roule peut basculer le premier interrupteur. Cet interrupteur peut faire marcher le moteur, le moteur le tapis, et le tapis amène la balle jusqu’à la bascule.",
  },
  'grand-counterweight': {
    title: "Juste contrepoids",
    goal: "Allume l’ampoule.",
    hint: "La boule lourde peut tirer le seau vers le bas, et le poids à l’autre bout de sa corde monte.",
  },
  'grand-mill': {
    title: "Moulin à l’envers",
    goal: "Mets la balle de tennis dans le seau.",
    hint: "Une roue à aubes continue de tourner une fois que quelque chose de lourd tombe dessus. Un générateur qui tourne produit de l’électricité.",
  },
  'grand-demolition': {
    title: "Équipe de démolition",
    goal: "Mets la boule lourde dans le seau.",
    hint: "Fais tomber les dominos. Ensuite, la dynamite fait le gros du travail, mais il lui faut une rampe où atterrir.",
  },
  'grand-two-birds': {
    title: "Coup double",
    goal: "Fais éclater le ballon et allume l’ampoule.",
    hint: "Une seule boule lourde doit faire les deux : faire tourner la roue à aubes en descendant, puis tomber sur la bascule.",
  },
  'grand-long-way': {
    title: "Le chemin des écoliers",
    goal: "Fais monter la grosse balle tout en haut de la cheminée.",
    hint: "Fais passer la boule lourde par-dessus le mur et dans le seau. Le poids à l’autre bout de la corde peut basculer un interrupteur en montant.",
  },
  'grand-gear-train': {
    title: "Dent pour dent",
    goal: "Mets la boule lourde dans le seau.",
    hint: "Le moteur et le générateur sont trop loin l’un de l’autre pour une seule paire d’engrenages. Fais une chaîne, dent contre dent.",
  },
  'grand-finale': {
    title: "Bouquet final",
    goal: "Allume l’ampoule et fais éclater le ballon.",
    hint: "Suis la boule lourde : interrupteur, tapis, roue à aubes, seau. Chaque roue qu’elle fait tourner peut servir à quelque chose.",
  },
};
