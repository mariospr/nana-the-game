import type { LevelField } from './text';

/** German texts of the built-in levels, by level id. */
export const LEVELS_DE: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: 'Brücke weg',
    goal: 'Bring die schwere Kugel über die Lücke zur Fahne.',
    hint: 'Ein loses Brett kann quer über der Lücke liegen. Leg sein linkes Ende auf die niedrige Stufe, damit die Kugel direkt darauf rollt.',
  },
  'basics-heavy-hop': {
    title: 'Schwergewichtssprung',
    goal: 'Bring die schwere Kugel hoch auf den hohen Sims.',
    hint: 'Ein Trampolin lässt sogar eine schwere Kugel hüpfen, aber nur in die Richtung zurück, aus der sie kam. Lenk die fallende Kugel zuerst zur Seite.',
  },
  'basics-missing-pieces': {
    title: 'Lückenhaft',
    goal: 'Stoß den großen Ball vom Ende des Regals in den Eimer.',
    hint: 'In der Reihe fehlen zwei Dominosteine. Und der rollende Ball braucht einen Weg hinunter aufs Regal.',
  },
  'basics-wake-up': {
    title: 'Weckruf',
    goal: 'Weck die schwere Kugel auf und lass sie in den Eimer fallen.',
    hint: 'Der große Ball kommt die Stufe nicht hinauf, aber ein fallender Dominostein reicht darüber hinweg. Bring zuerst den großen Ball hoch aufs Regal.',
  },
  'basics-grand-chain': {
    title: 'Kettenreaktion',
    goal: 'Bring den Tennisball hoch auf den Turm.',
    hint: 'Die schwere Kugel ist das Gewicht für die Wippe: Stoß sie genauso von ihrem Platz wie vorhin. Der Tennisball fliegt senkrecht nach oben, wenn ihn nichts umlenkt.',
  },
  // Chapter 2: Strings attached
  'ropes-raise-the-gate': {
    title: 'Tor auf!',
    goal: 'Lass den großen Ball in den Hof rollen.',
    hint: 'Führ ein Seil vom Tor über beide Umlenkrollen. Häng etwas Schweres ans andere Ende, und zwar weit oben.',
  },
  'ropes-air-mail': {
    title: 'Luftpost',
    goal: 'Liefere die Kiste auf das hohe Regal.',
    hint: 'Ein Ballon kann eine Kiste tragen, und das Dach lenkt ihn. Eine Nadel lässt die Kiste an der richtigen Stelle los.',
  },
  'ropes-swing-shot': {
    title: 'Mit Schwung',
    goal: 'Bring die schwere Kugel in die Grube.',
    hint: 'Über die Kugel passt nichts, also triff sie von der Seite: Ein Gewicht am Seil schwingt. Dann gib der Kugel einen Weg über den Zaun.',
  },
  'ropes-hot-drop': {
    title: 'Heißer Abwurf',
    goal: 'Heb den Tresor hoch in die markierte Zone.',
    hint: 'Für einen leeren Eimer ist der Tresor zu schwer. Liegt hier irgendetwas Schweres herum, das du in einen hineinfallen lassen könntest?',
  },
  'ropes-snip-snap': {
    title: 'Schnipp, schnapp',
    goal: 'Schleudere den Tennisball hoch durch den Ring.',
    hint: 'Eine Schere schneidet jedes Seil zwischen ihren Klingen durch, wenn etwas ihren Knopf berührt. Kopfüber kann ihn nur etwas drücken, das von unten kommt.',
  },
  'ropes-tight-spot': {
    title: 'In der Klemme',
    goal: 'Bring den Tennisball in die Grube.',
    hint: 'Neben das kurze Seil passt keine Flamme, aber Scherenklingen kommen heran. Allerdings muss etwas den Knopf drücken.',
  },
  'ropes-heavy-lifting': {
    title: 'Schwerstarbeit',
    goal: 'Heb den Tresor hoch in die markierte Zone.',
    hint: 'Ein leerer Eimer ist viel zu leicht für den Tresor. Die schwere Kugel hinter dem Tor würde reichen, wenn sie in den Eimer käme.',
  },
  'ropes-chain-of-events': {
    title: 'Eins führt zum anderen',
    goal: 'Schleudere den Tennisball hoch durch den Ring.',
    hint: 'Nur eine Schere reicht an das kurze Seil heran, und kopfüber hängend drückt nur etwas Aufsteigendes ihren Knopf. Der Klotz könnte aufsteigen, wenn etwas Schweres in einen Eimer fiele.',
  },
  'ropes-iron-gate': {
    title: 'Das eiserne Tor',
    goal: 'Lass den großen Ball in die Grube rollen.',
    hint: 'Das eiserne Tor ist schwer: Ein Eimer braucht etwas Schwereres als einen Tennisball. Der Klotz im Schlitz würde reichen, sobald das kurze Seil durchgeschnitten ist.',
  },
  'ropes-grand-tangle': {
    title: 'Seilsalat',
    goal: 'Lass den großen Ball in die Grube rollen.',
    hint: 'Denk rückwärts: Das eiserne Tor braucht den Klotz aus dem Schlitz, der Schlitz braucht eine Schere, eine Schere kopfüber braucht etwas Aufsteigendes, und damit etwas aufsteigt, muss etwas Schweres fallen.',
  },
  // Chapter 3: Power up
  'power-lights-on': {
    title: 'Es werde Licht',
    goal: 'Bring beide Glühbirnen zum Leuchten.',
    hint: 'Eine Steckdose hat zwei Buchsen. Zieh von jeder Glühbirne ein Kabel zu einer davon.',
  },
  'power-flip-it': {
    title: 'Schalter umlegen',
    goal: 'Bring die Glühbirne zum Leuchten.',
    hint: 'Der Schalter bekommt schon Strom von der Batterie. Verbinde die Glühbirne mit dem Schalter und lass dann die Kugel gegen seinen Hebel rollen.',
  },
  'power-belt-drive': {
    title: 'Riemenantrieb',
    goal: 'Bring die schwere Kugel in den Eimer.',
    hint: 'Der Motor brummt schon. Ein Riemen gibt seine Drehung an das Förderband weiter.',
  },
  'power-reverse': {
    title: 'Rückwärtsgang',
    goal: 'Bring die schwere Kugel in den linken Eimer.',
    hint: 'Ein eingestecktes Förderband läuft nach rechts. Einen Motor kann man spiegeln, dann dreht er andersherum.',
  },
  'power-gear-train': {
    title: 'Zahn um Zahn',
    goal: 'Liefere die Kiste nach rechts.',
    hint: 'Zahnräder, die sich berühren, drehen sich gegenläufig. Zähl sie.',
  },
  'power-mill': {
    title: 'Mühlenkraft',
    goal: 'Bring die Glühbirne zum Leuchten.',
    hint: 'Ein Generator erzeugt Strom, solange sich sein Rad dreht. Das Schaufelrad dreht sich, wenn etwas darauf fällt.',
  },
  'power-relay': {
    title: 'Staffelstab',
    goal: 'Bring den Tennisball in das Gehege in der Ecke.',
    hint: 'Der hängende Schalter startet den Motor, und der Motor dreht das Schaufelrad. Zuerst muss der Ball aber hoch auf den Sims hüpfen.',
  },
  'power-dynamo': {
    title: 'Dynamo',
    goal: 'Bring die schwere Kugel in den Eimer.',
    hint: 'Eingesteckt läuft dieses Förderband falsch herum. Mach aus dem drehenden Schaufelrad Strom und aus dem Strom einen Motor, der richtig herum dreht.',
  },
  'power-launch': {
    title: 'Startrampe',
    goal: 'Bring die Glühbirne zum Leuchten.',
    hint: 'Der Schalter hängt kopfüber, also muss etwas von unten dagegenfliegen. Die Wippe kann den Tennisball hochwerfen, wenn die schwere Kugel auf ihrem hohen Ende landet.',
  },
  'power-grand-tour': {
    title: 'Die große Rundreise',
    goal: 'Bring die Glühbirne zum Leuchten.',
    hint: 'Folge dem Strom: Schaufelrad, Generator, Motor, Zahnräder, Förderband. Das Förderband muss die Kugel nach links bringen, und jedes Zahnrad in einer Kette dreht andersherum.',
  },
  // Chapter 4: Hot air
  'air-tailwind': {
    title: 'Rückenwind',
    goal: 'Bring den Ballon zum Platzen.',
    hint: 'Ein Ventilator braucht Strom: Verbinde seinen Stecker mit der Batterie. Wind pustet leichte Dinge vom Ventilator weg.',
  },
  'air-gentle-flame': {
    title: 'Sanfte Flamme',
    goal: 'Lass die Kiste in den Eimer fallen, aber der Ballon muss heil bleiben.',
    hint: 'Eine Kerze brennt ein Seil durch, das kurz in der Nähe ihrer Flamme bleibt. Halte die Flamme vom Ballon fern.',
  },
  'air-windbreak': {
    title: 'Windschutz',
    goal: 'Lass die Kiste in den Eimer fallen.',
    hint: 'Der Ventilator da pustet die Kerze aus. Wind hört an Mauern auf.',
  },
  'air-updraft': {
    title: 'Aufwind',
    goal: 'Bring den Tennisball hoch auf den Dachboden.',
    hint: 'Dreh einen Ventilator so, dass er nach oben pustet.',
  },
  'air-drop': {
    title: 'Luftbrücke',
    goal: 'Lass die Kiste in den Eimer fallen.',
    hint: 'Der Wind trägt den Ballon, und mit ihm die Kiste, an der Decke entlang. Lass den Ballon an der richtigen Stelle platzen: Die Kiste treibt beim Fallen noch weiter.',
  },
  'air-fuse': {
    title: 'Kurze Lunte',
    goal: 'Bring das Dynamit zur Explosion.',
    hint: 'Ventilatoren schieben leichte Dinge, aber sie pusten auch Kerzen in der Nähe aus.',
  },
  'air-defuse': {
    title: 'Entschärft',
    goal: 'Die Lunte brennt! Der Kistenturm muss stehen bleiben.',
    hint: 'Puste das Dynamit vom Turm, und zwar weit weg, ohne die Kisten zu bewegen.',
  },
  'air-maze': {
    title: 'Luftpost',
    goal: 'Lass den Ballon an der Nadel oben im Schornstein platzen.',
    hint: 'Ballons steigen von allein. Ventilatoren schieben sie dorthin, wo Steigen nicht hilft.',
  },
  'air-crosswind': {
    title: 'Seitenwind',
    goal: 'Lass den Ballon an der Nadel oben im Schornstein platzen.',
    hint: 'Ein Ventilator, der nach unten pustet, hält einen Ballon ein paar Felder unter sich. Drei Ventilatoren, drei Richtungen.',
  },
  'air-clear-the-way': {
    title: 'Freie Bahn',
    goal: 'Bring den Ballon zum Platzen.',
    hint: 'Wind pustet glatt durch Kisten hindurch, aber nicht durch Ballons. Ein Ventilator kann zwei Aufgaben erledigen.',
  },
  // Chapter 5: Grand contraptions
  'grand-wrong-way': {
    title: 'Verkehrte Welt',
    goal: 'Bring den Ballon zum Platzen.',
    hint: 'Das Band muss die Kerze nach links bringen. Ineinandergreifende Zahnräder drehen sich gegenläufig.',
  },
  'grand-updraft': {
    title: 'Hoch hinaus',
    goal: 'Bring den Ballon zum Platzen.',
    hint: 'Ein Trampolin kann den Ball über die Mauer hüpfen lassen. Der Schalter hat Strom für genau eine Sache: Nimm einen Ventilator.',
  },
  'grand-relay': {
    title: 'Staffellauf',
    goal: 'Bring die Glühbirne zum Leuchten.',
    hint: 'Die rollende Kugel kann den ersten Schalter umlegen. Der Schalter kann den Motor antreiben, der Motor den Riemen, und der Riemen bringt die Kugel zur Wippe.',
  },
  'grand-counterweight': {
    title: 'Gegengewicht',
    goal: 'Bring die Glühbirne zum Leuchten.',
    hint: 'Die schwere Kugel kann den Eimer nach unten ziehen, und das Gewicht am anderen Ende seines Seils geht nach oben.',
  },
  'grand-mill': {
    title: 'Mühle rückwärts',
    goal: 'Bring den Tennisball in den Eimer.',
    hint: 'Ein Schaufelrad dreht sich weiter, sobald etwas Schweres darauf landet. Drehende Generatoren erzeugen Strom.',
  },
  'grand-demolition': {
    title: 'Abrisstrupp',
    goal: 'Bring die schwere Kugel in den Eimer.',
    hint: 'Stoß die Dominosteine um. Dann erledigt das Dynamit die Schwerarbeit, aber es braucht eine Rampe zum Landen.',
  },
  'grand-two-birds': {
    title: 'Zwei Fliegen, ein Ball',
    goal: 'Lass den Ballon platzen und bring die Glühbirne zum Leuchten.',
    hint: 'Eine einzige schwere Kugel muss beides schaffen: unterwegs das Schaufelrad drehen und dann auf der Wippe landen.',
  },
  'grand-long-way': {
    title: 'Der lange Umweg',
    goal: 'Lass den großen Ball hoch oben in den Schornstein schweben.',
    hint: 'Bring die schwere Kugel über die Mauer und in den Eimer. Das Gewicht am anderen Ende des Seils kann auf dem Weg nach oben einen Schalter umlegen.',
  },
  'grand-gear-train': {
    title: 'Getriebe',
    goal: 'Bring die schwere Kugel in den Eimer.',
    hint: 'Motor und Generator liegen zu weit auseinander für ein einziges Zahnradpaar. Bau eine Kette, Zahn an Zahn.',
  },
  'grand-finale': {
    title: 'Großes Finale',
    goal: 'Bring die Glühbirne zum Leuchten und lass den Ballon platzen.',
    hint: 'Folge der schweren Kugel: Schalter, Riemen, Schaufelrad, Eimer. Jedes Rad, das sie dreht, kann etwas Arbeit leisten.',
  },
};
