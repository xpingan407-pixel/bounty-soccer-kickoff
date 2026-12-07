export function createControls(canvas, FIELD) {
  const pointer = { x: 0, y: 0, down: false };
  const keys = new Set();
  let restart = false;

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    pointer.x = (event.clientX - rect.left) * scaleX + (FIELD.x ?? 0);
    pointer.y = (event.clientY - rect.top) * scaleY + (FIELD.y ?? 0);
  }

  canvas.addEventListener('mousemove', updatePointer);
  canvas.addEventListener('mousedown', event => {
    updatePointer(event);
    pointer.down = true;
  });
  window.addEventListener('mouseup', () => { pointer.down = false; });
  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    keys.add(key);
    if (key === 'r') restart = true;
    if (key === ' ') event.preventDefault();
  });
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));

  return {
    pointer,
    keys,
    wantsRestart() {
      const value = restart;
      restart = false;
      return value;
    },
    apply(p) {
      p.intent.mx = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
      p.intent.my = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
      p.intent.sprint = keys.has('shift');
      if ((pointer.down || keys.has(' ')) && p.cooldown <= 0) {
        p.intent.kick = { x: pointer.x, y: pointer.y };
      }
    }
  };
}
