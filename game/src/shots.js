// The screenshot scenes behind ?shot=start|play|study|end. Each one plays the
// real puzzle chain forward from a fresh world, using the world's own click()
// on the hotspot centres, so the frame is what a real play session looks like
// and the same seed always gives the same frame.
import { ITEM_COMPASS, ITEM_KEY, ITEM_LENS, ITEM_LOGBOOK, ITEM_MATCHES, ITEM_OIL } from './config.js';
import { SCREEN_END, SCREEN_PLAY } from './world.js';

function clickHotspot(world, id) {
  const list = world.hotspots();
  const h = list.find((spot) => spot.id === id);
  if (!h) return;
  world.click(h.x + h.w / 2, h.y + h.h / 2);
}

function walk(world, seconds) {
  for (let i = 0; i < seconds * 60; i += 1) world.step(1 / 60);
}

/**
 * Set `world` to the named scene (start, play, study or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  world.startGame();
  world.state.shotMode = true;
  world.state.dialogue = null;
  world.state.dialogueQueue = [];
  if (name === 'start') {
    // Opening: Wren on the cliff with Tomas, key and oil can already found.
    clickHotspot(world, 'key');
    clickHotspot(world, 'oil');
    walk(world, 1.5);
    world.state.dialogue = { speaker: 'Wren', text: "The lamp's gone out — and there's a ship coming in through the storm. I have to relight it tonight, before she reaches the rocks." };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'study') {
    // The study: logbook read, dials open on the drawer, key in the pack.
    clickHotspot(world, 'key');
    clickHotspot(world, 'door');
    clickHotspot(world, 'logbook');
    world.state.dialogue = { speaker: 'Keeper’s logbook', text: '“Drawer code — two, five, eight. The spare lens waits inside. Mind the storm, and mind the lamp.”' };
    walk(world, 1);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'play') {
    // Lamp room, mid-puzzle: housing open, spare lens and matches in the pack.
    clickHotspot(world, 'key');
    clickHotspot(world, 'compass');
    clickHotspot(world, 'tomas');
    clickHotspot(world, 'door');
    clickHotspot(world, 'logbook');
    clickHotspot(world, 'drawer');
    // Turn the dials to 2-5-8.
    const code = [2, 5, 8];
    world.dialBoxes().forEach((box, i) => {
      for (let n = 0; n < code[i]; n += 1) world.click(box.x + box.w / 2, box.y + box.h / 2);
    });
    clickHotspot(world, 'drawer');
    clickHotspot(world, 'stairs-up');
    clickHotspot(world, 'housing');
    world.state.dialogue = { speaker: 'Wren', text: 'The housing is open. The spare lens is in my pack — time to fit it, then oil, then one match.' };
    walk(world, 1);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // The ending: the lamp is lit, the beam sweeps, the ship turns away.
    clickHotspot(world, 'key');
    clickHotspot(world, 'oil');
    clickHotspot(world, 'compass');
    clickHotspot(world, 'tomas');
    clickHotspot(world, 'door');
    clickHotspot(world, 'logbook');
    clickHotspot(world, 'drawer');
    const code = [2, 5, 8];
    world.dialBoxes().forEach((box, i) => {
      for (let n = 0; n < code[i]; n += 1) world.click(box.x + box.w / 2, box.y + box.h / 2);
    });
    clickHotspot(world, 'drawer');
    clickHotspot(world, 'stairs-up');
    clickHotspot(world, 'housing');
    clickHotspot(world, 'housing');
    clickHotspot(world, 'lamp');
    clickHotspot(world, 'lamp');
    world.state.elapsed = 274;
    world.state.dialogue = { speaker: 'Wren', text: "She's lit! The beam is sweeping the sea — and look, the ship is turning away from the rocks!" };
    walk(world, 1.5);
    return { screen: SCREEN_END };
  }
  return { screen: SCREEN_PLAY };
}

// Re-exported for the win-path test so it can name the items a shot carries.
export const SHOT_ITEMS = {
  start: [ITEM_KEY, ITEM_OIL],
  study: [ITEM_KEY, ITEM_LOGBOOK],
  play: [ITEM_LENS, ITEM_MATCHES],
  end: [ITEM_MATCHES, ITEM_OIL],
};
export { ITEM_COMPASS };
