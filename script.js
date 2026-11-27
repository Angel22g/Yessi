(() => {
  'use strict';

  /**
   * Configuración personalizable de la dedicatoria y la animación.
   */
  const CONFIG = {
    topLabel: 'PARA YESSENIA :)',
    signature: 'Con mucho cariño ANGEL ❤️',
    audioTitle: 'Room - Jihyo',
    phrases: [
      'Nunca olvides lo hermosas que eres'
    ],
    typeSpeedMs: 48,
    eraseSpeedMs: 22,
    holdPhraseMs: 3600,
    pauseBetweenMs: 450
  };

  // =========================================================================
  // 1. Inicialización de textos en el DOM
  // =========================================================================
  const topLabelEl = document.getElementById('topLabel');
  const phraseEl = document.getElementById('phraseText');
  const signatureEl = document.getElementById('signatureText');
  const audioBtn = document.getElementById('audioToggle');
  const audioFileBtn = document.getElementById('audioFileBtn');
  const audioFileInput = document.getElementById('audioFileInput');
  const bgMusic = document.getElementById('bgMusic');
  const canvas = document.getElementById('sceneCanvas');
  const ctx = canvas.getContext('2d');

  topLabelEl.textContent = CONFIG.topLabel;
  signatureEl.textContent = CONFIG.signature;

  // =========================================================================
  // 2. Generador determinista y utilidades para arte ASCII
  // =========================================================================
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rand = mulberry32(20261127);

  function pick(arr) {
    return arr[Math.floor(rand() * arr.length)];
  }

  // Grupos de caracteres para un parpadeo sutil manteniendo la densidad visual
  const SHIMMER_GROUPS = {
    dense: ['@', '#', '%', '&', 'W', 'M'],
    medium: ['*', '+', 'o', '=', 'x', '~'],
    light: ['.', ':', '-', "'", '`', ','],
    stem: ['|', '/', '\\', ';', ':']
  };

  function getShimmerPool(ch) {
    for (const pool of Object.values(SHIMMER_GROUPS)) {
      if (pool.includes(ch)) return pool;
    }
    return null;
  }

  // =========================================================================
  // 3. Construcción del Ramo de Flores en una grilla ASCII (104 x 52)
  // =========================================================================
  const GRID_COLS = 104;
  const GRID_ROWS = 52;
  const CHAR_ASPECT = 0.56; // Relación ancho/alto típica de una fuente monospace

  /** @type {Array<Array<{ch: string, color: string, alpha: number, pool: string[]|null, sway: number, phase: number, glow: boolean} | null>>} */
  const bouquetGrid = Array.from({ length: GRID_ROWS }, () =>
    Array.from({ length: GRID_COLS }, () => null)
  );

  function setCell(col, row, ch, color, alpha = 1, glow = false) {
    const c = Math.round(col);
    const r = Math.round(row);
    if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) return;
    const sway = Math.max(0, (42 - r) / 42);
    bouquetGrid[r][c] = {
      ch,
      color,
      alpha,
      pool: getShimmerPool(ch),
      sway,
      phase: rand() * Math.PI * 2,
      glow
    };
  }

  /**
   * Dibuja tallos inferiores, lazo y envoltura cónica del ramo.
   */
  function buildStemAndWrap() {
    const cx = 52;

    // Tallos inferiores (filas 42 a 50)
    for (let r = 42; r <= 50; r++) {
      const halfW = r === 42 ? 2.4 : r <= 44 ? 1.8 : 1.5;
      for (let c = Math.floor(cx - halfW); c <= Math.ceil(cx + halfW); c++) {
        const dist = Math.abs(c - cx);
        if (dist <= halfW) {
          const ch = dist < 0.8 ? pick(['|', '#', '&']) : pick(['|', '/', '\\', ':']);
          const color = dist < 0.8 ? '#4caf50' : '#2e7d32';
          setCell(c, r, ch, color, 0.92);
        }
      }
    }

    // Lazo / cinta del ramo (filas 39 a 42)
    for (let r = 39; r <= 41; r++) {
      const halfW = r === 40 ? 3.5 : 2.6;
      for (let c = Math.floor(cx - halfW); c <= Math.ceil(cx + halfW); c++) {
        const ch = r === 40 ? pick(['=', '~', '#', '*']) : pick(['-', '~', '+']);
        setCell(c, r, ch, r === 40 ? '#ff6b8b' : '#d84a6b', 0.95, r === 40);
      }
    }
    // Puntas colgantes del lazo
    setCell(cx - 3, 42, '/', '#e05a7a', 0.9);
    setCell(cx + 3, 42, '\\', '#e05a7a', 0.9);
    setCell(cx - 4, 43, '/', '#c44569', 0.8);
    setCell(cx + 4, 43, '\\', '#c44569', 0.8);

    // Cono de follaje y envoltura (filas 23 a 39)
    for (let r = 23; r <= 39; r++) {
      const t = (39 - r) / 16; // 0 en la base, 1 arriba
      const halfW = 2.5 + Math.pow(t, 0.88) * 28;
      for (let c = Math.floor(cx - halfW); c <= Math.ceil(cx + halfW); c++) {
        const normX = (c - cx) / halfW;
        const absX = Math.abs(normX);

        // Bordes del cono
        if (absX > 0.91) {
          const edgeCh = normX < 0 ? '\\' : '/';
          const edgeColor = rand() > 0.3 ? '#6b8e78' : '#a8c6b3';
          setCell(c, r, edgeCh, edgeColor, 0.82);
        } else if (rand() < 0.78 - absX * 0.25) {
          const shade = rand();
          const color =
            shade < 0.35
              ? '#1b5e20'
              : shade < 0.7
              ? '#2e7d32'
              : shade < 0.9
              ? '#43a047'
              : '#81c784';
          const ch =
            absX < 0.25
              ? pick(['|', '#', '%', '&'])
              : pick(['/', '\\', '*', '#', '+', '~', ':']);
          setCell(c, r, ch, color, 0.88);
        }
      }
    }
  }

  /**
   * Añade hojas sueltas para dar volumen orgánico al follaje.
   */
  function drawFoliageCluster(cx, cy, rx, ry, density = 0.7) {
    const rMin = Math.floor(cy - ry);
    const rMax = Math.ceil(cy + ry);
    const cMin = Math.floor(cx - rx / CHAR_ASPECT);
    const cMax = Math.ceil(cx + rx / CHAR_ASPECT);

    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        const dx = ((c - cx) * CHAR_ASPECT) / rx;
        const dy = (r - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d <= 1 && rand() < density * (1.15 - d * 0.65)) {
          const colors = ['#1b5e20', '#2e7d32', '#388e3c', '#66bb6a'];
          const ch = d < 0.5 ? pick(['#', '&', '%', '*']) : pick(['/', '\\', '~', '+', '*']);
          setCell(c, r, ch, pick(colors), 0.9);
        }
      }
    }
  }

  /**
   * Dibuja ramitas y brotes que sobresalen en la parte superior y lateral.
   */
  function drawSprig(x0, y0, angleRad, length, stemColor, tipColor) {
    for (let i = 1; i <= length; i++) {
      const c = x0 + (Math.cos(angleRad) * i) / CHAR_ASPECT;
      const r = y0 + Math.sin(angleRad) * i;
      const isTip = i >= length - 1;
      const ch = isTip
        ? pick(['*', '+', 'o', '.'])
        : Math.abs(Math.cos(angleRad)) < 0.35
        ? '|'
        : Math.cos(angleRad) > 0
        ? '/'
        : '\\';
      setCell(c, r, ch, isTip ? tipColor : stemColor, isTip ? 0.98 : 0.82, isTip);
    }
  }

  /**
   * Dibuja una flor en arte ASCII con estilos variados ('rose', 'daisy', 'blossom').
   */
  function drawFlower(cx, cy, radius, style, palette) {
    const rMin = Math.floor(cy - radius - 1);
    const rMax = Math.ceil(cy + radius + 1);
    const cMin = Math.floor(cx - (radius + 1) / CHAR_ASPECT);
    const cMax = Math.ceil(cx + (radius + 1) / CHAR_ASPECT);

    const petalCount = style === 'daisy' ? 10 : style === 'rose' ? 5 : 6;
    const rotOffset = rand() * Math.PI * 2;

    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        const dx = (c - cx) * CHAR_ASPECT;
        const dy = r - cy;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx) + rotOffset;

        let maxR = radius;
        if (style === 'daisy') {
          maxR = radius * (0.72 + 0.32 * Math.abs(Math.cos((angle * petalCount) / 2)));
        } else if (style === 'blossom') {
          maxR = radius * (0.8 + 0.22 * Math.cos(angle * petalCount));
        } else if (style === 'rose') {
          maxR = radius * (0.88 + 0.14 * Math.sin(angle * 3 + dist * 1.4));
        }

        if (dist > maxR) continue;

        const normD = dist / maxR;
        const centerLimit = style === 'daisy' ? 0.34 : 0.24;

        // Centro de la flor
        if (normD < centerLimit) {
          const ch = normD < centerLimit * 0.5 ? pick(['@', '#', 'O']) : pick(['*', '+', ':']);
          setCell(c, r, ch, pick(palette.center), 1, true);
          continue;
        }

        // Pétalos con sombreado por capas
        if (style === 'rose') {
          const swirl = Math.sin(dist * 2.3 + angle * 2.0);
          const ch =
            swirl > 0.3
              ? pick(['@', '#', '%'])
              : swirl > -0.2
              ? pick(['&', '*', 'o'])
              : pick(['+', '~', ':', '.']);
          const col =
            normD < 0.55
              ? palette.inner
              : normD < 0.82
              ? palette.mid
              : palette.outer;
          setCell(c, r, ch, col, 0.96, normD > 0.82 && rand() < 0.25);
        } else if (style === 'daisy') {
          const ch =
            normD < 0.6
              ? pick(['*', '#', '+'])
              : normD < 0.85
              ? pick(['=', '-', '/', '\\', '*'])
              : pick(['.', ':', "'", '+']);
          const col = normD < 0.65 ? palette.inner : normD < 0.88 ? palette.mid : palette.outer;
          setCell(c, r, ch, col, 0.97, normD > 0.84 && rand() < 0.2);
        } else {
          const ch =
            normD < 0.55
              ? pick(['#', '&', '*'])
              : normD < 0.82
              ? pick(['o', '+', '=', '%'])
              : pick([':', '.', '~', '*']);
          const col = normD < 0.52 ? palette.inner : normD < 0.8 ? palette.mid : palette.outer;
          setCell(c, r, ch, col, 0.95);
        }
      }
    }
  }

  function buildBouquet() {
    // 1. Base del ramo y follaje de fondo
    buildStemAndWrap();
    drawFoliageCluster(35, 19, 9.5, 6.5, 0.72);
    drawFoliageCluster(52, 16, 12, 8, 0.74);
    drawFoliageCluster(68, 19, 9.5, 6.5, 0.72);
    drawFoliageCluster(41, 27, 8, 5.5, 0.78);
    drawFoliageCluster(63, 27, 8, 5.5, 0.78);

    // 2. Ramitas y brotes superiores (como en la silueta del video)
    const sprigs = [
      [34, 11, -Math.PI * 0.68, 5, '#43a047', '#ff6b9d'],
      [40, 8, -Math.PI * 0.56, 6, '#388e3c', '#ff4d6d'],
      [48, 7, -Math.PI * 0.52, 5, '#4caf50', '#ffe082'],
      [55, 7, -Math.PI * 0.48, 6, '#43a047', '#ff85a1'],
      [63, 9, -Math.PI * 0.42, 5, '#388e3c', '#f5f5f5'],
      [71, 13, -Math.PI * 0.3, 5, '#4caf50', '#90caf9'],
      [25, 17, -Math.PI * 0.78, 5, '#388e3c', '#ffab91'],
      [78, 18, -Math.PI * 0.22, 5, '#388e3c', '#ce93d8']
    ];
    for (const s of sprigs) {
      drawSprig(...s);
    }

    // Paletas cromáticas basadas en el ramo del video
    const PALETTES = {
      crimsonRose: {
        inner: '#b71c1c',
        mid: '#e53935',
        outer: '#ff6f91',
        center: ['#ffebee', '#ffd54f']
      },
      pinkPeony: {
        inner: '#d81b60',
        mid: '#f06292',
        outer: '#f8bbd0',
        center: ['#fff176', '#ffe082']
      },
      sunflower: {
        inner: '#ffa000',
        mid: '#ffca28',
        outer: '#fff176',
        center: ['#5d2906', '#8d4004', '#d84315']
      },
      whiteBlossom: {
        inner: '#cfd8dc',
        mid: '#eceff1',
        outer: '#ffffff',
        center: ['#ffd54f', '#ffb300']
      },
      lavenderBloom: {
        inner: '#6a1b9a',
        mid: '#ab47bc',
        outer: '#e1bee7',
        center: ['#fff59d', '#ffffff']
      },
      skyBlue: {
        inner: '#1e88e5',
        mid: '#64b5f6',
        outer: '#bbdefb',
        center: ['#fff9c4', '#ffd54f']
      },
      coralOrange: {
        inner: '#e65100',
        mid: '#ff7043',
        outer: '#ffab91',
        center: ['#fff59d', '#ffe082']
      }
    };

    // 3. Flores traseras (borde del ramo)
    drawFlower(28, 20, 5.2, 'blossom', PALETTES.coralOrange);
    drawFlower(35, 13, 4.8, 'rose', PALETTES.pinkPeony);
    drawFlower(69, 14, 5.0, 'blossom', PALETTES.skyBlue);
    drawFlower(75, 21, 5.0, 'blossom', PALETTES.lavenderBloom);
    drawFlower(42, 31, 4.5, 'blossom', PALETTES.whiteBlossom);
    drawFlower(62, 30, 4.6, 'rose', PALETTES.pinkPeony);

    // 4. Flores principales (plano medio y primer plano)
    drawFlower(44, 12, 5.8, 'rose', PALETTES.crimsonRose);
    drawFlower(58, 12, 5.4, 'rose', PALETTES.crimsonRose);
    drawFlower(64, 21, 5.2, 'blossom', PALETTES.whiteBlossom);
    drawFlower(36, 23, 5.4, 'rose', PALETTES.pinkPeony);
    drawFlower(52, 29, 4.8, 'rose', PALETTES.crimsonRose);
    drawFlower(51, 20, 6.6, 'daisy', PALETTES.sunflower); // Gran flor dorada central

    // 5. Pequeños acentos y capullos entre flores
    drawFlower(25, 25, 3.2, 'blossom', PALETTES.whiteBlossom);
    drawFlower(77, 27, 3.3, 'blossom', PALETTES.pinkPeony);
    drawFlower(51, 10, 3.1, 'blossom', PALETTES.whiteBlossom);
  }

  buildBouquet();

  // =========================================================================
  // 4. Fondo estelar y partículas rojas/blancas flotantes
  // =========================================================================
  const stars = Array.from({ length: 165 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: 0.5 + Math.random() * 1.35,
    speedX: (Math.random() - 0.5) * 0.008,
    speedY: 0.004 + Math.random() * 0.012,
    alpha: 0.25 + Math.random() * 0.7,
    twinkleSpeed: 0.8 + Math.random() * 2.2,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() < 0.82 ? 'white' : 'cool'
  }));

  const embers = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: 1.2 + Math.random() * 2.0,
    speedX: (Math.random() - 0.5) * 0.016,
    speedY: -(0.006 + Math.random() * 0.015),
    alpha: 0.45 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() < 0.72 ? '#ff2e58' : '#ff7aa2'
  }));

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  let lastTime = performance.now();

  function renderFrame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now / 1000;

    // Fondo negro profundo
    ctx.fillStyle = '#040407';
    ctx.fillRect(0, 0, width, height);

    // Estrellas blancas/azuladas
    for (const s of stars) {
      s.x = (s.x + s.speedX * dt + 1) % 1;
      s.y = (s.y + s.speedY * dt + 1) % 1;
      const pulse = 0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.phase);
      ctx.globalAlpha = s.alpha * pulse;
      ctx.fillStyle = s.hue === 'white' ? '#f4f6fc' : '#9bb8ff';
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Puntos brillantes rojos/rosados flotantes
    for (const e of embers) {
      e.x = (e.x + e.speedX * dt + 1) % 1;
      e.y = (e.y + e.speedY * dt + 1) % 1;
      const pulse = 0.6 + 0.4 * Math.sin(t * 1.8 + e.phase);
      const px = e.x * width;
      const py = e.y * height;

      ctx.save();
      ctx.globalAlpha = e.alpha * pulse;
      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(px, py, e.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cálculo de escala responsiva del ramo ASCII
    const availW = width * 0.82;
    const availH = height * 0.72;
    const fontByH = availH / (GRID_ROWS * 1.05);
    const fontByW = availW / (GRID_COLS * CHAR_ASPECT);
    const fontSize = Math.max(7, Math.min(fontByH, fontByW, 18));

    const cellW = fontSize * CHAR_ASPECT;
    const cellH = fontSize * 1.04;
    const totalW = GRID_COLS * cellW;
    const totalH = GRID_ROWS * cellH;
    const originX = (width - totalW) / 2;
    const originY = (height - totalH) / 2 - height * 0.015;

    ctx.font = `${fontSize}px 'Cascadia Code', 'JetBrains Mono', 'Fira Code', Consolas, monospace`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    for (let r = 0; r < GRID_ROWS; r++) {
      const rowData = bouquetGrid[r];
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = rowData[c];
        if (!cell) continue;

        // Sutil respiración / movimiento orgánico en la parte superior del ramo
        const swayOffset = Math.sin(t * 1.15 + r * 0.12 + c * 0.05) * cell.sway * (cellW * 0.38);
        const x = originX + c * cellW + swayOffset;
        const y = originY + r * cellH;

        // Parpadeo sutil de caracteres y luminosidad
        let ch = cell.ch;
        if (cell.pool) {
          const tick = Math.floor(t * 2.2 + c * 0.37 + r * 0.53);
          const hash = ((tick * 1103515245 + c * 12345 + r * 54321) >>> 16) & 255;
          if (hash < 28) {
            ch = cell.pool[hash % cell.pool.length];
          }
        }

        const shimmerAlpha = 0.84 + 0.16 * Math.sin(t * 2.4 + cell.phase);
        ctx.globalAlpha = cell.alpha * shimmerAlpha;
        ctx.fillStyle = cell.color;

        if (cell.glow) {
          ctx.shadowColor = cell.color;
          ctx.shadowBlur = 4;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fillText(ch, x, y);
      }
    }

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);

  // =========================================================================
  // 5. Animación de frases tipo máquina de escribir con brillo rosado
  // =========================================================================
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function runPhraseLoop() {
    let index = 0;
    while (true) {
      const text = CONFIG.phrases[index];
      phraseEl.innerHTML = '';

      const spans = [];
      for (const char of text) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = char;
        phraseEl.appendChild(span);
        spans.push(span);
      }

      const cursor = document.createElement('span');
      cursor.className = 'cursor';
      phraseEl.appendChild(cursor);

      // Escribir letra por letra con un destello rosado pasajero
      for (let i = 0; i < spans.length; i++) {
        const span = spans[i];
        span.classList.add('visible', 'glow');
        setTimeout(() => {
          span.classList.remove('glow');
        }, 420);
        await wait(CONFIG.typeSpeedMs);
      }

      await wait(CONFIG.holdPhraseMs);

      // Borrar suavemente desde el final
      for (let i = spans.length - 1; i >= 0; i--) {
        spans[i].classList.remove('visible');
        await wait(CONFIG.eraseSpeedMs);
      }

      await wait(CONFIG.pauseBetweenMs);
      index = (index + 1) % CONFIG.phrases.length;
    }
  }

  runPhraseLoop();

  // =========================================================================
  // 6. Música de fondo: "Room - Jihyo" (MP3 local + piano Fmaj7–Cmaj7)
  // =========================================================================
  class RoomPianoFallback {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.dryBus = null;
      this.timer = null;
      this.isPlaying = false;
      this.step = 0;

      // Acordes base de "Room" (Jihyo): Fmaj7 <-> Cmaj7 en Do mayor (~104 BPM)
      this.sequence = [
        // Compás 1: Fmaj7
        { notes: [41, 60, 64, 67, 69], dur: 1.7, vel: 0.16 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [69, 72], dur: 0.9, vel: 0.14 },
        { notes: [67], dur: 0.8, vel: 0.12 },
        { notes: [64, 69], dur: 1.2, vel: 0.15 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [60, 64], dur: 0.9, vel: 0.12 },
        { notes: [67], dur: 0.8, vel: 0.13 },
        // Compás 2: Cmaj7
        { notes: [36, 55, 59, 60, 64], dur: 1.7, vel: 0.16 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [67, 71], dur: 0.9, vel: 0.14 },
        { notes: [64], dur: 0.8, vel: 0.12 },
        { notes: [60, 67], dur: 1.2, vel: 0.15 },
        { notes: [], dur: 0, vel: 0 },
        { notes: [59, 64], dur: 0.9, vel: 0.12 },
        { notes: [62], dur: 0.8, vel: 0.12 }
      ];
      // Corcheas a ~104 BPM (60000 / 104 / 2 ≈ 288 ms)
      this.stepMs = 288;
    }

    initContext() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.52;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.29;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.26;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 1350;

      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(this.master);

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.85;
      this.dryBus.connect(this.master);
      this.dryBus.connect(delay);

      this.master.connect(this.ctx.destination);
    }

    midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    playNote(midi, duration, velocity) {
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const freq = this.midiToFreq(midi);

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.14, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2100, freq * 4.5), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.3), now + duration);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(velocity, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(this.dryBus);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    async start() {
      this.initContext();
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.tick();
      this.timer = setInterval(() => this.tick(), this.stepMs);
    }

    tick() {
      if (!this.isPlaying) return;
      const event = this.sequence[this.step % this.sequence.length];
      for (const midi of event.notes) {
        this.playNote(midi, event.dur, event.vel);
      }
      this.step++;
    }

    stop() {
      this.isPlaying = false;
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }
  }

  const roomPiano = new RoomPianoFallback();
  let audioObjectUrl = null;
  let trackLabel = CONFIG.audioTitle;
  let activeMode = 'none'; // 'mp3' | 'piano' | 'none'

  bgMusic.volume = 0.72;

  function updateAudioButton() {
    if (activeMode === 'mp3' && !bgMusic.paused) {
      audioBtn.textContent = `♪ ${trackLabel}`;
      audioBtn.classList.add('is-playing');
    } else if (activeMode === 'piano' && roomPiano.isPlaying) {
      audioBtn.textContent = `♪ ${CONFIG.audioTitle} (piano)`;
      audioBtn.classList.add('is-playing');
    } else {
      audioBtn.textContent = `♪ ${trackLabel}`;
      audioBtn.classList.remove('is-playing');
    }
  }

  async function startMusic() {
    roomPiano.stop();
    try {
      await bgMusic.play();
      activeMode = 'mp3';
    } catch {
      // Si room.mp3 no está en la carpeta o no se pudo cargar, usa el piano Fmaj7–Cmaj7
      await roomPiano.start();
      activeMode = 'piano';
    }
    updateAudioButton();
  }

  function stopMusic() {
    bgMusic.pause();
    roomPiano.stop();
    activeMode = 'none';
    updateAudioButton();
  }

  function isAudioPlaying() {
    return (activeMode === 'mp3' && !bgMusic.paused) || (activeMode === 'piano' && roomPiano.isPlaying);
  }

  let autoStarted = false;

  audioBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    autoStarted = true;
    if (isAudioPlaying()) {
      stopMusic();
    } else {
      await startMusic();
    }
  });

  audioFileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    autoStarted = true;
    audioFileInput.click();
  });

  audioFileInput.addEventListener('change', async () => {
    const file = audioFileInput.files?.[0];
    if (!file) return;
    if (audioObjectUrl) {
      URL.revokeObjectURL(audioObjectUrl);
    }
    audioObjectUrl = URL.createObjectURL(file);
    bgMusic.src = audioObjectUrl;
    trackLabel = file.name.replace(/\.[^.]+$/, '') || CONFIG.audioTitle;
    await startMusic();
  });

  async function handleFirstInteraction(e) {
    if (autoStarted) return;
    if (
      e.target instanceof Node &&
      (audioBtn.contains(e.target) || audioFileBtn.contains(e.target))
    ) {
      return;
    }
    autoStarted = true;
    await startMusic();
  }

  window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
  window.addEventListener('keydown', handleFirstInteraction, { once: true });
  updateAudioButton();
})();
