import { Chess } from './chess.mjs';

const asMove = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });

function isMate(fen, move) {
  const game = new Chess(fen);
  try {
    game.move(asMove(move));
  } catch {
    return false;
  }
  return game.isCheckmate();
}

export function createPuzzle({ fen, solution }) {
  const game = new Chess(fen);
  let ply = 0;
  return {
    hint() {
      return solution[ply].slice(0, 2);
    },
    play(move) {
      const last = ply === solution.length - 1;
      if (last && (move === solution[ply] || isMate(game.fen(), move))) return { result: 'solved' };
      if (move !== solution[ply]) return { result: 'wrong' };
      const reply = solution[ply + 1];
      game.move(asMove(move));
      game.move(asMove(reply));
      ply += 2;
      return { result: 'correct', reply };
    },
  };
}

const swedishLetters = { Q: 'D', R: 'T', B: 'L', N: 'S' };

// Rg8+ → Tg8+. Bara versaler byts, så filer (a–h) och rockad påverkas inte.
export function swedishSan(san) {
  return san.replace(/[QRBN]/g, letter => swedishLetters[letter]);
}
