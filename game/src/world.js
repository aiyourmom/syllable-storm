// The world: the storm, the falling syllables, the catcher, the score and the
// flood. One fixed step at a time, no wall clock inside, so the same seed and
// the same moves always play the same game.
import {
  CATCHER, COMBO_MAX, FALL_BASE, FALL_MAX, FALL_PER_LEVEL, HEIGHT, LIVES,
  POCKET, SCORE_SYLLABLE, SCORE_WORD_BASE, SCORE_WORD_PER_SYLLABLE, SPAWN_BASE,
  SPAWN_MIN, SPAWN_PER_LEVEL, STEP, STORM_MISSED_NEEDED, STORM_PASSIVE,
  STORM_WORD_BONUS, STORM_WRONG_CATCH, TILE, WIDTH,
} from './config.js';
import { ALL_SYLLABLES, WORDS } from './words.js';

export const EVENT_CORRECT = 1;
export const EVENT_WRONG = 2;
export const EVENT_WORD = 4;
export const EVENT_OVER = 8;

const GROUND_Y = CATCHER.y + CATCHER.height + 6;

/** The syllable the player must catch next, or null once the word is done. */
export function nextSyllable(state) {
  const word = WORDS[state.wordIndex];
  return state.caught < word.parts.length ? word.parts[state.caught] : null;
}

export function createWorld(random) {
  const world = {
    random,
    state: null,
    spawnTimer: 0,
    recentWords: [],
  };

  function pickWord() {
    const pool = WORDS.map((w, i) => i).filter((i) => !world.recentWords.includes(i));
    const index = pool[Math.floor(random.next() * pool.length)];
    world.recentWords.push(index);
    if (world.recentWords.length > 3) world.recentWords.shift();
    return index;
  }

  function reset() {
    world.state = {
      wordIndex: pickWord(),
      caught: 0,
      score: 0,
      combo: 1,
      lives: LIVES,
      storm: 12,
      level: 1,
      wordsDone: 0,
      catcherX: WIDTH / 2 - CATCHER.width / 2,
      tiles: [],
      popups: [],
      shake: 0,
      flash: 0,
      time: 0,
      over: false,
      overReason: '',
      wordFlash: 0,
    };
    world.spawnTimer = 0.4;
  }

  /** A new tile: the needed syllable when none is falling, else a decoy. */
  function spawnTile() {
    const state = world.state;
    const needed = nextSyllable(state);
    const neededFalling = state.tiles.some((t) => t.syllable === needed);
    let syllable;
    if (needed !== null && !neededFalling) {
      syllable = needed;
    } else {
      syllable = random.pick(ALL_SYLLABLES);
    }
    const speed = Math.min(FALL_BASE + FALL_PER_LEVEL * (state.level - 1), FALL_MAX)
      * random.range(0.9, 1.15);
    state.tiles.push({
      syllable,
      x: random.range(20, WIDTH - TILE.width - 20),
      y: -TILE.height,
      speed,
      wobble: random.range(0, Math.PI * 2),
      needed: syllable === needed,
    });
  }

  function completeWord(state) {
    const word = WORDS[state.wordIndex];
    const bonus = SCORE_WORD_BASE + SCORE_WORD_PER_SYLLABLE * word.parts.length;
    state.score += bonus;
    state.wordsDone += 1;
    state.level += 1;
    state.storm = Math.max(0, state.storm + STORM_WORD_BONUS);
    state.wordFlash = 1.6;
    state.popups.push({
      text: `${word.word} COMPLETE! +${bonus}`,
      x: WIDTH / 2,
      y: 300,
      life: 1.6,
      big: true,
    });
    state.wordIndex = pickWord();
    state.caught = 0;
    state.combo = 1;
  }

  function catchTile(state, tile) {
    const needed = nextSyllable(state);
    if (tile.syllable === needed) {
      const gained = SCORE_SYLLABLE * state.combo;
      state.score += gained;
      state.caught += 1;
      state.combo = Math.min(state.combo + 1, COMBO_MAX);
      state.popups.push({
        text: `+${gained} ${tile.syllable}!`,
        x: tile.x + TILE.width / 2,
        y: tile.y,
        life: 0.9,
        big: false,
      });
      if (state.caught >= WORDS[state.wordIndex].parts.length) {
        completeWord(state);
        return EVENT_CORRECT | EVENT_WORD;
      }
      return EVENT_CORRECT;
    }
    state.lives -= 1;
    state.combo = 1;
    state.storm = Math.min(100, state.storm + STORM_WRONG_CATCH);
    state.shake = 0.35;
    state.flash = 0.3;
    state.popups.push({
      text: `WRONG! ${tile.syllable} does not fit`,
      x: tile.x + TILE.width / 2,
      y: tile.y,
      life: 1.1,
      big: false,
    });
    if (state.lives <= 0) {
      state.over = true;
      state.overReason = 'The wrong syllables wore you down.';
      return EVENT_WRONG | EVENT_OVER;
    }
    return EVENT_WRONG;
  }

  /**
   * One fixed step. `move` is -1, 0 or 1; `demo` runs the ambient title
   * scene (tiles fall, nothing is scored, the storm never rises). Returns an
   * event bitmask.
   */
  function step(dt, move, demo) {
    const state = world.state;
    if (state.over) return 0;
    let events = 0;
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    if (state.wordFlash > 0) state.wordFlash = Math.max(0, state.wordFlash - dt);
    for (const popup of state.popups) popup.life -= dt;
    state.popups = state.popups.filter((p) => p.life > 0);

    // The catcher slides; the mouse sets its target directly (see input.js).
    state.catcherX += move * CATCHER.speed * dt;
    state.catcherX = Math.max(0, Math.min(WIDTH - CATCHER.width, state.catcherX));

    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnTile();
      const interval = Math.max(SPAWN_BASE - SPAWN_PER_LEVEL * (state.level - 1), SPAWN_MIN);
      world.spawnTimer = interval * random.range(0.8, 1.2);
    }

    if (!demo) state.storm = Math.min(100, state.storm + STORM_PASSIVE * dt);
    const needed = nextSyllable(state);
    for (const tile of state.tiles) {
      tile.y += tile.speed * dt;
      tile.wobble += dt * 2;
      tile.x += Math.sin(tile.wobble) * 12 * dt;
      const inCatcherBand = tile.y + TILE.height >= CATCHER.y
        && tile.y <= CATCHER.y + CATCHER.height;
      // The catch is the pocket, not the rim: the tile's centre must land
      // within POCKET of the pocket's centre, or it splashes past.
      const tileCx = tile.x + TILE.width / 2;
      const catcherCx = state.catcherX + CATCHER.width / 2;
      const inPocket = Math.abs(tileCx - catcherCx) < POCKET;
      if (inCatcherBand && inPocket) {
        tile.caught = true;
        if (!demo) events |= catchTile(state, tile);
      } else if (tile.y > GROUND_Y + 4) {
        tile.missed = true;
        if (!demo && tile.syllable === needed) {
          state.storm = Math.min(100, state.storm + STORM_MISSED_NEEDED);
        }
      }
    }
    state.tiles = state.tiles.filter((t) => !t.caught && !t.missed);

    if (!demo && !state.over && state.storm >= 100) {
      state.over = true;
      state.overReason = 'The storm flooded the town.';
      events |= EVENT_OVER;
    }
    return events;
  }

  reset();
  return {
    get state() { return world.state; },
    reset, step, pickWord,
  };
}

export { STEP };
