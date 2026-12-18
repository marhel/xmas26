// POC-loader: körs innan Reveal.initialize. Läser ?g=<kod>, härleder nyckel,
// hämtar+dekrypterar nyckelfil och dagfiler, injicerar <section>s och sätter
// tagteam.groups dynamiskt. Bilder dekrypteras lat vid ready/slidechanged.
import {
  normalizeCode, deriveFromCode, decrypt, hexToBytes, importAesKey, DEFAULT_ITERATIONS,
} from './crypto.mjs?v=8c800e93';

const pad = n => String(n).padStart(2, '0');
const td = new TextDecoder();

// Filnamnen (k/, d/, i/) är deterministiska över ombyggen – utan no-store kan
// webbläsaren serva föråldrade .bin från cachen efter ett ombygge.
const fetchNoStore = url => fetch(url, { cache: 'no-store' });

// Ren funktion (testbar i Node med injicerad fetch): kod → plan eller felorsak.
export async function planLoad(code, {
  fetchImpl,
  iterations = DEFAULT_ITERATIONS,
  subtleOk = !!globalThis.crypto?.subtle,
} = {}) {
  if (!subtleOk) return { ok: false, reason: 'no-subtle' };
  const fetchFn = fetchImpl ?? fetchNoStore;
  const canonical = normalizeCode(code ?? '');
  if (!canonical) return { ok: false, reason: 'unknown-code' };

  const t0 = performance.now();
  const { key, fileName } = await deriveFromCode(canonical, iterations);
  const kdfMs = performance.now() - t0;

  let res;
  try { res = await fetchFn(`k/${fileName}.bin`); } catch { return { ok: false, reason: 'network' }; }
  if (!res || !res.ok) return { ok: false, reason: 'unknown-code' };

  let payload;
  try {
    payload = JSON.parse(td.decode(await decrypt(key, new Uint8Array(await res.arrayBuffer()))));
  } catch { return { ok: false, reason: 'unknown-code' }; }

  const { day, files, keys } = payload;
  const t1 = performance.now();
  let sections;
  try {
    sections = await Promise.all(files.map(async f => {
      const r = await fetchFn(`d/${f.file}.bin`);
      if (!r.ok) throw new Error('http ' + r.status);
      const k = await importAesKey(hexToBytes(keys[f.day - 1]));
      return JSON.parse(td.decode(await decrypt(k, new Uint8Array(await r.arrayBuffer()))));
    }));
  } catch { return { ok: false, reason: 'network' }; }
  const loadMs = performance.now() - t1;

  sections.sort((a, b) => b.day - a.day); // nyast först, som i dagens index.html
  return {
    ok: true, canonical, day, sections, keys,
    groups: { [canonical]: { tags: ['dec' + pad(day)] } },
    kdfMs, loadMs,
  };
}

// ---- webbläsardel ----

const blobCache = new Map(); // url -> Promise<blobURL>

async function decryptToBlobUrl(url, key, fetchFn, type = '') {
  if (!blobCache.has(url)) {
    const pending = (async () => {
      const r = await fetchFn(url);
      if (!r.ok) throw new Error('http ' + r.status);
      const plain = await decrypt(key, new Uint8Array(await r.arrayBuffer()));
      return URL.createObjectURL(new Blob([plain], { type }));
    })();
    blobCache.set(url, pending);
    pending.catch(() => blobCache.delete(url));
  }
  return blobCache.get(url);
}

export function loadAudioSource(audio, keyByDay, fetchFn = fetchNoStore) {
  const { encAudio, encDay } = audio.dataset;
  return decryptToBlobUrl(encAudio, keyByDay[Number(encDay)], fetchFn, 'audio/mpeg');
}

