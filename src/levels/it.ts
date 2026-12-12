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
  'air-make-a-wish': {
    title: 'Esprimi un desiderio',
    goal: 'Spegni tutte e tre le candele sulla torta.',
    hint: 'Un ventilatore ha bisogno di corrente: collega la sua spina alla presa a muro con un cavo. Il suo vento spegne le candele, ma solo da vicino.',
  },
  'air-quarry': {
    title: 'Cava',
    goal: 'Fai finire il masso nel secchio.',
    hint: "La dinamite esplode un attimo dopo che una fiamma ne ha toccato la miccia. Il nastro porta le cose fino in fondo, una dietro l'altra.",
  },
  'air-up-and-over': {
    title: 'Oltre il muro',
    goal: 'Porta la cassa nella zona di carico dietro il muro.',
    hint: 'Un palloncino può portare una cassa. Poi gli serve solo una spinta nella direzione giusta.',
  },
  'air-going-up': {
    title: "Verso l'alto",
    goal: 'Fai finire la pallina da tennis nel cestino.',
    hint: "Solo l'interruttore ha corrente, e solo un palloncino può raggiungerlo. I palloncini scivolano in su lungo i pendii come le palle li scendono rotolando.",
  },
  'air-lighthouse': {
    title: 'Il faro',
    goal: 'Accendi la lampada e fai atterrare la palla di cannone nel secchio.',
    hint: "Un'esplosione spinge le cose lontano dalla dinamite. La palla deve superare il vuoto e rotolare sopra l'interruttore.",
  },
  'air-candle-lift': {
    title: 'Ascensore a candela',
    goal: 'Accendi la lampadina.',
    hint: "La candela viaggia in un secchio. Rendi più pesante l'altro secchio e la candela sale.",
  },
  'air-dynamo': {
    title: 'Dinamo',
    goal: 'Fai scoppiare il palloncino.',
    hint: "Qui non c'è nessuna presa: un generatore produce corrente finché la sua ruota gira. Qualcosa di pesante può far girare la ruota a pale.",
  },
  'air-parcel-bomb': {
    title: 'Pacco speciale',
    goal: 'Fai finire il masso nel secchio.',
    hint: "L'interruttore sotto la tramoggia avvia il nastro, e solo il pacco può premerlo. È chiuso da ogni lato, quindi dovrà volare.",
  },
  'air-power-plant': {
    title: 'Centrale elettrica',
    goal: 'Accendi la lampadina.',
    hint: "Non c'è nessuna presa: la corrente deve venire dalla palla che cade, e solo per un attimo. La candela sale quando l'altro secchio diventa più pesante.",
  },
  'air-birthday-bash': {
    title: 'Buon compleanno!',
    goal: 'Accendi tutte e quattro le candele di compleanno e fai scoppiare il palloncino della festa.',
    hint: 'La torta è un nastro trasportatore: deve portare le candele fino a quella accesa a sinistra. Gli ingranaggi che si incastrano girano in versi opposti.',
  },
  // Chapter 5: Grand contraptions
  'grand-wheelhouse': {
    title: 'Mulino al contrario',
    goal: 'Accendi la lampadina.',
    hint: 'La ruota a pale gira in un solo verso, ma il nastro deve portare la palla verso sinistra.',
  },
  'grand-candle-express': {
    title: 'Candela express',
    goal: 'Accendi la lampadina e fai scoppiare il palloncino.',
    hint: 'La candela brucia ogni corda davanti a cui passa. Un peso che cade può lanciare in alto una cassa, e il nastro in movimento può far girare un generatore.',
  },
  'grand-uphill': {
    title: 'In salita',
    goal: 'Porta la cassa nel carrello.',
    hint: "Il nastro inclinato è l'unico modo per salire, ma il suo motore lo farebbe scorrere in discesa. Fai invece girare la sua ruota con un motore tuo.",
  },
  'grand-quarry': {
    title: 'Cava',
    goal: 'Porta il masso nel carrello della miniera.',
    hint: 'Fai rimbalzare la palla pesante oltre il muro. Collegato alla corrente, il nastro girerebbe nel verso sbagliato. E qualcosa deve fermare il masso dopo il botto.',
  },
  'grand-air-ball': {
    title: "Colpo d'aria",
    goal: 'Fai finire la palla grande nel secchio.',
    hint: "Libera il palloncino: può far scattare l'interruttore. Per un palloncino una rampa funziona capovolta, e nel tubo c'è giusto lo spazio per un ventilatore.",
  },
  'grand-crane': {
    title: 'Gruista',
    goal: 'Fai scoppiare il palloncino.',
    hint: "Solo la cassa può raggiungere l'interruttore sul tetto. Una corda su due carrucole trasforma un peso che cade in una gru.",
  },
  'grand-airlift': {
    title: 'Ponte aereo',
    goal: 'Porta la cassa sulla sporgenza in alto.',
    hint: 'Un palloncino può portare la cassa, e il vento può guidarlo. Le due prese a muro sono occupate, ma il motore acceso può far girare un generatore.',
  },
  'grand-power-plant': {
    title: 'Centrale elettrica',
    goal: 'Fai scoppiare il palloncino.',
    hint: "Fai girare la ruota a pale per azionare il generatore e il nastro. Dopo il botto, il peso che cade può tirare su la cassa fino all'interruttore.",
  },
  'grand-fireworks': {
    title: "Fuochi d'artificio",
    goal: 'Fai scoppiare tutti e tre i palloncini della festa.',
    hint: "Libera il palloncino piccolo e guidalo su fino all'interruttore. Collegato alla corrente, il nastro girerebbe nel verso sbagliato.",
  },
  'grand-showstopper': {
    title: 'Gran finale',
    goal: 'Accendi la lampadina e fai scoppiare il palloncino grande.',
    hint: 'La candela libera il palloncino piccolo mentre va verso la dinamite. Dopo il botto, un peso che cade può tirare su la cassa.',
  },
};
