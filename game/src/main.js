// SUMWORD boot. One job: create the game, mount the UI and the keyboard input,
// then either show a fixed screenshot state (?shot=) or the how-to-play screen.

import { createGame } from './game.js';
import { mountUi } from './ui.js';
import { mountInput } from './input.js';
import { applyShot } from './shots.js';

const game = createGame();
const root = document.getElementById('app');
mountUi(root, game);
mountInput(game);

// A ?shot= URL renders one fixed moment for screenshots; otherwise the game
// opens on the how-to-play screen and the player presses Play.
if (!applyShot(game)) {
  game.showHowTo();
}