// Dekryptera alla data-enc-src / data-enc-href i en slide till blob-URLer.
export async function prepSection(section, keyByDay, fetchFn) {
  const tasks = [];
  for (const img of section.querySelectorAll('[data-enc-src]')) {
    const first = img.dataset.encSrc.split('|')[0];
    tasks.push(decryptToBlobUrl(first, keyByDay[Number(img.dataset.encDay)], fetchFn, img.dataset.imageType)
      .then(u => { img.src = u; })
      .catch(e => { console.warn('[poc] bild kunde inte dekrypteras:', first, e); img.classList.add('img-missing'); }));
  }
  for (const a of section.querySelectorAll('[data-enc-href]')) {
    tasks.push(decryptToBlobUrl(a.dataset.encHref, keyByDay[Number(a.dataset.encDay)], fetchFn)
      .then(u => { a.href = u; })
      .catch(e => console.warn("[poc] lightbox-href kunde inte dekrypteras:", a.dataset.encHref, e)));
  }
  await Promise.all(tasks);
}

function showLoading(doc) {
  if (doc.getElementById('poc-loading')) return;
  const d = doc.createElement('div');
  d.id = 'poc-loading';
  d.textContent = 'Öppnar dagens lucka…';
  d.style.cssText = 'position:fixed;bottom:1em;left:0;width:100%;text-align:center;font-size:1.3em;z-index:99;pointer-events:none;text-shadow:0 0 6px #000';
  doc.body.appendChild(d);
}

function showFatal(doc, reason) {
  const slides = doc.querySelector('.reveal .slides');
  if (!slides) return;
  const sec = doc.createElement('section');
  sec.dataset.tag = 'keep';
  if (reason === 'no-subtle') {
    sec.innerHTML = '<h2>Hoppsan</h2><p>Den här webbläsaren klarar inte kalendern – ring tekniknissen.</p>';
  } else if (reason === 'network') {
    sec.innerHTML = '<h2>Hoppsan</h2><p>Det gick inte att hämta dagens lucka. Prova igen om en stund.</p>' +
      '<p><button id="poc-retry" style="font-size:1.2em;padding:0.4em 1em;">Försök igen</button></p>';
  }
  slides.appendChild(sec);
  const btn = sec.querySelector('#poc-retry');
  if (btn) btn.addEventListener('click', () => location.reload());
}

