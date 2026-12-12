import type { LevelField } from './text';

/** Spanish texts of the built-in levels, by level id. */
export const LEVELS_ES: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: 'Puente cortado',
    goal: 'Lleva la bola pesada al otro lado del hueco, hasta la bandera.',
    hint: 'Un tablón suelto puede cruzar el hueco. Apoya su extremo izquierdo en el escalón bajo para que la bola ruede directa sobre él.',
  },
  'basics-heavy-hop': {
    title: 'Peso pluma',
    goal: 'Sube la bola pesada a la repisa alta.',
    hint: 'Una cama elástica hace botar incluso una bola pesada, pero solo de vuelta por donde vino. Primero desvía hacia un lado la bola que cae.',
  },
  'basics-missing-pieces': {
    title: 'Faltan piezas',
    goal: 'Haz caer la pelota grande por el extremo del estante hasta el cubo.',
    hint: 'Faltan dos fichas de dominó en la fila. Y la pelota que rueda necesita una forma de bajar al estante.',
  },
  'basics-wake-up': {
    title: 'Arriba, dormilona',
    goal: 'Despierta la bola pesada y haz que caiga en el cubo.',
    hint: 'La pelota grande no puede subir el escalón, pero una ficha de dominó, al caer, llega por encima de él. Primero, sube la pelota grande al estante.',
  },
  'basics-grand-chain': {
    title: 'Reacción en cadena',
    goal: 'Sube la pelota de tenis a lo alto de la torre.',
    hint: 'La bola pesada es el peso del balancín: tírala de su sitio igual que antes. La pelota de tenis sale disparada en vertical hacia arriba, salvo que algo la desvíe.',
  },
  // Chapter 2: Strings attached
  'ropes-raise-the-gate': {
    title: 'Arriba la compuerta',
    goal: 'Deja que la pelota grande ruede hasta el patio.',
    hint: 'Pasa una cuerda desde la compuerta por las dos poleas. Cuelga algo pesado del otro extremo, y cuélgalo alto.',
  },
  'ropes-air-mail': {
    title: 'Correo aéreo',
    goal: 'Entrega la caja en el estante alto.',
    hint: 'Un globo puede llevar una caja, y el techo lo guía. Una aguja suelta la caja en el sitio justo.',
  },
  'ropes-swing-shot': {
    title: 'Golpe de péndulo',
    goal: 'Mete la bola pesada en el foso.',
    hint: 'Encima de la bola no cabe nada, así que golpéala de lado: una pesa colgada de una cuerda se balancea. Luego dale a la bola una forma de pasar por encima de la valla.',
  },
  'ropes-hot-drop': {
    title: 'Caída libre',
    goal: 'Sube la caja fuerte hasta la zona marcada.',
    hint: 'La caja fuerte pesa demasiado para un cubo vacío. ¿Hay por ahí algo pesado que puedas dejar caer dentro de uno?',
  },
  'ropes-snip-snap': {
    title: 'Tris, tras',
    goal: 'Lanza la pelota de tenis hacia arriba a través del aro.',
    hint: 'Cuando algo toca el botón, las tijeras cortan todas las cuerdas que crucen sus hojas. Boca abajo, solo algo que suba puede pulsarlo.',
  },
  'ropes-tight-spot': {
    title: 'En un aprieto',
    goal: 'Mete la pelota de tenis en el foso.',
    hint: 'Junto a esa cuerda corta no cabe ninguna llama, pero las hojas de unas tijeras sí llegan. Eso sí, algo tiene que pulsar el botón.',
  },
  'ropes-heavy-lifting': {
    title: 'Halterofilia',
    goal: 'Sube la caja fuerte hasta la zona marcada.',
    hint: 'Un cubo vacío es demasiado ligero para la caja fuerte. La bola pesada de detrás de la compuerta serviría, si pudiera meterse en el cubo.',
  },
  'ropes-chain-of-events': {
    title: 'Una cosa lleva a la otra',
    goal: 'Lanza la pelota de tenis hacia arriba a través del aro.',
    hint: 'Solo las tijeras llegan a la cuerda corta, y colgadas boca abajo solo algo que suba pulsa su botón. El bloque podría subir, si algo pesado cayera en un cubo.',
  },
  'ropes-iron-gate': {
    title: 'La compuerta de hierro',
    goal: 'Deja que la pelota grande ruede hasta el foso.',
    hint: 'La compuerta de hierro pesa: un cubo necesita algo más pesado que una pelota de tenis. El bloque de la ranura serviría, una vez cortada la cuerda corta.',
  },
  'ropes-grand-tangle': {
    title: 'El gran enredo',
    goal: 'Deja que la pelota grande ruede hasta el foso.',
    hint: 'Piensa hacia atrás: la compuerta de hierro necesita el bloque de la ranura, la ranura necesita tijeras, unas tijeras boca abajo necesitan algo que suba, y para que algo suba tiene que caer algo pesado.',
  },
  // Chapter 3: Power up
  'power-porch-light': {
    title: 'Luz del porche',
    goal: 'Enciende la lámpara del porche.',
    hint: 'Un interruptor solo deja pasar la electricidad cuando algo golpea su palanca. Conecta la lámpara al interruptor con un cable y luego manda la pelota hacia él.',
  },
  'power-mine-shaft': {
    title: 'Pozo de mina',
    goal: 'Saca la bola pesada de la mina y métela en la vagoneta.',
    hint: 'Una cinta transportadora lleva las cosas mientras su rueda gira. Una correa desde el motor que zumba la hará girar.',
  },
  'power-candle-power': {
    title: 'A la luz de una vela',
    goal: 'Mete la pelota de tenis en la cesta.',
    hint: 'Quema la cuerda y la caja caerá sobre el interruptor. La cinta tiene que llevar la pelota hacia la izquierda.',
  },
  'power-gearbox': {
    title: 'Caja de cambios',
    goal: 'Enciende la bombilla.',
    hint: 'Los engranajes que encajan giran en sentidos opuestos, y la cinta tiene que llevar la bola hacia la izquierda. Ojo también con el hueco entre las fichas de dominó.',
  },
  'power-going-up': {
    title: 'Sube, sube',
    goal: 'Enciende la lámpara.',
    hint: 'Deja caer la bola pesada en el cubo y la pesa subirá pasando junto al interruptor. Enchufada, la cinta va en el sentido equivocado.',
  },
  'power-spin-doctor': {
    title: 'Dando vueltas',
    goal: 'Enciende la bombilla y mantenla encendida.',
    hint: 'Una rueda de paletas que gira puede mover un generador. El sentido en que gire la rueda decide adónde va luego la bola.',
  },
  'power-balloon-post': {
    title: 'Correo en globo',
    goal: 'Enciende la bombilla.',
    hint: 'La parte de abajo de una cinta va en sentido contrario a la de arriba.',
  },
  'power-double-feature': {
    title: 'Sesión doble',
    goal: 'Enciende las dos lámparas con una sola bola.',
    hint: 'El interruptor cuelga lo bastante bajo como para que una bola pesada roce su palanca al pasar. Después, a la bola aún le queda trabajo.',
  },
  'power-fire-drill': {
    title: 'Simulacro de incendio',
    goal: 'Haz sonar la alarma: enciende la lámpara.',
    hint: 'La vela puede quemar la cuerda si la cinta la lleva hacia la derecha. Cuenta los engranajes: cada uno gira al revés que el anterior.',
  },
  'power-plant': {
    title: 'Central eléctrica',
    goal: 'Mete la bola pesada en la vagoneta y enciende la lámpara.',
    hint: 'Aquí no hay enchufes: deja caer la pesa sobre la rueda de paletas y su generador producirá la electricidad. En la caja de cambios, cada engranaje gira al revés que el anterior.',
  },
  // Chapter 4: Hot air
  'air-make-a-wish': {
    title: 'Pide un deseo',
    goal: 'Apaga de un soplo las tres velas de la tarta.',
    hint: 'Un ventilador necesita electricidad: conecta su enchufe al enchufe de pared con un cable. Su viento apaga velas, pero solo de cerca.',
  },
  'air-quarry': {
    title: 'Cantera',
    goal: 'Mete la roca en el cubo.',
    hint: 'La dinamita estalla un momento después de que una llama toque su mecha. La cinta lleva las cosas hasta el final, una detrás de otra.',
  },
  'air-up-and-over': {
    title: 'Arriba y al otro lado',
    goal: 'Mete la caja en el muelle de carga, detrás del muro.',
    hint: 'Un globo puede llevar una caja. Luego solo le falta un empujón en la dirección correcta.',
  },
  'air-going-up': {
    title: '¡Que sube!',
    goal: 'Mete la pelota de tenis en la cesta.',
    hint: 'Solo el interruptor tiene electricidad, y solo un globo puede llegar a él. Los globos se deslizan cuesta arriba por las pendientes igual que las pelotas ruedan cuesta abajo.',
  },
  'air-lighthouse': {
    title: 'El faro',
    goal: 'Enciende la lámpara y mete la bala de cañón en el cubo.',
    hint: 'Una explosión empuja las cosas lejos de la dinamita. La bala tiene que cruzar el hueco y rodar por encima del interruptor.',
  },
  'air-candle-lift': {
    title: 'Vela en ascensor',
    goal: 'Enciende la bombilla.',
    hint: 'La vela va dentro de un cubo. Haz que el otro cubo pese más y la vela subirá.',
  },
  'air-dynamo': {
    title: 'Dinamo',
    goal: 'Revienta el globo.',
    hint: 'Aquí no hay enchufe: un generador produce electricidad mientras su rueda gira. Algo pesado puede hacer girar la rueda de paletas.',
  },
  'air-parcel-bomb': {
    title: 'Paquete especial',
    goal: 'Mete la roca en el cubo.',
    hint: 'El interruptor bajo la tolva pone en marcha la cinta, y solo el paquete puede pulsarlo. Está encerrado, así que tendrá que volar.',
  },
  'air-power-plant': {
    title: 'Minicentral',
    goal: 'Enciende la bombilla.',
    hint: 'No hay enchufe: la electricidad tiene que salir de la bola que cae, y solo durante un momento. La vela sube cuando el otro cubo pesa más.',
  },
  'air-birthday-bash': {
    title: 'Fiesta de cumpleaños',
    goal: 'Enciende las cuatro velas de cumpleaños y revienta el globo de la fiesta.',
    hint: 'La tarta es una cinta transportadora: tiene que llevar las velas hasta la que arde a la izquierda. Los engranajes que encajan giran en sentido contrario.',
  },
  // Chapter 5: Grand contraptions
  'grand-wheelhouse': {
    title: 'Molino al revés',
    goal: 'Enciende la bombilla.',
    hint: 'La rueda de paletas solo gira en un sentido, pero la cinta tiene que llevar la pelota hacia la izquierda.',
  },
  'grand-candle-express': {
    title: 'Vela exprés',
    goal: 'Enciende la bombilla y revienta el globo.',
    hint: 'La vela quema todas las cuerdas por las que pasa. Una pesa que cae puede lanzar una caja hacia arriba, y la cinta en marcha puede hacer girar un generador.',
  },
  'grand-uphill': {
    title: 'Cuesta arriba',
    goal: 'Mete la caja en la vagoneta.',
    hint: 'La cinta inclinada es el único camino hacia arriba, pero su propio motor la haría ir cuesta abajo. Mejor haz girar su rueda con un motor tuyo.',
  },
  'grand-quarry': {
    title: 'Vuelta a la cantera',
    goal: 'Mete la roca en la vagoneta de la mina.',
    hint: 'Haz que la bola pesada bote por encima del muro. Enchufada, la cinta iría en el sentido equivocado. Y algo tiene que frenar la roca después de la explosión.',
  },
  'grand-air-ball': {
    title: 'Por los aires',
    goal: 'Mete la pelota grande en el cubo.',
    hint: 'Suelta el globo cortando su cuerda: puede accionar el interruptor. Para un globo, una rampa funciona boca abajo, y en la tubería cabe justo un ventilador.',
  },
  'grand-crane': {
    title: 'Gruista',
    goal: 'Revienta el globo.',
    hint: 'Solo la caja puede llegar al interruptor del tejado. Una cuerda que pasa por dos poleas convierte una pesa que cae en una grúa.',
  },
  'grand-airlift': {
    title: 'Puente aéreo',
    goal: 'Sube la caja a la repisa alta.',
    hint: 'Un globo puede llevar la caja, y el viento puede guiarlo. Los dos enchufes de pared están ocupados, pero el motor en marcha puede hacer girar un generador.',
  },
  'grand-power-plant': {
    title: 'Gran central',
    goal: 'Revienta el globo.',
    hint: 'Haz girar la rueda de paletas para mover el generador y la cinta. Después de la explosión, la pesa que cae puede subir la caja hasta el interruptor.',
  },
  'grand-fireworks': {
    title: 'Fuegos artificiales',
    goal: 'Revienta los tres globos de la fiesta.',
    hint: 'Libera el globo pequeño y guíalo hasta el interruptor. Enchufada, la cinta iría en el sentido equivocado.',
  },
  'grand-showstopper': {
    title: 'Fin de fiesta',
    goal: 'Enciende la bombilla y revienta el globo grande.',
    hint: 'La vela libera el globo pequeño de camino a la dinamita. Después de la explosión, una pesa que cae puede subir la caja.',
  },
};
