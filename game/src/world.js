// The world: three scenes, the inventory, the puzzle chain and every line of
// dialogue. Pure logic — no canvas, no DOM — so Node can play the whole win
// path in a test. The renderer only paints what this module describes.
//
// The story: Wren, the lighthouse keeper's apprentice, must relight the lamp
// before a ship reaches the rocks. The chain runs: find the brass key, the oil
// can and Old Tomas's lost compass on the Cliff Path; return the compass and
// Tomas gives you his matches and remembers it; read the keeper's logbook in
// the Study for the drawer code (2-5-8); take the spare lens; unlock the lamp
// housing, fit the lens, oil the lamp, strike a match.
import {
  DRAWER_CODE,
  FLOOR_Y,
  ITEM_COMPASS,
  ITEM_KEY,
  ITEM_LENS,
  ITEM_LOGBOOK,
  ITEM_MATCHES,
  ITEM_NAMES,
  ITEM_OIL,
  SCENE_CLIFF,
  SCENE_LAMP,
  SCENE_STUDY,
  SHIP_DEADLINE_SECONDS,
  WALK_SPEED,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';
export const SCREEN_OVER = 'over';

// Hotspot hit-boxes per scene: x, y, width, height in game coordinates.
const HOTSPOTS = {
  [SCENE_CLIFF]: [
    { id: 'key', label: 'Brass key', x: 268, y: 585, w: 70, h: 55 },
    { id: 'oil', label: 'Oil can', x: 918, y: 580, w: 80, h: 60 },
    { id: 'compass', label: "Tomas's compass", x: 500, y: 600, w: 60, h: 40 },
    { id: 'tomas', label: 'Old Tomas', x: 655, y: 470, w: 100, h: 170 },
    { id: 'door', label: 'Lighthouse door', x: 1035, y: 420, w: 100, h: 220 },
    { id: 'rocks', label: 'The rocks below', x: 60, y: 560, w: 150, h: 80 },
  ],
  [SCENE_STUDY]: [
    { id: 'logbook', label: "Keeper's logbook", x: 380, y: 420, w: 110, h: 60 },
    { id: 'drawer', label: 'Drawer with three dials', x: 790, y: 440, w: 130, h: 110 },
    { id: 'stairs-up', label: 'Stairs to the lamp room', x: 1090, y: 430, w: 90, h: 210 },
    { id: 'door-out', label: 'Door to the cliff path', x: 90, y: 430, w: 100, h: 210 },
    { id: 'portrait', label: 'Portrait of the old keeper', x: 600, y: 250, w: 110, h: 130 },
  ],
  [SCENE_LAMP]: [
    { id: 'housing', label: 'Lamp housing', x: 560, y: 300, w: 160, h: 180 },
    { id: 'lamp', label: 'The great lamp', x: 590, y: 210, w: 100, h: 100 },
    { id: 'window', label: 'Window — the ship', x: 150, y: 240, w: 180, h: 160 },
    { id: 'stairs-down', label: 'Stairs down to the study', x: 1090, y: 430, w: 90, h: 210 },
    { id: 'cracked', label: 'Cracked lens', x: 820, y: 470, w: 90, h: 60 },
  ],
};

const DIAL_BOXES = [
  { x: 500, y: 330, w: 80, h: 130 },
  { x: 600, y: 330, w: 80, h: 130 },
  { x: 700, y: 330, w: 80, h: 130 },
];
const DIAL_CLOSE = { x: 560, y: 500, w: 160, h: 48 };

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    scene: SCENE_CLIFF,
    player: { x: 420, y: FLOOR_Y, targetX: 420, facing: 1, walking: false, bob: 0 },
    inventory: [],
    selected: null,
    flags: {},
    dials: [0, 0, 0],
    dialMode: false,
    dialogue: null,
    dialogueQueue: [],
    hoverLabel: null,
    hoverId: null,
    elapsed: 0,
    won: false,
    lost: false,
    solved: [],
    shotMode: false,
    rain: [],
    time: 0,
  };
  for (let i = 0; i < 90; i += 1) {
    state.rain.push({ x: random.range(0, 1280), y: random.range(0, 800), speed: random.range(420, 700) });
  }

  function has(item) {
    return state.inventory.includes(item);
  }
  function take(item) {
    if (!has(item)) state.inventory.push(item);
  }
  function solve(stepName) {
    if (!state.solved.includes(stepName)) state.solved.push(stepName);
  }
  function say(speaker, text) {
    state.dialogueQueue.push({ speaker, text });
    if (!state.dialogue) state.dialogue = state.dialogueQueue.shift();
  }
  function advanceDialogue() {
    state.dialogue = state.dialogueQueue.length > 0 ? state.dialogueQueue.shift() : null;
    return state.dialogue !== null;
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.scene = SCENE_CLIFF;
    state.player = { x: 420, y: FLOOR_Y, targetX: 420, facing: 1, walking: false, bob: 0 };
    state.inventory = [];
    state.selected = null;
    state.flags = {};
    state.dials = [0, 0, 0];
    state.dialMode = false;
    state.dialogue = null;
    state.dialogueQueue = [];
    state.hoverLabel = null;
    state.hoverId = null;
    state.elapsed = 0;
    state.won = false;
    state.lost = false;
    state.solved = [];
    state.shotMode = false;
    state.time = 0;
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
    say('Wren', "The lamp's gone out — and there's a ship coming in through the storm. I have to relight it tonight, before she reaches the rocks.");
  }

  function goTo(scene) {
    state.scene = scene;
    state.dialMode = false;
    state.player.x = scene === SCENE_CLIFF ? 1080 : scene === SCENE_STUDY ? 200 : 1080;
    state.player.targetX = state.player.x;
    if (scene === SCENE_LAMP && !state.flags.sawLamp) {
      state.flags.sawLamp = true;
      say('Wren', 'The housing is locked, and the lens inside is cracked clean through. I need the brass key, a spare lens — and oil, and a match.');
    }
  }

  function talkToTomas() {
    state.player.targetX = 700;
    if (!state.flags.compassGiven) {
      if (has(ITEM_COMPASS)) {
        state.inventory = state.inventory.filter((item) => item !== ITEM_COMPASS);
        state.flags.compassGiven = true;
        solve('compass');
        take(ITEM_MATCHES);
        say('Old Tomas', "My compass! You found her! Forty years at sea and I'd have wept to lose her.");
        say('Old Tomas', "Take my matches, lad — and a word of thanks. The keeper's logbook holds the drawer code, down in the study. He always wrote it plain.");
        say('Wren', "Matches — and the logbook has the code. Tomas will remember this night, I think.");
      } else if (state.flags.compassTaken) {
        say('Old Tomas', "That's my compass you're carrying — hand it over and I'll owe you more than thanks.");
      } else {
        say('Old Tomas', "Storm's up, lad. I dropped my compass somewhere on the path — brass, with a dent on the rim. Find it and I'll make it worth your while.");
      }
    } else {
      // Tomas remembers: his lines change for good after the compass is returned.
      say('Old Tomas', "There's the lad who found my compass! The lamp first, mind — the ship won't wait for old men talking.");
      say('Old Tomas', "The logbook, in the study. The keeper wrote the drawer code in it, plain as day.");
    }
  }

  function useDrawer() {
    if (state.flags.drawerOpen) {
      if (has(ITEM_LENS)) say('Wren', 'The drawer is open and empty now — the spare lens is in my pack.');
      else {
        take(ITEM_LENS);
        solve('lens');
        say('Wren', 'The spare lens — wrapped in oilcloth, not a scratch on it. Now back up to the lamp room.');
      }
      return;
    }
    if (!state.flags.logbookRead) {
      say('Wren', 'Locked. Three little dials, and no code I know. The keeper must have written it down somewhere — his logbook, maybe.');
      return;
    }
    state.dialMode = true;
    say('Wren', 'The logbook said two, five, eight. Turn each dial to match, and the drawer should open.');
  }

  function useHousing() {
    state.player.targetX = 640;
    if (!state.flags.housingUnlocked) {
      if (has(ITEM_KEY)) {
        state.flags.housingUnlocked = true;
        solve('housing');
        say('Wren', 'The brass key turns — the housing swings open. The lens inside is cracked clean through. I need the spare lens from the study drawer.');
      } else {
        say('Wren', "Locked tight. The brass key opens this — I left it somewhere on the cliff path, I think.");
      }
      return;
    }
    if (!state.flags.lensInstalled) {
      if (has(ITEM_LENS)) {
        state.inventory = state.inventory.filter((item) => item !== ITEM_LENS);
        state.flags.lensInstalled = true;
        solve('lens-fit');
        say('Wren', 'The spare lens seats true, not a wobble. Now oil — the lamp is dry as bone.');
      } else {
        say('Wren', 'The cracked lens stares back at me. The spare is in the study drawer — the logbook holds its code.');
      }
      return;
    }
    say('Wren', 'Housing open, new lens in place. The lamp itself is what needs oil and flame now.');
  }

  function useLamp() {
    state.player.targetX = 640;
    if (!state.flags.housingUnlocked || !state.flags.lensInstalled) {
      say('Wren', 'Not yet — the housing has to be open and the new lens fitted before the lamp means anything.');
      return;
    }
    if (!state.flags.lampOiled) {
      if (has(ITEM_OIL)) {
        state.flags.lampOiled = true;
        solve('oil');
        say('Wren', 'Oil glugs into the reservoir, dark and sweet-smelling. One match and this old lamp wakes up.');
      } else {
        say('Wren', "The reservoir is dry. My oil can is still out on the cliff path, by the shed.");
      }
      return;
    }
    if (!state.flags.lampLit) {
      if (has(ITEM_MATCHES)) {
        state.flags.lampLit = true;
        state.won = true;
        state.screen = SCREEN_END;
        solve('relight');
        say('Wren', "She's lit! The beam is sweeping the sea — and look, the ship is turning away from the rocks!");
      } else {
        say('Wren', 'Oiled and ready — but I need a flame. Old Tomas carries matches, if I do him a kindness first.');
      }
    }
  }

  function actOn(hotspot) {
    const id = hotspot.id;
    const p = state.player;
    p.targetX = Math.min(1180, Math.max(100, hotspot.x + hotspot.w / 2));
    switch (id) {
      case 'key':
        if (!state.flags.keyTaken) {
          state.flags.keyTaken = true;
          take(ITEM_KEY);
          solve('key');
          say('Wren', 'The brass key — cold as the sea, but it turns the lamp housing. The keeper always dropped it here, careless old soul.');
        } else say('Wren', 'Nothing left here but wet stone.');
        break;
      case 'oil':
        if (!state.flags.oilTaken) {
          state.flags.oilTaken = true;
          take(ITEM_OIL);
          solve('oil-can');
          say('Wren', 'The oil can — still half full, praise the tide. The lamp will drink well tonight.');
        } else say('Wren', 'The shed is empty now.');
        break;
      case 'compass':
        if (!state.flags.compassTaken) {
          state.flags.compassTaken = true;
          take(ITEM_COMPASS);
          say('Wren', "A brass compass, dented on the rim — this must be Old Tomas's. He'll be glad to see it again.");
        } else say('Wren', 'Just wet grass where the compass lay.');
        break;
      case 'tomas':
        talkToTomas();
        break;
      case 'door':
        say('Wren', 'Inside — the study smells of old paper and lamp oil.');
        goTo(SCENE_STUDY);
        break;
      case 'rocks':
        say('Wren', 'The rocks below chew the waves to foam. No ship survives them in the dark — the lamp has to burn.');
        break;
      case 'logbook':
        if (!state.flags.logbookRead) {
          state.flags.logbookRead = true;
          take(ITEM_LOGBOOK);
          solve('logbook');
          say('Keeper’s logbook', "“Drawer code — two, five, eight. The spare lens waits inside. Mind the storm, and mind the lamp.”");
          say('Wren', 'Two, five, eight. The drawer dials will open on that.');
        } else say('Wren', 'Two, five, eight — I have it by heart now.');
        break;
      case 'drawer':
        useDrawer();
        break;
      case 'stairs-up':
        goTo(SCENE_LAMP);
        break;
      case 'door-out':
        goTo(SCENE_CLIFF);
        break;
      case 'portrait':
        say('Wren', 'The old keeper, painted in his prime. “A lamp is a promise,” he used to say. Tonight I keep it for him.');
        break;
      case 'housing':
        useHousing();
        break;
      case 'lamp':
        useLamp();
        break;
      case 'window':
        say('Wren', 'Through the glass: the ship, closer than an hour ago, her lanterns pitching in the swell. She has not seen the rocks yet.');
        break;
      case 'stairs-down':
        goTo(SCENE_STUDY);
        break;
      case 'cracked':
        say('Wren', 'The cracked lens — a spiderweb of fractures. No light gets through that cleanly. The spare in the study drawer is the only fix.');
        break;
      default:
        break;
    }
  }

  function hotspotAt(x, y) {
    const list = HOTSPOTS[state.scene];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    if (y < 706 || y > 786) return -1;
    const index = Math.floor((x - 24) / 76);
    if (index < 0 || index >= state.inventory.length) return -1;
    return index;
  }

  function click(x, y) {
    if (state.screen === SCREEN_TITLE) {
      if (x >= 490 && x <= 790 && y >= 560 && y <= 620) startGame();
      return 'title';
    }
    if (state.screen === SCREEN_END || state.screen === SCREEN_OVER) {
      if (x >= 490 && x <= 790 && y >= 640 && y <= 700) startGame();
      return 'end';
    }
    if (state.dialMode) {
      for (let i = 0; i < DIAL_BOXES.length; i += 1) {
        const d = DIAL_BOXES[i];
        if (x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h) {
          state.dials[i] = (state.dials[i] + 1) % 10;
          if (state.dials.every((digit, j) => digit === DRAWER_CODE[j])) {
            state.dialMode = false;
            state.flags.drawerOpen = true;
            solve('drawer');
            say('Wren', 'Click — the drawer sighs open. There it is: the spare lens, wrapped in oilcloth.');
          }
          return 'dial';
        }
      }
      if (x >= DIAL_CLOSE.x && x <= DIAL_CLOSE.x + DIAL_CLOSE.w && y >= DIAL_CLOSE.y && y <= DIAL_CLOSE.y + DIAL_CLOSE.h) {
        state.dialMode = false;
        return 'dial-close';
      }
      return 'dial';
    }
    // Hotspots answer first: a click on a usable thing uses it at once, even
    // while a dialogue line is showing (the box only eats clicks on empty
    // space). The player walks to the spot as the line plays.
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      actOn(hotspot);
      return hotspot.id;
    }
    // The dialogue box eats clicks on empty space: a click there turns the page.
    if (state.dialogue && x >= 60 && x <= 1220 && y >= 64 && y <= 174) {
      advanceDialogue();
      return 'dialogue';
    }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      state.selected = state.selected === item ? null : item;
      say('Wren', `${ITEM_NAMES[item]} — ${item === ITEM_KEY ? 'it opens the lamp housing.' : item === ITEM_OIL ? 'for the lamp reservoir.' : item === ITEM_COMPASS ? "Old Tomas's, dented on the rim." : item === ITEM_MATCHES ? "Tomas's matches — one good strike." : item === ITEM_LOGBOOK ? 'the keeper wrote the drawer code in it: two, five, eight.' : 'the spare lens, flawless.'}`);
      return 'inventory';
    }
    // Bare ground: walk there.
    if (y >= 560 && y <= 700) {
      state.player.targetX = Math.min(1200, Math.max(80, x));
      return 'walk';
    }
    return null;
  }

  function hover(x, y) {
    if (state.screen !== SCREEN_PLAY) {
      state.hoverLabel = null;
      state.hoverId = null;
      return null;
    }
    const hotspot = hotspotAt(x, y);
    state.hoverId = hotspot ? hotspot.id : null;
    state.hoverLabel = hotspot ? hotspot.label : null;
    return state.hoverLabel;
  }

  function step(dt) {
    state.time += dt;
    if (state.screen === SCREEN_PLAY && !state.won && !state.lost) {
      state.elapsed += dt;
      if (state.elapsed >= SHIP_DEADLINE_SECONDS) {
        state.lost = true;
        state.screen = SCREEN_OVER;
        say('Wren', 'Too late — the ship struck the rocks in the dark. The lamp never woke. I have to try again, faster.');
      }
    }
    const p = state.player;
    const dx = p.targetX - p.x;
    if (Math.abs(dx) > 4) {
      p.walking = true;
      p.facing = dx > 0 ? 1 : -1;
      p.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
      p.bob += dt * 10;
    } else {
      p.walking = false;
      p.x = p.targetX;
    }
    for (const drop of state.rain) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * dt * 0.25;
      if (drop.y > 800) {
        drop.y = -10;
        drop.x = random.range(0, 1400);
      }
    }
  }

  return {
    state,
    reset,
    startGame,
    step,
    click,
    hover,
    hotspotAt,
    inventorySlotAt,
    hotspots() {
      return HOTSPOTS[state.scene];
    },
    dialBoxes() {
      return DIAL_BOXES;
    },
    dialClose() {
      return DIAL_CLOSE;
    },
    say,
    shipProgress() {
      return Math.min(1, state.elapsed / SHIP_DEADLINE_SECONDS);
    },
  };
}
