import { Chess, SQUARES } from './chess.mjs';
import { createVoice } from './replies.mjs';
import { readScore, recordResult, removeResult, formatScore, scoreKey, legacyScoreKey } from './score.mjs';
import './back.mjs';

const board = document.querySelector('#board');
const status = document.querySelector('#status');
const promotion = document.querySelector('#promotion');
const restart = document.querySelector('#restart');
const undo = document.querySelector('#undo');
const retry = document.querySelector('#retry');
const confidence = document.querySelector('#confidence');
const confidenceNumber = document.querySelector('#confidence-number');
const speech = document.querySelector('#speech');
const overlay = document.querySelector('#overlay');
const scoreLine = document.querySelector('#score');
const options = new URLSearchParams(location.search);
const opponent = options.get('mot') || 'Datorn';
const player = options.get('spelare') || 'Farfar';
const isGreger = opponent === 'Greger';
const pieceTheme = options.get('pjaser');
const christmasPieces = pieceTheme === 'jul' || (pieceTheme === null && isGreger);
const storageKey = `${location.pathname}:${opponent}`;
const sKey = scoreKey(opponent, player);

const currentScore = () => readScore(localStorage, sKey, legacyScoreKey(opponent));

function updateScoreLine() {
  const score = currentScore();
  const total = score.w + score.b + score.d;
  scoreLine.hidden = total === 0;
  if (total > 0) scoreLine.textContent = `Ställning: ${formatScore(score, player, opponent)}`;
}

function resultOf() {
  if (game.isCheckmate()) return game.turn() === 'b' ? '1-0' : '0-1';
  return '1/2-1/2';
}
const glyphs = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const names = { p: 'bonde', n: 'springare', b: 'löpare', r: 'torn', q: 'dam', k: 'kung' };
const julNames = { p: 'gran', n: 'ren', b: 'snögubbe', r: 'paket', q: 'släde', k: 'tomte' };
const remarkNames = christmasPieces ? julNames : undefined;

document.title = `${player} mot ${opponent}`;
document.querySelector('#title').textContent = document.title;
document.querySelector('#intro').textContent = `${player} spelar vit. Tryck på en pjäs och sedan på rutan dit du vill flytta.`;
document.querySelector('#speaker').textContent = opponent;
if (isGreger) document.querySelector('#confidence-help').textContent = 'Gregers egen uppskattning av vinstchansen.';

const game = new Chess();
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) game.loadPgn(saved);
} catch {
  game.reset();
}

let lastMove = game.history({ verbose: true }).at(-1);
let selected = null;
let promotionMoves = [];
let worker;
let engineState = 'loading';
let replyTimer;
let overlayTimer;
let plannedSquare = null;

function speak(text) {
  speech.textContent = text ? `”${text}”` : '';
}

function showOverlay(text) {
  clearTimeout(overlayTimer);
  overlay.textContent = `”${text}”`;
  overlay.hidden = false;
}

function hideOverlay() {
  clearTimeout(overlayTimer);
  overlay.hidden = true;
}

function showConfidence(value, label) {
  confidence.hidden = value == null;
  confidence.value = Math.round((value ?? 0) * 100);
  confidenceNumber.textContent = label ?? (value == null ? '–' : `${confidence.value} %`);
}

function showEstimate(value) {
  showConfidence(isGreger ? 1 - .7 * (1 - value) : value);
}

let voice = createVoice();
speak(lastMove ? voice.remark('resumed') : voice.welcome(currentScore()));
updateScoreLine();

function saveGame() {
  try {
    localStorage.setItem(storageKey, game.pgn());
  } catch {
    // Partiet går att spela även om webbläsaren spärrar lokal lagring.
  }
}

function addCoordinate(button, text, kind) {
  const coordinate = document.createElement('span');
  coordinate.className = `coord ${kind}`;
  coordinate.textContent = text;
  coordinate.setAttribute('aria-hidden', 'true');
  button.append(coordinate);
}

const squares = SQUARES.map((square, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'square';
  button.classList.toggle('dark', (Math.floor(index / 8) + index % 8) % 2 === 1);
  const piece = document.createElement('span');
  piece.className = 'piece';
  piece.setAttribute('aria-hidden', 'true');
  let shape;
  if (christmasPieces) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 64 64');
    shape = document.createElementNS(svgNS, 'use');
    svg.append(shape);
    piece.append(svg);
  }
  button.append(piece);
  if (square[0] === 'a') addCoordinate(button, square[1], 'rank');
  if (square[1] === '1') addCoordinate(button, square[0], 'file');
  button.addEventListener('click', () => selectSquare(square));
  board.append(button);
  return { square, button, piece, shape };
});

