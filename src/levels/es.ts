import type { LevelField } from './text';

/** Spanish texts of the built-in levels, by level id. */
export const LEVELS_ES: Record<string, Partial<Record<LevelField, string>>> = {
  'roll-with-it': {
    title: 'Rueda que rueda',
    goal: 'Mete la bola pesada en el cubo.',
    hint: 'Dos rampas forman un tobogán largo. La pared detrás del cubo frena una bola que llega muy deprisa.',
  },
  boing: {
    title: '¡Boing!',
    goal: 'Haz que la pelota de tenis bote por encima del muro.',
    hint: 'Una cama elástica devuelve una pelota casi a la altura desde la que cayó.',
  },
  'knock-on': {
    title: 'Efecto dominó',
    goal: 'Haz caer la pelota grande en el cubo.',
    hint: 'Las fichas de dominó están listas para caer. Solo falta algo pesado que empiece.',
  },
  catapult: {
    title: 'Catapulta',
    goal: 'Lanza la pelota saltarina a la zona del cielo.',
    hint: 'Mete un balancín bajo la pelota saltarina, con el extremo bajo pegado al bloquecito y el alto donde cae la bola pesada.',
  },
  topple: {
    title: 'Derriba la torre',
    goal: 'Tira la caja de arriba al suelo, más allá de la torre.',
    hint: 'Una bola pesada que sale de una rampa sigue volando un buen rato. Apunta a lo alto de la torre.',
  },
};
