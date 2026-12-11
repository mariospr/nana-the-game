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

describe('EditorModel links', () => {
  const rig = (): SceneDesc => ({
    width: 20,
    height: 12,
    parts: [
      { id: 'floor', type: 'wall.stone', x: 10, y: 0.5, w: 20, h: 1, fixed: true },
      { id: 'hook', type: 'hook', x: 5, y: 9, fixed: true },
      { id: 'outlet', type: 'outlet', x: 2, y: 3, fixed: true },
    ],
  });

  it('joins compatible ports from the bin and gives links back with their parts', () => {
    const m = new EditorModel(rig(), new Map([['crate', 1], ['link.rope', 1], ['link.wire', 1], ['fan', 1]]));
    const crate = m.add('crate', 5, 5)!;
    const fan = m.add('fan', 8, 2)!;
    expect(m.canLink('rope', { part: 'hook', port: 'hook' }, { part: fan, port: 'plug' })).toBe(false);
    expect(m.addLink('rope', { part: 'hook', port: 'hook' }, { part: crate, port: 'hook' })).not.toBeNull();
    expect(m.remaining('link.rope')).toBe(0);
    // A port takes one link only.
    expect(m.canLink('wire', { part: fan, port: 'plug' }, { part: 'outlet', port: 'a' })).toBe(true);
    m.addLink('wire', { part: fan, port: 'plug' }, { part: 'outlet', port: 'a' });
    expect(m.portInUse({ part: 'outlet', port: 'a' })).toBe(true);
    expect(m.sim.powered.has(fan)).toBe(true);
    // Removing the crate returns its rope too.
    m.remove(crate);
    expect(m.remaining('link.rope')).toBe(1);
    expect(m.scene.links!.map((l) => l.kind)).toEqual(['wire']);
  });

  it('only belts wheels that turn', () => {
    const m = new EditorModel(rig(), new Map([['pulley', 1], ['gear', 1], ['link.belt', 1]]));
    const pulley = m.add('pulley', 10, 8)!;
    const gear = m.add('gear', 14, 6)!;
    expect(m.canLink('belt', { part: pulley, port: 'wheel' }, { part: gear, port: 'wheel' })).toBe(false);
  });
});
