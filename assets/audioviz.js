// En ljudslide består av <section data-audioviz> med ett vanligt <audio>.
window.AudioViz = loadSource => ({
  id: 'audioviz',
  init(deck) {
    let audioContext;
    const Context = window.AudioContext || window.webkitAudioContext;
    const getContext = () => Context && (audioContext ??= new Context());
    const players = new WeakMap();
    let active;
    const deactivate = () => active?.leave();
    const activate = () => {
      deactivate();
      const slide = deck.getCurrentSlide();
      active = undefined;
      if (!slide?.hasAttribute('data-audioviz')) return;
      if (!players.has(slide)) players.set(slide, attachAudioPlayer(slide, getContext, loadSource));
      active = players.get(slide);
      active?.enter();
    };

    deck.on('ready', activate);
    deck.on('slidechanged', activate);
    deck.on('overviewshown', deactivate);
    deck.on('overviewhidden', activate);
    deck.on('pause', deactivate);
    deck.on('resume', activate);
    window.addEventListener('pagehide', deactivate);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) deactivate();
      else if (!deck.isPaused() && !deck.isOverview()) activate();
    });
  },
});

function attachAudioPlayer(slide, getContext, loadSource) {
  const audio = slide.querySelector('audio');
  if (!audio) return;
  const stage = document.createElement('div');
  stage.className = 'audioviz-stage';
  stage.lang = 'sv';
  stage.innerHTML = `
    <div class="audioviz-dial">
      <button type="button" class="audioviz-toggle" aria-label="Spela upp" data-prevent-swipe>
        <span class="audioviz-icon" aria-hidden="true"></span>
        <span class="audioviz-time">–:––</span>
      </button>
      <canvas role="slider" aria-label="Position i låten"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-disabled="true" tabindex="-1"></canvas>
    </div>
    <p class="audioviz-hint">Tryck i det mörka området för att spola dit</p>
    <p class="audioviz-status" role="status" hidden></p>`;
  const button = stage.querySelector('button');
  const time = stage.querySelector('.audioviz-time');
  const canvas = stage.querySelector('canvas');
  const status = stage.querySelector('[role="status"]');
  const drawing = canvas.getContext('2d');
  if (!drawing) return;

  const size = 820;
  const center = size / 2;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.height = Math.round(size * scale);
  drawing.scale(canvas.width / size, canvas.height / size);
  const turn = 2 * Math.PI;
  const radius = 386;
  const hasDuration = () => Number.isFinite(audio.duration) && audio.duration > 0;
  const atEnd = () => audio.ended || (hasDuration() && audio.currentTime >= audio.duration);
  const canSeek = () => hasDuration() && !audio.error;
  const progress = () => hasDuration() ? Math.min(1, audio.currentTime / audio.duration) : 0;
  const ripples = createAudioRipples(drawing, center);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let analyser;
  let active = false;
  let emitting = false;
  let frame = null;
  let loading = false;
  let loadFailed = false;
  const needsSource = () => loadSource && audio.dataset.encAudio && !audio.hasAttribute('src');

  function draw(now = performance.now()) {
    const position = progress();
    const end = turn * (position - 0.25);
    drawing.clearRect(0, 0, size, size);
    ripples.draw(now, emitting ? analyser : undefined);
    drawing.beginPath();
    drawing.arc(center, center, radius, 0, turn);
    drawing.lineWidth = 10;
    drawing.strokeStyle = '#9b7164';
    drawing.stroke();
    if (!hasDuration()) return;

    drawing.beginPath();
    drawing.arc(center, center, radius, -Math.PI / 2, end);
    drawing.moveTo(center, center);
    drawing.lineTo(center + radius * Math.cos(end), center + radius * Math.sin(end));
    drawing.lineWidth = 15;
    drawing.strokeStyle = '#fff0bd';
    drawing.lineCap = 'round';
    drawing.stroke();
  }

  function animate(now) {
    draw(now);
    frame = emitting || ripples.visible ? requestAnimationFrame(animate) : null;
  }

  function stopEmitting() {
    emitting = false;
  }

  function clearAnimation() {
    stopEmitting();
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    ripples.clear();
  }

  async function enableVisualization() {
    if (motion.matches) return;
    const context = getContext();
    if (!context) return;
    await context.resume();
    if (analyser) return;
    const node = context.createAnalyser();
    node.fftSize = 1024;
    node.connect(context.destination);
    context.createMediaElementSource(audio).connect(node);
    analyser = node;
  }

  function update() {
    const seconds = Math.max(0, Math.ceil(audio.duration - audio.currentTime));
    const label = hasDuration()
      ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
      : '–:––';
    if (time.textContent !== label) time.textContent = label;
    const playing = !audio.paused && !atEnd();
    button.toggleAttribute('data-playing', playing);
    let action = 'Spela upp';
    if (playing) action = 'Pausa';
    else if (atEnd()) action = 'Spela igen';
    else if (loading) action = 'Laddar ljudet';
    else if (needsSource() && !status.hidden) action = 'Försök igen';
    button.setAttribute('aria-label', action);
    canvas.setAttribute('aria-valuenow', String(Math.round(progress() * 100)));
    canvas.setAttribute('aria-disabled', String(!canSeek()));
    canvas.tabIndex = canSeek() ? 0 : -1;
    draw();
  }

  function showStatus(message = '') {
    status.textContent = message;
    status.hidden = !message;
  }

  function showError() {
    clearAnimation();
    showStatus('Det gick inte att spela upp ljudet. Tryck i mitten för att försöka igen.');
    update();
  }

  async function prepareSource() {
    if (!needsSource() || loading) return;
    loading = button.disabled = true;
    showStatus('Laddar ljudet…');
    update();
    try {
      audio.src = await loadSource(audio);
      showStatus();
    } catch {
      loadFailed = true;
      showStatus('Det gick inte att hämta ljudet. Tryck i mitten för att försöka igen.');
    } finally {
      loading = button.disabled = false;
      update();
    }
  }

  function seek(seconds) {
    if (!canSeek()) return;
    audio.currentTime = Math.min(audio.duration, Math.max(0, seconds));
    update();
  }

  canvas.addEventListener('click', event => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    if (Math.hypot(x, y) > 0.5) return;
    const position = (Math.atan2(x, -y) / turn + 1) % 1;
    const target = position <= 0.05 || position >= 0.95
      ? (progress() > 0.5 ? 1 : 0)
      : position;
    seek(target * audio.duration);
  });
  canvas.addEventListener('keydown', event => {
    const steps = { ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10 };
    const step = steps[event.key];
    if (event.key === 'Home') seek(0);
    else if (event.key === 'End') seek(audio.duration);
    else if (typeof step === 'number') seek(audio.currentTime + step);
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  button.addEventListener('keydown', event => {
    if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
  });
  button.addEventListener('click', () => {
    if (needsSource()) {
      loadFailed = false;
      prepareSource();
      return;
    }
    if (!audio.paused && !atEnd()) {
      audio.pause();
      return;
    }
    showStatus();
    if (audio.error) audio.load();
    if (atEnd()) audio.currentTime = 0;
    // Båda anropen startar i knapptrycket, även när ljudet är en blob-URL.
    enableVisualization().catch(() => {});
    audio.play().catch(error => {
      if (error.name !== 'AbortError') showError();
    });
  });
  for (const event of ['play', 'pause', 'ended', 'emptied', 'durationchange', 'timeupdate', 'seeked']) {
    audio.addEventListener(event, update);
  }
  for (const event of ['pause', 'ended', 'waiting']) audio.addEventListener(event, stopEmitting);
  audio.addEventListener('playing', () => {
    emitting = active && !motion.matches;
    if (emitting && frame === null) frame = requestAnimationFrame(animate);
  });
  motion.addEventListener?.('change', () => {
    if (motion.matches) {
      clearAnimation();
      draw();
    }
  });
  audio.addEventListener('error', showError);
  audio.controls = false;
  audio.before(stage);

  return {
    enter() {
      active = true;
      audio.preload = 'metadata';
      update();
      if (!loadFailed) prepareSource();
    },
    leave() {
      active = false;
      audio.pause();
      clearAnimation();
      update();
    },
  };
}

function createAudioRipples(drawing, center) {
  const rings = [];
  const lifetime = 1250;
  const interval = 180;
  const points = 96;
  const directions = Array.from({ length: points }, (_, i) => {
    const angle = 2 * Math.PI * i / points - Math.PI / 2;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  });
  const samples = new Float32Array(1024);
  let next = 0;

  function capture(now, analyser) {
    next = now + interval;
    analyser.getFloatTimeDomainData(samples);
    const shape = new Float32Array(points);
    let peak = 0;
    for (let i = 0; i < points; i++) {
      const sample = samples[Math.floor(i * samples.length / points)];
      const seam = Math.min(1, i / 5, (points - i) / 5);
      peak = Math.max(peak, Math.abs(sample));
      shape[i] = Math.tanh(sample * 9) * seam;
    }
    if (peak < 0.012) return;
    if (rings.length === 8) rings.shift();
    rings.push({ time: now, shape });
  }

  function drawRing(shape, age) {
    const base = 222 + 148 * age;
    const magnitude = 56 * (1 - age) ** 2;
    const last = directions[points - 1];
    const lastRadius = base + magnitude * shape[points - 1];
    let previousX = center;
    let previousY = center - base;
    drawing.beginPath();
    drawing.moveTo(center + last.x * lastRadius / 2, center + (last.y * lastRadius - base) / 2);
    for (let i = 1; i <= points; i++) {
      const index = i % points;
      const radius = base + magnitude * shape[index];
      const x = center + directions[index].x * radius;
      const y = center + directions[index].y * radius;
      drawing.quadraticCurveTo(previousX, previousY, (previousX + x) / 2, (previousY + y) / 2);
      previousX = x;
      previousY = y;
    }
    drawing.closePath();
    drawing.lineWidth = 6 + 23 * age;
    drawing.globalAlpha = 0.95 * (1 - age) ** 1.65;
    drawing.stroke();
  }

  return {
    get visible() { return rings.length > 0; },
    clear() {
      rings.length = 0;
      next = 0;
    },
    draw(now, analyser) {
      while (rings.length && now - rings[0].time >= lifetime) rings.shift();
      if (analyser && now >= next) capture(now, analyser);
      drawing.strokeStyle = '#ffc2a6';
      drawing.lineJoin = 'round';
      for (const { time, shape } of rings) drawRing(shape, Math.max(0, (now - time) / lifetime));
      drawing.globalAlpha = 1;
    },
  };
}
