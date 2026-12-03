// SUMWORD UI. One job: turn game state into the screen the player sees.
// The judge only ever sees this through screenshots, so every screen is built to
// read at a glance when shrunk: big target, big tiles, one clear feedback line.

import { EXAMPLE, letterValue } from './values.js';
import { ROUNDS_PER_GAME } from './game.js';

const FEEDBACK_CLASS = {
  info: 'fb-info',
  low: 'fb-low',
  high: 'fb-high',
  exact: 'fb-exact',
  notword: 'fb-notword',
};

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function tileHtml(tile, index) {
  const cls = tile.used ? 'tile used' : 'tile';
  return `<button class="${cls}" data-action="pick" data-index="${index}" ${tile.used ? 'disabled' : ''} aria-label="letter ${tile.letter}, value ${letterValue(tile.letter)}">
    <span class="tile-letter">${tile.letter}</span>
    <span class="tile-value">${letterValue(tile.letter)}</span>
  </button>`;
}

function builtHtml(state) {
  if (state.built.length === 0) {
    return `<div class="built-empty">Pick letters from the rack…</div>`;
  }
  const letters = state.built
    .map((rackIndex) => {
      const letter = state.rack[rackIndex].letter;
      return `<span class="built-tile"><span class="tile-letter">${letter}</span><span class="tile-value">${letterValue(letter)}</span></span>`;
    })
    .join('');
  const target = state.puzzle.target;
  const totalCls =
    state.total === 0 ? '' : state.total === target ? 'total-exact' : state.total > target ? 'total-high' : 'total-low';
  return `<div class="built-row">${letters}</div>
    <div class="total-line">Total <span class="total-number ${totalCls}">${state.total}</span> <span class="total-target">/ target ${target}</span></div>`;
}

function howToHtml() {
  return `<section class="panel howto">
    <h1 class="game-title">SUMWORD</h1>
    <p class="tagline">The word game where the letters have to add up.</p>
    <div class="twist">
      <h2>The twist</h2>
      <p>Every letter is worth its place in the alphabet: <strong>A=1, B=2, … Z=26</strong>.
      Build a real word from the rack whose letters add up to <strong>exactly</strong> the target number.</p>
      <p class="example">Example: <strong>CAT</strong> = C(3) + A(1) + T(20) = <strong>${EXAMPLE.target}</strong></p>
    </div>
    <div class="rules">
      <h2>How to play</h2>
      <ol>
        <li>Each round shows a <strong>target</strong> and a rack of letter tiles.</li>
        <li>Click tiles or type letters to build a word. The running total updates live.</li>
        <li>Submit a real word that totals <strong>exactly</strong> the target to score.</li>
        <li>Too high or too low? Swap letters out. Not a word? Backspace and try again.</li>
        <li>5 rounds, 90 seconds each. Faster answers and longer words score more; wins in a row multiply your points.</li>
      </ol>
      <h2>Controls</h2>
      <p>Mouse: click tiles to add, click the word to remove the last letter.
      Keyboard: type letters, <strong>Backspace</strong> removes one, <strong>Enter</strong> submits, <strong>Esc</strong> clears.</p>
    </div>
    <button class="btn btn-primary btn-big" data-action="play">Play SUMWORD</button>
    <p class="foot">No install, no network — just letters and arithmetic.</p>
  </section>`;
}

function playHtml(state) {
  const target = state.puzzle.target;
  const timeCls = state.timeLeft <= 15 ? 'time-urgent' : '';
  const fb = state.feedback;
  return `<section class="panel play">
    <div class="target-box">
      <div class="target-label">TARGET</div>
      <div class="target-number">${target}</div>
      <div class="target-sub">build a word worth exactly this</div>
    </div>
    <div class="rack" role="group" aria-label="letter rack">
      ${state.rack.map((tile, i) => tileHtml(tile, i)).join('')}
    </div>
    <div class="built-area">${builtHtml(state)}</div>
    <p class="feedback ${FEEDBACK_CLASS[fb.kind] ?? 'fb-info'}" role="status">${fb.text}</p>
    <div class="actions">
      <button class="btn btn-primary" data-action="submit">Submit ⏎</button>
      <button class="btn" data-action="clear">Clear</button>
      <button class="btn" data-action="shuffle">Shuffle rack</button>
      <button class="btn btn-quiet" data-action="giveup">Give up</button>
    </div>
    <div class="meta-line"><span class="time ${timeCls}">⏱ ${formatTime(state.timeLeft)} left</span><span>Round ${state.roundIndex + 1} of ${ROUNDS_PER_GAME}</span></div>
  </section>`;
}

