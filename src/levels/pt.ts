import type { LevelField } from './text';

/** European Portuguese texts of the built-in levels, by level id. */
export const LEVELS_PT: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: 'Ponte caída',
    goal: 'Leva a bola pesada por cima do vão até à bandeira.',
    hint: 'Uma tábua solta pode ficar atravessada sobre o vão. Apoia a ponta esquerda no degrau baixo, para que a bola role diretamente para cima dela.',
  },
  'basics-heavy-hop': {
    title: 'Salto de peso',
    goal: 'Põe a bola pesada em cima da plataforma alta.',
    hint: 'Um trampolim faz saltar até uma bola pesada, mas só de volta para cima, pelo mesmo caminho por onde veio. Primeiro, desvia para o lado a bola que cai.',
  },
  'basics-missing-pieces': {
    title: 'Peças em falta',
    goal: 'Faz cair a bola grande da ponta da prateleira para dentro do balde.',
    hint: 'Faltam duas peças de dominó na fila. E a bola que rola precisa de um caminho para descer até à prateleira.',
  },
  'basics-wake-up': {
    title: 'Hora de acordar',
    goal: 'Acorda a bola pesada e deixa-a cair no balde.',
    hint: 'A bola grande não consegue subir o degrau, mas uma peça de dominó a cair chega por cima dele. Primeiro, põe a bola grande em cima da prateleira.',
  },
  'basics-grand-chain': {
    title: 'Reação em cadeia',
    goal: 'Põe a bola de ténis no alto da torre.',
    hint: 'A bola pesada é o peso do balancé: tira-a do poleiro da mesma maneira que antes. A bola de ténis voa a direito para cima, a não ser que algo a desvie.',
  },
  // Chapter 2: Strings attached
  'ropes-raise-the-gate': {
    title: 'Abre-te, portão',
    goal: 'Deixa a bola grande rolar até ao pátio.',
    hint: 'Passa uma corda do portão por cima das duas roldanas. Pendura algo pesado na outra ponta, e pendura-o bem alto.',
  },
  'ropes-air-mail': {
    title: 'Correio aéreo',
    goal: 'Entrega o caixote na prateleira alta.',
    hint: 'Um balão consegue levar um caixote, e o telhado guia-o. Uma agulha larga o caixote no sítio certo.',
  },
  'ropes-swing-shot': {
    title: 'Em balanço',
    goal: 'Mete a bola pesada no fosso.',
    hint: 'Não cabe nada por cima da bola, por isso acerta-lhe de lado: um peso numa corda baloiça. Depois, dá à bola um caminho por cima da vedação.',
  },
  'ropes-hot-drop': {
    title: 'Queda a quente',
    goal: 'Iça o cofre até à zona marcada.',
    hint: 'O cofre é demasiado pesado para um balde vazio. Há por aí alguma coisa pesada que possas deixar cair dentro de um?',
  },
  'ropes-snip-snap': {
    title: 'Zás-trás',
    goal: 'Atira a bola de ténis para cima, através do aro.',
    hint: 'A tesoura corta todas as cordas que passam entre as lâminas quando algo lhe toca no botão. De pernas para o ar, só algo que venha de baixo o consegue carregar.',
  },
  'ropes-tight-spot': {
    title: 'Sem espaço',
    goal: 'Mete a bola de ténis no fosso.',
    hint: 'Não cabe nenhuma chama ao lado dessa corda curta, mas as lâminas de uma tesoura chegam lá. Só que alguma coisa tem de carregar no botão.',
  },
  'ropes-heavy-lifting': {
    title: 'Trabalho pesado',
    goal: 'Iça o cofre até à zona marcada.',
    hint: 'Um balde vazio é leve demais para o cofre. A bola pesada atrás do portão servia, se conseguisse entrar no balde.',
  },
  'ropes-chain-of-events': {
    title: 'Uma coisa leva à outra',
    goal: 'Atira a bola de ténis para cima, através do aro.',
    hint: 'Só uma tesoura chega à corda curta e, pendurada de pernas para o ar, só algo a subir lhe carrega no botão. O bloco podia subir, se algo pesado caísse num balde.',
  },
  'ropes-iron-gate': {
    title: 'O portão de ferro',
    goal: 'Deixa a bola grande rolar até ao fosso.',
    hint: 'O portão de ferro é pesado: um balde precisa de algo mais pesado do que uma bola de ténis. O bloco na ranhura servia, depois de cortada a corda curta.',
  },
  'ropes-grand-tangle': {
    title: 'Cordas à molhada',
    goal: 'Deixa a bola grande rolar até ao fosso.',
    hint: 'Pensa de trás para a frente: o portão de ferro precisa do bloco da ranhura, a ranhura precisa de uma tesoura, uma tesoura de pernas para o ar precisa de algo a subir, e para algo subir é preciso algo pesado a cair.',
  },
  // Chapter 3: Power up
  'power-porch-light': {
    title: 'Luz do alpendre',
    goal: 'Acende a lâmpada do alpendre.',
    hint: 'Um interruptor só deixa passar a corrente depois de algo lhe tocar na alavanca. Liga a lâmpada ao interruptor com um fio e depois manda a bola até ele.',
  },
  'power-mine-shaft': {
    title: 'Poço da mina',
    goal: 'Tira a bola pesada da mina e põe-na na vagoneta.',
    hint: 'Um tapete rolante leva as coisas enquanto a roda dele gira. Uma correia ligada ao motor que está a zumbir fá-la girar.',
  },
  'power-candle-power': {
    title: 'Energia à vela',
    goal: 'Mete a bola de ténis no cesto.',
    hint: 'Queima a corda e o caixote cai em cima do interruptor. O tapete rolante tem de levar a bola para a esquerda.',
  },
  'power-gearbox': {
    title: 'Caixa de velocidades',
    goal: 'Acende a lâmpada.',
    hint: 'Engrenagens encaixadas rodam em sentidos opostos, e o tapete rolante tem de levar a bola para a esquerda. Atenção também ao espaço vazio entre as peças de dominó.',
  },
  'power-going-up': {
    title: 'Sempre a subir',
    goal: 'Acende a lâmpada.',
    hint: 'Deixa cair a bola pesada no balde e o peso sobe, passando pelo interruptor. Ligado à tomada, o tapete rolante anda para o lado errado.',
  },
  'power-spin-doctor': {
    title: 'Dá-lhe à roda',
    goal: 'Acende a lâmpada e mantém-na acesa.',
    hint: 'Uma roda de pás a girar pode pôr um gerador a funcionar. O sentido em que a roda gira decide para onde vai a bola a seguir.',
  },
  'power-balloon-post': {
    title: 'Correio de balão',
    goal: 'Acende a lâmpada.',
    hint: 'A parte de baixo de um tapete rolante anda no sentido oposto ao da parte de cima.',
  },
  'power-double-feature': {
    title: 'Sessão dupla',
    goal: 'Acende as duas lâmpadas com uma só bola.',
    hint: 'O interruptor está pendurado tão baixo que uma bola pesada lhe roça a alavanca ao passar. Depois disso, a bola ainda tem trabalho para fazer.',
  },
  'power-fire-drill': {
    title: 'Simulacro de incêndio',
    goal: 'Dá o alarme: acende a lâmpada.',
    hint: 'A vela pode queimar a corda se o tapete rolante a levar para a direita. Conta as engrenagens: cada uma roda no sentido contrário.',
  },
  'power-plant': {
    title: 'Central elétrica',
    goal: 'Põe a bola pesada na vagoneta e acende a lâmpada.',
    hint: 'Aqui não há tomadas: deixa cair o peso na roda de pás e o gerador dela produz a eletricidade. Na caixa de velocidades, cada engrenagem roda no sentido contrário.',
  },
  // Chapter 4: Hot air
  'air-make-a-wish': {
    title: 'Pede um desejo',
    goal: 'Apaga as três velas do bolo.',
    hint: 'Uma ventoinha precisa de eletricidade: liga a ficha dela à tomada de parede. O vento dela apaga velas, mas só de perto.',
  },
  'air-quarry': {
    title: 'Pedreira',
    goal: 'Mete o pedregulho no balde.',
    hint: 'A dinamite rebenta pouco depois de uma chama lhe tocar no rastilho. O tapete rolante leva as coisas até ao fim, umas atrás das outras.',
  },
  'air-up-and-over': {
    title: 'Por cima e para lá',
    goal: 'Leva o caixote até à zona de carga atrás do muro.',
    hint: 'Um balão consegue levar um caixote. Depois, só falta um empurrão na direção certa.',
  },
  'air-going-up': {
    title: 'Lá para cima',
    goal: 'Mete a bola de ténis no cesto.',
    hint: 'Só o interruptor tem eletricidade, e só um balão lá consegue chegar. Os balões deslizam pelas inclinações acima tal como as bolas rolam por elas abaixo.',
  },
  'air-lighthouse': {
    title: 'Farol',
    goal: 'Acende a lâmpada e faz a bala de canhão cair no balde.',
    hint: 'Uma explosão empurra as coisas para longe da dinamite. A bola tem de atravessar o vão e passar a rolar por cima do interruptor.',
  },
  'air-candle-lift': {
    title: 'Elevador de velas',
    goal: 'Acende a lâmpada.',
    hint: 'A vela vai dentro de um balde. Torna o outro balde mais pesado e a vela sobe.',
  },
  'air-dynamo': {
    title: 'Dínamo',
    goal: 'Rebenta o balão.',
    hint: 'Aqui não há tomada: um gerador produz eletricidade enquanto a roda dele gira. Algo pesado pode fazer girar a roda de pás.',
  },
  'air-parcel-bomb': {
    title: 'Encomenda especial',
    goal: 'Mete o pedregulho no balde.',
    hint: 'O interruptor debaixo do funil põe o tapete rolante a andar, e só a encomenda o consegue acionar. Está encurralada, por isso vai ter de voar.',
  },
  'air-power-plant': {
    title: 'Central elétrica',
    goal: 'Acende a lâmpada.',
    hint: 'Não há tomada: a eletricidade tem de vir da bola que cai, e só por um instante. A vela sobe quando o outro balde fica mais pesado.',
  },
  'air-birthday-bash': {
    title: 'Festa de anos',
    goal: 'Acende as quatro velas de aniversário e rebenta o balão da festa.',
    hint: 'O bolo é um tapete rolante: tem de levar as velas até à que está acesa, à esquerda. Engrenagens encaixadas rodam em sentidos opostos.',
  },
  // Chapter 5: Grand contraptions
  'grand-wheelhouse': {
    title: 'Moinho ao contrário',
    goal: 'Acende a lâmpada.',
    hint: 'A roda de pás só gira num sentido, mas o tapete rolante tem de levar a bola para a esquerda.',
  },
  'grand-candle-express': {
    title: 'Vela expresso',
    goal: 'Acende a lâmpada e rebenta o balão.',
    hint: 'A vela queima todas as cordas por onde passa. Um peso a cair pode atirar um caixote ao ar, e o tapete rolante em andamento pode fazer girar um gerador.',
  },
  'grand-uphill': {
    title: 'Encosta acima',
    goal: 'Põe o caixote na vagoneta.',
    hint: 'O tapete rolante inclinado é o único caminho para cima, mas o motor dele fá-lo-ia andar para baixo. Em vez disso, faz girar a roda dele com um motor da tua caixa.',
  },
  'grand-quarry': {
    title: 'Pedreira',
    goal: 'Põe o pedregulho na vagoneta.',
    hint: 'Faz a bola pesada saltar por cima do muro. Ligado à tomada, o tapete rolante andaria para o lado errado. E alguma coisa tem de travar o pedregulho depois do estoiro.',
  },
  'grand-air-ball': {
    title: 'Balão de ensaio',
    goal: 'Mete a bola grande no balde.',
    hint: 'Solta o balão: ele pode acionar o interruptor. Para um balão, uma rampa funciona de pernas para o ar, e no cano há o espaço certo para uma ventoinha.',
  },
  'grand-crane': {
    title: 'Operador de grua',
    goal: 'Rebenta o balão.',
    hint: 'Só o caixote consegue chegar ao interruptor no telhado. Uma corda por cima de duas roldanas transforma um peso a cair numa grua.',
  },
  'grand-airlift': {
    title: 'Ponte aérea',
    goal: 'Põe o caixote na plataforma alta.',
    hint: 'Um balão pode levar o caixote, e o vento pode guiá-lo. A tomada de parede já está toda ocupada, mas o motor em andamento pode fazer girar um gerador.',
  },
  'grand-power-plant': {
    title: 'Central elétrica',
    goal: 'Rebenta o balão.',
    hint: 'Faz girar a roda de pás para pôr o gerador e o tapete rolante a funcionar. Depois do estoiro, o peso a cair pode içar o caixote até ao interruptor.',
  },
  'grand-fireworks': {
    title: 'Fogo de artifício',
    goal: 'Rebenta os três balões da festa.',
    hint: 'Liberta o balão pequeno e guia-o até ao interruptor, lá em cima. Ligado à tomada, o tapete rolante andaria para o lado errado.',
  },
  'grand-showstopper': {
    title: 'Grande final',
    goal: 'Acende a lâmpada e rebenta o balão grande.',
    hint: 'A vela liberta o balão pequeno a caminho da dinamite. Depois do estoiro, um peso a cair pode içar o caixote.',
  },
};
