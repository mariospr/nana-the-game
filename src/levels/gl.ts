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
  'rope-wrecking-crate': {
    title: 'Caixa demoledora',
    goal: 'Tira a pelota grande ao outro lado do valado.',
    hint: 'Colga un gancho arriba e ata a caixa a el: cunha corda, abanea en vez de caer.',
  },
  'rope-counterweight': {
    title: 'Contrapeso',
    goal: 'Sube a caixa ata a zona marcada.',
    hint: 'Pasa unha corda desde a caixa pola polea. O que colgue do outro extremo ten que pesar máis e comezar arriba.',
  },
  'rope-up-and-away': {
    title: 'Rumbo ao ceo',
    goal: 'Fai flotar a caixa ata a zona marcada.',
    hint: 'Un globo pode levar unha caixa cunha corda. Afástao da agulla: os globos esvaran pola parte de abaixo dunha pendente.',
  },
  'rope-slow-burn': {
    title: 'A lume lento',
    goal: 'Lanza a pelota saltarina á zona do ceo.',
    hint: 'A chama dunha vela queima unha corda que pase xusto ao seu carón. Dálle á vela algo onde apoiarse.',
  },
  'rope-ballast': {
    title: 'Lastre',
    goal: 'Sube a pesa ata a zona marcada.',
    hint: 'O balde e a pesa colgan da mesma corda. Fai que o balde pese máis.',
  },
  'rope-let-it-go': {
    title: 'Sóltao!',
    goal: 'Libera o globo e fai que flote ata a esquina de arriba.',
    hint: 'Queima a corda que o suxeita por abaixo, onde a chama queda lonxe do globo. Despois afástao das agullas.',
  },
  'rope-dumbwaiter': {
    title: 'Montapratos',
    goal: 'Sube a pelota de tenis ata o alto do oco sen que saia do seu balde.',
    hint: 'Os dous baldes equilíbranse entre si. Inclina a balanza con suavidade: se pesa de máis, a viaxe vólvese unha tolemia.',
  },
  'rope-unblocked': {
    title: 'Quita de aí!',
    goal: 'Sube a pesa ata a zona marcada.',
    hint: 'A caixa está a frear a bóla pesada. Algo lixeiro que flote podería levar a caixa de aí.',
  },
  'rope-special-delivery': {
    title: 'Envío especial',
    goal: 'Deixa a caixa no andel alto.',
    hint: 'Sube a caixa voando ata o pico do teito e despois sóltaa cunha chama. Mantén a chama lonxe do globo.',
  },
  'rope-needless-automation': {
    title: 'Automatización innecesaria',
    goal: 'Sube a pelota de tenis ata o alto do oco.',
    hint: 'Abanea a caixa contra a pelota grande e despois guía a pelota ata o balde colgado. Pesa xusto o suficiente para inclinar a balanza.',
  },
  // Chapter 3: Power up
  'power-lights-on': {
    title: 'Fágase a luz',
    goal: 'Acende as dúas lámpadas.',
    hint: 'Un enchufe de parede ten dúas tomas. Arrastra un cable desde cada lámpada ata unha delas.',
  },
  'power-flip-it': {
    title: 'Dálle ao interruptor',
    goal: 'Acende a lámpada.',
    hint: 'A pila xa alimenta o interruptor. Conecta a lámpada ao interruptor cun cable e despois fai rodar a pelota ata a súa panca.',
  },
  'power-belt-drive': {
    title: 'Transmisión por correa',
    goal: 'Mete a bóla pesada no balde.',
    hint: 'O motor xa está a zoar. Unha correa pásalle o seu xiro á cinta transportadora.',
  },
  'power-reverse': {
    title: 'Marcha atrás',
    goal: 'Mete a bóla pesada no balde da esquerda.',
    hint: 'Unha cinta transportadora enchufada avanza cara á dereita. A un motor pódeselle dar a volta para que xire ao revés.',
  },
  'power-gear-train': {
    title: 'Tren de engrenaxes',
    goal: 'Leva a caixa cara á dereita.',
    hint: 'As engrenaxes que se tocan xiran en sentidos opostos. Cóntaas.',
  },
  'power-mill': {
    title: 'Forza de muíño',
    goal: 'Acende a lámpada.',
    hint: 'Un xerador produce electricidade mentres a súa roda xira. A roda de paletas xirará se algo lle cae enriba.',
  },
  'power-relay': {
    title: 'Relevo',
    goal: 'Mete a pelota de tenis no curro da esquina.',
    hint: 'O interruptor colgado arrinca o motor e o motor fai xirar a roda de paletas. Primeiro a pelota ten que botar ata o rebordo.',
  },
  'power-dynamo': {
    title: 'Dínamo',
    goal: 'Mete a bóla pesada no balde.',
    hint: 'Enchufada, esta cinta transportadora vai ao revés. Converte o xiro da roda de paletas en electricidade, e a electricidade nun motor que xire no sentido correcto.',
  },
  'power-launch': {
    title: 'Control de lanzamento',
    goal: 'Acende a lámpada.',
    hint: 'O interruptor colga boca abaixo, así que algo ten que subir voando ata el. O balancín pode lanzar a pelota de tenis se a bóla pesada cae sobre o seu extremo levantado.',
  },
  'power-grand-tour': {
    title: 'A gran volta',
    goal: 'Acende a lámpada.',
    hint: 'Segue a electricidade: roda de paletas, xerador, motor, engrenaxes, cinta transportadora. A cinta ten que levar a pelota á esquerda, e cada engrenaxe dunha cadea xira ao revés ca anterior.',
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