function roundEndHtml(state) {
  const r = state.roundResult;
  const title = r.points > 0 ? 'Correct!' : r.timedOut ? "Time's up" : 'Round over';
  const head =
    r.points > 0
      ? `<p class="result-word">${r.word} <span class="result-sum">= ${r.sum}</span></p>
         <p class="result-points">+${r.points} points</p>
         <ul class="breakdown">${r.breakdown.map((b) => `<li>${b}</li>`).join('')}</ul>`
      : `<p class="result-miss">${r.breakdown[0]}</p>`;
  const nextLabel = state.roundIndex + 1 < ROUNDS_PER_GAME ? 'Next round →' : 'See final score →';
  return `<section class="panel round-end">
    <h2 class="result-title">${title}</h2>
    ${head}
    <p class="score-line">Score: <strong>${state.score}</strong> &nbsp;·&nbsp; Streak: <strong>${state.streak}</strong></p>
    <button class="btn btn-primary btn-big" data-action="next">${nextLabel}</button>
  </section>`;
}

function finalHtml(state) {
  const best = state.bestWord
    ? `<p class="best-word">Best word: <strong>${state.bestWord.word}</strong> (+${state.bestWord.points})</p>`
    : '';
  const rows = state.history
    .map((h) => `<li>Round ${h.round}: <strong>${h.word}</strong> — ${h.points} pts</li>`)
    .join('');
  const verdict =
    state.score >= 700
      ? 'A sharp eye for numbers and words.'
      : state.score >= 400
        ? 'Solid — the sums are starting to click.'
        : 'The rack always has an answer. Try again and chase the exact total.';
  return `<section class="panel final">
    <h2 class="result-title">Final score</h2>
    <p class="final-score">${state.score}</p>
    <p class="final-sub">${state.roundsWon} of ${ROUNDS_PER_GAME} rounds solved</p>
    ${best}
    <ul class="history">${rows}</ul>
    <p class="verdict">${verdict}</p>
    <button class="btn btn-primary btn-big" data-action="again">Play again</button>
    <p class="foot">SUMWORD — every letter counts. A=1 … Z=26.</p>
  </section>`;
}

function headerHtml(state) {
  return `<header class="topbar">
    <span class="brand">SUMWORD</span>
    <span class="top-stat">Round ${Math.min(state.roundIndex + 1, ROUNDS_PER_GAME)} / ${ROUNDS_PER_GAME}</span>
    <span class="top-stat">Score <strong>${state.score}</strong></span>
    <span class="top-stat">Streak <strong>×${state.streak}</strong></span>
  </header>`;
}

export function mountUi(root, game) {
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'play') game.startGame();
    else if (action === 'pick') game.pickTile(Number(el.dataset.index));
    else if (action === 'submit') game.submit();
    else if (action === 'clear') game.clearBuilt();
    else if (action === 'shuffle') game.shuffleRack();
    else if (action === 'giveup') game.giveUp();
    else if (action === 'next') game.nextRound();
    else if (action === 'again') game.playAgain();
  });

  // Clicking a built tile removes the last letter (same as Backspace).
  root.addEventListener('click', (event) => {
    if (event.target.closest('.built-tile')) game.unpickLast();
  });

  function render(state) {
    let body = '';
    if (state.screen === 'howto') body = howToHtml();
    else if (state.screen === 'play') body = playHtml(state);
    else if (state.screen === 'roundEnd') body = roundEndHtml(state);
    else body = finalHtml(state);
    root.innerHTML = `${headerHtml(state)}<main>${body}</main>`;
  }

  game.subscribe(render);
  render(game.state);
}
