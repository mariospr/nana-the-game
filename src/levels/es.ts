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
  'air-tailwind': {
    title: 'Viento a favor',
    goal: 'Revienta el globo.',
    hint: 'Un ventilador necesita electricidad: conecta su enchufe a la pila con un cable. El viento empuja las cosas ligeras lejos del ventilador.',
  },
  'air-gentle-flame': {
    title: 'Llama suave',
    goal: 'Mete la caja en el cubo, pero sin reventar el globo.',
    hint: 'Una vela quema una cuerda que se quede un momento cerca de su llama. Mantén la llama lejos del globo.',
  },
  'air-windbreak': {
    title: 'Cortavientos',
    goal: 'Mete la caja en el cubo.',
    hint: 'Ese ventilador apagará la vela. Las paredes paran el viento.',
  },
  'air-updraft': {
    title: 'Corriente ascendente',
    goal: 'Sube la pelota de tenis hasta el altillo.',
    hint: 'Gira un ventilador para que sople hacia arriba.',
  },
  'air-drop': {
    title: 'Lanzamiento aéreo',
    goal: 'Mete la caja en el cubo.',
    hint: 'El viento arrastra el globo, y con él la caja, a lo largo del techo. Revienta el globo en el sitio justo: la caja sigue desplazándose mientras cae.',
  },
  'air-fuse': {
    title: 'Mecha corta',
    goal: 'Haz explotar la dinamita.',
    hint: 'Los ventiladores empujan las cosas ligeras, pero también apagan las velas cercanas.',
  },
  'air-defuse': {
    title: 'Desactivación',
    goal: '¡La mecha está encendida! Que la torre de cajas siga en pie.',
    hint: 'Sopla la dinamita fuera de la torre, y bien lejos, sin mover las cajas.',
  },
  'air-maze': {
    title: 'Correo aéreo',
    goal: 'Revienta el globo en la aguja de lo alto de la chimenea.',
    hint: 'Los globos suben solos. Los ventiladores los empujan adonde subiendo no llegan.',
  },
  'air-crosswind': {
    title: 'Viento cruzado',
    goal: 'Revienta el globo en la aguja de lo alto de la chimenea.',
    hint: 'Un ventilador que sopla hacia abajo mantiene un globo unos bloques por debajo. Tres ventiladores, tres direcciones.',
  },
  'air-clear-the-way': {
    title: 'Abre paso',
    goal: 'Revienta el globo.',
    hint: 'El viento atraviesa las cajas, pero no los globos. Un ventilador puede hacer dos trabajos.',
  },
  // Chapter 5: Grand contraptions
  'grand-wrong-way': {
    title: 'Al revés',
    goal: 'Revienta el globo.',
    hint: 'La correa tiene que llevar la vela hacia la izquierda. Los engranajes encajados giran en sentido contrario.',
  },
  'grand-updraft': {
    title: 'Corriente ascendente',
    goal: 'Revienta el globo.',
    hint: 'Una cama elástica puede hacer que la pelota bote por encima del muro. El interruptor tiene electricidad para una sola cosa: que sea un ventilador.',
  },
  'grand-relay': {
    title: 'Carrera de relevos',
    goal: 'Enciende la bombilla.',
    hint: 'La pelota que rueda puede accionar el primer interruptor. Ese interruptor puede mover el motor, el motor la correa, y la correa lleva la pelota hasta el balancín.',
  },
  'grand-counterweight': {
    title: 'Contrapeso',
    goal: 'Enciende la bombilla.',
    hint: 'La bola pesada puede tirar del cubo hacia abajo, y la pesa del otro extremo de su cuerda sube.',
  },
  'grand-mill': {
    title: 'Molino al revés',
    goal: 'Mete la pelota de tenis en el cubo.',
    hint: 'Una rueda de paletas sigue girando cuando algo pesado cae sobre ella. Los generadores que giran producen electricidad.',
  },
  'grand-demolition': {
    title: 'Equipo de demolición',
    goal: 'Mete la bola pesada en el cubo.',
    hint: 'Derriba las fichas de dominó. Luego la dinamita hace el trabajo duro, pero necesita una rampa donde caer.',
  },
  'grand-two-birds': {
    title: 'Dos pájaros de una pelota',
    goal: 'Revienta el globo y enciende la bombilla.',
    hint: 'Una sola bola pesada tiene que hacer las dos cosas: hacer girar la rueda de paletas al bajar y luego caer sobre el balancín.',
  },
  'grand-long-way': {
    title: 'El camino largo',
    goal: 'Haz flotar la pelota grande hasta lo alto de la chimenea.',
    hint: 'Pasa la bola pesada por encima del muro y métela en el cubo. La pesa del otro extremo de la cuerda puede accionar un interruptor al subir.',
  },
  'grand-gear-train': {
    title: 'Tren de engranajes',
    goal: 'Mete la bola pesada en el cubo.',
    hint: 'El motor y el generador están demasiado lejos para un solo par de engranajes. Monta una cadena, diente con diente.',
  },
  'grand-finale': {
    title: 'Gran final',
    goal: 'Enciende la bombilla y revienta el globo.',
    hint: 'Sigue a la bola pesada: interruptor, correa, rueda de paletas, cubo. Cada rueda que hace girar puede hacer algún trabajo.',
  },
};
