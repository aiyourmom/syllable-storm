// The screenshot scenes behind ?shot=start|play|word|end. Each one plays the
// real rules forward from a fresh world for a fixed time, steered by a simple
// autopilot (chase the lowest tile that carries the next syllable), so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. The word scene stops the moment a word is finished, so its
// "WORD COMPLETE!" banner is in the picture; the end scene never moves, so
// the storm floods the town as it would for a player who froze.
import { CATCHER, POCKET, STEP, TILE, WIDTH } from './config.js';
import { EVENT_OVER, EVENT_WORD, nextSyllable } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 40;
const END_LIMIT_SECONDS = 600;
const SAMPLE = STEP;

/** Which way the catcher should slide to meet the lowest needed tile. A wrong
 * tile about to drop into the net is dodged at full speed first — a pilot
 * that only chases walks straight into decoys and dies on its third mistake,
 * which is exactly what the first playtest showed. `chaseScale` slows the
 * chase (a sluggish player), never the dodge. */
export function autopilotDirection(state, chaseScale = 1) {
  const needed = nextSyllable(state);
  const centre = state.catcherX + CATCHER.width / 2;
  // Dodge: the lowest wrong tile already close above the net that would land
  // in the pocket (its centre within POCKET + a margin of the pocket's).
  let danger = null;
  for (const tile of state.tiles) {
    if (tile.syllable === needed) continue;
    const nearBand = tile.y + TILE.height >= CATCHER.y - 130 && tile.y <= CATCHER.y + CATCHER.height;
    const threatens = Math.abs(tile.x + TILE.width / 2 - centre) < POCKET + 35;
    if (nearBand && threatens && (danger === null || tile.y > danger.y)) danger = tile;
  }
  if (danger !== null) {
    const tileCentre = danger.x + 44;
    return centre <= tileCentre ? -1 : 1;
  }
  let tile = null;
  for (const candidate of state.tiles) {
    if (candidate.syllable !== needed) continue;
    if (tile === null || candidate.y > tile.y) tile = candidate;
  }
  const target = tile === null ? WIDTH / 2 : tile.x + 44;
  if (target > centre + 10) return chaseScale;
  if (target < centre - 10) return -chaseScale;
  return 0;
}

/**
 * Set `world` to the named scene (start, play, word or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'word' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / SAMPLE; index += 1) {
      world.step(SAMPLE, autopilotDirection(world.state, 0.5), true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'word') {
    let finished = false;
    for (let index = 0; index < END_LIMIT_SECONDS / SAMPLE; index += 1) {
      const events = world.step(SAMPLE, autopilotDirection(world.state), false);
      if (events & EVENT_WORD) {
        finished = true;
        break;
      }
      if (events & EVENT_OVER) break;
    }
    if (world.state.over) return { screen: SCREEN_OVER, best: world.state.score };
    if (finished) {
      for (let index = 0; index < 0.5 / SAMPLE; index += 1) world.step(SAMPLE, 0, false);
    }
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    // Play well for a while first, so the frame shows a real game that was
    // lost — a score, words finished — then freeze and let the storm flood.
    for (let index = 0; index < 20 / SAMPLE; index += 1) {
      if (world.step(SAMPLE, autopilotDirection(world.state), false) & EVENT_OVER) break;
    }
    for (let index = 0; index < END_LIMIT_SECONDS / SAMPLE; index += 1) {
      if (world.step(SAMPLE, 0, false) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // Play: a sluggish pilot, so the frame shows a real mid-game — a word half
  // spelled, a combo building, a storm meter half full, a wrong catch behind.
  for (let index = 0; index < PLAY_SECONDS / SAMPLE; index += 1) {
    if (world.step(SAMPLE, autopilotDirection(world.state, 0.55), false) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0 || world.state.storm >= 100;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
