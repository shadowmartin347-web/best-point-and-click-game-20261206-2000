// Mouse and keyboard input. The canvas reports clicks and hovers in game
// coordinates; the world decides what a click means. Hover labels come from
// asking the world which hotspot, if any, sits under the pointer.
export const ACTION_CONFIRM = 'confirm';

export function createInput(canvas, onClick, onHover) {
  let mouse = { x: 0, y: 0, inside: false };
  let clicked = null;

  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = { ...toGame(event), inside: true };
    if (onHover) onHover(mouse.x, mouse.y);
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    if (onHover) onHover(-1, -1);
  });
  canvas.addEventListener('click', (event) => {
    const point = toGame(event);
    clicked = point;
    if (onClick) onClick(point.x, point.y);
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      if (onClick) onClick(mouse.x, mouse.y);
    }
  });
  canvas.tabIndex = 0;

  return {
    mouse() {
      return mouse;
    },
    takeClick() {
      const point = clicked;
      clicked = null;
      return point;
    },
  };
}
