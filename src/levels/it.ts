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
  'ropes-raise-the-gate': {
    title: 'Su il cancello!',
    goal: 'Fai rotolare la palla grande nel cortile.',
    hint: "Fai passare una corda dal cancello sopra tutte e due le carrucole. Appendi qualcosa di pesante all'altro capo, e appendilo in alto.",
  },
  'ropes-air-mail': {
    title: 'Posta aerea',
    goal: 'Consegna la cassa sulla mensola in alto.',
    hint: 'Un palloncino può portare una cassa, e il tetto lo guida. Un ago sgancia la cassa nel punto giusto.',
  },
  'ropes-swing-shot': {
    title: 'Colpo di pendolo',
    goal: 'Porta la palla pesante nella fossa.',
    hint: "Sopra la palla non c'entra niente, quindi colpiscila di lato: un peso appeso a una corda oscilla. Poi dai alla palla un modo per superare lo steccato.",
  },
  'ropes-hot-drop': {
    title: 'Scotta!',
    goal: 'Solleva la cassaforte fino alla zona segnata.',
    hint: "La cassaforte è troppo pesante per un secchio vuoto. C'è qualcosa di pesante qui intorno che potresti far cadere in un secchio?",
  },
  'ropes-snip-snap': {
    title: 'Zac zac',
    goal: 'Lancia la pallina da tennis in su, attraverso il cerchio.',
    hint: 'Le forbici tagliano tutte le corde che passano tra le loro lame quando qualcosa tocca il pulsante. A testa in giù, solo qualcosa che sale può premerlo.',
  },
  'ropes-tight-spot': {
    title: 'Alle strette',
    goal: 'Porta la pallina da tennis nella fossa.',
    hint: "Accanto a quella corda corta non c'entra nessuna fiamma, ma le lame delle forbici ci arrivano. Però qualcosa deve premere il pulsante.",
  },
  'ropes-heavy-lifting': {
    title: 'Sollevamento pesi',
    goal: 'Solleva la cassaforte fino alla zona segnata.',
    hint: 'Un secchio vuoto è decisamente troppo leggero per la cassaforte. La palla pesante dietro il cancello andrebbe bene, se riuscisse a finire nel secchio.',
  },
  'ropes-chain-of-events': {
    title: "Una cosa tira l'altra",
    goal: 'Lancia la pallina da tennis in su, attraverso il cerchio.',
    hint: 'Solo le forbici arrivano alla corda corta, e appese a testa in giù solo qualcosa che sale preme il loro pulsante. Il blocco potrebbe salire, se qualcosa di pesante cadesse in un secchio.',
  },
  'ropes-iron-gate': {
    title: 'Il cancello di ferro',
    goal: 'Fai rotolare la palla grande nella fossa.',
    hint: 'Il cancello di ferro è pesante: al secchio serve qualcosa di più pesante di una pallina da tennis. Il blocco nella fessura andrebbe bene, una volta tagliata la corda corta.',
  },
  'ropes-grand-tangle': {
    title: 'Il grande groviglio',
    goal: 'Fai rotolare la palla grande nella fossa.',
    hint: 'Parti dalla fine: il cancello di ferro ha bisogno del blocco nella fessura, la fessura ha bisogno delle forbici, le forbici a testa in giù hanno bisogno di qualcosa che sale, e per salire serve qualcosa di pesante che cade.',
  },
  // Chapter 3: Power up
  'power-porch-light': {
    title: 'Luce in veranda',
    goal: 'Accendi la lampada della veranda.',
    hint: "Un interruttore fa passare la corrente solo dopo che qualcosa ha urtato la sua levetta. Collega la lampada all'interruttore con un cavo, poi manda la palla contro l'interruttore.",
  },
  'power-mine-shaft': {
    title: 'In fondo alla miniera',
    goal: 'Porta la palla pesante fuori dalla miniera e dentro il carrello.',
    hint: 'Un nastro trasportatore porta avanti le cose finché la sua ruota gira. Una cinghia dal motore che ronza la farà girare.',
  },
  'power-candle-power': {
    title: 'Energia a candela',
    goal: 'Fai finire la pallina da tennis nel cestino.',
    hint: "Brucia la corda e la cassa cade sull'interruttore. Il nastro deve portare la pallina verso sinistra.",
  },
  'power-gearbox': {
    title: 'Cambio',
    goal: 'Accendi la lampadina.',
    hint: 'Gli ingranaggi che si incastrano girano in versi opposti, e il nastro deve portare la palla verso sinistra. Occhio anche al buco nella fila del domino.',
  },
  'power-going-up': {
    title: 'Si sale!',
    goal: 'Accendi la lampada.',
    hint: "Fai cadere la palla pesante nel secchio e il peso sale passando accanto all'interruttore. Collegato alla corrente, il nastro gira nel verso sbagliato.",
  },
  'power-spin-doctor': {
    title: 'Gira che ti rigira',
    goal: 'Accendi la lampadina e tienila accesa.',
    hint: 'Una ruota a pale che gira può far girare un generatore. Il verso in cui gira la ruota decide dove va la palla dopo.',
  },
  'power-balloon-post': {
    title: 'Posta in palloncino',
    goal: 'Accendi la lampadina.',
    hint: 'La parte di sotto di un nastro trasportatore scorre nel verso opposto a quella di sopra.',
  },
  'power-double-feature': {
    title: 'Due piccioni con una fava',
    goal: 'Accendi tutte e due le lampade con una palla sola.',
    hint: "L'interruttore pende abbastanza in basso perché una palla pesante ne sfiori la levetta passando. Dopo, la palla ha ancora del lavoro da fare.",
  },
  'power-fire-drill': {
    title: 'Esercitazione antincendio',
    goal: "Dai l'allarme: accendi la lampada.",
    hint: 'La candela può bruciare la corda se il nastro la porta verso destra. Conta gli ingranaggi: ognuno gira nel verso opposto.',
  },
  'power-plant': {
    title: 'Centrale elettrica',
    goal: 'Porta la palla pesante nel carrello e accendi la lampada.',
    hint: 'Qui non ci sono prese: fai cadere il peso sulla ruota a pale e il suo generatore produce la corrente. Nel cambio ogni ingranaggio gira nel verso opposto.',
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
