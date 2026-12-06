// Constants and scene definitions for The Lighthouse Keeper's Last Night.
// One source of truth for sizes, colours, scenes and puzzle data; every other
// module reads from here so a tweak lands in one place.
export const WIDTH = 1280;
export const HEIGHT = 800;
export const FLOOR_Y = 640;
export const STEP = 1 / 60;
export const WALK_SPEED = 260;
export const SHIP_DEADLINE_SECONDS = 480;

// Scenes: cliff (outside), study (ground floor), lamp (top of the tower).
export const SCENE_CLIFF = 'cliff';
export const SCENE_STUDY = 'study';
export const SCENE_LAMP = 'lamp';

// The keeper's logbook hides the drawer code in plain sight: the three dials
// of the study drawer open on 2 - 5 - 8.
export const DRAWER_CODE = [2, 5, 8];

// Item ids. An item is a small object the player carries; the inventory strip
// shows them as painted icons with names.
export const ITEM_KEY = 'brass-key';
export const ITEM_OIL = 'oil-can';
export const ITEM_COMPASS = 'compass';
export const ITEM_MATCHES = 'matches';
export const ITEM_LOGBOOK = 'logbook';
export const ITEM_LENS = 'spare-lens';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass key',
  [ITEM_OIL]: 'Oil can',
  [ITEM_COMPASS]: "Tomas's compass",
  [ITEM_MATCHES]: 'Matches',
  [ITEM_LOGBOOK]: 'Logbook',
  [ITEM_LENS]: 'Spare lens',
};

// Palette: a storm night in deep blues, with warm lamp gold as the accent.
export const COLORS = {
  skyTop: '#0b1026',
  skyMid: '#16213d',
  skyLow: '#2a3a5e',
  sea: '#12283f',
  seaLight: '#1d4258',
  rock: '#232a38',
  rockLight: '#39415a',
  tower: '#d8d2c4',
  towerShade: '#a89f8c',
  roof: '#8c2f2f',
  gold: '#f2c14e',
  goldSoft: '#ffd97a',
  warm: '#ffb347',
  wood: '#5a3d26',
  woodLight: '#7a5636',
  paper: '#e8dcc0',
  ink: '#2b2118',
  ui: '#101827',
  uiEdge: '#f2c14e',
  text: '#f4ead2',
  muted: '#b9c4d6',
};
