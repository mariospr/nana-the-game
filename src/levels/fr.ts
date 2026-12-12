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
  'rope-wrecking-crate': {
    title: "La caisse-bélier",
    goal: "Fais passer la grosse balle par-dessus la clôture.",
    hint: "Accroche un crochet en hauteur et attache-y la caisse : au bout d’une corde, elle se balance au lieu de tomber.",
  },
  'rope-counterweight': {
    title: "Contrepoids",
    goal: "Monte la caisse jusqu’à la zone marquée.",
    hint: "Passe une corde de la caisse par-dessus la poulie. Ce qui pend à l’autre bout doit être plus lourd, et partir de haut.",
  },
  'rope-up-and-away': {
    title: "Haut les caisses !",
    goal: "Fais flotter la caisse jusqu’à la zone marquée.",
    hint: "Un ballon peut porter une caisse au bout d’une corde. Évite l’aiguille : les ballons glissent le long du dessous d’une pente.",
  },
  'rope-slow-burn': {
    title: "À petit feu",
    goal: "Envoie la super balle dans la zone du ciel.",
    hint: "La flamme d’une bougie brûle une corde qui passe juste à côté. Donne à la bougie quelque chose sur quoi se poser.",
  },
  'rope-ballast': {
    title: "Lest",
    goal: "Monte le poids jusqu’à la zone marquée.",
    hint: "Le seau et le poids pendent à la même corde. Fais en sorte que le seau soit le plus lourd.",
  },
  'rope-let-it-go': {
    title: "Libéré, délivré",
    goal: "Libère le ballon et fais-le monter dans le coin du haut.",
    hint: "Brûle l’attache tout en bas, là où la flamme est loin du ballon. Puis guide-le loin des aiguilles.",
  },
  'rope-dumbwaiter': {
    title: "Monte-plats",
    goal: "Monte la balle de tennis en haut du conduit, sans qu’elle quitte son seau.",
    hint: "Les deux seaux s’équilibrent. Fais pencher la balance en douceur : trop lourd, et le voyage devient sportif.",
  },
  'rope-unblocked': {
    title: "Pousse-toi de là",
    goal: "Monte le poids jusqu’à la zone marquée.",
    hint: "La caisse retient la boule lourde. Quelque chose de léger qui flotte pourrait emporter la caisse ailleurs.",
  },
  'rope-special-delivery': {
    title: "Livraison express",
    goal: "Livre la caisse sur l’étagère du haut.",
    hint: "Fais monter la caisse tout en haut du toit, puis détache-la avec une flamme. Garde la flamme loin du ballon.",
  },
  'rope-needless-automation': {
    title: "Automatisation inutile",
    goal: "Monte la balle de tennis en haut du conduit.",
    hint: "Lance la caisse contre la grosse balle, puis guide la balle dans le seau suspendu. Elle est juste assez lourde pour faire pencher la balance.",
  },
  // Chapter 3: Power up
  'power-lights-on': {
    title: "Que la lumière soit",
    goal: "Allume les deux ampoules.",
    hint: "Une prise murale a deux prises. Tire un fil de chaque ampoule jusqu’à l’une d’elles.",
  },
  'power-flip-it': {
    title: "Clic, clac",
    goal: "Allume l’ampoule.",
    hint: "L’interrupteur est déjà relié à la pile. Branche l’ampoule à l’interrupteur, puis fais rouler la balle contre son levier.",
  },
  'power-belt-drive': {
    title: "Transmission",
    goal: "Mets la boule lourde dans le seau.",
    hint: "Le moteur tourne déjà. Une courroie transmet sa rotation au tapis roulant.",
  },
  'power-reverse': {
    title: "Marche arrière",
    goal: "Mets la boule lourde dans le seau de gauche.",
    hint: "Un tapis roulant branché avance vers la droite. On peut retourner un moteur pour qu’il tourne dans l’autre sens.",
  },
  'power-gear-train': {
    title: "Train d’engrenages",
    goal: "Livre la caisse à droite.",
    hint: "Deux engrenages qui se touchent tournent en sens inverse. Compte-les.",
  },
  'power-mill': {
    title: "Au moulin",
    goal: "Allume l’ampoule.",
    hint: "Un générateur produit du courant tant que sa roue tourne. La roue à aubes tournera si quelque chose tombe dessus.",
  },
  'power-relay': {
    title: "Relais",
    goal: "Mets la balle de tennis dans l’enclos du coin.",
    hint: "L’interrupteur suspendu démarre le moteur, et le moteur fait tourner la roue à aubes. D’abord, la balle doit rebondir jusqu’au rebord.",
  },
  'power-dynamo': {
    title: "Dynamo",
    goal: "Mets la boule lourde dans le seau.",
    hint: "Branché, ce tapis roulant avance dans le mauvais sens. Transforme la rotation de la roue à aubes en courant, et le courant en un moteur qui tourne dans le bon sens.",
  },
  'power-launch': {
    title: "Décollage",
    goal: "Allume l’ampoule.",
    hint: "L’interrupteur est à l’envers : il faut que quelque chose monte le toucher. La bascule peut lancer la balle de tennis si la boule lourde tombe sur son bout levé.",
  },
  'power-grand-tour': {
    title: "Le grand tour",
    goal: "Allume l’ampoule.",
    hint: "Suis le courant : roue à aubes, générateur, moteur, engrenages, tapis roulant. Le tapis doit emmener la balle à gauche, et chaque engrenage d’une chaîne tourne dans l’autre sens.",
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
