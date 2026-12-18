// FitHeight: låt reveals virtuella höjd följa aktuell slides innehåll.
// Slides högre än konfigurerad höjd (700) centreras då i porträtt på mobil (där bredden
// styr skalan och det finns gott om höjd), och krymps till att få plats i landskap/på dator.
// Lata/dekrypterade bilder och webbtypsnitt ändrar höjden efter start – då måste reveal
// centrera om även om höjden ryms i 700 (layout()), därför 'load', document.fonts.ready
// och en ResizeObserver på aktuell slide.
window.FitHeight = () => ({
  id: 'fitheight',
  init(deck) {
    const base = deck.getConfig().height;
    const fit = () => {
      const s = deck.getCurrentSlide();
      if (!s) return;
      const h = Math.max(base, s.scrollHeight);
      if (deck.getConfig().height !== h) deck.configure({ height: h });
      else deck.layout();
    };
    // Innehåll som ändrar storlek efteråt (t.ex. ljudspelarens laddningsstatus) → centrera om.
    const resized = window.ResizeObserver && new ResizeObserver(fit);
    const watch = () => {
      if (!resized) return;
      resized.disconnect();
      const s = deck.getCurrentSlide();
      if (s) resized.observe(s);
    };
    deck.on('ready', () => { watch(); fit(); });
    deck.on('slidechanged', () => { watch(); fit(); });
    deck.getRevealElement().addEventListener('load', fit, true);
    if (document.fonts) document.fonts.ready.then(fit);
  },
});
