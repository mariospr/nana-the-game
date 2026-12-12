import type { LevelField } from './text';

/** Italian texts of the built-in levels, by level id. */
export const LEVELS_IT: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: "Il ponte che non c'è",
    goal: "Porta la palla pesante dall'altra parte del vuoto, fino alla bandiera.",
    hint: "Un'asse libera può stare di traverso sul vuoto. Appoggia la sua estremità sinistra sul gradino basso, così la palla ci rotola sopra dritta.",
  },
  'basics-heavy-hop': {
    title: 'Salto da peso massimo',
    goal: 'Porta la palla pesante sulla sporgenza in alto.',
    hint: 'Un trampolino fa rimbalzare anche una palla pesante, ma solo indietro da dove è arrivata. Prima manda di lato la palla che cade.',
  },
  'basics-missing-pieces': {
    title: 'Pezzi mancanti',
    goal: 'Fai cadere la palla grande dalla fine della mensola dentro il secchio.',
    hint: 'Nella fila mancano due tessere del domino. E alla palla che rotola serve un modo per scendere sulla mensola.',
  },
  'basics-wake-up': {
    title: 'Sveglia!',
    goal: 'Sveglia la palla pesante e falla cadere nel secchio.',
    hint: 'La palla grande non riesce a salire il gradino, ma una tessera del domino che cade ci arriva sopra. Prima porta la palla grande sulla mensola.',
  },
  'basics-grand-chain': {
    title: 'Reazione a catena',
    goal: 'Porta la pallina da tennis in cima alla torre.',
    hint: "La palla pesante fa da peso all'altalena: falla cadere dal suo trespolo come prima. La pallina da tennis vola dritta in su, a meno che qualcosa non la devii.",
  },
  // Chapter 2: Strings attached
  'rope-wrecking-crate': {
    title: 'Cassa demolitrice',
    goal: "Butta la palla grande dall'altra parte dello steccato.",
    hint: 'Appendi un gancio in alto e legaci la cassa: con una corda oscilla invece di cadere.',
  },
  'rope-counterweight': {
    title: 'Contrappeso',
    goal: 'Solleva la cassa fino alla zona segnata.',
    hint: "Fai passare una corda dalla cassa sopra la carrucola. Quello che pende dall'altro capo deve pesare di più e partire in alto.",
  },
  'rope-up-and-away': {
    title: 'Su, su, nel cielo',
    goal: 'Fai volare la cassa fino alla zona segnata.',
    hint: "Un palloncino può portare una cassa con una corda. Tienilo lontano dall'ago: i palloncini scivolano lungo il lato di sotto di un pendio.",
  },
  'rope-slow-burn': {
    title: 'A fuoco lento',
    goal: 'Lancia la palla rimbalzina su nella zona del cielo.',
    hint: 'La fiamma di una candela brucia una corda che le passa proprio accanto. Dai alla candela qualcosa su cui stare.',
  },
  'rope-ballast': {
    title: 'Zavorra',
    goal: 'Solleva il peso fino alla zona segnata.',
    hint: 'Il secchio e il peso pendono dalla stessa corda. Fai in modo che il secchio pesi di più.',
  },
  'rope-let-it-go': {
    title: 'Lascia andare',
    goal: "Libera il palloncino e fallo volare fino all'angolo in alto.",
    hint: 'Brucia la corda che lo trattiene in basso, dove la fiamma è lontana dal palloncino. Poi tienilo lontano dagli aghi.',
  },
  'rope-dumbwaiter': {
    title: 'Montavivande',
    goal: 'Porta la pallina da tennis in cima al pozzo, senza farla uscire dal suo secchio.',
    hint: 'I due secchi si fanno da contrappeso. Sbilancia piano: se pesa troppo, il viaggio diventa un rodeo.',
  },
  'rope-unblocked': {
    title: 'Togliti di mezzo',
    goal: 'Solleva il peso fino alla zona segnata.',
    hint: 'La cassa sta trattenendo la palla pesante. Qualcosa di leggero che galleggia in aria potrebbe portare via la cassa.',
  },
  'rope-special-delivery': {
    title: 'Consegna speciale',
    goal: 'Porta la cassa sulla mensola alta.',
    hint: 'Fai volare la cassa fino al punto più alto del tetto, poi sganciala con una fiamma. Tieni la fiamma lontana dal palloncino.',
  },
  'rope-needless-automation': {
    title: 'Automazione inutile',
    goal: 'Porta la pallina da tennis in cima al pozzo.',
    hint: 'Fai oscillare la cassa contro la palla grande, poi guida la palla nel secchio appeso. Pesa giusto quanto basta per sbilanciare tutto.',
  },
  // Chapter 3: Power up
  'power-lights-on': {
    title: 'Sia la luce',
    goal: 'Accendi tutte e due le lampadine.',
    hint: 'Una presa a muro ha due attacchi. Trascina un cavo da ogni lampadina a uno dei due.',
  },
  'power-flip-it': {
    title: "Clic sull'interruttore",
    goal: 'Accendi la lampadina.',
    hint: "La pila alimenta già l'interruttore. Collega la lampadina all'interruttore con un cavo, poi fai rotolare la palla contro la sua levetta.",
  },
  'power-belt-drive': {
    title: 'Trasmissione a cinghia',
    goal: 'Fai finire la palla pesante nel secchio.',
    hint: 'Il motore sta già ronzando. Una cinghia passa la sua rotazione al nastro trasportatore.',
  },
  'power-reverse': {
    title: 'Retromarcia',
    goal: 'Fai finire la palla pesante nel secchio a sinistra.',
    hint: 'Un nastro trasportatore collegato alla corrente va verso destra. Un motore si può capovolgere per farlo girare al contrario.',
  },
  'power-gear-train': {
    title: 'Treno di ingranaggi',
    goal: 'Porta la cassa a destra.',
    hint: 'Gli ingranaggi che si toccano girano in versi opposti. Contali.',
  },
  'power-mill': {
    title: 'Forza del mulino',
    goal: 'Accendi la lampadina.',
    hint: 'Un generatore produce corrente mentre la sua ruota gira. La ruota a pale girerà se qualcosa le cade sopra.',
  },
  'power-relay': {
    title: 'Staffetta',
    goal: "Porta la pallina da tennis nel recinto nell'angolo.",
    hint: "L'interruttore appeso avvia il motore e il motore fa girare la ruota a pale. Prima però la pallina deve rimbalzare fino alla sporgenza.",
  },
  'power-dynamo': {
    title: 'Dinamo',
    goal: 'Fai finire la palla pesante nel secchio.',
    hint: 'Collegato alla corrente, questo nastro trasportatore va nel verso sbagliato. Trasforma la rotazione della ruota a pale in corrente, e la corrente in un motore che gira nel verso giusto.',
  },
  'power-launch': {
    title: 'Centro di lancio',
    goal: 'Accendi la lampadina.',
    hint: "L'interruttore è appeso a testa in giù, quindi qualcosa deve volarci contro. L'altalena può lanciare la pallina da tennis se la palla pesante atterra sul suo lato alzato.",
  },
  'power-grand-tour': {
    title: 'Il giro completo',
    goal: 'Accendi la lampadina.',
    hint: 'Segui la corrente: ruota a pale, generatore, motore, ingranaggi, nastro trasportatore. Il nastro deve portare la palla a sinistra, e ogni ingranaggio di una catena gira al contrario del precedente.',
  },
  // Chapter 4: Hot air
  'air-tailwind': {
    title: 'Vento in poppa',
    goal: 'Fai scoppiare il palloncino.',
    hint: 'Un ventilatore ha bisogno di corrente: collega la sua spina alla pila con un cavo. Il vento spinge le cose leggere lontano dal ventilatore.',
  },
  'air-gentle-flame': {
    title: 'Fiamma gentile',
    goal: 'Fai cadere la cassa nel secchio, ma senza far scoppiare il palloncino.',
    hint: 'Una candela brucia una corda che resta per un attimo vicino alla sua fiamma. Tieni la fiamma lontana dal palloncino.',
  },
  'air-windbreak': {
    title: 'Frangivento',
    goal: 'Fai cadere la cassa nel secchio.',
    hint: 'Quel ventilatore spegnerà la candela. I muri fermano il vento.',
  },
  'air-updraft': {
    title: 'Corrente ascensionale',
    goal: 'Porta la pallina da tennis su nel soppalco.',
    hint: "Gira un ventilatore in modo che soffi verso l'alto.",
  },
  'air-drop': {
    title: 'Lancio aereo',
    goal: 'Fai cadere la cassa nel secchio.',
    hint: 'Il vento spinge il palloncino, e la cassa con lui, lungo il soffitto. Fai scoppiare il palloncino nel punto giusto: la cassa continua a spostarsi mentre cade.',
  },
  'air-fuse': {
    title: 'Miccia corta',
    goal: 'Fai esplodere la dinamite.',
    hint: 'I ventilatori spingono le cose leggere, ma spengono anche le candele vicine.',
  },
  'air-defuse': {
    title: 'Disinnesco',
    goal: 'La miccia è accesa! Fai restare in piedi la torre di casse.',
    hint: 'Soffia via la dinamite dalla torre, e ben lontano, senza muovere le casse.',
  },
  'air-maze': {
    title: 'Posta aerea',
    goal: "Fai scoppiare il palloncino sull'ago in cima al camino.",
    hint: 'I palloncini salgono da soli. I ventilatori li spingono dove salendo non arrivano.',
  },
  'air-crosswind': {
    title: 'Vento di traverso',
    goal: "Fai scoppiare il palloncino sull'ago in cima al camino.",
    hint: 'Un ventilatore che soffia verso il basso tiene un palloncino qualche blocco più sotto. Tre ventilatori, tre direzioni.',
  },
  'air-clear-the-way': {
    title: 'Fate largo',
    goal: 'Fai scoppiare il palloncino.',
    hint: 'Il vento passa attraverso le casse, ma non attraverso i palloncini. Un ventilatore può fare due lavori.',
  },
  // Chapter 5: Grand contraptions
  'grand-wrong-way': {
    title: 'Tutto al contrario',
    goal: 'Fai scoppiare il palloncino.',
    hint: 'La cinghia deve portare la candela a sinistra. Gli ingranaggi a contatto girano nel verso opposto.',
  },
  'grand-updraft': {
    title: 'Corrente ascensionale',
    goal: 'Fai scoppiare il palloncino.',
    hint: "Un trampolino può far rimbalzare la palla oltre il muro. L'interruttore ha corrente per una cosa sola: che sia un ventilatore.",
  },
  'grand-relay': {
    title: 'Corsa a staffetta',
    goal: 'Accendi la lampadina.',
    hint: "La palla che rotola può far scattare il primo interruttore. Quell'interruttore può azionare il motore, il motore la cinghia, e la cinghia porta la palla fino all'altalena.",
  },
  'grand-counterweight': {
    title: 'Contrappeso',
    goal: 'Accendi la lampadina.',
    hint: "La palla pesante può tirare giù il secchio, e il peso all'altro capo della sua corda sale.",
  },
  'grand-mill': {
    title: 'Mulino alla rovescia',
    goal: 'Fai finire la pallina da tennis nel secchio.',
    hint: 'Una ruota a pale continua a girare quando qualcosa di pesante le atterra sopra. I generatori che girano producono corrente.',
  },
  'grand-demolition': {
    title: 'Squadra demolizioni',
    goal: 'Fai finire la palla pesante nel secchio.',
    hint: 'Fai cadere le tessere del domino. Poi la dinamite fa il lavoro pesante, ma le serve una rampa su cui atterrare.',
  },
  'grand-two-birds': {
    title: 'Due piccioni con una palla',
    goal: 'Fai scoppiare il palloncino e accendi la lampadina.',
    hint: "Una sola palla pesante deve fare tutte e due le cose: far girare la ruota a pale mentre scende, poi atterrare sull'altalena.",
  },
  'grand-long-way': {
    title: 'La strada più lunga',
    goal: 'Fai volare la palla grande fino in cima al camino.',
    hint: "Fai passare la palla pesante oltre il muro e falla finire nel secchio. Il peso all'altro capo della corda può far scattare un interruttore mentre sale.",
  },
  'grand-gear-train': {
    title: 'Treno di ingranaggi',
    goal: 'Fai finire la palla pesante nel secchio.',
    hint: 'Il motore e il generatore sono troppo lontani per una sola coppia di ingranaggi. Costruisci una catena, dente contro dente.',
  },
  'grand-finale': {
    title: 'Gran finale',
    goal: 'Accendi la lampadina e fai scoppiare il palloncino.',
    hint: 'Segui la palla pesante: interruttore, cinghia, ruota a pale, secchio. Ogni ruota che fa girare può fare un lavoro.',
  },
};
