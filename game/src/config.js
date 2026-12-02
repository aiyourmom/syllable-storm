// Syllable Storm — one place for every number the game tunes.
// A storm-word game: syllables rain from the sky, the player catches them in
// order to spell the target word before the storm floods the town.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'syllable-storm-best';

// The catcher: a cloud net the player slides along the bottom. Only its gold
// pocket catches: a tile whose centre lands within POCKET of the pocket's
// centre is caught, one that clips the rim splashes past harmlessly — so a
// wrong syllable only hurts when the player lines up on it squarely.
export const CATCHER = { width: 170, height: 42, y: 648, speed: 640 };
export const POCKET = 60;
// A falling syllable tile.
export const TILE = { width: 88, height: 58 };
// Fall speed: base plus a little more every word the player finishes.
export const FALL_BASE = 95;
export const FALL_PER_LEVEL = 14;
export const FALL_MAX = 300;
// How often a new tile spawns, in seconds; quickens as the storm grows.
export const SPAWN_BASE = 1.05;
export const SPAWN_PER_LEVEL = 0.05;
export const SPAWN_MIN = 0.5;
// The storm meter: 0 is clear sky, 100 is a flood and the game is over.
export const STORM_PASSIVE = 1.6; // per second, the storm never waits
export const STORM_WRONG_CATCH = 15; // catching a syllable that does not fit
export const STORM_MISSED_NEEDED = 8; // letting the needed syllable splash past
export const STORM_WORD_BONUS = -30; // finishing a word pushes the storm back
// Points: each correct syllable pays 10 times the combo (combo caps at 5);
// a finished word pays 100 plus 25 per syllable it held.
export const SCORE_SYLLABLE = 10;
export const COMBO_MAX = 5;
export const SCORE_WORD_BASE = 100;
export const SCORE_WORD_PER_SYLLABLE = 25;
