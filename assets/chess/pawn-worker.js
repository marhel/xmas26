// Pawn model and weights from d3xvn/pawn, browser port from alumbo/pawn-web (6bda2d5).
importScripts('pawn-model.js');

async function fetchModelFile(name) {
  const response = await fetch(name);
  if (!response.ok) throw new Error(`Kunde inte ladda ${name}`);
  return response;
}

const model = Promise.all([
  fetchModelFile('pawn-1m.safetensors').then(response => response.arrayBuffer()),
  fetchModelFile('pawn-1m.json').then(response => response.json()),
]).then(([weights, config]) => globalThis.createPawn(weights, config));

model.then(() => postMessage({ type: 'ready' }), () => postMessage({ type: 'error' }));

let cachedFen;
let cachedOutput;

function evaluate(pawn, fen) {
  if (fen !== cachedFen) {
    cachedOutput = pawn.evaluate(fen);
    cachedFen = fen;
  }
  return cachedOutput;
}

self.onmessage = async ({ data: { fen, before, moves } }) => {
  try {
    const pawn = await model;
    if (!moves) {
      const { value, flip } = evaluate(pawn, fen);
      postMessage({ type: 'evaluation', fen, confidence: flip ? value : 1 - value });
      return;
    }

    const previousConfidence = 1 - evaluate(pawn, before).value;
    const { policy, value, flip } = evaluate(pawn, fen);
    const fresh = value > .6 ? moves.filter(move => !move.repeats) : [];
    const candidates = fresh.length ? fresh : moves;
    let bestMove;
    let bestScore = -Infinity;
    for (const move of candidates) {
      const score = policy[pawn.uciToIdx(move.uci, flip)];
      if (score > bestScore) {
        bestScore = score;
        bestMove = move.uci;
      }
    }
    if (!bestMove) throw new Error('Modellen kunde inte välja ett drag');
    postMessage({ type: 'move', uci: bestMove, confidence: value, confidenceChange: value - previousConfidence });
  } catch {
    postMessage({ type: 'error' });
  }
};
