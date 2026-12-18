import { SQUARES } from './chess.mjs';

const svgNS = 'http://www.w3.org/2000/svg';
const glyphs = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
export const names = { p: 'bonde', n: 'springare', b: 'löpare', r: 'torn', q: 'dam', k: 'kung' };
export const julNames = { p: 'gran', n: 'ren', b: 'snögubbe', r: 'paket', q: 'släde', k: 'tomte' };

// Hämtar julpjäsernas SVG-symboler en gång och lägger dem i sidan. false = använd klassiska pjäser.
export async function loadChristmasPieces() {
  try {
    const response = await fetch(new URL('./julpjaser.svg', import.meta.url));
    if (!response.ok) return false;
    const { documentElement: sprite } = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    if (sprite.namespaceURI !== svgNS || !Object.keys(glyphs).every(type => sprite.querySelector(`symbol#${type}`))) {
      return false;
    }
    sprite.setAttribute('aria-hidden', 'true');
    sprite.setAttribute('width', '0');
    sprite.setAttribute('height', '0');
    sprite.style.position = 'absolute';
    document.body.prepend(sprite);
    return true;
  } catch {
    return false;
  }
}

function addCoordinate(button, text, kind) {
  const coordinate = document.createElement('span');
  coordinate.className = `coord ${kind}`;
  coordinate.textContent = text;
  coordinate.setAttribute('aria-hidden', 'true');
  button.append(coordinate);
}

// Rutnätet: ritar ställningen och markeringar, och skickar klick vidare till onSelect(square).
export function createBoard(element, { christmasPieces, onSelect }) {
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
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      shape = document.createElementNS(svgNS, 'use');
      svg.append(shape);
      piece.append(svg);
    }
    button.append(piece);
    if (square[0] === 'a') addCoordinate(button, square[1], 'rank');
    if (square[1] === '1') addCoordinate(button, square[0], 'file');
    button.addEventListener('click', () => onSelect(square));
    element.append(button);
    return { square, button, piece, shape };
  });

  return {
    // game: något med get(square); last: { from, to }; targets: rutor man kan flytta till.
    render({ game, selected = null, targets = [], last = null, planned = null, hint = null, disabled = false }) {
      for (const { square, button, piece, shape } of squares) {
        const occupant = game.get(square);
        if (shape) {
          const source = occupant ? `#${occupant.type}` : null;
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
        button.classList.toggle('target', targets.includes(square));
        button.classList.toggle('last', square === last?.from || square === last?.to);
        button.classList.toggle('planned', square === planned);
        button.classList.toggle('hint', square === hint);
        const label = occupant ? `${occupant.color === 'w' ? 'vit' : 'svart'} ${names[occupant.type]}` : 'tom';
        button.setAttribute('aria-label', `${square}, ${label}`);
        button.setAttribute('aria-pressed', String(square === selected));
        button.setAttribute('aria-disabled', String(disabled));
      }
    },
    focus(square) {
      squares.find(entry => entry.square === square).button.focus();
    },
  };
}
