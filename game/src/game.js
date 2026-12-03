// SUMWORD game state and rules. One job: hold the game, enforce the rules, score.
// The UI (ui.js) reads this state and renders it; input (input.js) calls these
// methods. Nothing here touches the DOM, so the rules are easy to test.

import { WORDS } from './words.js';
import { PUZZLES } from './puzzles.js';
import { wordValue } from './values.js';

export const ROUNDS_PER_GAME = 5;
export const ROUND_SECONDS = 90;
export const BASE_POINTS = 100;
export const LENGTH_BONUS_PER_LETTER = 15;

function shuffle(items, random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createGame() {
  const listeners = new Set();
  const state = {
    screen: 'howto', // howto | play | roundEnd | final
    roundIndex: 0,
    puzzles: [],
    puzzle: null,
    rack: [], // { letter, used }
    built: [], // rack indices, in the order picked
    total: 0,
    score: 0,
    streak: 0,
    roundsWon: 0,
    timeLeft: ROUND_SECONDS,
    feedback: { kind: 'info', text: 'Pick letters from the rack to build a word.' },
    roundResult: null, // { word, sum, points, breakdown, gaveUp, timedOut }
    history: [], // { round, word, points } per finished round
    bestWord: null, // { word, points }
    shotMode: false,
  };

  let timerId = null;

  function emit() {
    for (const fn of listeners) fn(state);
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (state.shotMode) return; // screenshots freeze the clock
    timerId = setInterval(() => {
      state.timeLeft -= 1;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        endRound({ timedOut: true });
      }
      emit();
    }, 1000);
  }

  function buildRack(puzzle) {
    return [...puzzle.rack].map((letter) => ({ letter, used: false }));
  }

  function startRound(index) {
    state.roundIndex = index;
    state.puzzle = state.puzzles[index];
    state.rack = buildRack(state.puzzle);
    state.built = [];
    state.total = 0;
    state.timeLeft = ROUND_SECONDS;
    state.roundResult = null;
    state.feedback = {
      kind: 'info',
      text: `Round ${index + 1} of ${ROUNDS_PER_GAME} — build a word worth exactly ${state.puzzle.target}.`,
    };
    state.screen = 'play';
    startTimer();
    emit();
  }

  function refreshTotal() {
    state.total = state.built.reduce(
      (sum, rackIndex) => sum + (state.rack[rackIndex].letter.charCodeAt(0) - 64),
      0,
    );
  }

  function liveFeedback() {
    const target = state.puzzle.target;
    if (state.built.length === 0) {
      state.feedback = { kind: 'info', text: 'Pick letters from the rack to build a word.' };
      return;
    }
    const diff = state.total - target;
    if (diff === 0) {
      state.feedback = {
        kind: 'exact',
        text: `Exactly ${target}! Press Submit (Enter) to lock it in.`,
      };
    } else if (diff < 0) {
      state.feedback = { kind: 'low', text: `${-diff} under the target — keep building.` };
    } else {
      state.feedback = { kind: 'high', text: `${diff} over the target — swap a letter out.` };
    }
  }

  function scoreRound(word, timeLeft) {
    const lengthBonus = Math.max(0, word.length - 3) * LENGTH_BONUS_PER_LETTER;
    const timeBonus = Math.round((50 * timeLeft) / ROUND_SECONDS);
    const multiplier = 1 + 0.25 * state.streak;
    const points = Math.round((BASE_POINTS + lengthBonus + timeBonus) * multiplier);
    return {
      points,
      breakdown: [
        `Base ${BASE_POINTS}`,
        `Length +${lengthBonus}`,
        `Time +${timeBonus}`,
        state.streak > 0 ? `Streak x${multiplier.toFixed(2)}` : 'Streak x1.00',
      ],
    };
  }

  function endRound(outcome) {
    stopTimer();
    const word = state.built.map((i) => state.rack[i].letter).join('');
    let result;
    if (outcome.correct) {
      const scored = scoreRound(word, state.timeLeft);
      state.score += scored.points;
      state.streak += 1;
      state.roundsWon += 1;
      result = {
        word,
        sum: wordValue(word),
        points: scored.points,
        breakdown: scored.breakdown,
        gaveUp: false,
        timedOut: false,
      };
      if (!state.bestWord || scored.points > state.bestWord.points) {
        state.bestWord = { word, points: scored.points };
      }
    } else {
      state.streak = 0;
      result = {
        word: outcome.timedOut ? '' : word,
        sum: outcome.timedOut ? 0 : wordValue(word),
        points: 0,
        breakdown: outcome.timedOut
          ? [`Time ran out — the answer was ${state.puzzle.word}`]
          : [`You gave up — the answer was ${state.puzzle.word}`],
        gaveUp: !outcome.timedOut,
        timedOut: !!outcome.timedOut,
      };
    }
    state.roundResult = result;
    state.history.push({ round: state.roundIndex + 1, word: result.word || state.puzzle.word, points: result.points });
    state.screen = 'roundEnd';
    emit();
  }

  const api = {
    state,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    // Re-render the UI from the current state. Used by screenshot states that
    // set up a fixed scene by writing state directly instead of playing.
    refresh() {
      emit();
    },

    startGame(random = Math.random) {
      state.puzzles = shuffle(PUZZLES, random).slice(0, ROUNDS_PER_GAME);
      state.score = 0;
      state.streak = 0;
      state.roundsWon = 0;
      state.history = [];
      state.bestWord = null;
      startRound(0);
    },

    showHowTo() {
      stopTimer();
      state.screen = 'howto';
      emit();
    },

    pickTile(rackIndex) {
      if (state.screen !== 'play') return;
      const tile = state.rack[rackIndex];
      if (!tile || tile.used) return;
      tile.used = true;
      state.built.push(rackIndex);
      refreshTotal();
      liveFeedback();
      emit();
    },

    unpickLast() {
      if (state.screen !== 'play' || state.built.length === 0) return;
      const rackIndex = state.built.pop();
      state.rack[rackIndex].used = false;
      refreshTotal();
      liveFeedback();
      emit();
    },

    clearBuilt() {
      if (state.screen !== 'play') return;
      for (const i of state.built) state.rack[i].used = false;
      state.built = [];
      refreshTotal();
      liveFeedback();
      emit();
    },

    shuffleRack() {
      if (state.screen !== 'play') return;
      // Reorder only the unused tiles; the built word keeps its letters.
      const unused = state.rack.map((t, i) => ({ t, i })).filter(({ t }) => !t.used);
      const letters = shuffle(unused.map(({ t }) => t.letter), Math.random);
      unused.forEach(({ i }, k) => {
        state.rack[i].letter = letters[k];
      });
      emit();
    },

    submit() {
      if (state.screen !== 'play') return;
      if (state.built.length === 0) {
        state.feedback = { kind: 'info', text: 'Build a word first — pick letters from the rack.' };
        emit();
        return;
      }
      const word = state.built.map((i) => state.rack[i].letter).join('');
      if (!WORDS.has(word)) {
        state.feedback = {
          kind: 'notword',
          text: `"${word}" is not in the word list. Backspace to change it.`,
        };
        emit();
        return;
      }
      const sum = wordValue(word);
      const target = state.puzzle.target;
      if (sum < target) {
        state.feedback = {
          kind: 'low',
          text: `"${word}" = ${sum} — ${target - sum} under the target. Add or swap letters.`,
        };
        emit();
        return;
      }
      if (sum > target) {
        state.feedback = {
          kind: 'high',
          text: `"${word}" = ${sum} — ${sum - target} over the target. Swap a letter out.`,
        };
        emit();
        return;
      }
      endRound({ correct: true });
    },

    giveUp() {
      if (state.screen !== 'play') return;
      endRound({ correct: false });
    },

    nextRound() {
      if (state.screen !== 'roundEnd') return;
      if (state.roundIndex + 1 < ROUNDS_PER_GAME) startRound(state.roundIndex + 1);
      else {
        state.screen = 'final';
        emit();
      }
    },

    playAgain() {
      api.startGame();
    },
  };
  return api;
}
