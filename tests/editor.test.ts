import { describe, expect, it } from 'vitest';
import type { SceneDesc } from '../src/core/scene';
import { EditorModel } from '../src/editor/model';
import { partAt } from '../src/editor/geometry';

const floorScene = (): SceneDesc => ({
  width: 20,
  height: 12,
  parts: [{ id: 'floor', type: 'wall.stone', x: 10, y: 0.5, w: 20, h: 1, fixed: true }],
});

describe('EditorModel', () => {
  it('takes parts out of the bin and puts them back', () => {
    const m = new EditorModel(floorScene(), new Map([['crate', 2]]));
    const id = m.add('crate', 5, 5)!;
    expect(m.remaining('crate')).toBe(1);
    m.add('crate', 8, 5);
    expect(m.remaining('crate')).toBe(0);
    expect(m.add('crate', 11, 5)).toBeNull();
    m.remove(id);
    expect(m.remaining('crate')).toBe(1);
    expect(m.part(id)).toBeUndefined();
  });

  it('does not let the player move or remove puzzle parts', () => {
    const m = new EditorModel(floorScene(), new Map());
    m.move('floor', 3, 3);
    m.remove('floor');
    expect(m.part('floor')).toMatchObject({ x: 10, y: 0.5 });
  });

  it('lets the level editor change puzzle parts', () => {
    const m = new EditorModel(floorScene(), new Map(), { editFixed: true });
    m.move('floor', 10, 1);
    expect(m.part('floor')!.y).toBe(1);
  });

  it('snaps positions to the grid', () => {
    const m = new EditorModel(floorScene(), new Map([['crate', Infinity]]));
    const id = m.add('crate', 5.13, 5.6)!;
    expect(m.part(id)).toMatchObject({ x: 5.25, y: 5.5 });
  });

  it('flags overlapping parts but allows touching ones', () => {
    const m = new EditorModel(floorScene(), new Map([['crate', Infinity]]));
    const a = m.add('crate', 5, 1.5)!; // resting exactly on the floor
    expect(m.isValid).toBe(true);
    const b = m.add('crate', 5.5, 1.5)!; // half inside the first crate
    expect(m.invalid).toEqual(new Set([a, b]));
    m.move(b, 6, 1.5); // side by side, touching
    expect(m.isValid).toBe(true);
  });

  it('flags parts sticking out of the board', () => {
    const m = new EditorModel(floorScene(), new Map([['crate', Infinity]]));
    const id = m.add('crate', 0.25, 5)!;
    expect(m.invalid.has(id)).toBe(true);
  });

  it('allows fixed walls to overlap each other', () => {
    const m = new EditorModel(floorScene(), new Map([['wall.brick', Infinity]]));
    m.add('wall.brick', 10, 1);
    expect(m.isValid).toBe(true);
  });

  it('undoes and redoes gestures', () => {
    const m = new EditorModel(floorScene(), new Map([['ball.rubber', 3]]));
    m.checkpoint();
    const id = m.add('ball.rubber', 4, 4)!;
    m.checkpoint();
    m.move(id, 6, 6);
    m.undo();
    expect(m.part(id)).toMatchObject({ x: 4, y: 4 });
    m.undo();
    expect(m.part(id)).toBeUndefined();
    expect(m.remaining('ball.rubber')).toBe(3);
    m.redo();
    expect(m.part(id)).toBeDefined();
    expect(m.remaining('ball.rubber')).toBe(2);
  });

  it('rotates in the part step and clamps resizing', () => {
    const m = new EditorModel(floorScene(), new Map([['ramp.wood', 1]]));
    const id = m.add('ramp.wood', 10, 6)!;
    m.rotate(id, 1);
    m.rotate(id, 1);
    expect(m.part(id)!.angle).toBe(10);
    m.resize(id, 'w', 100);
    expect(m.part(id)!.w).toBe(14);
    m.resize(id, 'w', 3.3);
    expect(m.part(id)!.w).toBe(3.5);
  });

  it('finds the part under a point', () => {
    const m = new EditorModel(floorScene(), new Map([['domino', 1]]));
    const id = m.add('domino', 10, 5)!;
    expect(partAt(m.sim, 10.2, 5)).toBe(id); // within tolerance of a thin domino
    expect(partAt(m.sim, 10, 0.5)).toBe('floor');
    expect(partAt(m.sim, 3, 8)).toBeNull();
  });
});
