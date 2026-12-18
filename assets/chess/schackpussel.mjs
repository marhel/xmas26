import { Chess } from './chess.mjs';
import { createBoard, loadChristmasPieces } from './board.mjs';
import { createPuzzle, swedishSan } from './puzzle.mjs';
import { puzzles } from './puzzles.mjs';
import { playSound, isMuted, setMuted } from './sounds.mjs';
import { firstUnsolved, nextUnsolved } from './progress.mjs';

const REPLY_DELAY = 600;
const UNDO_DELAY = 1000; // fel drag står kvar så länge innan det backas
const solvedKey = 'schackpussel-losta';
const piecesKey = 'schackpussel-pjaser';
const asMove = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
const pageFor = id => `?pussel=${encodeURIComponent(id)}`;

function readSolved() {
  try {
    return new Set(JSON.parse(localStorage.getItem(solvedKey)) ?? []);
  } catch {
    return new Set();
  }
}

function wantsChristmasPieces() {
  try {
    return localStorage.getItem(piecesKey) !== 'vanliga';
  } catch {
    return true;
  }
}

function setChristmasPieces(wanted) {
  try {
    if (wanted) localStorage.removeItem(piecesKey);
    else localStorage.setItem(piecesKey, 'vanliga');
  } catch {
    // Utan lokal lagring gäller valet bara tills sidan laddas om.
  }
}

function markSolved(id) {
  const solved = readSolved();
  solved.add(id);
  try {
    localStorage.setItem(solvedKey, JSON.stringify([...solved]));
  } catch {
    // Pusslet går att lösa även om webbläsaren spärrar lokal lagring.
  }
}

function showList() {
  document.querySelector('#list').hidden = false;
  const solved = readSolved();
  const container = document.querySelector('#categories');
  const categories = [...new Set(puzzles.map(p => p.category))];
  for (const [number, category] of categories.entries()) {
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    heading.id = `kategori-${number}`;
    heading.textContent = category;
    section.setAttribute('aria-labelledby', heading.id);

    const inCategory = puzzles.filter(p => p.category === category);
    const solvedCount = inCategory.filter(p => solved.has(p.id)).length;
    const summary = document.createElement('p');
    summary.className = 'category-summary';
    summary.textContent = `${solvedCount} av ${inCategory.length} lösta`;
    const first = firstUnsolved(puzzles, solved, category);
    if (first) {
      const resume = document.createElement('a');
      resume.className = 'start-link resume-link';
      resume.href = pageFor(first.id);
      resume.textContent = 'Fortsätt';
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = ' →';
      resume.append(arrow);
      summary.append(' ', resume);
    } else {
      summary.append(' – Alla lösta ✓');
    }

    const list = document.createElement('ul');
    list.className = 'puzzle-list';
    puzzles.forEach((p, index) => {
      if (p.category !== category) return;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.className = solved.has(p.id) ? 'start-link solved' : 'start-link';
      link.href = pageFor(p.id);
      link.textContent = `Pussel ${index + 1}`;
      if (solved.has(p.id)) {
        // Synligt bara en bock, så att knapparna blir lika breda; skärmläsare får ”– löst”.
        const hidden = document.createElement('span');
        hidden.className = 'visually-hidden';
        hidden.textContent = ' – löst';
        const mark = document.createElement('span');
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = ' ✓';
        link.append(hidden, mark);
      }
      item.append(link);
      list.append(item);
    });
    section.append(heading, summary, list);
    container.append(section);
  }
}

