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
  'rope-wrecking-crate': {
    title: 'Caixote demolidor',
    goal: 'Atira a bola grande para o outro lado da vedação.',
    hint: 'Pendura um gancho lá em cima e ata-lhe o caixote: preso a uma corda, baloiça em vez de cair.',
  },
  'rope-counterweight': {
    title: 'Contrapeso',
    goal: 'Sobe o caixote até à zona marcada.',
    hint: 'Passa uma corda do caixote pela roldana. O que ficar pendurado na outra ponta tem de pesar mais e começar lá em cima.',
  },
  'rope-up-and-away': {
    title: 'Para o alto!',
    goal: 'Faz o caixote flutuar até à zona marcada.',
    hint: 'Um balão consegue levar um caixote preso a uma corda. Desvia-o da agulha: os balões deslizam por baixo de uma rampa inclinada.',
  },
  'rope-slow-burn': {
    title: 'Em lume brando',
    goal: 'Atira a bola saltitona para a zona do céu.',
    hint: 'A chama de uma vela queima uma corda que passe mesmo ao lado dela. Dá à vela algo onde se apoiar.',
  },
  'rope-ballast': {
    title: 'Lastro',
    goal: 'Sobe o peso até à zona marcada.',
    hint: 'O balde e o peso estão pendurados na mesma corda. Faz com que o balde seja o mais pesado.',
  },
  'rope-let-it-go': {
    title: 'Solta-o!',
    goal: 'Liberta o balão e fá-lo flutuar até ao canto de cima.',
    hint: 'Queima a corda que o prende lá em baixo, onde a chama fica longe do balão. Depois desvia-o das agulhas.',
  },
  'rope-dumbwaiter': {
    title: 'Monta-pratos',
    goal: 'Sobe a bola de ténis até ao topo do poço, sem a deixar sair do balde.',
    hint: 'Os dois baldes equilibram-se um ao outro. Desequilibra-os com jeitinho: se pesar demais, a viagem fica uma loucura.',
  },
  'rope-unblocked': {
    title: 'Sai da frente',
    goal: 'Sobe o peso até à zona marcada.',
    hint: 'O caixote está a segurar a bola pesada. Algo leve que flutue podia levar o caixote para fora do caminho.',
  },
  'rope-special-delivery': {
    title: 'Entrega especial',
    goal: 'Entrega o caixote na prateleira alta.',
    hint: 'Leva o caixote a voar até ao bico do telhado e depois solta-o com uma chama. Mantém a chama longe do balão.',
  },
  'rope-needless-automation': {
    title: 'Automação desnecessária',
    goal: 'Sobe a bola de ténis até ao topo do poço.',
    hint: 'Faz o caixote baloiçar contra a bola grande e depois guia a bola até ao balde pendurado. Pesa mesmo o suficiente para desequilibrar a balança.',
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
