import type { LevelField } from './text';

/** Galician texts of the built-in levels, by level id. */
export const LEVELS_GL: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: 'Ponte cortada',
    goal: 'Leva a bóla pesada ao outro lado do oco, ata a bandeira.',
    hint: 'Unha táboa solta pode atravesar o oco. Apoia o seu extremo esquerdo no chanzo baixo para que a bóla rode directa sobre ela.',
  },
  'basics-heavy-hop': {
    title: 'Peso pluma',
    goal: 'Sube a bóla pesada ao rebordo alto.',
    hint: 'Unha cama elástica fai botar mesmo unha bóla pesada, pero só de volta por onde veu. Primeiro desvía cara a un lado a bóla que cae.',
  },
  'basics-missing-pieces': {
    title: 'Faltan pezas',
    goal: 'Fai caer a pelota grande polo extremo do andel ata o balde.',
    hint: 'Faltan dúas fichas de dominó na fila. E a pelota que roda precisa un xeito de baixar ao andel.',
  },
  'basics-wake-up': {
    title: 'Arriba, preguiceira',
    goal: 'Esperta a bóla pesada e fai que caia no balde.',
    hint: 'A pelota grande non pode subir o chanzo, pero unha ficha de dominó, ao caer, chega por riba del. Primeiro, sube a pelota grande ao andel.',
  },
  'basics-grand-chain': {
    title: 'Reacción en cadea',
    goal: 'Sube a pelota de tenis ao alto da torre.',
    hint: 'A bóla pesada é o peso do balancín: tíraa do seu sitio igual ca antes. A pelota de tenis sae disparada en vertical cara arriba, agás que algo a desvíe.',
  },
  // Chapter 2: Strings attached
  'ropes-raise-the-gate': {
    title: 'Arriba a comporta',
    goal: 'Deixa que a pelota grande rode ata o patio.',
    hint: 'Pasa unha corda desde a comporta polas dúas poleas. Colga algo pesado do outro extremo, e cólgao alto.',
  },
  'ropes-air-mail': {
    title: 'Correo aéreo',
    goal: 'Entrega a caixa no andel alto.',
    hint: 'Un globo pode levar unha caixa, e o teito guíao. Unha agulla solta a caixa no sitio xusto.',
  },
  'ropes-swing-shot': {
    title: 'Golpe de péndulo',
    goal: 'Mete a bóla pesada no foxo.',
    hint: 'Enriba da bóla non cabe nada, así que golpéaa de lado: unha pesa colgada dunha corda abanea. Despois dálle á bóla un xeito de pasar por riba do valado.',
  },
  'ropes-hot-drop': {
    title: 'Caída libre',
    goal: 'Sube a caixa forte ata a zona marcada.',
    hint: 'A caixa forte pesa de máis para un balde baleiro. Hai por aí algo pesado que poidas deixar caer dentro dun?',
  },
  'ropes-snip-snap': {
    title: 'Tris, tras',
    goal: 'Lanza a pelota de tenis cara arriba a través do aro.',
    hint: 'Cando algo toca o botón, as tesoiras cortan todas as cordas que crucen as súas follas. Boca abaixo, só algo que suba pode premelo.',
  },
  'ropes-tight-spot': {
    title: 'Nun apuro',
    goal: 'Mete a pelota de tenis no foxo.',
    hint: 'Xunto a esa corda curta non cabe ningunha chama, pero as follas dunhas tesoiras si chegan. Iso si, algo ten que premer o botón.',
  },
  'ropes-heavy-lifting': {
    title: 'Halterofilia',
    goal: 'Sube a caixa forte ata a zona marcada.',
    hint: 'Un balde baleiro é lixeiro de máis para a caixa forte. A bóla pesada de detrás da comporta valería, se puidese meterse no balde.',
  },
  'ropes-chain-of-events': {
    title: 'Unha cousa leva á outra',
    goal: 'Lanza a pelota de tenis cara arriba a través do aro.',
    hint: 'Só as tesoiras chegan á corda curta, e colgadas boca abaixo só algo que suba preme o seu botón. O bloque podería subir, se algo pesado caese nun balde.',
  },
  'ropes-iron-gate': {
    title: 'A comporta de ferro',
    goal: 'Deixa que a pelota grande rode ata o foxo.',
    hint: 'A comporta de ferro pesa: un balde precisa algo máis pesado ca unha pelota de tenis. O bloque da fenda valería, unha vez cortada a corda curta.',
  },
  'ropes-grand-tangle': {
    title: 'O gran enguedello',
    goal: 'Deixa que a pelota grande rode ata o foxo.',
    hint: 'Pensa cara atrás: a comporta de ferro precisa o bloque da fenda, a fenda precisa tesoiras, unhas tesoiras boca abaixo precisan algo que suba, e para que algo suba ten que caer algo pesado.',
  },
  // Chapter 3: Power up
  'power-porch-light': {
    title: 'Luz do alpendre',
    goal: 'Acende a lámpada do alpendre.',
    hint: 'Un interruptor só deixa pasar a electricidade cando algo lle bate na panca. Conecta a lámpada ao interruptor cun cable e despois manda a pelota cara a el.',
  },
  'power-mine-shaft': {
    title: 'Pozo da mina',
    goal: 'Saca a bóla pesada da mina e métea na vagoneta.',
    hint: 'Unha cinta transportadora leva as cousas mentres a súa roda xira. Unha correa desde o motor que zoa faraa xirar.',
  },
  'power-candle-power': {
    title: 'Á luz dunha vela',
    goal: 'Mete a pelota de tenis na cesta.',
    hint: 'Queima a corda e a caixa caerá sobre o interruptor. A cinta ten que levar a pelota cara á esquerda.',
  },
  'power-gearbox': {
    title: 'Caixa de cambios',
    goal: 'Acende a lámpada.',
    hint: 'As engrenaxes encaixadas xiran en sentidos opostos, e a cinta ten que levar a bóla cara á esquerda. Ollo tamén co oco entre as fichas de dominó.',
  },
  'power-going-up': {
    title: 'Sube, sube',
    goal: 'Acende a lámpada.',
    hint: 'Deixa caer a bóla pesada no balde e a pesa subirá pasando xunto ao interruptor. Enchufada, a cinta vai no sentido equivocado.',
  },
  'power-spin-doctor': {
    title: 'Dando voltas',
    goal: 'Acende a lámpada e mantena acesa.',
    hint: 'Unha roda de paletas que xira pode mover un xerador. O sentido no que xire a roda decide onde vai despois a bóla.',
  },
  'power-balloon-post': {
    title: 'Correo en globo',
    goal: 'Acende a lámpada.',
    hint: 'A parte de abaixo dunha cinta vai en sentido contrario á de arriba.',
  },
  'power-double-feature': {
    title: 'Sesión dobre',
    goal: 'Acende as dúas lámpadas cunha soa bóla.',
    hint: 'O interruptor colga o bastante baixo para que unha bóla pesada lle roce a panca ao pasar. Despois, á bóla aínda lle queda traballo.',
  },
  'power-fire-drill': {
    title: 'Simulacro de incendio',
    goal: 'Fai soar a alarma: acende a lámpada.',
    hint: 'A vela pode queimar a corda se a cinta a leva cara á dereita. Conta as engrenaxes: cada unha xira ao revés ca anterior.',
  },
  'power-plant': {
    title: 'Central eléctrica',
    goal: 'Mete a bóla pesada na vagoneta e acende a lámpada.',
    hint: 'Aquí non hai enchufes: deixa caer a pesa sobre a roda de paletas e o seu xerador producirá a electricidade. Na caixa de cambios, cada engrenaxe xira ao revés ca anterior.',
  },
  // Chapter 4: Hot air
  'air-tailwind': {
    title: 'Vento a favor',
    goal: 'Rebenta o globo.',
    hint: 'Un ventilador precisa electricidade: conecta a súa clavixa á pila cun cable. O vento empurra as cousas lixeiras lonxe do ventilador.',
  },
  'air-gentle-flame': {
    title: 'Chama suave',
    goal: 'Mete a caixa no balde, pero sen rebentar o globo.',
    hint: 'Unha vela queima unha corda que quede un intre preto da súa chama. Mantén a chama lonxe do globo.',
  },
  'air-windbreak': {
    title: 'Cortavento',
    goal: 'Mete a caixa no balde.',
    hint: 'Ese ventilador apagará a vela. As paredes paran o vento.',
  },
  'air-updraft': {
    title: 'Corrente ascendente',
    goal: 'Sube a pelota de tenis ata o faiado.',
    hint: 'Xira un ventilador para que sopre cara arriba.',
  },
  'air-drop': {
    title: 'Lanzamento aéreo',
    goal: 'Mete a caixa no balde.',
    hint: 'O vento leva o globo, e con el a caixa, ao longo do teito. Rebenta o globo no sitio xusto: a caixa segue desprazándose mentres cae.',
  },
  'air-fuse': {
    title: 'Mecha curta',
    goal: 'Fai estoupar a dinamita.',
    hint: 'Os ventiladores empurran as cousas lixeiras, pero tamén apagan as velas próximas.',
  },
  'air-defuse': {
    title: 'Desactivación',
    goal: 'A mecha está acesa! Que a torre de caixas siga en pé.',
    hint: 'Sopra a dinamita fóra da torre, e ben lonxe, sen mover as caixas.',
  },
  'air-maze': {
    title: 'Correo aéreo',
    goal: 'Rebenta o globo na agulla do alto da cheminea.',
    hint: 'Os globos soben sós. Os ventiladores lévanos alí onde subindo non chegan.',
  },
  'air-crosswind': {
    title: 'Vento cruzado',
    goal: 'Rebenta o globo na agulla do alto da cheminea.',
    hint: 'Un ventilador que sopra cara abaixo mantén un globo uns bloques por debaixo. Tres ventiladores, tres direccións.',
  },
  'air-clear-the-way': {
    title: 'Abre camiño',
    goal: 'Rebenta o globo.',
    hint: 'O vento atravesa as caixas, pero non os globos. Un ventilador pode facer dous traballos.',
  },
  // Chapter 5: Grand contraptions
  'grand-wrong-way': {
    title: 'Ao revés',
    goal: 'Rebenta o globo.',
    hint: 'A correa ten que levar a vela cara á esquerda. As engrenaxes encaixadas xiran en sentido contrario.',
  },
  'grand-updraft': {
    title: 'Todo cara arriba',
    goal: 'Rebenta o globo.',
    hint: 'Unha cama elástica pode facer que a pelota bote por riba do muro. O interruptor ten electricidade para unha soa cousa: que sexa un ventilador.',
  },
  'grand-relay': {
    title: 'Carreira de relevos',
    goal: 'Acende a lámpada.',
    hint: 'A pelota que roda pode accionar o primeiro interruptor. Ese interruptor pode mover o motor, o motor a correa, e a correa leva a pelota ata o balancín.',
  },
  'grand-counterweight': {
    title: 'Contrapeso',
    goal: 'Acende a lámpada.',
    hint: 'A bóla pesada pode tirar do balde cara abaixo, e a pesa do outro extremo da súa corda sobe.',
  },
  'grand-mill': {
    title: 'Muíño ao revés',
    goal: 'Mete a pelota de tenis no balde.',
    hint: 'Unha roda de paletas segue xirando cando algo pesado cae sobre ela. Os xeradores que xiran producen electricidade.',
  },
  'grand-demolition': {
    title: 'Brigada de demolición',
    goal: 'Mete a bóla pesada no balde.',
    hint: 'Derruba as fichas de dominó. Despois a dinamita fai o traballo duro, pero precisa unha rampla onde caer.',
  },
  'grand-two-birds': {
    title: 'Dous paxaros dunha bóla',
    goal: 'Rebenta o globo e acende a lámpada.',
    hint: 'Unha soa bóla pesada ten que facer as dúas cousas: facer xirar a roda de paletas ao baixar e despois caer sobre o balancín.',
  },
  'grand-long-way': {
    title: 'O camiño longo',
    goal: 'Fai flotar a pelota grande ata o alto da cheminea.',
    hint: 'Pasa a bóla pesada por riba do muro e métea no balde. A pesa do outro extremo da corda pode accionar un interruptor ao subir.',
  },
  'grand-gear-train': {
    title: 'Tren de engrenaxes',
    goal: 'Mete a bóla pesada no balde.',
    hint: 'O motor e o xerador están lonxe de máis para un só par de engrenaxes. Monta unha cadea, dente con dente.',
  },
  'grand-finale': {
    title: 'Gran final',
    goal: 'Acende a lámpada e rebenta o globo.',
    hint: 'Segue a bóla pesada: interruptor, correa, roda de paletas, balde. Cada roda que fai xirar pode facer algún traballo.',
  },
};
