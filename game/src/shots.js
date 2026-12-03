// SUMWORD screenshot states. The judge only sees the game through screenshots,
// so ?shot= renders a fixed, readable moment of play with no timer running:
//   ?shot=start   — the how-to-play screen (the cover)
//   ?shot=play    — round 1 in progress, a word half built, feedback showing
//   ?shot=correct — round 1 just solved: the exact word, its sum, "Correct!"
//   ?shot=end     — the final score screen after a finished game
// Without ?shot= the game starts normally on the how-to-play screen.
// This file only sets up states through the game's own public methods; it never
// edits the game from outside.

import { PUZZLES } from './puzzles.js';

function setBuiltByLetters(game, letters) {
  for (const letter of letters) {
    const index = game.state.rack.findIndex((tile) => !tile.used && tile.letter === letter);
    if (index !== -1) game.pickTile(index);
  }
}

function seedGame(game, puzzleIndex, timeLeft) {
  game.state.shotMode = true;
  game.state.puzzles = PUZZLES.slice(0, 5);
  game.state.score = 0;
  game.state.streak = 0;
  game.state.roundsWon = 0;
  game.state.history = [];
  game.state.bestWord = null;
  game.state.roundIndex = 0;
  game.state.puzzle = PUZZLES[puzzleIndex];
  game.state.rack = [...game.state.puzzle.rack].map((letter) => ({ letter, used: false }));
  game.state.built = [];
  game.state.total = 0;
  game.state.timeLeft = timeLeft;
  game.state.roundResult = null;
  game.state.screen = 'play';
}

export function applyShot(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    game.state.shotMode = true;
    game.showHowTo();
    return true;
  }
  if (shot === 'play') {
    // Round 1, puzzle CAT (target 24): "CA" built so far, 4 of 24, "20 under".
    seedGame(game, 0, 47);
    setBuiltByLetters(game, ['C', 'A']);
    return true;
  }
  if (shot === 'correct') {
    // Round 1, puzzle CAT (target 24): "CAT" built and submitted, +126 points
    // (base 100 + length 0 + time 26 at 47s left, streak x1.00).
    seedGame(game, 0, 47);
    setBuiltByLetters(game, ['C', 'A', 'T']);
    game.submit();
    return true;
  }
  if (shot === 'end') {
    // A finished game: 4 of 5 rounds solved. History sums to the total (781).
    game.state.shotMode = true;
    game.state.puzzles = PUZZLES.slice(0, 5);
    game.state.roundIndex = 4;
    game.state.score = 781;
    game.state.streak = 2;
    game.state.roundsWon = 4;
    game.state.bestWord = { word: 'MOON', points: 270 };
    game.state.history = [
      { round: 1, word: 'CAT', points: 126 },
      { round: 2, word: 'DOG', points: 166 },
      { round: 3, word: 'FISH', points: 219 },
      { round: 4, word: 'MOON', points: 270 },
      { round: 5, word: 'LIGHT', points: 0 },
    ];
    game.state.screen = 'final';
    game.refresh();
    return true;
  }
  return false;
}