function drawReason() {
  if (game.isStalemate()) return 'patt';
  if (game.isThreefoldRepetition()) return 'samma ställning tre gånger';
  if (game.isInsufficientMaterial()) return 'för få pjäser för att göra matt';
  return 'femtio drag utan bondemarsch eller slag';
}

function canUndoAnsweredTurn() {
  return lastMove?.color === 'b' && game.history().length >= 2;
}

function render() {
  const over = game.isGameOver();
  const canPlay = !over && engineState === 'ready' && game.turn() === 'w';
  const targets = selected && canPlay ? game.moves({ square: selected, verbose: true }) : [];
  for (const { square, button, piece, shape } of squares) {
    const occupant = game.get(square);
    if (shape) {
      const source = occupant ? `julpjaser.svg#${occupant.type}` : null;
      if (shape.getAttribute('href') !== source) {
        if (source) shape.setAttribute('href', source);
        else shape.removeAttribute('href');
      }
    } else {
      const glyph = occupant ? glyphs[occupant.type] : '';
      if (piece.textContent !== glyph) piece.textContent = glyph;
    }
    piece.classList.toggle('white', occupant?.color === 'w');
    piece.classList.toggle('black', occupant?.color === 'b');
    button.classList.toggle('selected', square === selected);
    button.classList.toggle('target', targets.some(move => move.to === square));
    button.classList.toggle('last', square === lastMove?.from || square === lastMove?.to);
    button.classList.toggle('planned', square === plannedSquare);
    const label = occupant ? `${occupant.color === 'w' ? 'vit' : 'svart'} ${names[occupant.type]}` : 'tom';
    button.setAttribute('aria-label', `${square}, ${label}`);
    button.setAttribute('aria-pressed', String(square === selected));
    button.setAttribute('aria-disabled', String(!canPlay || promotionMoves.length > 0));
  }
  promotion.hidden = !promotionMoves.length;
  retry.hidden = engineState !== 'error';
  restart.disabled = !lastMove || engineState === 'thinking';
  undo.disabled = !canUndoAnsweredTurn();

  if (game.isCheckmate()) {
    status.textContent = game.turn() === 'b' ? `Schackmatt. ${player} vann!` : `Schackmatt. ${opponent} vann.`;
  } else if (over) {
    status.textContent = `Remi – ${drawReason()}.`;
  } else if (engineState === 'error') {
    status.textContent = `${opponent} kunde inte spela. Tryck på Försök igen.`;
  } else if (engineState === 'loading') {
    status.textContent = `${opponent} gör sig redo …`;
  } else if (engineState === 'thinking') {
    status.textContent = plannedSquare ? 'Greger kliar sig i huvudet …' : `${opponent} tänker …`;
  } else {
    status.textContent = game.isCheck() ? 'Du står i schack. Ditt drag!' : 'Ditt drag!';
  }
}

function positionKey(fen) {
  return fen.split(' ', 4).join(' ');
}

function refreshPosition() {
  if (game.isCheckmate()) {
    const lost = game.turn() === 'b';
    showConfidence(lost ? 0 : 1);
    speak(voice.gameOver(lost ? 'lost' : 'won', { score: currentScore() }));
    return;
  }
  if (game.isDraw()) {
    showConfidence(.5, 'Remi');
    speak(voice.gameOver('draw', { score: currentScore(), stalemate: game.isStalemate(), names: remarkNames }));
    return;
  }
  if (engineState !== 'ready') return;

  const fen = game.fen();
  if (game.turn() === 'w') {
    worker.postMessage({ fen });
    return;
  }
  const seen = new Set(game.history({ verbose: true }).map(move => positionKey(move.before)));
  const moves = game.moves({ verbose: true })
    .filter(move => !move.promotion || move.promotion === 'q')
    .map(move => ({ uci: move.lan, repeats: seen.has(positionKey(move.after)) }));
  engineState = 'thinking';
  worker.postMessage({ fen, before: lastMove.before, moves });
}

