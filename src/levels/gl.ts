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
  'air-make-a-wish': {
    title: 'Pide un desexo',
    goal: 'Apaga dun sopro as tres velas da torta.',
    hint: 'Un ventilador precisa electricidade: conecta a súa clavixa ao enchufe de parede cun cable. O seu vento apaga velas, pero só de preto.',
  },
  'air-quarry': {
    title: 'Canteira',
    goal: 'Mete o penedo no balde.',
    hint: 'A dinamita estoupa un intre despois de que unha chama lle toque a mecha. A cinta leva as cousas ata o final, unha detrás doutra.',
  },
  'air-up-and-over': {
    title: 'Arriba e ao outro lado',
    goal: 'Mete a caixa na zona de carga, detrás do muro.',
    hint: 'Un globo pode levar unha caixa. Despois só lle falta un empurrón na dirección correcta.',
  },
  'air-going-up': {
    title: 'Para arriba!',
    goal: 'Mete a pelota de tenis na cesta.',
    hint: 'Só o interruptor ten electricidade, e só un globo pode chegar a el. Os globos esvaran costa arriba polas pendentes igual que as pelotas rodan costa abaixo.',
  },
  'air-lighthouse': {
    title: 'O faro',
    goal: 'Acende a lámpada e mete a bala de canón no balde.',
    hint: 'Unha explosión empurra as cousas lonxe da dinamita. A bala ten que cruzar o oco e rodar por riba do interruptor.',
  },
  'air-candle-lift': {
    title: 'Vela en ascensor',
    goal: 'Acende a lámpada.',
    hint: 'A vela vai dentro dun balde. Fai que o outro balde pese máis e a vela subirá.',
  },
  'air-dynamo': {
    title: 'Dínamo',
    goal: 'Rebenta o globo.',
    hint: 'Aquí non hai enchufe: un xerador produce electricidade mentres a súa roda xira. Algo pesado pode facer xirar a roda de paletas.',
  },
  'air-parcel-bomb': {
    title: 'Paquete especial',
    goal: 'Mete o penedo no balde.',
    hint: 'O interruptor baixo a tolva pon en marcha a cinta, e só o paquete pode premelo. Está encerrado, así que terá que voar.',
  },
  'air-power-plant': {
    title: 'Minicentral',
    goal: 'Acende a lámpada.',
    hint: 'Non hai enchufe: a electricidade ten que saír da bóla que cae, e só durante un intre. A vela sobe cando o outro balde pesa máis.',
  },
  'air-birthday-bash': {
    title: 'Festa de aniversario',
    goal: 'Acende as catro velas de aniversario e rebenta o globo da festa.',
    hint: 'A torta é unha cinta transportadora: ten que levar as velas ata a que arde á esquerda. As engrenaxes encaixadas xiran en sentido contrario.',
  },
  // Chapter 5: Grand contraptions
  'grand-wheelhouse': {
    title: 'Muíño ao revés',
    goal: 'Acende a lámpada.',
    hint: 'A roda de paletas só xira nun sentido, pero a cinta ten que levar a pelota cara á esquerda.',
  },
  'grand-candle-express': {
    title: 'Vela exprés',
    goal: 'Acende a lámpada e rebenta o globo.',
    hint: 'A vela queima todas as cordas polas que pasa. Unha pesa que cae pode lanzar unha caixa cara arriba, e a cinta en marcha pode facer xirar un xerador.',
  },
  'grand-uphill': {
    title: 'Costa arriba',
    goal: 'Mete a caixa na vagoneta.',
    hint: 'A cinta inclinada é o único camiño cara arriba, pero o seu propio motor faríaa ir costa abaixo. Mellor fai xirar a súa roda cun motor teu.',
  },
  'grand-quarry': {
    title: 'Volta á canteira',
    goal: 'Mete o penedo na vagoneta da mina.',
    hint: 'Fai que a bóla pesada bote por riba do muro. Enchufada, a cinta iría no sentido equivocado. E algo ten que deter o penedo despois da explosión.',
  },
  'grand-air-ball': {
    title: 'Polos aires',
    goal: 'Mete a pelota grande no balde.',
    hint: 'Solta o globo cortando a súa corda: pode accionar o interruptor. Para un globo, unha rampla funciona boca abaixo, e na tubaxe cabe xusto un ventilador.',
  },
  'grand-crane': {
    title: 'Gruísta',
    goal: 'Rebenta o globo.',
    hint: 'Só a caixa pode chegar ao interruptor do tellado. Unha corda que pasa por dúas poleas converte unha pesa que cae nun guindastre.',
  },
  'grand-airlift': {
    title: 'Ponte aérea',
    goal: 'Sube a caixa ao rebordo alto.',
    hint: 'Un globo pode levar a caixa, e o vento pode guialo. Os dous enchufes de parede están ocupados, pero o motor en marcha pode facer xirar un xerador.',
  },
  'grand-power-plant': {
    title: 'Gran central',
    goal: 'Rebenta o globo.',
    hint: 'Fai xirar a roda de paletas para mover o xerador e a cinta. Despois da explosión, a pesa que cae pode subir a caixa ata o interruptor.',
  },
  'grand-fireworks': {
    title: 'Fogos artificiais',
    goal: 'Rebenta os tres globos da festa.',
    hint: 'Libera o globo pequeno e guíao ata o interruptor. Enchufada, a cinta iría no sentido equivocado.',
  },
  'grand-showstopper': {
    title: 'Fin de festa',
    goal: 'Acende a lámpada e rebenta o globo grande.',
    hint: 'A vela libera o globo pequeno de camiño á dinamita. Despois da explosión, unha pesa que cae pode subir a caixa.',
  },
};
