// SUMWORD keyboard input. One job: turn key presses into game actions.
// Type a letter to pick that tile from the rack, Backspace to remove the last
// letter, Enter to submit, Escape to clear the word. Mouse input lives in ui.js.

export function mountInput(game) {
  document.addEventListener('keydown', (event) => {
    const state = game.state;
    if (state.screen === 'howto' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      game.startGame();
      return;
    }
    if (state.screen === 'roundEnd' && event.key === 'Enter') {
      event.preventDefault();
      game.nextRound();
      return;
    }
    if (state.screen === 'final' && event.key === 'Enter') {
      event.preventDefault();
      game.playAgain();
      return;
    }
    if (state.screen !== 'play') return;
    if (event.key === 'Enter') {
      event.preventDefault();
      game.submit();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      game.unpickLast();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      game.clearBuilt();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      const letter = event.key.toUpperCase();
      const index = state.rack.findIndex((tile) => !tile.used && tile.letter === letter);
      if (index !== -1) game.pickTile(index);
    }
  });
}
