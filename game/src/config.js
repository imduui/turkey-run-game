// Gobble's Great Escape — shared constants: stage table, palette, physics.
// One job: every number the game tunes lives here, so a balance change is one edit.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 230;
export const PX_PER_M = 50;
export const ESCAPE_M = 900;
export const GRAVITY = 2600;
export const JUMP_VELOCITY = -880;
export const START_SPEED = 270;
export const MAX_SPEED = 580;
export const SPEED_RAMP = 0.9; // px/s gained per second of running
export const MAX_HEARTS = 3;
export const FARMER_START_GAP_M = 110;
export const FARMER_MAX_GAP_M = 170;
export const FARMER_GAIN_ON_HIT_M = 28;
export const FARMER_FALLBACK_M_PER_S = 1.4;
export const CORN_SCORE = 10;
export const FEATHER_SCORE = 50;
export const INVINCIBLE_S = 1.5;

// Autumn palette: warm farm browns, harvest gold, kitchen brick.
export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a65a',
  skyLow: '#e07840',
  ground: '#8a5a2b',
  groundTop: '#a9713a',
  grass: '#7d9b3a',
  leaf: '#c96a1e',
  leafDark: '#a34d12',
  ink: '#2b1a0e',
  cream: '#fff3d6',
  gold: '#ffc93c',
  red: '#c0392b',
  brick: '#9c4a2f',
  brickDark: '#7e3a24',
};

// The run crosses three places; each changes the backdrop, the hazards on
// the road and the banner the player sees. Distance in metres.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    sub: 'Dawn. The farmer is coming — run!',
    fromM: 0,
    sky: ['#f7c873', '#f2a65a', '#e07840'],
    hazards: ['fence', 'pumpkin', 'bale'],
    spawnGap: [430, 760],
    cornChance: 0.55,
  },
  {
    name: 'THE CORNFIELD',
    sub: 'Hide between the rows. Mind the knives.',
    fromM: 300,
    sky: ['#f2b25e', '#e08a3e', '#b85c28'],
    hazards: ['fence', 'pumpkin', 'bale', 'knife'],
    spawnGap: [380, 680],
    cornChance: 0.65,
  },
  {
    name: 'THE KITCHEN',
    sub: 'The oven is lit. The carving knife is out.',
    fromM: 600,
    sky: ['#e89a52', '#c96a35', '#8f3d1e'],
    hazards: ['fence', 'oven', 'knife', 'bale'],
    spawnGap: [340, 620],
    cornChance: 0.45,
  },
];

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.fromM) stage = s;
  return stage;
}
