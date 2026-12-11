// Gamepad support: a virtual cursor that drives the same pointer and
// keyboard input as a mouse, so every screen works with a controller.
//
//   Left stick / D-pad  move the cursor (hold to speed up)
//   A                   click, or press-and-hold to drag
//   B                   Esc (back, cancel, deselect)
//   X / Y               rotate / flip the selected part
//   LB / RB             undo / redo
//   Start               start or stop the machine
//   Select / Back       delete the selected part
//
// Button numbers follow the standard gamepad mapping.

const DEADZONE = 0.2;
const SPEED = 700; // CSS pixels per second at full tilt
const POINTER_ID = 99;

const KEYS: Record<number, { key: string; code?: string; ctrlKey?: boolean; shiftKey?: boolean }> = {
  1: { key: 'Escape' },
  2: { key: 'r' },
  3: { key: 'f' },
  4: { key: 'z', ctrlKey: true },
  5: { key: 'z', ctrlKey: true, shiftKey: true },
  8: { key: 'Delete' },
  9: { key: ' ', code: 'Space' },
};

export function startGamepadCursor(): void {
  if (!('getGamepads' in navigator)) return;
  const cursor = document.createElement('div');
  cursor.className = 'pad-cursor';
  cursor.hidden = true;
  document.body.append(cursor);

  let x = innerWidth / 2;
  let y = innerHeight / 2;
  let last = 0;
  let held = 0;
  const was = new Map<number, boolean>();
  let pressed: Element | null = null;

  const pointer = (type: string, target: EventTarget) =>
    target.dispatchEvent(
      new PointerEvent(type, { clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, pointerId: POINTER_ID, isPrimary: true }),
    );

  // Using the mouse hides the virtual cursor again.
  window.addEventListener('mousemove', (e) => {
    if (e.isTrusted) cursor.hidden = true;
  });

  const frame = (t: number) => {
    const dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
    last = t;
    const pad = [...navigator.getGamepads()].find((g) => g && g.connected);
    if (pad) {
      let dx = Math.abs(pad.axes[0] ?? 0) > DEADZONE ? pad.axes[0] : 0;
      let dy = Math.abs(pad.axes[1] ?? 0) > DEADZONE ? pad.axes[1] : 0;
      if (pad.buttons[12]?.pressed) dy = -1;
      if (pad.buttons[13]?.pressed) dy = 1;
      if (pad.buttons[14]?.pressed) dx = -1;
      if (pad.buttons[15]?.pressed) dx = 1;
      if (dx || dy) {
        held = Math.min(held + dt, 1);
        const speed = SPEED * (0.4 + held);
        x = Math.max(0, Math.min(innerWidth - 1, x + dx * speed * dt));
        y = Math.max(0, Math.min(innerHeight - 1, y + dy * speed * dt));
        cursor.hidden = false;
        pointer('pointermove', document.elementFromPoint(x, y) ?? window);
      } else {
        held = 0;
      }
      cursor.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;

      pad.buttons.forEach((b, i) => {
        const before = was.get(i) ?? false;
        was.set(i, b.pressed);
        if (b.pressed === before) return;
        cursor.hidden = false;
        if (i === 0) {
          const target = document.elementFromPoint(x, y);
          if (b.pressed) {
            pressed = target;
            if (target) pointer('pointerdown', target);
          } else {
            pointer('pointerup', target ?? window);
            // Synthetic pointer events don't click: click form controls ourselves.
            const control = target?.closest('button, select, input, textarea, label');
            if (control && control === pressed?.closest('button, select, input, textarea, label')) {
              (control as HTMLElement).focus();
              (control as HTMLElement).click();
            }
            pressed = null;
          }
        } else if (b.pressed && KEYS[i]) {
          window.dispatchEvent(new KeyboardEvent('keydown', { ...KEYS[i], bubbles: true }));
        }
      });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
