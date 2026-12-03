// SUMWORD letter values: a letter is worth its place in the alphabet.
// A=1, B=2, ... Z=26. The word you build must add up to exactly the target.

export function letterValue(letter) {
  return letter.charCodeAt(0) - 64;
}

export function wordValue(word) {
  let sum = 0;
  for (const ch of word) sum += letterValue(ch);
  return sum;
}

// Worked example used on the how-to-play screen: CAT = 3 + 1 + 20 = 24.
export const EXAMPLE = { word: 'CAT', target: 24, parts: ['C=3', 'A=1', 'T=20'] };