function playMove(move) {
  lastMove = game.move(move);
  selected = null;
  promotionMoves = [];
  if (game.isGameOver()) {
    recordResult(localStorage, sKey, resultOf());
    updateScoreLine();
  }
  saveGame();
  refreshPosition();
  render();
}

function selectSquare(square) {
  if (engineState !== 'ready' || game.turn() !== 'w' || game.isGameOver() || promotionMoves.length) return;
  const moves = selected ? game.moves({ square: selected, verbose: true }).filter(move => move.to === square) : [];
  if (moves.length > 1) {
    promotionMoves = moves;
    render();
    promotion.querySelector('button').focus();
  } else if (moves.length === 1) {
    playMove(moves[0]);
  } else {
    selected = square !== selected && game.get(square)?.color === 'w' ? square : null;
    render();
  }
}

promotion.addEventListener('click', event => {
  const move = promotionMoves.find(candidate => candidate.promotion === event.target.value);
  if (move) {
    playMove(move);
    squares.find(({ square }) => square === move.to).button.focus();
  }
});

function engineError() {
  worker?.terminate();
  clearTimeout(replyTimer);
  plannedSquare = null;
  hideOverlay();
  engineState = 'error';
  render();
}

// line: repliken som ska stå i pratbubblan efter Gregers drag (tom = låt den vara).
function playEngineMove(move, line = '') {
  plannedSquare = null;
  engineState = 'ready';
  // Dölj överlägget innan draget görs, så motdraget syns naket.
  hideOverlay();
  try {
    playMove(move);
    if (line && !game.isGameOver()) speak(line);
  } catch {
    engineError();
  }
}

// Gregers svar som fullständigt drag (slag, schack, förvandling), utan att göra det.
function preview(move) {
  try {
    const reply = game.move(move);
    game.undo();
    return reply;
  } catch {
    return undefined; // ogiltigt drag fångas när det spelas
  }
}

function handleReply({ uci, confidence: value, confidenceChange }) {
  const move = { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] };
  const { before, after } = voice.turn({
    move: lastMove, reply: preview(move), change: confidenceChange, confidence: value, names: remarkNames,
  });
  if (!isGreger) {
    playEngineMove(move, before || after);
    return;
  }

  showEstimate(value);
  // Tyst före draget: rensa gamla kommentarer så inget ligger kvar och ljuger.
  speak(before);
  if (before) showOverlay(before);
  replyTimer = setTimeout(() => {
    plannedSquare = move.from;
    render();
    replyTimer = setTimeout(() => playEngineMove(move, after), 650);
  }, Math.max(900, before.length * 22));
}

function startEngine() {
  engineState = 'loading';
  render();
  try {
    worker = new Worker(new URL('./pawn-worker.js', import.meta.url));
    worker.addEventListener('error', engineError);
    worker.addEventListener('message', ({ data }) => {
      switch (data.type) {
        case 'ready':
          engineState = 'ready';
          refreshPosition();
          render();
          break;
        case 'evaluation':
          if (data.fen === game.fen() && !game.isGameOver()) showEstimate(data.confidence);
          break;
        case 'move':
          handleReply(data);
          break;
        case 'error':
          engineError();
          break;
      }
    });
  } catch {
    engineError();
  }
}

undo.addEventListener('click', () => {
  if (!canUndoAnsweredTurn()) return;
  // Om partiet hann ta slut räknas resultatet bort igen – ångra är snällt även då.
  if (game.isGameOver()) {
    removeResult(localStorage, sKey, resultOf());
    updateScoreLine();
  }
  game.undo();
  game.undo();
  lastMove = game.history({ verbose: true }).at(-1);
  selected = null;
  promotionMoves = [];
  saveGame();
  showConfidence(null);
  hideOverlay();
  speak(voice.undo());
  refreshPosition();
  render();
});

restart.addEventListener('click', () => {
  if (!game.isGameOver() && !confirm('Vill du avsluta det här partiet och börja om?')) return;
  game.reset();
  lastMove = null;
  selected = null;
  promotionMoves = [];
  saveGame();
  showConfidence(null);
  hideOverlay();
  voice = createVoice();
  speak(voice.welcome(currentScore()));
  refreshPosition();
  render();
});
retry.addEventListener('click', startEngine);
if (game.isGameOver()) refreshPosition();
startEngine();
