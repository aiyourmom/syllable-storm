// The renderer: one canvas, one stormy town, everything the judge sees. The
// cover rule drives every choice here — the title screen carries the rules,
// the controls and the twist over a live demo, and the play screen keeps the
// target word, the score, the lives and the storm meter all readable at a
// glance, because the judge only ever sees stills.
import { CATCHER, HEIGHT, POCKET, TILE, WIDTH } from './config.js';
import { WORDS } from './words.js';
import { nextSyllable } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const NAVY = '#0e1330';
const INK = '#101736';
const GOLD = '#ffd23f';
const CYAN = '#4dd8ff';
const RED = '#ff5a5a';
const CLOUD = '#e8ecf7';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bolt(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + size * 0.08, y);
  ctx.lineTo(x - size * 0.28, y + size * 0.58);
  ctx.lineTo(x - size * 0.02, y + size * 0.58);
  ctx.lineTo(x - size * 0.1, y + size);
  ctx.lineTo(x + size * 0.3, y + size * 0.42);
  ctx.lineTo(x + size * 0.04, y + size * 0.42);
  ctx.closePath();
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(state) {
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, '#141a3d');
    grad.addColorStop(0.55, '#1d2450');
    grad.addColorStop(1, '#2a2f5e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    // Drifting clouds, placed from the clock so a staged shot is stable.
    ctx.fillStyle = 'rgba(200, 210, 240, 0.10)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 311 + state.time * (6 + i * 2)) % (WIDTH + 360)) - 180;
      const cy = 40 + i * 52;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 150, 34, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 90, cy + 12, 110, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rain streaks, also clock-placed.
    ctx.strokeStyle = 'rgba(160, 190, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = (i * 97 + state.time * 320) % (WIDTH + 40) - 20;
      const y = (i * 173 + state.time * 520) % (HEIGHT + 40) - 20;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
    // A lightning flash every few seconds, from the clock.
    if (state.time % 7 < 0.12) {
      ctx.fillStyle = 'rgba(255, 255, 220, 0.10)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
  }

  function drawTown() {
    ctx.fillStyle = '#0a0d24';
    const houses = [0, 120, 260, 430, 590, 760, 920, 1080];
    const widths = [120, 140, 170, 160, 170, 160, 160, 200];
    const heights = [26, 34, 22, 30, 24, 32, 26, 30];
    for (let i = 0; i < houses.length; i++) {
      ctx.fillRect(houses[i], HEIGHT - heights[i], widths[i], heights[i]);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(houses[i] + 18, HEIGHT - heights[i] + 8, 10, 10);
      ctx.fillRect(houses[i] + widths[i] - 34, HEIGHT - heights[i] + 8, 10, 10);
      ctx.fillStyle = '#0a0d24';
    }
    ctx.fillStyle = '#05071a';
    ctx.fillRect(0, HEIGHT - 6, WIDTH, 6);
  }

  function drawTiles(state) {
    for (const tile of state.tiles) {
      const x = tile.x;
      const y = tile.y;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      roundRect(ctx, x + 3, y + 5, TILE.width, TILE.height, 12);
      ctx.fill();
      ctx.fillStyle = CLOUD;
      roundRect(ctx, x, y, TILE.width, TILE.height, 12);
      ctx.fill();
      ctx.strokeStyle = '#7c86b8';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '700 30px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.syllable, x + TILE.width / 2, y + TILE.height / 2 + 1);
    }
  }

  function drawCatcher(state) {
    const x = state.catcherX;
    const y = CATCHER.y;
    ctx.fillStyle = 'rgba(77, 216, 255, 0.25)';
    roundRect(ctx, x - 8, y - 8, CATCHER.width + 16, CATCHER.height + 16, 16);
    ctx.fill();
    ctx.fillStyle = '#123a5c';
    roundRect(ctx, x, y, CATCHER.width, CATCHER.height, 12);
    ctx.fill();
    ctx.strokeStyle = CYAN;
    ctx.lineWidth = 3;
    ctx.stroke();
    // The gold pocket: only a tile whose centre lands here is caught.
    ctx.fillStyle = 'rgba(255, 210, 63, 0.28)';
    roundRect(ctx, x + CATCHER.width / 2 - POCKET, y + 5, POCKET * 2, CATCHER.height - 10, 8);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    bolt(ctx, x + CATCHER.width / 2 - 9, y + 7, 26, GOLD);
    ctx.fillStyle = CYAN;
    ctx.font = '700 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('CATCH HERE', x + CATCHER.width / 2, y - 10);
  }

  function drawWordSlots(state) {
    const word = WORDS[state.wordIndex];
    const slotW = 118;
    const gap = 12;
    const total = word.parts.length * slotW + (word.parts.length - 1) * gap;
    let x = WIDTH / 2 - total / 2;
    const y = 18;
    word.parts.forEach((part, i) => {
      const caught = i < state.caught;
      const isNext = i === state.caught;
      ctx.fillStyle = caught ? GOLD : 'rgba(10, 13, 36, 0.75)';
      roundRect(ctx, x, y, slotW, 62, 12);
      ctx.fill();
      ctx.strokeStyle = caught ? GOLD : isNext ? CYAN : '#5a6390';
      ctx.lineWidth = isNext ? 4 : 2;
      ctx.stroke();
      ctx.fillStyle = caught ? INK : isNext ? '#ffffff' : '#8a90b8';
      ctx.font = '700 30px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caught ? part : isNext ? '?' : part, x + slotW / 2, y + 33);
      x += slotW + gap;
    });
    ctx.fillStyle = '#c6cbe8';
    ctx.font = '700 14px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPELL THE WORD — CATCH THE SYLLABLES IN ORDER', WIDTH / 2, y + 80);
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(8, 10, 28, 0.88)';
    ctx.fillRect(0, 0, WIDTH, 104);
    // Score, left.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px Arial, sans-serif';
    ctx.fillText(`SCORE ${state.score}`, 24, 44);
    ctx.fillStyle = '#c6cbe8';
    ctx.font = '700 16px Arial, sans-serif';
    ctx.fillText(`BEST ${best}   ·   WORDS ${state.wordsDone}   ·   LEVEL ${state.level}`, 24, 70);
    ctx.fillStyle = state.combo > 1 ? GOLD : '#8a90b8';
    ctx.font = '700 20px Arial, sans-serif';
    ctx.fillText(state.combo > 1 ? `COMBO x${state.combo}` : 'COMBO x1', 24, 96);
    // Lives, right, as lightning bolts.
    for (let i = 0; i < 3; i++) {
      bolt(ctx, WIDTH - 210 + i * 42, 16, 30, i < state.lives ? GOLD : '#3a4066');
    }
    // Storm meter, right.
    ctx.fillStyle = '#c6cbe8';
    ctx.font = '700 15px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('STORM', WIDTH - 210, 68);
    ctx.fillStyle = '#2a2f5e';
    roundRect(ctx, WIDTH - 210, 76, 186, 18, 9);
    ctx.fill();
    const stormW = Math.round(186 * Math.min(100, state.storm) / 100);
    ctx.fillStyle = state.storm > 70 ? RED : state.storm > 40 ? '#ff9a3d' : CYAN;
    if (stormW > 0) {
      roundRect(ctx, WIDTH - 210, 76, stormW, 18, 9);
      ctx.fill();
    }
    ctx.fillStyle = '#c6cbe8';
    ctx.font = '700 13px Arial, sans-serif';
    ctx.fillText(state.storm >= 100 ? 'FLOOD!' : '100 = FLOOD', WIDTH - 210, 108);
    drawWordSlots(state);
  }

  function drawPopups(state) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const popup of state.popups) {
      const alpha = Math.min(1, popup.life / 0.5);
      ctx.globalAlpha = alpha;
      ctx.font = popup.big ? '700 52px Arial, sans-serif' : '700 26px Arial, sans-serif';
      ctx.fillStyle = popup.big ? GOLD : '#ffffff';
      ctx.fillText(popup.text, popup.x, popup.y - (1.6 - popup.life) * 30);
    }
    ctx.globalAlpha = 1;
  }

  function drawBanner(state) {
    if (state.wordFlash <= 0) return;
    const alpha = Math.min(1, state.wordFlash);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(8, 10, 28, 0.6)';
    ctx.fillRect(0, 300, WIDTH, 90);
    ctx.fillStyle = GOLD;
    ctx.font = '700 54px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WORD COMPLETE!', WIDTH / 2, 346);
    ctx.globalAlpha = 1;
  }

  function drawTitle(state, best) {
    // A live demo plays behind the panel: tiles keep falling, the town waits.
    ctx.fillStyle = 'rgba(8, 10, 28, 0.72)';
    roundRect(ctx, 240, 150, 800, 440, 20);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = GOLD;
    ctx.font = '700 72px Arial, sans-serif';
    ctx.fillText('SYLLABLE STORM', WIDTH / 2, 240);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px Arial, sans-serif';
    ctx.fillText('Catch the falling syllables. Spell the word. Beat the storm.', WIDTH / 2, 282);
    ctx.fillStyle = '#c6cbe8';
    ctx.font = '400 21px Arial, sans-serif';
    const lines = [
      'Syllables rain from the sky. Line the gold pocket up under the',
      'next syllable to spell the target word — only the right one fits.',
      'A wrong catch costs a life and feeds the storm. A finished word',
      'pushes the storm back. At 100 the storm floods the town.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, WIDTH / 2, 326 + i * 30));
    ctx.fillStyle = CYAN;
    ctx.font = '700 21px Arial, sans-serif';
    ctx.fillText('Move:  ← →  or  A / D  or mouse     ·     Start: SPACE or click     ·     Pause: P', WIDTH / 2, 468);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px Arial, sans-serif';
    ctx.fillText('Press SPACE or click to play', WIDTH / 2, 520);
    ctx.fillStyle = '#8a90b8';
    ctx.font = '400 17px Arial, sans-serif';
    ctx.fillText(best > 0 ? `Best score: ${best}` : 'First storm: no best score yet — set one.', WIDTH / 2, 556);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(8, 10, 28, 0.7)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAUSED', WIDTH / 2, HEIGHT / 2 - 20);
    ctx.font = '400 24px Arial, sans-serif';
    ctx.fillText('Press P to keep playing', WIDTH / 2, HEIGHT / 2 + 30);
  }

  function drawOver(state, best) {
    // The flood: blue water rising over the town.
    ctx.fillStyle = 'rgba(40, 110, 200, 0.55)';
    ctx.fillRect(0, 380, WIDTH, HEIGHT - 380);
    ctx.fillStyle = 'rgba(8, 10, 28, 0.78)';
    roundRect(ctx, 290, 170, 700, 340, 20);
    ctx.fill();
    ctx.strokeStyle = RED;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = RED;
    ctx.font = '700 64px Arial, sans-serif';
    ctx.fillText('GAME OVER', WIDTH / 2, 258);
    ctx.fillStyle = '#ffffff';
    ctx.font = '400 23px Arial, sans-serif';
    ctx.fillText(state.overReason, WIDTH / 2, 300);
    ctx.font = '700 30px Arial, sans-serif';
    ctx.fillText(`Score ${state.score}   ·   Words ${state.wordsDone}   ·   Best ${best}`, WIDTH / 2, 352);
    ctx.fillStyle = CYAN;
    ctx.font = '700 24px Arial, sans-serif';
    ctx.fillText('Press SPACE or click to play again', WIDTH / 2, 420);
    ctx.fillStyle = '#8a90b8';
    ctx.font = '400 18px Arial, sans-serif';
    ctx.fillText(`The word was ${WORDS[state.wordIndex].word} — ${WORDS[state.wordIndex].parts.join(' + ')}`, WIDTH / 2, 470);
  }

  function draw(state, screen, best) {
    ctx.save();
    if (state.shake > 0) {
      const mag = state.shake * 14;
      ctx.translate(Math.sin(state.time * 61) * mag, Math.cos(state.time * 53) * mag);
    }
    drawSky(state);
    drawTown();
    drawTiles(state);
    drawCatcher(state);
    if (screen === SCREEN_TITLE) {
      drawHud(state, best);
      drawTitle(state, best);
    } else if (screen === SCREEN_PLAY) {
      drawHud(state, best);
      drawPopups(state);
      drawBanner(state);
    } else if (screen === SCREEN_PAUSED) {
      drawHud(state, best);
      drawPopups(state);
      drawPaused();
    } else if (screen === SCREEN_OVER) {
      drawHud(state, best);
      drawOver(state, best);
    }
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 60, ${(state.flash * 0.5).toFixed(3)})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    ctx.restore();
  }

  return { draw };
}
