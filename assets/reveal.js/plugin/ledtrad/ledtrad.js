// Ledtråd: <p class="ledtrad">…</p> (eller <div class="ledtrad"> med flera <p>) visas suddig
// med "Tryck för att se ledtråden" tills man trycker. Inom en dag öppnas de i ordning,
// per data-slug (utan slug = en gemensam grupp). data-uppmaning byter texten.
// Ett svep är inget tryck, så man råkar inte visa den när man bläddrar. Höjden är densamma före/efter.
// Visade ledtrådar minns i localStorage, nyckel = dagens data-tag + ordning inom dagen.
window.Ledtrad = () => ({
  id: 'ledtrad',
  init(deck) {
    const css = document.createElement('style');
    css.textContent = `
      .reveal .ledtrad { padding: 0 .4em; border-radius: .3em; }
      .reveal .ledtrad:not(.visad) {
        position: relative; cursor: pointer; user-select: none;
        color: transparent !important; text-shadow: 0 0 .5em rgba(255,255,255,.9);
        background: rgba(0,0,0,.25);
      }
      .reveal .ledtrad:not(.visad) * { color: transparent !important; }
      .reveal .ledtrad:not(.visad)::after {
        content: "Tryck för att se ledtråden";
        position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
        color: #fff; text-shadow: none; font-size: .8em;
      }
      .reveal .ledtrad[data-uppmaning]:not(.visad)::after { content: attr(data-uppmaning); }
      .reveal .ledtrad.last:not(.visad)::after { content: "Öppna föregående ledtråd först"; opacity: .7; }`;
    document.head.appendChild(css);

    const dayClues = el => {
      const day = el.closest('[data-tag]');
      return { tag: day ? day.dataset.tag : '', all: day ? [...day.querySelectorAll('.ledtrad')] : [el] };
    };
    const keyOf = el => { const { tag, all } = dayClues(el); return `ledtrad:${tag}:${all.indexOf(el)}`; };
    const slugOf = el => el.dataset.slug || '';
    const isLocked = el => { const { all } = dayClues(el); return all.slice(0, all.indexOf(el)).some(c => slugOf(c) === slugOf(el) && !c.classList.contains('visad')); };
    const refreshLocks = () => {
      for (const el of deck.getRevealElement().querySelectorAll('.ledtrad')) el.classList.toggle('last', isLocked(el));
    };
    const store = {
      get: k => { try { return localStorage.getItem(k); } catch { return null; } },
      set: k => { try { localStorage.setItem(k, '1'); } catch { /* privat läge: minns bara nu */ } },
    };
    const restore = () => {
      for (const el of deck.getRevealElement().querySelectorAll('.ledtrad:not(.visad)')) {
        if (store.get(keyOf(el))) el.classList.add('visad');
      }
      refreshLocks();
    };

    deck.getRevealElement().addEventListener('click', e => {
      const el = e.target.closest('.ledtrad:not(.visad)');
      if (!el) return;
      if (!isLocked(el)) {
        el.classList.add('visad');
        store.set(keyOf(el));
      }
      refreshLocks();
    });
    deck.on('ready', restore);
    deck.on('slidechanged', restore);
  },
});
