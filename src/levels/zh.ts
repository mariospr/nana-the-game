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
  'rope-wrecking-crate': {
    title: '拆迁木箱',
    goal: '把大球撞到栅栏另一边。',
    hint: '在上面挂个挂钩，把木箱拴上去：吊在绳子上，它就会荡起来，而不是直接掉下去。',
  },
  'rope-counterweight': {
    title: '配重',
    goal: '把木箱吊进标出的区域。',
    hint: '从木箱拉一根绳子绕过滑轮。另一头挂的东西要更重，而且要从高处开始。',
  },
  'rope-up-and-away': {
    title: '飞上天',
    goal: '让木箱飘进标出的区域。',
    hint: '气球能用绳子吊起木箱。让它躲开针：气球会顺着斜面的底下滑走。',
  },
  'rope-slow-burn': {
    title: '慢火细烧',
    goal: '把弹力球弹上天空区域。',
    hint: '绳子从蜡烛火苗旁边经过就会被烧断。给蜡烛找个能站的地方。',
  },
  'rope-ballast': {
    title: '压舱物',
    goal: '把秤砣升进标出的区域。',
    hint: '水桶和秤砣挂在同一根绳子上。让水桶变得更重。',
  },
  'rope-let-it-go': {
    title: '随它去吧',
    goal: '放走气球，让它飘到顶上的角落。',
    hint: '在下面烧断拴绳，那里的火离气球远。然后让它躲开那些针。',
  },
  'rope-dumbwaiter': {
    title: '送餐电梯',
    goal: '把网球升到竖井顶上，而且不能让它掉出水桶。',
    hint: '两个水桶互相平衡。轻轻打破平衡就好：太重的话，这趟旅程会很刺激。',
  },
  'rope-unblocked': {
    title: '让开让开',
    goal: '把秤砣升进标出的区域。',
    hint: '木箱挡住了铁球。有个又轻又会飘的东西，就能把木箱带走。',
  },
  'rope-special-delivery': {
    title: '特快专递',
    goal: '把木箱送上高处的架子。',
    hint: '让木箱飞到屋顶的尖角里，再用火把它放下来。别让火碰到气球。',
  },
  'rope-needless-automation': {
    title: '多此一举',
    goal: '把网球升到竖井顶上。',
    hint: '让木箱荡过去撞大球，再把大球引进吊着的水桶。它的重量刚好能打破平衡。',
  },
  // Chapter 3: Power up
  'power-lights-on': {
    title: '开灯啦',
    goal: '点亮两个灯泡。',
    hint: '插座上有两个插孔。从每个灯泡各拉一根电线到其中一个插孔。',
  },
  'power-flip-it': {
    title: '拨开关',
    goal: '点亮灯泡。',
    hint: '电池已经给开关供上电了。用电线把灯泡接到开关上，再让球滚过去撞它的拨杆。',
  },
  'power-belt-drive': {
    title: '皮带传动',
    goal: '把铁球送进水桶。',
    hint: '马达已经嗡嗡转了。用皮带把它的转动传给传送带。',
  },
  'power-reverse': {
    title: '倒车挡',
    goal: '把铁球送进左边的水桶。',
    hint: '插上电的传送带往右走。马达可以翻转过来，反着转。',
  },
  'power-gear-train': {
    title: '齿轮列车',
    goal: '把木箱送到右边。',
    hint: '咬合的齿轮转向相反。数一数吧。',
  },
  'power-mill': {
    title: '水车发电',
    goal: '点亮灯泡。',
    hint: '发电机的轮子转起来就会发电。有东西落到叶轮上，叶轮就会转。',
  },
  'power-relay': {
    title: '接力',
    goal: '把网球送进角落的小围栏。',
    hint: '吊着的开关能启动马达，马达能带动叶轮。不过球得先弹上那个台子。',
  },
  'power-dynamo': {
    title: '自己发电',
    goal: '把铁球送进水桶。',
    hint: '这条传送带插上电会往反方向走。把叶轮的转动变成电，再用电让一个马达朝正确的方向转。',
  },
  'power-launch': {
    title: '发射控制',
    goal: '点亮灯泡。',
    hint: '开关是倒挂着的，所以得有东西飞上去撞它。铁球落到跷跷板翘起的一头，就能把网球弹上去。',
  },
  'power-grand-tour': {
    title: '环游一圈',
    goal: '点亮灯泡。',
    hint: '跟着电走：叶轮、发电机、马达、齿轮、传送带。传送带得把球往左送，而且一串齿轮里每个都和前一个转向相反。',
  },
  // Chapter 4: Hot air
  'air-tailwind': {
    title: '顺风',
    goal: '弄爆气球。',
    hint: '风扇需要电：用电线把它的插头接到电池上。风会把轻的东西从风扇那里吹走。',
  },
  'air-gentle-flame': {
    title: '小火慢烧',
    goal: '让木箱掉进水桶，但别弄爆气球。',
    hint: '绳子在蜡烛火苗旁边待上一会儿就会被烧断。别让火碰到气球。',
  },
  'air-windbreak': {
    title: '挡风墙',
    goal: '让木箱掉进水桶。',
    hint: '那台风扇会吹灭蜡烛。风遇到墙就停了。',
  },
  'air-updraft': {
    title: '上升气流',
    goal: '把网球送上阁楼。',
    hint: '把风扇转过来朝上吹。',
  },
  'air-drop': {
    title: '空投',
    goal: '让木箱掉进水桶。',
    hint: '风会把气球连同木箱沿着天花板吹走。在合适的地方弄爆气球：木箱下落时还会继续往前飘。',
  },
  'air-fuse': {
    title: '一点就着',
    goal: '引爆炸药。',
    hint: '风扇能吹动轻的东西，但也会吹灭旁边的蜡烛。',
  },
  'air-defuse': {
    title: '拆弹',
    goal: '引线已经点着了！保住木箱塔不倒。',
    hint: '把炸药从塔上吹下去，吹得远远的，但别碰动木箱。',
  },
  'air-maze': {
    title: '航空邮件',
    goal: '让气球在烟囱顶上的针上爆掉。',
    hint: '气球自己会往上飘。往上飘去不了的地方，就用风扇吹过去。',
  },
  'air-crosswind': {
    title: '侧风',
    goal: '让气球在烟囱顶上的针上爆掉。',
    hint: '朝下吹的风扇能把气球压在它下方几格的地方。三台风扇，三个方向。',
  },
  'air-clear-the-way': {
    title: '开路',
    goal: '弄爆气球。',
    hint: '风能穿过木箱，却穿不过气球。一台风扇可以干两份活。',
  },
  // Chapter 5: Grand contraptions
  'grand-wrong-way': {
    title: '反着来',
    goal: '弄爆气球。',
    hint: '皮带得把蜡烛往左送。咬合的齿轮转向相反。',
  },
  'grand-updraft': {
    title: '上升气流',
    goal: '弄爆气球。',
    hint: '蹦床能让球弹过墙。开关的电只够一样东西用：就给风扇吧。',
  },
  'grand-relay': {
    title: '接力赛',
    goal: '点亮灯泡。',
    hint: '滚动的球能拨动第一个开关。这个开关能带动马达，马达带动皮带，皮带再把球送到跷跷板上。',
  },
  'grand-counterweight': {
    title: '配重',
    goal: '点亮灯泡。',
    hint: '铁球能把水桶拉下去，绳子另一头的秤砣就会升上来。',
  },
  'grand-mill': {
    title: '反转风车',
    goal: '把网球送进水桶。',
    hint: '重东西落到叶轮上后，叶轮会一直转下去。转动的发电机会发电。',
  },
  'grand-demolition': {
    title: '拆迁队',
    goal: '把铁球送进水桶。',
    hint: '推倒骨牌。接下来炸药会干重活，但它需要一块斜坡来接住。',
  },
  'grand-two-birds': {
    title: '一球两得',
    goal: '弄爆气球，并点亮灯泡。',
    hint: '一个铁球要干两件事：下落途中带动叶轮，然后落到跷跷板上。',
  },
  'grand-long-way': {
    title: '绕远路',
    goal: '让大球飘到烟囱顶上。',
    hint: '让铁球越过墙，落进水桶。绳子另一头的秤砣升起时能拨动开关。',
  },
  'grand-gear-train': {
    title: '齿轮列车',
    goal: '把铁球送进水桶。',
    hint: '马达和发电机离得太远，一对齿轮够不着。搭一串齿轮，齿对齿接起来。',
  },
  'grand-finale': {
    title: '压轴大戏',
    goal: '点亮灯泡，并弄爆气球。',
    hint: '跟着铁球走：开关、皮带、叶轮、水桶。它带动的每个轮子都能干点活。',
  },
};
