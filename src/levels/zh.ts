import type { LevelField } from './text';

/** Simplified Chinese texts of the built-in levels, by level id. */
export const LEVELS_ZH: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: '断桥',
    goal: '把铁球送过缺口，送到旗子那里。',
    hint: '一块木板可以横搭在缺口上。让它的左端搁在低台阶上，铁球就能直接滚上去。',
  },
  'basics-heavy-hop': {
    title: '铁球跳一跳',
    goal: '把铁球送上高处的平台。',
    hint: '蹦床连铁球也能弹起来，但只会顺着来的方向弹回去。先让下落的铁球往侧面走。',
  },
  'basics-missing-pieces': {
    title: '缺了几块',
    goal: '把大球从架子尽头撞下去，落进水桶。',
    hint: '这排骨牌缺了两块。另外，滚动的球需要一条路下到架子上。',
  },
  'basics-wake-up': {
    title: '叫醒服务',
    goal: '叫醒铁球，让它掉进水桶。',
    hint: '大球爬不上那级台阶，但倒下的骨牌能越过台阶碰到铁球。首先，得让大球上到架子上。',
  },
  'basics-grand-chain': {
    title: '连锁反应',
    goal: '把网球送上塔顶。',
    hint: '铁球就是跷跷板的配重：用和之前一样的办法把它从高台上撞下来。网球会笔直往上飞，除非有东西让它转向。',
  },
  // Chapter 2: Strings attached
  'ropes-raise-the-gate': {
    title: '升起闸门',
    goal: '让大球滚进院子。',
    hint: '从闸门拉一根绳子，绕过两个滑轮。在另一端挂上重物，而且要挂得高。',
  },
  'ropes-air-mail': {
    title: '航空邮件',
    goal: '把木箱送到高处的架子上。',
    hint: '气球能带起木箱，屋顶会引导它的方向。针能在合适的位置让木箱落下。',
  },
  'ropes-swing-shot': {
    title: '荡来一击',
    goal: '把铁球送进坑里。',
    hint: '铁球上方什么都放不下，那就从侧面撞它：挂在绳子上的秤砣会荡起来。然后给铁球一条越过栅栏的路。',
  },
  'ropes-hot-drop': {
    title: '重磅空投',
    goal: '把保险箱吊进标记区域。',
    hint: '空水桶拉不动保险箱。附近有没有什么重东西，能丢进水桶里？',
  },
  'ropes-snip-snap': {
    title: '咔嚓咔嚓',
    goal: '把网球甩上去，穿过圆环。',
    hint: '只要有东西碰到按钮，剪刀就会剪断刀刃间所有的绳子。倒过来装时，只有从下面上来的东西才能按到按钮。',
  },
  'ropes-tight-spot': {
    title: '见缝插针',
    goal: '把网球送进坑里。',
    hint: '那根短绳旁边放不下火焰，但剪刀的刀刃能伸进去。不过，得有东西去按它的按钮。',
  },
  'ropes-heavy-lifting': {
    title: '力气活儿',
    goal: '把保险箱吊进标记区域。',
    hint: '空水桶对保险箱来说实在太轻了。闸门后面的铁球倒是够重，只要它能进到水桶里。',
  },
  'ropes-chain-of-events': {
    title: '环环相扣',
    goal: '把网球甩上去，穿过圆环。',
    hint: '只有剪刀够得着那根短绳，而倒挂时只有上升的东西才能按到它的按钮。那个方块能升起来，只要有重东西掉进水桶。',
  },
  'ropes-iron-gate': {
    title: '铁闸门',
    goal: '让大球滚进坑里。',
    hint: '铁闸门很重：水桶里得装比网球更重的东西。槽里的方块就行，只要先剪断那根短绳。',
  },
  'ropes-grand-tangle': {
    title: '一团乱麻',
    goal: '让大球滚进坑里。',
    hint: '倒着推：铁闸门需要槽里的方块，槽需要剪刀，倒挂的剪刀需要上升的东西，而要有东西上升，就得有重东西落下。',
  },
  // Chapter 3: Power up
  'power-porch-light': {
    title: '门廊灯',
    goal: '点亮门廊的灯。',
    hint: '开关只有在拨杆被撞到之后才会把电传下去。把灯连到开关上，再把球送过去。',
  },
  'power-mine-shaft': {
    title: '矿井',
    goal: '把铁球运出矿井，送进矿车。',
    hint: '传送带的轮子转动时，它就会运送东西。从嗡嗡作响的马达拉一条皮带，就能让轮子转起来。',
  },
  'power-candle-power': {
    title: '烛光动力',
    goal: '把网球送进篮子。',
    hint: '烧断绳子，木箱就会掉到开关上。传送带得把球往左运。',
  },
  'power-gearbox': {
    title: '齿轮箱',
    goal: '点亮灯泡。',
    hint: '啮合的齿轮转向相反，而传送带必须把球往左运。也要留意骨牌中间的空缺。',
  },
  'power-going-up': {
    title: '步步高升',
    goal: '点亮灯。',
    hint: '把铁球丢进水桶，秤砣就会往上升，经过开关。直接插电的话，传送带会朝错误的方向转。',
  },
  'power-spin-doctor': {
    title: '转转大师',
    goal: '点亮灯泡，并让它一直亮着。',
    hint: '转动的叶轮能带动发电机。叶轮往哪边转，决定了球之后往哪儿去。',
  },
  'power-balloon-post': {
    title: '气球邮差',
    goal: '点亮灯泡。',
    hint: '传送带下面那一面的运动方向和上面相反。',
  },
  'power-double-feature': {
    title: '一箭双雕',
    goal: '用一个球点亮两盏灯。',
    hint: '开关挂得够低，铁球经过时能擦到它的拨杆。之后，这个球还有活要干。',
  },
  'power-fire-drill': {
    title: '消防演习',
    goal: '拉响警报：点亮灯。',
    hint: '只要传送带把蜡烛往右运，蜡烛就能烧断绳子。数数齿轮：每一个都和相邻的转向相反。',
  },
  'power-plant': {
    title: '发电站',
    goal: '把铁球送进矿车，并点亮灯。',
    hint: '这里没有插座：把秤砣丢到叶轮上，它的发电机就会发电。在齿轮箱里，每个齿轮都和相邻的转向相反。',
  },
  // Chapter 4: Hot air
  'air-make-a-wish': {
    title: '许个愿吧',
    goal: '吹灭蛋糕上的三根蜡烛。',
    hint: '风扇需要电：把它的插头连到墙上的插座。它吹出的风能吹灭蜡烛，但只在近处才行。',
  },
  'air-quarry': {
    title: '采石场',
    goal: '把大石头送进水桶。',
    hint: '火焰碰到引信后，炸药过一会儿才会爆炸。传送带会把东西一个接一个运到尽头。',
  },
  'air-up-and-over': {
    title: '翻墙而过',
    goal: '把木箱送进墙后的装货区。',
    hint: '一个气球能带起一个木箱。然后只需朝正确的方向推它一把。',
  },
  'air-going-up': {
    title: '扶摇直上',
    goal: '把网球送进篮子。',
    hint: '只有开关通了电，而只有气球能够到它。气球会沿斜坡往上滑，就像球沿斜坡往下滚一样。',
  },
  'air-lighthouse': {
    title: '灯塔',
    goal: '点亮灯，并让铁球落进水桶。',
    hint: '爆炸会把东西推离炸药。球得越过缺口，从开关上滚过去。',
  },
  'air-candle-lift': {
    title: '蜡烛电梯',
    goal: '点亮灯泡。',
    hint: '蜡烛坐在一个水桶里。让另一个水桶更重，蜡烛就会升上去。',
  },
  'air-dynamo': {
    title: '自己发电',
    goal: '戳破气球。',
    hint: '这里没有插座：发电机在轮子转动时才会发电。重东西能让叶轮转起来。',
  },
  'air-parcel-bomb': {
    title: '特别包裹',
    goal: '把大石头送进水桶。',
    hint: '料斗下面的开关会启动传送带，而只有那个包裹能按到它。包裹被围住了，所以只能飞过去。',
  },
  'air-power-plant': {
    title: '发电站',
    goal: '点亮灯泡。',
    hint: '这里没有插座：电只能来自落下的球，而且只有一瞬间。另一个水桶变重时，蜡烛就会升上去。',
  },
  'air-birthday-bash': {
    title: '生日派对',
    goal: '点亮全部四根生日蜡烛，并戳破派对气球。',
    hint: '蛋糕就是一条传送带：它得把蜡烛运到左边那根燃烧着的蜡烛那里。啮合的齿轮转向相反。',
  },
  // Chapter 5: Grand contraptions
  'grand-wheelhouse': {
    title: '倒转磨坊',
    goal: '点亮灯泡。',
    hint: '叶轮只会朝一个方向转，但传送带必须把球往左运。',
  },
  'grand-candle-express': {
    title: '蜡烛快车',
    goal: '点亮灯泡，并戳破气球。',
    hint: '蜡烛会烧断它经过的每一根绳子。落下的秤砣能把木箱抛上去，运转的传送带能带动发电机。',
  },
  'grand-uphill': {
    title: '上坡路',
    goal: '把木箱送进矿车。',
    hint: '倾斜的传送带是唯一的上坡路，但它自带的马达会让它往下坡转。改用你自己的马达来转动它的轮子。',
  },
  'grand-quarry': {
    title: '采石场',
    goal: '把大石头送进矿车。',
    hint: '让铁球弹过墙去。直接插电的话，传送带会朝错误的方向转。另外，爆炸之后得有东西挡住大石头。',
  },
  'grand-air-ball': {
    title: '三不沾',
    goal: '把大球送进水桶。',
    hint: '把气球放开：它能拨动开关。对气球来说，斜坡倒过来照样好用。管道里刚好放得下一台风扇。',
  },
  'grand-crane': {
    title: '吊车司机',
    goal: '戳破气球。',
    hint: '只有木箱能够到屋顶上的开关。一根绕过两个滑轮的绳子，能把落下的秤砣变成一台吊车。',
  },
  'grand-airlift': {
    title: '空运',
    goal: '把木箱送上高处的平台。',
    hint: '气球能带起木箱，风能引导它的方向。两个插座都被占用了，但运转中的马达能带动发电机。',
  },
  'grand-power-plant': {
    title: '发电站',
    goal: '戳破气球。',
    hint: '转动叶轮，带动发电机和传送带。爆炸之后，落下的秤砣能把木箱吊到开关那里。',
  },
  'grand-fireworks': {
    title: '烟花',
    goal: '戳破全部三个派对气球。',
    hint: '放开小气球，把它引到开关那里。直接插电的话，传送带会朝错误的方向转。',
  },
  'grand-showstopper': {
    title: '压轴大戏',
    goal: '点亮灯泡，并戳破大气球。',
    hint: '蜡烛在去往炸药的路上会放开小气球。爆炸之后，落下的秤砣能把木箱吊上去。',
  },
};
