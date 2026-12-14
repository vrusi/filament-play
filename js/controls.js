// Keyboard and mouse.

const keys = new Set();

// Drag to look around. A click without dragging moves a conversation on.
function setupControls(canvas, view, { onPress, onClick }) {
  addEventListener('keydown', e => {
    if (e.target instanceof HTMLInputElement && e.code !== 'Escape') return; // typing a name, or a settings slider
    keys.add(e.code);
    if (e.code === 'Space') e.preventDefault();
    if (!e.repeat) onPress(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  let dragged = null; // how far the mouse moved while held, or null
  canvas.addEventListener('mousedown', e => { if (e.button === 0) dragged = 0; });
  addEventListener('mouseup', e => {
    if (e.button === 0 && dragged !== null && dragged < 6) onClick();
    dragged = null;
  });
  addEventListener('mousemove', e => {
    if (dragged === null) return;
    dragged += Math.abs(e.movementX) + Math.abs(e.movementY);
    view.yaw -= e.movementX * 0.0035 * settings.look;
    view.pitch = clamp(view.pitch + e.movementY * 0.003 * settings.look, 0.08, 1.2);
  });
  canvas.addEventListener('wheel', e => { view.dist = clamp(view.dist + e.deltaY * 0.01, 4, 22); });
}
