// Keyboard and pointer input. Held keys drive motion; "pressed" keys are
// consumed once per frame so a jump cannot repeat while a key is down.

const HELD = new Set();
const PRESSED = new Set();

const KEY_NAMES = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'down', KeyS: 'down',
  ShiftLeft: 'dash', ShiftRight: 'dash',
  KeyR: 'restart', Enter: 'start', Escape: 'pause',
};

export function setupInput(canvas) {
  window.addEventListener('keydown', (event) => {
    const name = KEY_NAMES[event.code];
    if (!name) return;
    event.preventDefault();
    if (!HELD.has(name)) PRESSED.add(name);
    HELD.add(name);
  });

  window.addEventListener('keyup', (event) => {
    const name = KEY_NAMES[event.code];
    if (!name) return;
    event.preventDefault();
    HELD.delete(name);
  });

  window.addEventListener('blur', () => {
    HELD.clear();
    PRESSED.clear();
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (event.button === 2) {
      PRESSED.add('dash');
    } else {
      PRESSED.add('jump');
      PRESSED.add('start');
    }
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    held(name) { return HELD.has(name); },
    pressed(name) { return PRESSED.has(name); },
    clearPressed() { PRESSED.clear(); },
  };
}
