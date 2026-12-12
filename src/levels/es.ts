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
  'rope-wrecking-crate': {
    title: 'Caja de demolición',
    goal: 'Tira la pelota grande al otro lado de la valla.',
    hint: 'Cuelga un gancho arriba y ata la caja a él: con una cuerda, se balancea en vez de caer.',
  },
  'rope-counterweight': {
    title: 'Contrapeso',
    goal: 'Sube la caja hasta la zona marcada.',
    hint: 'Pasa una cuerda desde la caja por la polea. Lo que cuelgue del otro extremo debe pesar más y empezar arriba.',
  },
  'rope-up-and-away': {
    title: 'Hacia el cielo',
    goal: 'Haz flotar la caja hasta la zona marcada.',
    hint: 'Un globo puede llevar una caja con una cuerda. Aléjalo de la aguja: los globos se deslizan por la parte de abajo de una pendiente.',
  },
  'rope-slow-burn': {
    title: 'A fuego lento',
    goal: 'Lanza la pelota saltarina a la zona del cielo.',
    hint: 'La llama de una vela quema una cuerda que pase justo a su lado. Dale a la vela algo sobre lo que apoyarse.',
  },
  'rope-ballast': {
    title: 'Lastre',
    goal: 'Sube la pesa hasta la zona marcada.',
    hint: 'El cubo y la pesa cuelgan de la misma cuerda. Haz que el cubo pese más.',
  },
  'rope-let-it-go': {
    title: 'Suéltalo',
    goal: 'Libera el globo y haz que flote hasta la esquina de arriba.',
    hint: 'Quema la cuerda que lo sujeta por abajo, donde la llama queda lejos del globo. Luego aléjalo de las agujas.',
  },
  'rope-dumbwaiter': {
    title: 'Montaplatos',
    goal: 'Sube la pelota de tenis hasta lo alto del hueco sin que se salga de su cubo.',
    hint: 'Los dos cubos se equilibran entre sí. Inclina la balanza con suavidad: si pesa demasiado, el viaje se vuelve una locura.',
  },
  'rope-unblocked': {
    title: 'Fuera de en medio',
    goal: 'Sube la pesa hasta la zona marcada.',
    hint: 'La caja está frenando la bola pesada. Algo ligero que flote podría llevarse la caja de en medio.',
  },
  'rope-special-delivery': {
    title: 'Envío especial',
    goal: 'Deja la caja en la estantería alta.',
    hint: 'Sube la caja volando hasta el pico del techo y luego suéltala con una llama. Mantén la llama lejos del globo.',
  },
  'rope-needless-automation': {
    title: 'Automatización innecesaria',
    goal: 'Sube la pelota de tenis hasta lo alto del hueco.',
    hint: 'Balancea la caja contra la pelota grande y luego guía la pelota hasta el cubo colgante. Pesa justo lo suficiente para inclinar la balanza.',
  },
  // Chapter 3: Power up
  'power-lights-on': {
    title: 'Que se haga la luz',
    goal: 'Enciende las dos bombillas.',
    hint: 'Un enchufe de pared tiene dos tomas. Arrastra un cable desde cada bombilla hasta una de ellas.',
  },
  'power-flip-it': {
    title: 'Dale al interruptor',
    goal: 'Enciende la bombilla.',
    hint: 'La pila ya alimenta el interruptor. Conecta la bombilla al interruptor con un cable y luego haz rodar la pelota hasta su palanca.',
  },
  'power-belt-drive': {
    title: 'Transmisión por correa',
    goal: 'Mete la bola pesada en el cubo.',
    hint: 'El motor ya está zumbando. Una correa le pasa su giro a la cinta transportadora.',
  },
  'power-reverse': {
    title: 'Marcha atrás',
    goal: 'Mete la bola pesada en el cubo de la izquierda.',
    hint: 'Una cinta transportadora enchufada avanza hacia la derecha. Un motor se puede voltear para que gire al revés.',
  },
  'power-gear-train': {
    title: 'Tren de engranajes',
    goal: 'Lleva la caja hacia la derecha.',
    hint: 'Los engranajes que se tocan giran en sentidos opuestos. Cuéntalos.',
  },
  'power-mill': {
    title: 'Fuerza de molino',
    goal: 'Enciende la bombilla.',
    hint: 'Un generador produce electricidad mientras su rueda gira. La rueda de paletas girará si algo le cae encima.',
  },
  'power-relay': {
    title: 'Relevo',
    goal: 'Mete la pelota de tenis en el corral de la esquina.',
    hint: 'El interruptor colgante arranca el motor y el motor hace girar la rueda de paletas. Primero la pelota tiene que botar hasta la repisa.',
  },
  'power-dynamo': {
    title: 'Dinamo',
    goal: 'Mete la bola pesada en el cubo.',
    hint: 'Enchufada, esta cinta transportadora va en sentido contrario. Convierte el giro de la rueda de paletas en electricidad, y la electricidad en un motor que gire en el sentido correcto.',
  },
  'power-launch': {
    title: 'Control de lanzamiento',
    goal: 'Enciende la bombilla.',
    hint: 'El interruptor cuelga boca abajo, así que algo tiene que subir volando hasta él. El balancín puede lanzar la pelota de tenis si la bola pesada cae sobre su extremo levantado.',
  },
  'power-grand-tour': {
    title: 'La gran vuelta',
    goal: 'Enciende la bombilla.',
    hint: 'Sigue la electricidad: rueda de paletas, generador, motor, engranajes, cinta transportadora. La cinta tiene que llevar la pelota a la izquierda, y cada engranaje de una cadena gira al revés que el anterior.',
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
