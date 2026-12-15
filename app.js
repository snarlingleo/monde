/* ==========================================================================
   MON MONDE PUZZLE - MOTEUR PRINCIPAL, DÉCOUPE BÉZIER, INDEXEDDB & INTERACTIONS
   ========================================================================== */

(() => {
  'use strict';

  // --- CONFIGURATION DES NIVEAUX (1 À 4 ÉTOILES) ---
  const LEVELS = {
    1: { cols: 2, rows: 2 }, // 4 pièces
    2: { cols: 3, rows: 2 }, // 6 pièces
    3: { cols: 3, rows: 3 }, // 9 pièces
    4: { cols: 4, rows: 3 }  // 12 pièces
  };

  const FRENCH_NUMBERS = [
    '', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six',
    'Sept', 'Huit', 'Neuf', 'Dix', 'Onze', 'Douze'
  ];

  // --- ÉTAT GLOBAL DE L'APPLICATION ---
  const state = {
    theme: 'theme-feerique',
    level: 1,
    category: 'aventures',
    classicPieces: true,
    showGhost: true,
    unlockedStickers: [],
    familyPhotos: [], // [{ id, dataUrl }]
    birthdays: [
      { name: '', date: '' },
      { name: '', date: '' },
      { name: 'Maman', date: '' },
      { name: 'Papa', date: '' }
    ],
    todayBirthdayName: null,

    // État de la partie en cours
    currentPuzzle: null,
    sourceCanvas: document.createElement('canvas'),
    boardSize: 420,
    pieces: [],
    placedCount: 0,
    activePiece: null,
    dragOffsetX: 0,
    dragOffsetY: 0,
    inactivityTimer: null,
    confettiAnimId: null,
    currentStoryId: 'licorne',
    cakeCandles: [true, true, true, true]
  };

  // --- INDEXEDDB POUR STOCKER LES PHOTOS DE FAMILLE HAUTE QUALITÉ ---
  const FamilyDB = {
    dbName: 'MonMondePuzzleDB',
    storeName: 'photos',

    open() {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(this.dbName, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },

    async getAllPhotos() {
      try {
        const db = await this.open();
        return new Promise((resolve) => {
          const tx = db.transaction(this.storeName, 'readonly');
          const store = tx.objectStore(this.storeName);
          const req = store.getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve([]);
        });
      } catch {
        return [];
      }
    },

    async savePhoto(photoObj) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(this.storeName, 'readwrite');
        tx.objectStore(this.storeName).put(photoObj);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },

    async deletePhoto(id) {
      const db = await this.open();
      return new Promise((resolve) => {
        const tx = db.transaction(this.storeName, 'readwrite');
        tx.objectStore(this.storeName).delete(id);
        tx.oncomplete = () => resolve();
      });
    }
  };

  // --- INITIALISATION ---
  async function init() {
    registerServiceWorker();
    AudioEngine.init();
    loadPreferences();
    state.familyPhotos = await FamilyDB.getAllPhotos();
    checkAutoNightTheme();
    checkTodayBirthday();
    setupLivingSky();
    setupMascot();
    setupHoldButtons();
    setupNavigation();
    setupGameControls();
    setupModals();
    setupParentsCorner();
    renderPuzzleGrid();
    updateStickerBadge();
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // --- PRÉFÉRENCES & SAUVEGARDE LOCALE ---
  function loadPreferences() {
    try {
      const savedStickers = JSON.parse(localStorage.getItem('mmp_stickers') || '[]');
      if (Array.isArray(savedStickers)) state.unlockedStickers = savedStickers;

      const savedClassic = localStorage.getItem('mmp_classic_pieces');
      if (savedClassic !== null) state.classicPieces = savedClassic === 'true';

      const savedBdays = JSON.parse(localStorage.getItem('mmp_birthdays') || 'null');
      if (Array.isArray(savedBdays) && savedBdays.length === 4) {
        state.birthdays = savedBdays;
      }

      const savedTheme = localStorage.getItem('mmp_theme');
      if (savedTheme) applyTheme(savedTheme, false);
    } catch {
      // Valeurs par défaut conservées
    }
  }

  function saveStickers() {
    localStorage.setItem('mmp_stickers', JSON.stringify(state.unlockedStickers));
    updateStickerBadge();
  }

  function checkAutoNightTheme() {
    const manualTheme = localStorage.getItem('mmp_theme');
    if (manualTheme) return;
    const hour = new Date().getHours();
    if (hour >= 19 || hour < 7) {
      applyTheme('theme-nuit', false);
    }
  }

  function applyTheme(themeName, persist = true) {
    state.theme = themeName;
    document.body.className = themeName;
    document.querySelectorAll('.theme-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === themeName);
    });
    if (persist) {
      localStorage.setItem('mmp_theme', themeName);
    }
    AudioEngine.setNightMode(themeName === 'theme-nuit');
  }

  // --- GESTION ANNIVERSAIRE DU JOUR ---
  function checkTodayBirthday() {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const todayMMDD = `${mm}-${dd}`;

    const match = state.birthdays.find((b) => b.date && b.date.endsWith(todayMMDD));
    const banner = document.getElementById('birthday-banner');
    const bdayCatBtn = document.getElementById('cat-btn-birthday');

    if (match) {
      state.todayBirthdayName = match.name || 'Mon Cœur';
      document.getElementById('birthday-banner-name').textContent =
        `Joyeux Anniversaire ${state.todayBirthdayName} !`;
      banner.classList.remove('hidden');
      bdayCatBtn.classList.remove('hidden');
    } else {
      state.todayBirthdayName = null;
      banner.classList.add('hidden');
      // Toujours accessible si déjà débloqué ou dans l'onglet si souhaité
      bdayCatBtn.classList.remove('hidden');
    }
  }

  // --- DÉCOR VIVANT (SOLEIL & NUAGES INTERACTIFS) ---
  function setupLivingSky() {
    const sun = document.getElementById('interactive-sun');
    sun.addEventListener('pointerdown', () => {
      AudioEngine.playMagicSparkle();
      sun.classList.remove('spin-joy');
      void sun.offsetWidth;
      sun.classList.add('spin-joy');
      triggerMascotJump('☀️');
    });

    document.querySelectorAll('.cloud-btn').forEach((cloud) => {
      cloud.addEventListener('pointerdown', (e) => {
        AudioEngine.playMagicSparkle();
        const rect = cloud.getBoundingClientRect();
        spawnFallingStars(rect.left + rect.width / 2, rect.bottom - 10);
      });
    });
  }

  function spawnFallingStars(x, y) {
    const layer = document.getElementById('falling-stars-layer');
    const icons = ['⭐', '✨', '🌟', '💫'];
    for (let i = 0; i < 6; i++) {
      const el = document.createElement('div');
      el.className = 'star-drop';
      el.textContent = icons[i % icons.length];
      el.style.left = `${x + (Math.random() * 90 - 45)}px`;
      el.style.top = `${y + (Math.random() * 20 - 10)}px`;
      el.style.animationDelay = `${i * 0.08}s`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  // --- MASCOTTE INTERACTIVE ---
  function setupMascot() {
    const mascot = document.getElementById('mascot-btn');
    mascot.addEventListener('pointerdown', () => {
      AudioEngine.playMagicSparkle();
      const emojis = ['💖', '⭐', '🦄', '🌈', '👏'];
      triggerMascotJump(emojis[Math.floor(Math.random() * emojis.length)]);
    });
  }

  function triggerMascotJump(symbol = '✨') {
    const mascot = document.getElementById('mascot-btn');
    const bubble = document.getElementById('mascot-bubble');
    mascot.classList.remove('hint-point', 'jump');
    void mascot.offsetWidth;
    mascot.classList.add('jump');
    bubble.textContent = symbol;
    bubble.classList.remove('hidden');
    setTimeout(() => {
      mascot.classList.remove('jump');
      bubble.classList.add('hidden');
    }, 1300);
  }

  function setMascotHint(active) {
    const mascot = document.getElementById('mascot-btn');
    const bubble = document.getElementById('mascot-bubble');
    if (active) {
      mascot.classList.add('hint-point');
      bubble.textContent = '👉🪄';
      bubble.classList.remove('hidden');
    } else {
      mascot.classList.remove('hint-point');
      bubble.classList.add('hidden');
    }
  }

  // --- VERROUILLAGE PARENTAL PAR APPUI LONG (2.5 SECONDES) ---
  function setupHoldButtons() {
    document.querySelectorAll('.hold-btn').forEach((btn) => {
      let holdTimeout = null;

      const startHold = (e) => {
        e.preventDefault();
        btn.classList.add('holding');
        holdTimeout = setTimeout(() => {
          btn.classList.remove('holding');
          if (navigator.vibrate) navigator.vibrate(40);
          AudioEngine.playPop();
          const action = btn.dataset.holdAction;
          if (action === 'parents') openParentsModal();
          if (action === 'home') returnToHome();
        }, 2500);
      };

      const cancelHold = () => {
        btn.classList.remove('holding');
        if (holdTimeout) {
          clearTimeout(holdTimeout);
          holdTimeout = null;
        }
      };

      btn.addEventListener('pointerdown', startHold);
      btn.addEventListener('pointerup', cancelHold);
      btn.addEventListener('pointerleave', cancelHold);
      btn.addEventListener('pointercancel', cancelHold);
    });
  }

  // --- NAVIGATION ACCUEIL ---
  function setupNavigation() {
    // Thèmes
    document.querySelectorAll('.theme-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        AudioEngine.playPop();
        applyTheme(btn.dataset.theme, true);
      });
    });

    // Difficulté (1 à 4 étoiles)
    document.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        AudioEngine.playPop();
        state.level = Number(btn.dataset.level);
        document.querySelectorAll('.diff-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Catégories
    document.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        AudioEngine.playPop();
        state.category = btn.dataset.category;
        document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderPuzzleGrid();
      });
    });

    // Ouverture Album Gommettes
    document.getElementById('btn-open-stickers').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      openStickersModal();
    });

    // Ouverture Boîte à Histoires
    document.getElementById('btn-open-stories').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      openStoryModal(state.currentStoryId);
    });

    // Ouverture Écran Anniversaire
    document.getElementById('btn-open-birthday').addEventListener('pointerdown', () => {
      AudioEngine.playHappyBirthday();
      openBirthdayModal();
    });
  }

  // --- RENDU DE LA GRILLE DES PUZZLES ---
  function renderPuzzleGrid() {
    const grid = document.getElementById('puzzle-grid');
    grid.innerHTML = '';

    if (state.category === 'famille') {
      if (state.familyPhotos.length === 0) {
        const emptyCard = document.createElement('div');
        emptyCard.className = 'puzzle-card';
        emptyCard.style.gridColumn = '1 / -1';
        emptyCard.style.padding = '28px';
        emptyCard.style.textAlign = 'center';
        emptyCard.innerHTML = `<div style="font-size:54px;">📸🔒</div><p style="font-weight:800;margin-top:8px;">Demande à Papa ou Maman d’ajouter une photo dans le Coin Parents !</p>`;
        grid.appendChild(emptyCard);
        return;
      }

      state.familyPhotos.forEach((photo, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'puzzle-card';
        const img = document.createElement('img');
        img.src = photo.dataUrl;
        img.alt = `Photo famille ${index + 1}`;
        card.appendChild(img);

        if (state.unlockedStickers.includes(photo.id)) {
          const badge = document.createElement('div');
          badge.className = 'puzzle-card-badge';
          badge.textContent = '⭐';
          card.appendChild(badge);
        }

        card.addEventListener('pointerdown', () => {
          AudioEngine.playPop();
          startFamilyPuzzle(photo, index);
        });
        grid.appendChild(card);
      });
      return;
    }

    const items = PUZZLE_CATALOG.filter((p) => p.category === state.category);
    items.forEach((puzzle) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'puzzle-card';

      const thumb = document.createElement('canvas');
      IllustrationRenderer.renderToCanvas(puzzle.id, thumb);
      card.appendChild(thumb);

      if (puzzle.symbol) {
        const sym = document.createElement('div');
        sym.className = 'puzzle-card-symbol';
        sym.textContent = puzzle.symbol;
        card.appendChild(sym);
      }

      if (state.unlockedStickers.includes(puzzle.id)) {
        const badge = document.createElement('div');
        badge.className = 'puzzle-card-badge';
        badge.textContent = '⭐';
        card.appendChild(badge);
      }

      card.addEventListener('pointerdown', () => {
        AudioEngine.playPop();
        startCatalogPuzzle(puzzle);
      });

      grid.appendChild(card);
    });
  }

  // --- DÉMARRAGE D'UN PUZZLE ---
  function startCatalogPuzzle(puzzle) {
    state.currentPuzzle = { ...puzzle, isCustomPhoto: false };
    IllustrationRenderer.renderToCanvas(puzzle.id, state.sourceCanvas);
    AudioEngine.speak(puzzle.title);
    launchGameBoard();
  }

  function startFamilyPuzzle(photoObj, index) {
    const img = new Image();
    img.onload = () => {
      state.currentPuzzle = {
        id: photoObj.id,
        category: 'famille',
        title: `Notre belle photo de famille`,
        emoji: '💖',
        speechVictory: 'Bravo ! Quel magnifique souvenir de famille !',
        isCustomPhoto: true,
        imageElement: img
      };
      IllustrationRenderer.renderToCanvas(photoObj.id, state.sourceCanvas, img);
      AudioEngine.speak('Puzzle photo de famille !');
      launchGameBoard();
    };
    img.src = photoObj.dataUrl;
  }

  function launchGameBoard() {
    document.getElementById('screen-home').classList.remove('active');
    document.getElementById('screen-game').classList.add('active');

    AudioEngine.resetCombo();
    state.placedCount = 0;
    state.activePiece = null;
    setMascotHint(false);

    computeBoardDimensions();
    generatePuzzlePieces();
    drawBoardBackground();
    renderProgressStars();
    resetInactivityTimer();
  }

  function returnToHome() {
    clearInactivityTimer();
    AudioEngine.stopSpeech();
    document.getElementById('drag-layer').innerHTML = '';
    document.getElementById('screen-game').classList.remove('active');
    document.getElementById('screen-home').classList.add('active');
    renderPuzzleGrid();
  }

  function computeBoardDimensions() {
    const isLandscape = window.innerWidth > window.innerHeight;
    const maxW = isLandscape ? window.innerWidth * 0.52 : window.innerWidth * 0.86;
    const maxH = isLandscape ? window.innerHeight * 0.78 : window.innerHeight * 0.48;
    const size = Math.floor(Math.min(maxW, maxH, 520));
    state.boardSize = Math.max(240, size);

    const boardCanvas = document.getElementById('board-canvas');
    boardCanvas.width = state.boardSize;
    boardCanvas.height = state.boardSize;
  }

  // --- GÉNÉRATION DES PIÈCES (COURBES DE BÉZIER OU CARRÉS SIMPLES) ---
  function generatePuzzlePieces() {
    const { cols, rows } = LEVELS[state.level];
    const cellW = state.boardSize / cols;
    const cellH = state.boardSize / rows;
    const tabSize = state.classicPieces ? Math.min(cellW, cellH) * 0.22 : 0;

    // Matrice des tenons/encoches (-1 = creux, 0 = plat, 1 = bosse)
    const vEdges = Array.from({ length: rows }, () => Array(cols + 1).fill(0));
    const hEdges = Array.from({ length: rows + 1 }, () => Array(cols).fill(0));

    if (state.classicPieces) {
      for (let r = 0; r < rows; r++) {
        for (let c = 1; c < cols; c++) {
          vEdges[r][c] = (r + c) % 2 === 0 ? 1 : -1;
        }
      }
      for (let r = 1; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          hEdges[r][c] = (r + c) % 2 === 0 ? -1 : 1;
        }
      }
    }

    const pieces = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const edges = {
          top: -hEdges[r][c],
          right: vEdges[r][c + 1],
          bottom: hEdges[r + 1][c],
          left: -vEdges[r][c]
        };

        const pad = Math.ceil(tabSize + 6);
        const canvasW = Math.ceil(cellW + pad * 2);
        const canvasH = Math.ceil(cellH + pad * 2);

        const pCanvas = document.createElement('canvas');
        pCanvas.width = canvasW;
        pCanvas.height = canvasH;
        pCanvas.className = 'puzzle-piece-canvas';
        const pCtx = pCanvas.getContext('2d');

        // Découpe vectorielle avec courbes de Bézier
        pCtx.save();
        tracePiecePath(pCtx, pad, pad, cellW, cellH, tabSize, edges);
        pCtx.clip();

        // Dessin de la portion correspondante de l'illustration 800x800
        const scale = 800 / state.boardSize;
        const sx = (c * cellW - pad) * scale;
        const sy = (r * cellH - pad) * scale;
        const sw = canvasW * scale;
        const sh = canvasH * scale;
        pCtx.drawImage(state.sourceCanvas, sx, sy, sw, sh, 0, 0, canvasW, canvasH);
        pCtx.restore();

        // Bordure douce lumineuse pour bien distinguer la pièce à 4 ans
        pCtx.save();
        tracePiecePath(pCtx, pad, pad, cellW, cellH, tabSize, edges);
        pCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        pCtx.lineWidth = 3;
        pCtx.stroke();
        pCtx.strokeStyle = 'rgba(45, 42, 74, 0.25)';
        pCtx.lineWidth = 1.5;
        pCtx.stroke();
        pCtx.restore();

        const pieceObj = {
          id: `${r}_${c}`,
          r,
          c,
          edges,
          pad,
          cellW,
          cellH,
          tabSize,
          canvas: pCanvas,
          placed: false,
          slotEl: null
        };

        attachPieceEvents(pieceObj);
        pieces.push(pieceObj);
      }
    }

    // Mélange aléatoire de la pioche
    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
    }

    state.pieces = pieces;
    renderTrayPieces();
  }

  // Tracé géométrique d'une pièce de puzzle (4 côtés avec encoches Bézier)
  function tracePiecePath(ctx, x, y, w, h, tab, edges) {
    ctx.beginPath();
    ctx.moveTo(x, y);

    // Haut
    drawEdgeBezier(ctx, x, y, x + w, y, edges.top, tab);
    // Droite
    drawEdgeBezier(ctx, x + w, y, x + w, y + h, edges.right, tab);
    // Bas
    drawEdgeBezier(ctx, x + w, y + h, x, y + h, edges.bottom, tab);
    // Gauche
    drawEdgeBezier(ctx, x, y + h, x, y, edges.left, tab);

    ctx.closePath();
  }

  function drawEdgeBezier(ctx, x1, y1, x2, y2, dir, tab) {
    if (dir === 0 || tab === 0) {
      ctx.lineTo(x2, y2);
      return;
    }
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    // Normale sortante (sens horaire)
    const nx = uy * dir;
    const ny = -ux * dir;

    const p1x = x1 + dx * 0.36;
    const p1y = y1 + dy * 0.36;
    const p2x = x1 + dx * 0.64;
    const p2y = y1 + dy * 0.64;
    const midX = x1 + dx * 0.5 + nx * tab;
    const midY = y1 + dy * 0.5 + ny * tab;

    ctx.lineTo(p1x, p1y);
    ctx.bezierCurveTo(
      p1x - ux * tab * 0.25 + nx * tab * 0.85,
      p1y - uy * tab * 0.25 + ny * tab * 0.85,
      midX - ux * tab * 0.65,
      midY - uy * tab * 0.65,
      midX,
      midY
    );
    ctx.bezierCurveTo(
      midX + ux * tab * 0.65,
      midY + uy * tab * 0.65,
      p2x + ux * tab * 0.25 + nx * tab * 0.85,
      p2y + uy * tab * 0.25 + ny * tab * 0.85,
      p2x,
      p2y
    );
    ctx.lineTo(x2, y2);
  }

  // --- AFFICHAGE DE LA PIOCHE ---
  function renderTrayPieces() {
    const tray = document.getElementById('tray-wrapper');
    tray.innerHTML = '';
    const { cols, rows } = LEVELS[state.level];
    const total = cols * rows;

    const trayRect = tray.getBoundingClientRect();
    const areaPerPiece = ((trayRect.width || 300) * (trayRect.height || 300)) / total;
    const maxThumb = Math.max(64, Math.min(130, Math.sqrt(areaPerPiece) * 0.78));

    state.pieces.forEach((piece) => {
      if (piece.placed) return;
      const slot = document.createElement('div');
      slot.className = 'tray-slot';

      const ratio = piece.canvas.width / piece.canvas.height;
      const w = ratio >= 1 ? maxThumb : maxThumb * ratio;
      const h = ratio >= 1 ? maxThumb / ratio : maxThumb;

      piece.canvas.style.width = `${Math.round(w)}px`;
      piece.canvas.style.height = `${Math.round(h)}px`;
      piece.canvas.style.position = 'static';

      slot.appendChild(piece.canvas);
      tray.appendChild(slot);
      piece.slotEl = slot;
    });
  }

  // --- DESSIN DU CADRE CENTRAL (FILIGRANE + PIÈCES VERROUILLÉES) ---
  function drawBoardBackground() {
    const boardCanvas = document.getElementById('board-canvas');
    const ctx = boardCanvas.getContext('2d');
    const s = state.boardSize;
    ctx.clearRect(0, 0, s, s);

    // 1. Filigrane d'aide (opacité 22 %)
    if (state.showGhost) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.drawImage(state.sourceCanvas, 0, 0, s, s);
      ctx.restore();
    }

    // 2. Silhouettes des emplacements
    const { cols, rows } = LEVELS[state.level];
    const cellW = s / cols;
    const cellH = s / rows;
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 42, 74, 0.16)';
    ctx.lineWidth = 2;
    state.pieces.forEach((p) => {
      tracePiecePath(ctx, p.c * cellW, p.r * cellH, cellW, cellH, p.tabSize, p.edges);
      ctx.stroke();
    });
    ctx.restore();

    // 3. Dessin des pièces déjà verrouillées (en arrière-plan, z-index inférieur aux pièces mobiles)
    state.pieces.forEach((p) => {
      if (p.placed) {
        const destX = p.c * cellW - p.pad;
        const destY = p.r * cellH - p.pad;
        ctx.drawImage(p.canvas, destX, destY);
      }
    });
  }

  // --- GLISSER-DÉPOSER TACTILE FLUIDE (POINTER EVENTS) ---
  function attachPieceEvents(piece) {
    const el = piece.canvas;

    el.addEventListener('pointerdown', (e) => {
      if (piece.placed) return;
      e.preventDefault();
      resetInactivityTimer();
      setMascotHint(false);
      AudioEngine.playPop();

      state.activePiece = piece;
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      el.classList.remove('hint-pulse');

      // Taille réelle à l'échelle du plateau lors du déplacement
      el.style.width = `${piece.canvas.width}px`;
      el.style.height = `${piece.canvas.height}px`;
      el.style.position = 'fixed';

      state.dragOffsetX = piece.canvas.width / 2;
      state.dragOffsetY = piece.canvas.height / 2;

      document.getElementById('drag-layer').appendChild(el);
      movePieceToPointer(e.clientX, e.clientY);
    });

    el.addEventListener('pointermove', (e) => {
      if (state.activePiece !== piece) return;
      e.preventDefault();
      movePieceToPointer(e.clientX, e.clientY);
    });

    const endDrag = (e) => {
      if (state.activePiece !== piece) return;
      el.classList.remove('dragging');
      state.activePiece = null;

      if (!checkPieceSnap(piece)) {
        // Retour doux dans son emplacement de pioche
        renderTrayPieces();
      }
      resetInactivityTimer();
    };

    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
  }

  function movePieceToPointer(clientX, clientY) {
    const piece = state.activePiece;
    if (!piece) return;
    piece.canvas.style.left = `${clientX - state.dragOffsetX}px`;
    piece.canvas.style.top = `${clientY - state.dragOffsetY}px`;
  }

  // --- AIMANTATION (TOLÉRANCE 38PX) ---
  function checkPieceSnap(piece) {
    const boardRect = document.getElementById('board-canvas').getBoundingClientRect();
    const pieceRect = piece.canvas.getBoundingClientRect();

    const targetX = boardRect.left + piece.c * piece.cellW - piece.pad;
    const targetY = boardRect.top + piece.r * piece.cellH - piece.pad;

    const dist = Math.hypot(pieceRect.left - targetX, pieceRect.top - targetY);
    if (dist <= 38) {
      lockPiece(piece);
      return true;
    }
    return false;
  }

  function lockPiece(piece) {
    piece.placed = true;
    piece.canvas.remove();
    state.placedCount++;

    // Effets sensoriels
    AudioEngine.playPieceSnap();
    if (navigator.vibrate) navigator.vibrate(30);
    triggerSnapFlash();
    triggerMascotJump('🌟');

    // Comptage vocal en mode Chiffres
    if (state.currentPuzzle.type === 'number') {
      const word = FRENCH_NUMBERS[state.placedCount];
      if (word) AudioEngine.speak(word, 1.0);
    }

    drawBoardBackground();
    renderProgressStars();

    if (state.placedCount >= state.pieces.length) {
      clearInactivityTimer();
      setTimeout(handlePuzzleVictory, 450);
    }
  }

  function triggerSnapFlash() {
    const flash = document.getElementById('snap-flash');
    flash.classList.remove('active');
    void flash.offsetWidth;
    flash.classList.add('active');
  }

  function renderProgressStars() {
    const bar = document.getElementById('game-progress-stars');
    bar.innerHTML = '';
    state.pieces.forEach((_, idx) => {
      const span = document.createElement('span');
      span.textContent = idx < state.placedCount ? '⭐' : '☆';
      bar.appendChild(span);
    });
  }

  // --- BAGUETTE MAGIQUE & DÉTECTION D'INACTIVITÉ (20 SECONDES) ---
  function setupGameControls() {
    const ghostBtn = document.getElementById('btn-toggle-ghost');
    ghostBtn.addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      state.showGhost = !state.showGhost;
      ghostBtn.classList.toggle('active', state.showGhost);
      drawBoardBackground();
    });

    document.getElementById('btn-magic-wand').addEventListener('pointerdown', () => {
      useMagicWand(true);
    });
  }

  function resetInactivityTimer() {
    clearInactivityTimer();
    state.inactivityTimer = setTimeout(() => {
      useMagicWand(false);
    }, 20000);
  }

  function clearInactivityTimer() {
    if (state.inactivityTimer) {
      clearTimeout(state.inactivityTimer);
      state.inactivityTimer = null;
    }
  }

  function useMagicWand(autoPlace) {
    const remaining = state.pieces.filter((p) => !p.placed);
    if (remaining.length === 0) return;
    const chosen = remaining[0];

    AudioEngine.playMagicSparkle();
    setMascotHint(true);

    if (autoPlace) {
      lockPiece(chosen);
      resetInactivityTimer();
    } else {
      chosen.canvas.classList.add('hint-pulse');
    }
  }

  // --- CÉLÉBRATION DE VICTOIRE, BALLONS & CONFETTIS ---
  function handlePuzzleVictory() {
    const puzzle = state.currentPuzzle;
    if (!state.unlockedStickers.includes(puzzle.id)) {
      state.unlockedStickers.push(puzzle.id);
      saveStickers();
    }

    // Miniature de récompense
    const thumbCanvas = document.getElementById('victory-thumb-canvas');
    const tCtx = thumbCanvas.getContext('2d');
    tCtx.clearRect(0, 0, 220, 220);
    tCtx.drawImage(state.sourceCanvas, 0, 0, 220, 220);

    // Bouton Tracé au doigt uniquement pour Alphabet & Chiffres
    const traceBtn = document.getElementById('btn-victory-trace');
    traceBtn.classList.toggle('hidden', !puzzle.tracePoints);

    // Bouton Histoire uniquement pour les puzzles avec histoire
    const storyBtn = document.getElementById('btn-victory-story');
    const hasStory = Boolean(PUZZLE_STORIES[puzzle.id]);
    storyBtn.classList.toggle('hidden', !hasStory);
    if (hasStory) state.currentStoryId = puzzle.id;

    document.getElementById('modal-victory').classList.remove('hidden');
    AudioEngine.playVictoryFanfare();

    setTimeout(() => {
      AudioEngine.playRandomFamilyPraise(puzzle.speechVictory);
    }, 1100);

    launchConfetti();
    launchPoppableBalloons();
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const colors = ['#FF6B9D', '#FFD166', '#06D6A0', '#4CC9F0', '#9B5DE5'];

    const particles = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      r: Math.random() * 8 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      vy: Math.random() * 3 + 2.2,
      vx: Math.random() * 2 - 1,
      rot: Math.random() * 360
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx;
        p.rot += 4;
        if (p.y > canvas.height) p.y = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      });
      state.confettiAnimId = requestAnimationFrame(render);
    };
    render();
  }

  function stopConfetti() {
    if (state.confettiAnimId) {
      cancelAnimationFrame(state.confettiAnimId);
      state.confettiAnimId = null;
    }
  }

  function launchPoppableBalloons() {
    const layer = document.getElementById('balloons-layer');
    layer.innerHTML = '';
    const colors = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#FF70A6', '#9B5DE5'];

    for (let i = 0; i < 14; i++) {
      const b = document.createElement('div');
      b.className = 'balloon';
      b.style.left = `${8 + Math.random() * 80}%`;
      b.style.backgroundColor = colors[i % colors.length];
      b.style.animationDuration = `${5.5 + Math.random() * 3.5}s`;
      b.style.animationDelay = `${i * 0.35}s`;

      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        AudioEngine.playPop();
        if (navigator.vibrate) navigator.vibrate(25);
        spawnFallingStars(e.clientX, e.clientY);
        b.remove();
      });

      layer.appendChild(b);
    }
  }

  // --- MODALES (VICTOIRE, TRACÉ, HISTOIRES, GOMMETTES, ANNIVERSAIRE) ---
  function setupModals() {
    // Victoire
    document.getElementById('btn-victory-voice').addEventListener('pointerdown', () => {
      AudioEngine.playRandomFamilyPraise(state.currentPuzzle.speechVictory);
    });

    document.getElementById('btn-victory-trace').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      openTraceModal(state.currentPuzzle);
    });

    document.getElementById('btn-victory-story').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      closeVictoryModal();
      returnToHome();
      openStoryModal(state.currentPuzzle.id);
    });

    document.getElementById('btn-victory-home').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      closeVictoryModal();
      returnToHome();
    });

    // Tracé au doigt
    document.getElementById('btn-trace-reset').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      openTraceModal(state.currentPuzzle);
    });
    document.getElementById('btn-trace-close').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      document.getElementById('modal-trace').classList.add('hidden');
    });

    // Histoires & Pont Alexa
    document.getElementById('btn-story-close').addEventListener('pointerdown', () => {
      AudioEngine.stopSpeech();
      document.getElementById('modal-story').classList.add('hidden');
    });
    document.getElementById('btn-story-play').addEventListener('pointerdown', () => {
      const story = PUZZLE_STORIES[state.currentStoryId];
      if (!story) return;
      AudioEngine.playStoryEffect(story.soundEffect);
      setTimeout(() => AudioEngine.speak(story.text, 0.90), 500);
    });
    document.getElementById('btn-story-stop').addEventListener('pointerdown', () => {
      AudioEngine.stopSpeech();
    });
    document.getElementById('btn-alexa-speak').addEventListener('pointerdown', () => {
      const story = PUZZLE_STORIES[state.currentStoryId];
      if (story) AudioEngine.speak(`Dis : ${story.alexaPhrase}`, 0.92);
    });

    // Gommettes
    document.getElementById('btn-stickers-close').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      document.getElementById('modal-stickers').classList.add('hidden');
    });

    // Anniversaire
    document.getElementById('btn-birthday-close').addEventListener('pointerdown', () => {
      AudioEngine.playPop();
      document.getElementById('modal-birthday').classList.add('hidden');
    });
    document.getElementById('btn-birthday-song').addEventListener('pointerdown', () => {
      AudioEngine.playHappyBirthday();
    });
    document.getElementById('btn-birthday-puzzle').addEventListener('pointerdown', () => {
      document.getElementById('modal-birthday').classList.add('hidden');
      const bdayPuzzle = PUZZLE_CATALOG.find((p) => p.id === 'anniversaire');
      if (bdayPuzzle) startCatalogPuzzle(bdayPuzzle);
    });
  }

  function closeVictoryModal() {
    stopConfetti();
    document.getElementById('balloons-layer').innerHTML = '';
    document.getElementById('modal-victory').classList.add('hidden');
  }

  // --- MINI-JEU : TRACE AVEC TON DOIGT ---
  function openTraceModal(puzzle) {
    if (!puzzle || !puzzle.tracePoints) return;
    document.getElementById('modal-trace').classList.remove('hidden');
    document.getElementById('trace-symbol-badge').textContent = puzzle.symbol;

    const canvas = document.getElementById('trace-canvas');
    const ctx = canvas.getContext('2d');
    const size = 500;
    const stars = puzzle.tracePoints.map((pt) => ({
      x: pt.x * size,
      y: pt.y * size,
      lit: false
    }));

    let completed = false;

    const drawTrace = () => {
      ctx.clearRect(0, 0, size, size);

      // Symbole en filigrane géant
      ctx.fillStyle = 'rgba(255, 107, 157, 0.14)';
      ctx.font = '900 360px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(puzzle.symbol, size / 2, size / 2 + 16);

      // Ligne pointillée reliant les étoiles
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 10;
      ctx.setLineDash([14, 14]);
      ctx.beginPath();
      stars.forEach((s, i) => {
        if (i === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Dessin de chaque étoile
      stars.forEach((s, i) => {
        IllustrationRenderer.drawStarShape(
          ctx, s.x, s.y, 5,
          s.lit ? 34 : 26,
          s.lit ? 16 : 12,
          s.lit ? '#06D6A0' : '#FFFFFF',
          s.lit ? '#049A73' : '#FF9F1C'
        );
        ctx.fillStyle = s.lit ? '#FFFFFF' : '#2D2A4A';
        ctx.font = '900 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), s.x, s.y + 2);
      });
    };

    const checkTouch = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = size / rect.width;
      const scaleY = size / rect.height;
      const px = (clientX - rect.left) * scaleX;
      const py = (clientY - rect.top) * scaleY;

      let newlyLit = false;
      stars.forEach((s) => {
        if (!s.lit && Math.hypot(px - s.x, py - s.y) < 46) {
          s.lit = true;
          newlyLit = true;
        }
      });

      if (newlyLit) {
        AudioEngine.playPieceSnap();
        drawTrace();
        if (!completed && stars.every((s) => s.lit)) {
          completed = true;
          AudioEngine.playVictoryFanfare();
          AudioEngine.speak(`Bravo ! Tu as très bien dessiné ${puzzle.symbol} !`);
        }
      }
    };

    canvas.onpointerdown = (e) => checkTouch(e.clientX, e.clientY);
    canvas.onpointermove = (e) => {
      if (e.buttons > 0 || e.pointerType === 'touch') {
        checkTouch(e.clientX, e.clientY);
      }
    };

    drawTrace();
  }

  // --- BOÎTE À HISTOIRES & PONT ALEXA ---
  function openStoryModal(storyId) {
    state.currentStoryId = PUZZLE_STORIES[storyId] ? storyId : 'licorne';
    document.getElementById('modal-story').classList.remove('hidden');

    const selector = document.getElementById('story-selector');
    selector.innerHTML = '';

    Object.values(PUZZLE_STORIES).forEach((st) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'story-chip' + (st.id === state.currentStoryId ? ' active' : '');
      chip.textContent = st.emoji;
      chip.addEventListener('pointerdown', () => {
        AudioEngine.playPop();
        openStoryModal(st.id);
      });
      selector.appendChild(chip);
    });

    const current = PUZZLE_STORIES[state.currentStoryId];
    const artCanvas = document.getElementById('story-art-canvas');
    IllustrationRenderer.renderToCanvas(current.id, artCanvas);

    document.getElementById('story-title').textContent = current.title;
    document.getElementById('story-text').textContent = current.text;
    document.getElementById('alexa-phrase').textContent = `« ${current.alexaPhrase} »`;
  }

  // --- ALBUM DE GOMMETTES ---
  function updateStickerBadge() {
    document.getElementById('sticker-count-badge').textContent = String(state.unlockedStickers.length);
  }

  function openStickersModal() {
    document.getElementById('modal-stickers').classList.remove('hidden');
    const grid = document.getElementById('stickers-album-grid');
    grid.innerHTML = '';

    PUZZLE_CATALOG.forEach((puzzle) => {
      const cell = document.createElement('div');
      const unlocked = state.unlockedStickers.includes(puzzle.id);
      cell.className = 'sticker-cell' + (unlocked ? ' unlocked' : '');

      if (unlocked) {
        const c = document.createElement('canvas');
        IllustrationRenderer.renderToCanvas(puzzle.id, c);
        cell.appendChild(c);
      } else {
        cell.textContent = '🔒';
      }
      grid.appendChild(cell);
    });
  }

  // --- ÉCRAN ANNIVERSAIRE DU JOUR (GÂTEAU & BOUGIES À SOUFFLER) ---
  function openBirthdayModal() {
    document.getElementById('modal-birthday').classList.remove('hidden');
    const heading = document.getElementById('birthday-modal-title');
    heading.textContent = state.todayBirthdayName
      ? `🎂 Joyeux Anniversaire ${state.todayBirthdayName} ! 🎂`
      : '🎂 Joyeux Anniversaire ! 🎂';

    state.cakeCandles = [true, true, true, true];
    const canvas = document.getElementById('birthday-cake-canvas');
    const candleXs = [135, 185, 235, 285];

    const renderCake = () => {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 420, 360);

      // Plateau
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(210, 315, 165, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Étage bas
      ctx.fillStyle = '#FF758F';
      ctx.beginPath();
      ctx.roundRect(80, 215, 260, 95, 22);
      ctx.fill();

      // Étage haut
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.roundRect(115, 135, 190, 85, 18);
      ctx.fill();

      // Bougies
      const cols = ['#FF595E', '#4CC9F0', '#06D6A0', '#9B5DE5'];
      candleXs.forEach((cx, i) => {
        ctx.fillStyle = cols[i];
        ctx.fillRect(cx - 7, 82, 14, 53);

        if (state.cakeCandles[i]) {
          ctx.fillStyle = '#FF9F1C';
          ctx.beginPath();
          ctx.ellipse(cx, 66, 9, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF3B0';
          ctx.beginPath();
          ctx.ellipse(cx, 69, 4, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Petite fumée douce
          ctx.strokeStyle = 'rgba(150,150,150,0.6)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, 78);
          ctx.quadraticCurveTo(cx + 8, 62, cx - 4, 48);
          ctx.stroke();
        }
      });
    };

    canvas.onpointerdown = (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 420;
      const py = ((e.clientY - rect.top) / rect.height) * 360;

      candleXs.forEach((cx, idx) => {
        if (state.cakeCandles[idx] && Math.hypot(px - cx, py - 70) < 42) {
          state.cakeCandles[idx] = false;
          AudioEngine.playPop();
          renderCake();
          if (state.cakeCandles.every((c) => !c)) {
            AudioEngine.playVictoryFanfare();
            AudioEngine.speak(`Hourra ! Joyeux anniversaire ${state.todayBirthdayName || ''} !`);
          }
        }
      });
    };

    renderCake();
  }

  // --- COIN PARENTS SÉCURISÉ ---
  function openParentsModal() {
    document.getElementById('modal-parents').classList.remove('hidden');

    // 1. Découpe des pièces
    const optClassic = document.getElementById('opt-classic-pieces');
    optClassic.checked = state.classicPieces;

    // 2. État des enregistrements vocaux
    ['papa', 'maman', 'soeur'].forEach((slot) => {
      const hasAudio = Boolean(AudioEngine.voiceBlobs[slot]);
      document.querySelector(`.btn-play-rec[data-slot="${slot}"]`).disabled = !hasAudio;
      document.querySelector(`.btn-del-rec[data-slot="${slot}"]`).disabled = !hasAudio;
    });

    // 3. Photos de famille
    renderParentPhotosList();

    // 4. Anniversaires
    state.birthdays.forEach((b, i) => {
      document.getElementById(`bday-name-${i}`).value = b.name || '';
      document.getElementById(`bday-date-${i}`).value = b.date || '';
    });

    // 5. Guide Routines Alexa
    const guideList = document.getElementById('alexa-routines-guide');
    guideList.innerHTML = '';
    Object.values(PUZZLE_STORIES).forEach((st) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${st.emoji} ${st.title} :</strong> « ${st.alexaPhrase} »`;
      guideList.appendChild(li);
    });
  }

  function setupParentsCorner() {
    document.getElementById('btn-parents-close').addEventListener('pointerdown', () => {
      document.getElementById('modal-parents').classList.add('hidden');
      renderPuzzleGrid();
    });

    // Option pièces classiques vs carrées
    document.getElementById('opt-classic-pieces').addEventListener('change', (e) => {
      state.classicPieces = e.target.checked;
      localStorage.setItem('mmp_classic_pieces', String(state.classicPieces));
    });

    // Studio vocal famille
    document.querySelectorAll('.btn-rec').forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        const slot = btn.dataset.slot;
        AudioEngine.toggleRecording(slot, (isRec, hasSaved) => {
          btn.classList.toggle('recording', isRec);
          btn.textContent = isRec ? '⏹️ Stop' : '⏺️ Enregistrer';
          if (hasSaved) {
            document.querySelector(`.btn-play-rec[data-slot="${slot}"]`).disabled = false;
            document.querySelector(`.btn-del-rec[data-slot="${slot}"]`).disabled = false;
          }
        });
      });
    });

    document.querySelectorAll('.btn-play-rec').forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        AudioEngine.playVoiceSlot(btn.dataset.slot);
      });
    });

    document.querySelectorAll('.btn-del-rec').forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        const slot = btn.dataset.slot;
        AudioEngine.deleteVoiceSlot(slot);
        btn.disabled = true;
        document.querySelector(`.btn-play-rec[data-slot="${slot}"]`).disabled = true;
      });
    });

    // Import photo famille (max 4, redimensionnée en 800x800 pour rapidité hors-ligne)
    document.getElementById('input-family-photo').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (state.familyPhotos.length >= 4) {
        alert('Maximum 4 photos de famille. Supprimez-en une avant d’en ajouter une nouvelle.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = 800;
          tempCanvas.height = 800;
          const ctx = tempCanvas.getContext('2d');
          IllustrationRenderer.drawCoverImage(ctx, img, 800, 800);

          const photoObj = {
            id: `family_${Date.now()}`,
            dataUrl: tempCanvas.toDataURL('image/jpeg', 0.86)
          };
          await FamilyDB.savePhoto(photoObj);
          state.familyPhotos.push(photoObj);
          renderParentPhotosList();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    // Sauvegarde des anniversaires
    document.getElementById('btn-save-birthdays').addEventListener('pointerdown', () => {
      for (let i = 0; i < 4; i++) {
        state.birthdays[i] = {
          name: document.getElementById(`bday-name-${i}`).value.trim(),
          date: document.getElementById(`bday-date-${i}`).value
        };
      }
      localStorage.setItem('mmp_birthdays', JSON.stringify(state.birthdays));
      checkTodayBirthday();
      alert('Anniversaires enregistrés !');
    });
  }

  function renderParentPhotosList() {
    const list = document.getElementById('parent-photos-list');
    list.innerHTML = '';
    state.familyPhotos.forEach((photo) => {
      const item = document.createElement('div');
      item.className = 'parent-photo-item';
      item.innerHTML = `<img src="${photo.dataUrl}" alt="Photo famille" />`;
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = '✖';
      delBtn.addEventListener('pointerdown', async () => {
        await FamilyDB.deletePhoto(photo.id);
        state.familyPhotos = state.familyPhotos.filter((p) => p.id !== photo.id);
        renderParentPhotosList();
      });
      item.appendChild(delBtn);
      list.appendChild(item);
    });
  }

  // Lancement au chargement du DOM
  window.addEventListener('DOMContentLoaded', init);
})();