async function showPuzzle(p) {
  const index = puzzles.indexOf(p);
  document.title = `Schackpussel ${index + 1}`;
  document.querySelector('#puzzle').hidden = false;
  document.querySelector('#puzzle-title').textContent = `Pussel ${index + 1}: ${p.category}`;
  document.querySelector('#task').textContent = p.task;
  const status = document.querySelector('#status');
  const moves = document.querySelector('#moves');
  const hintButton = document.querySelector('#hint');

  const game = new Chess(p.fen);
  const puzzle = createPuzzle(p);
  let last = asMove(p.lastMove);
  let selected = null;
  let hint = null;
  let state = 'playing'; // playing | waiting | solved

  const boardElement = document.querySelector('#board');
  const piecesButton = document.querySelector('#pieces');
  let spriteLoaded = false;
  let boardView;

  // Brädet bestämmer pjästyp när det skapas, så vid byte byggs rutnätet om.
  async function buildBoard() {
    let christmasPieces = wantsChristmasPieces();
    if (christmasPieces && !spriteLoaded) spriteLoaded = await loadChristmasPieces();
    christmasPieces &&= spriteLoaded;
    boardElement.replaceChildren();
    boardView = createBoard(boardElement, { christmasPieces, onSelect: select });
    piecesButton.setAttribute('aria-pressed', String(christmasPieces));
    render();
  }

  function render() {
    const canPlay = state === 'playing';
    const targets = selected && canPlay ? game.moves({ square: selected, verbose: true }).map(m => m.to) : [];
    boardView.render({ game, selected, targets, last, hint, disabled: !canPlay });
    moves.textContent = game.history().map(swedishSan).join(' ');
    hintButton.disabled = !canPlay;
  }

  function solved() {
    state = 'solved';
    markSolved(p.id);
    status.textContent = 'Löst! ✓';
    document.querySelector('#solved').hidden = false;
    document.querySelector('#lichess').href = `https://lichess.org/training/${p.id}`;
    if (p.motif) {
      const motif = document.querySelector('#motif');
      motif.textContent = `Det var ${p.motif}.`;
      motif.hidden = false;
    }
    const next = document.querySelector('#next');
    const following = nextUnsolved(puzzles, readSolved(), p.id);
    next.href = following ? pageFor(following.id) : '?';
    next.textContent = following ? 'Nästa pussel' : 'Alla pussel';
    if (!following) status.textContent = 'Alla pussel lösta! 🎉';
    next.hidden = false;
    hintButton.hidden = true;
  }

  function play(move) {
    selected = null;
    hint = null;
    const outcome = puzzle.play(move.lan);
    if (outcome.result === 'wrong') {
      // Visa draget först, så att man ser att det gick fram men var fel, och backa sedan.
      const previous = last;
      last = game.move(move);
      state = 'waiting';
      status.textContent = 'Inte riktigt – försök igen.';
      render();
      playSound('fel'); // efter render: ett trögt ljud ska aldrig fördröja brädet
      setTimeout(() => {
        game.undo();
        last = previous;
        state = 'playing';
        render();
      }, UNDO_DELAY);
      return;
    }
    last = game.move(move);
    if (outcome.result === 'solved') {
      solved();
      render();
      playSound('lost');
      return;
    }
    state = 'waiting';
    status.textContent = 'Rätt!';
    render();
    playSound('ratt');
    setTimeout(() => {
      last = game.move(asMove(outcome.reply));
      state = 'playing';
      status.textContent = 'Rätt! Ditt drag igen.';
      render();
    }, REPLY_DELAY);
  }

  function select(square) {
    if (state !== 'playing') return;
    // Förvandling: välj alltid dam (inget av pusslen kräver något annat).
    const move = selected && game.moves({ square: selected, verbose: true })
      .find(m => m.to === square && (!m.promotion || m.promotion === 'q'));
    if (move) {
      play(move);
      return;
    }
    selected = square !== selected && game.get(square)?.color === 'w' ? square : null;
    render();
  }

  const soundButton = document.querySelector('#sound');
  function showSoundSetting() {
    soundButton.setAttribute('aria-pressed', String(!isMuted()));
    document.querySelector('#sound-icon').textContent = isMuted() ? '🔇' : '🔊';
  }
  soundButton.addEventListener('click', () => {
    setMuted(!isMuted());
    showSoundSetting();
  });
  showSoundSetting();

  hintButton.addEventListener('click', () => {
    hint = puzzle.hint();
    selected = null;
    render();
  });

  piecesButton.addEventListener('click', () => {
    setChristmasPieces(piecesButton.getAttribute('aria-pressed') !== 'true');
    buildBoard();
  });

  await buildBoard();
}

const wanted = new URLSearchParams(location.search).get('pussel');
const current = puzzles.find(p => p.id === wanted);
if (current) showPuzzle(current);
else showList();
