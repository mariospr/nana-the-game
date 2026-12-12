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
  'power-lights-on': {
    title: 'Faça-se luz',
    goal: 'Acende as duas lâmpadas.',
    hint: 'Uma tomada de parede tem duas entradas. Arrasta um fio de cada lâmpada para uma delas.',
  },
  'power-flip-it': {
    title: 'Liga o interruptor',
    goal: 'Acende a lâmpada.',
    hint: 'A pilha já alimenta o interruptor. Liga a lâmpada ao interruptor com um fio e depois põe a bola a rolar até à alavanca dele.',
  },
  'power-belt-drive': {
    title: 'Transmissão por correia',
    goal: 'Mete a bola pesada no balde.',
    hint: 'O motor já está a zumbir. Uma correia passa o movimento dele para o tapete rolante.',
  },
  'power-reverse': {
    title: 'Marcha-atrás',
    goal: 'Mete a bola pesada no balde da esquerda.',
    hint: 'Um tapete rolante ligado à corrente anda para a direita. Um motor pode ser virado para rodar ao contrário.',
  },
  'power-gear-train': {
    title: 'Trem de engrenagens',
    goal: 'Leva o caixote para a direita.',
    hint: 'As engrenagens que se tocam rodam em sentidos opostos. Conta-as.',
  },
  'power-mill': {
    title: 'Força do moinho',
    goal: 'Acende a lâmpada.',
    hint: 'Um gerador produz eletricidade enquanto a roda dele gira. A roda de pás gira se lhe cair alguma coisa em cima.',
  },
  'power-relay': {
    title: 'Estafeta',
    goal: 'Mete a bola de ténis no cercado do canto.',
    hint: 'O interruptor pendurado liga o motor e o motor faz girar a roda de pás. Primeiro, a bola tem de saltar até à saliência.',
  },
  'power-dynamo': {
    title: 'Dínamo',
    goal: 'Mete a bola pesada no balde.',
    hint: 'Ligado à corrente, este tapete rolante anda para o lado errado. Transforma o giro da roda de pás em eletricidade, e a eletricidade num motor que rode para o lado certo.',
  },
  'power-launch': {
    title: 'Controlo de lançamento',
    goal: 'Acende a lâmpada.',
    hint: 'O interruptor está pendurado ao contrário, por isso alguma coisa tem de voar até ele. O balancé pode atirar a bola de ténis se a bola pesada cair na ponta levantada.',
  },
  'power-grand-tour': {
    title: 'A grande volta',
    goal: 'Acende a lâmpada.',
    hint: 'Segue a eletricidade: roda de pás, gerador, motor, engrenagens, tapete rolante. O tapete tem de levar a bola para a esquerda, e cada engrenagem de uma cadeia roda ao contrário da anterior.',
  },
  // Chapter 4: Hot air
  'air-tailwind': {
    title: 'Vento de feição',
    goal: 'Rebenta o balão.',
    hint: 'Uma ventoinha precisa de eletricidade: liga a ficha dela à pilha com um fio. O vento afasta da ventoinha as coisas leves.',
  },
  'air-gentle-flame': {
    title: 'Chama suave',
    goal: 'Deixa cair o caixote no balde, mas sem rebentar o balão.',
    hint: 'Uma vela queima uma corda que fique um momento perto da chama. Mantém a chama longe do balão.',
  },
  'air-windbreak': {
    title: 'Corta-vento',
    goal: 'Deixa cair o caixote no balde.',
    hint: 'Aquela ventoinha vai apagar a vela. As paredes travam o vento.',
  },
  'air-updraft': {
    title: 'Corrente ascendente',
    goal: 'Sobe a bola de ténis até ao sótão.',
    hint: 'Roda uma ventoinha para soprar para cima.',
  },
  'air-drop': {
    title: 'Largada aérea',
    goal: 'Deixa cair o caixote no balde.',
    hint: 'O vento leva o balão, e o caixote com ele, ao longo do teto. Rebenta o balão no sítio certo: o caixote continua a deslizar enquanto cai.',
  },
  'air-fuse': {
    title: 'Pavio curto',
    goal: 'Faz explodir a dinamite.',
    hint: 'As ventoinhas empurram as coisas leves, mas também apagam as velas que estejam perto.',
  },
  'air-defuse': {
    title: 'Desarmar',
    goal: 'O rastilho está aceso! Mantém a torre de caixotes de pé.',
    hint: 'Sopra a dinamite para fora da torre, e para bem longe, sem mexer nos caixotes.',
  },
  'air-maze': {
    title: 'Correio aéreo',
    goal: 'Rebenta o balão na agulha no topo da chaminé.',
    hint: 'Os balões sobem sozinhos. As ventoinhas empurram-nos para onde subir não chega.',
  },
  'air-crosswind': {
    title: 'Vento cruzado',
    goal: 'Rebenta o balão na agulha no topo da chaminé.',
    hint: 'Uma ventoinha a soprar para baixo segura um balão uns blocos abaixo dela. Três ventoinhas, três direções.',
  },
  'air-clear-the-way': {
    title: 'Abram alas!',
    goal: 'Rebenta o balão.',
    hint: 'O vento atravessa os caixotes, mas não os balões. Uma ventoinha pode fazer dois trabalhos.',
  },
  // Chapter 5: Grand contraptions
  'grand-wrong-way': {
    title: 'Ao contrário',
    goal: 'Rebenta o balão.',
    hint: 'A correia tem de levar a vela para a esquerda. As engrenagens encaixadas rodam em sentidos opostos.',
  },
  'grand-updraft': {
    title: 'Corrente ascendente',
    goal: 'Rebenta o balão.',
    hint: 'Um trampolim pode fazer a bola saltar por cima do muro. O interruptor só tem eletricidade para uma coisa: que seja uma ventoinha.',
  },
  'grand-relay': {
    title: 'Corrida de estafetas',
    goal: 'Acende a lâmpada.',
    hint: 'A bola a rolar pode acionar o primeiro interruptor. Esse interruptor pode pôr o motor a andar, o motor a correia, e a correia leva a bola até ao balancé.',
  },
  'grand-counterweight': {
    title: 'Contrapeso',
    goal: 'Acende a lâmpada.',
    hint: 'A bola pesada pode puxar o balde para baixo, e o peso na outra ponta da corda sobe.',
  },
  'grand-mill': {
    title: 'Moinho ao contrário',
    goal: 'Mete a bola de ténis no balde.',
    hint: 'Uma roda de pás continua a girar depois de lhe cair em cima algo pesado. Os geradores a girar produzem eletricidade.',
  },
  'grand-demolition': {
    title: 'Equipa de demolição',
    goal: 'Mete a bola pesada no balde.',
    hint: 'Derruba as peças de dominó. Depois a dinamite faz o trabalho pesado, mas precisa de uma rampa onde aterrar.',
  },
  'grand-two-birds': {
    title: 'Dois coelhos, uma bola',
    goal: 'Rebenta o balão e acende a lâmpada.',
    hint: 'Uma só bola pesada tem de fazer as duas coisas: pôr a roda de pás a girar pelo caminho e depois cair no balancé.',
  },
  'grand-long-way': {
    title: 'O caminho mais longo',
    goal: 'Faz a bola grande flutuar até ao topo da chaminé.',
    hint: 'Passa a bola pesada por cima do muro e mete-a no balde. O peso na outra ponta da corda pode acionar um interruptor ao subir.',
  },
  'grand-gear-train': {
    title: 'Trem de engrenagens',
    goal: 'Mete a bola pesada no balde.',
    hint: 'O motor e o gerador estão demasiado longe para um só par de engrenagens. Monta uma cadeia, dente com dente.',
  },
  'grand-finale': {
    title: 'Grande final',
    goal: 'Acende a lâmpada e rebenta o balão.',
    hint: 'Segue a bola pesada: interruptor, correia, roda de pás, balde. Cada roda que ela faz girar pode fazer algum trabalho.',
  },
};