export async function runBrowser({ iterations = DEFAULT_ITERATIONS, debug = false } = {}) {
  const doc = document;
  const params = new URLSearchParams(location.search);
  const g = params.get('g');
  debug = debug || params.has('debug');

  const loadingTimer = setTimeout(() => showLoading(doc), 300);
  const plan = await planLoad(g, { iterations });
  clearTimeout(loadingTimer);
  doc.getElementById('poc-loading')?.remove();
  if (debug && plan.kdfMs !== undefined) {
    console.log(`[poc] PBKDF2: ${plan.kdfMs.toFixed(0)} ms, hämtning+dekryptering: ${plan.loadMs.toFixed(0)} ms`);
    const d = doc.createElement('div');
    d.id = 'poc-debug';
    d.textContent = `PBKDF2 ${plan.kdfMs.toFixed(0)} ms · hämtning ${plan.loadMs.toFixed(0)} ms`;
    d.style.cssText = 'position:fixed;top:0;left:0;z-index:99;background:rgba(0,0,0,.7);color:#0f0;font:12px monospace;padding:2px 6px';
    doc.body.appendChild(d);
  }

  if (plan.ok) {
    params.set('g', plan.canonical);
    // Släng eventuell #hash: slide-index förskjuts när nya dagar läggs till först,
    // så en gammal hash pekar fel. Man landar alltid på påsens dag (påse 1: Välkommen).
    history.replaceState(null, '', location.pathname + '?' + params.toString());
    // injicera dag-sektioner direkt efter Tyvärr-sliden (nyast först), som på dagens sajt:
    // första synliga slide = senaste dagen, intro/init efter dagarna.
    const slides = doc.querySelector('.reveal .slides');
    const anchor = slides.querySelector('section[data-tag="tomorrow"]').nextElementSibling;
    for (const s of plan.sections) {
      const sec = doc.createElement('section');
      sec.dataset.tag = 'dec' + pad(s.day);
      sec.dataset.after = s.after;
      sec.innerHTML = s.html;
      slides.insertBefore(sec, anchor);
    }
  } else {
    if (plan.reason !== 'unknown-code') showFatal(doc, plan.reason);
    // töm eventuell kvarvarande #hash – annars pekar reveal på en dold slide
    history.replaceState(null, '', location.pathname + location.search);
  }

  // kodfält: navigera till kanonisk kod (behåll övriga parametrar som dodayay/debug)
  for (const f of doc.querySelectorAll('form.codeform')) {
    f.addEventListener('submit', e => {
      e.preventDefault();
      const c = normalizeCode(f.querySelector('input').value);
      if (c) {
        params.set('g', c);
        location.search = params.toString();
      }
    });
  }

  // påse skannad för tidigt: säg när den öppnas (samma datumlogik som tagteam: före december = negativ dag)
  if (plan.ok) {
    const dd = params.get('dodayay');
    const today = dd ? new Date(dd + 'T12:00') : new Date();
    const todayNo = today.getMonth() < 11 ? today.getDate() - 30 : today.getDate();
    if (plan.day > todayNo) {
      const fmt = d => d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' });
      const lines = [`Påse ${plan.day} öppnas den ${plan.day} december.`, `Idag är det den ${fmt(today)}.`, '\u00a0'];
      doc.querySelector('section[data-tag="tomorrow"] h2').after(...lines.map(t => {
        const p = doc.createElement('p'); p.textContent = t; return p;
      }));
    }
  }

  // tagteam.groups sätts dynamiskt. Vid fel kod visar vi bara Tyvärr-sliden
  // (med rå ?g som nyckel – tagteam slår upp exakt URL-strängen).
  const groups = plan.ok
    ? plan.groups
    : (g ? { [g]: { tags: ['tomorrow'] } } : { null: { tags: ['init', 'tomorrow'] } });
  const keyByDay = {};
  if (plan.ok) {
    for (let d = 1; d <= plan.day; d++) keyByDay[d] = await importAesKey(hexToBytes(plan.keys[d - 1]));
  }
  Reveal.initialize({
    hash: false,
    // äldre dagar ligger åt vänster: den pilen ska inte se avstängd ut, och ingen riktning pulsera
    controlsBackArrows: 'visible',
    controlsTutorial: false,
    tagteam: {
      mandatorygroup: false,
      dateFilter: location.hostname !== 'allt.localhost',
      groups,
    },
    plugins: [Tagteam, RevealZoom, AudioViz(audio => loadAudioSource(audio, keyByDay)), FitHeight, Ledtrad],
  });

  // påse 1 är första mötet med kalendern: landa på Välkommen (Första December ligger till vänster)
  if (plan.ok && plan.day === 1) {
    Reveal.addEventListener('ready', () => {
      const w = doc.getElementById('valkommen');
      if (w) { const i = Reveal.getIndices(w); Reveal.slide(i.h, i.v); }
    });
  }

  // lat bilddekryptering: aktuell dag + närmaste ±2 dagar
  if (plan.ok) {
    // horisontella slides = hela dagar (vertikala stackar); prepSection tar alla bilder i stacken
    const prep = e => {
      const slides = Reveal.getHorizontalSlides();
      const h = e.indexh ?? Reveal.getIndices().h;
      for (let i = Math.max(0, h - 2); i <= Math.min(slides.length - 1, h + 2); i++) {
        if (slides[i]) prepSection(slides[i], keyByDay, fetchNoStore);
      }
    };
    Reveal.addEventListener('ready', prep);
    Reveal.addEventListener('slidechanged', prep);
  }

  return plan;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && !globalThis.__POC_NO_AUTORUN) {
  // Globalt felhanterare: även om något kastar innan/under Reveal.initialize ska
  // användaren aldrig se en helt vit sida (design: "aldrig en tom sida").
  window.addEventListener('error', () => {
    if (document.getElementById('poc-fatal')) return;
    const d = document.createElement('div');
    d.id = 'poc-fatal';
    d.textContent = 'Hoppsan – något gick fel. Ladda om sidan.';
    d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;' +
      'background:#fff;color:#000;font-size:1.4em;text-align:center;padding:1em;z-index:999';
    document.body.appendChild(d);
  });
  runBrowser();
}
