// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, end and game over.
//
// ?seed=N fixes the rain and the stars. ?shot=start|play|study|end (with
// &seed=N) stages that scene instead of running the loop, paints it, and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(
  canvas,
  (x, y) => {
    audio.unlock();
    // The mute button lives outside the world.
    if (x >= 1180 && x <= 1264 && y >= 16 && y <= 52) {
      audio.setMuted(!audio.isMuted());
      return;
    }
    const result = world.click(x, y);
    if (result === 'dial' || result === 'dial-close') audio.click();
    else if (result && result !== 'walk' && result !== 'dialogue') audio.pickup();
    else if (result === 'walk') audio.click();
  },
  (x, y) => {
    world.hover(x, y);
    canvas.style.cursor = world.state.hoverLabel ? 'pointer' : 'default';
  },
);

function describe() {
  const s = world.state;
  if (s.screen === 'title') return 'The Lighthouse Keeper’s Last Night. Click Begin the night to play.';
  if (s.screen === 'end') return `The light holds. The ship turned away. Puzzles solved: ${s.solved.length} of 6.`;
  if (s.screen === 'over') return 'Too late — the ship struck the rocks. Click Try again, faster to retry.';
  const scene = s.scene === 'cliff' ? 'the cliff path' : s.scene === 'study' ? 'the keeper’s study' : 'the lamp room';
  return `On ${scene}. Carrying: ${s.inventory.join(', ') || 'nothing'}. ${s.dialogue ? `${s.dialogue.speaker}: ${s.dialogue.text}` : ''}`;
}

if (shot) {
  stageShot(shot, world);
  renderer.draw(world, audio.isMuted());
  renderer.draw(world, audio.isMuted());
  status.textContent = describe();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  let bellAt = 0;
  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    if (world.state.screen === 'play' && world.state.time - bellAt > 24) {
      bellAt = world.state.time;
      audio.bell();
    }
    renderer.draw(world, audio.isMuted());
    status.textContent = describe();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
