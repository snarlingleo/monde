/* ==========================================================================
   MON MONDE PUZZLE - GÉNÉRATEUR D'ILLUSTRATIONS HAUTE RÉSOLUTION (800x800)
   ========================================================================== */

const PUZZLE_CATALOG = [
  // --- CATÉGORIE 1 : AVENTURES (6 illustrations) ---
  {
    id: 'licorne',
    category: 'aventures',
    title: 'La Licorne Arc-en-Ciel',
    emoji: '🦄',
    speechVictory: 'Bravo ! Tu as reconstitué la licorne magique !'
  },
  {
    id: 'chaton',
    category: 'aventures',
    title: 'Le Chaton et sa Pelote',
    emoji: '🐱',
    speechVictory: 'Miaou ! Superbe travail avec le petit chaton !'
  },
  {
    id: 'fusee',
    category: 'aventures',
    title: 'La Fusée dans l’Espace',
    emoji: '🚀',
    speechVictory: 'Trois, deux, un, décollage ! Bravo pour la fusée !'
  },
  {
    id: 'diplodocus',
    category: 'aventures',
    title: 'Le Gentil Diplodocus',
    emoji: '🦕',
    speechVictory: 'Génial ! Le gentil diplodocus te dit merci !'
  },
  {
    id: 'chateau',
    category: 'aventures',
    title: 'Le Château de Princesse',
    emoji: '🏰',
    speechVictory: 'Merveilleux ! Le château enchanté est complet !'
  },
  {
    id: 'baleine',
    category: 'aventures',
    title: 'La Baleine de l’Océan',
    emoji: '🐳',
    speechVictory: 'Splendide ! La grande baleine bleue nage de joie !'
  },

  // --- CATÉGORIE 2 : ALPHABET & CHIFFRES (6 illustrations éducatives) ---
  {
    id: 'lettre_a',
    category: 'educatif',
    type: 'letter',
    symbol: 'A',
    countTarget: 0,
    title: 'A comme Abeille',
    emoji: '🐝',
    speechVictory: 'Bravo ! C’est la lettre A, comme Abeille !',
    tracePoints: [
      { x: 0.25, y: 0.80 }, { x: 0.37, y: 0.50 }, { x: 0.50, y: 0.20 },
      { x: 0.63, y: 0.50 }, { x: 0.75, y: 0.80 }, { x: 0.35, y: 0.56 }, { x: 0.65, y: 0.56 }
    ]
  },
  {
    id: 'lettre_l',
    category: 'educatif',
    type: 'letter',
    symbol: 'L',
    countTarget: 0,
    title: 'L comme Licorne',
    emoji: '🦄',
    speechVictory: 'Fantastique ! C’est la lettre L, comme Licorne !',
    tracePoints: [
      { x: 0.34, y: 0.20 }, { x: 0.34, y: 0.40 }, { x: 0.34, y: 0.60 },
      { x: 0.34, y: 0.80 }, { x: 0.52, y: 0.80 }, { x: 0.70, y: 0.80 }
    ]
  },
  {
    id: 'lettre_m',
    category: 'educatif',
    type: 'letter',
    symbol: 'M',
    countTarget: 0,
    title: 'M comme Maison',
    emoji: '🏠',
    speechVictory: 'Bravo ! C’est la lettre M, comme Maison !',
    tracePoints: [
      { x: 0.22, y: 0.80 }, { x: 0.22, y: 0.50 }, { x: 0.22, y: 0.22 },
      { x: 0.36, y: 0.42 }, { x: 0.50, y: 0.58 }, { x: 0.64, y: 0.42 },
      { x: 0.78, y: 0.22 }, { x: 0.78, y: 0.50 }, { x: 0.78, y: 0.80 }
    ]
  },
  {
    id: 'chiffre_1',
    category: 'educatif',
    type: 'number',
    symbol: '1',
    countTarget: 1,
    title: '1 Soleil',
    emoji: '☀️',
    speechVictory: 'Bravo ! C’est le chiffre un, avec un grand soleil !',
    tracePoints: [
      { x: 0.38, y: 0.35 }, { x: 0.50, y: 0.20 }, { x: 0.50, y: 0.40 },
      { x: 0.50, y: 0.60 }, { x: 0.50, y: 0.80 }
    ]
  },
  {
    id: 'chiffre_3',
    category: 'educatif',
    type: 'number',
    symbol: '3',
    countTarget: 3,
    title: '3 Pommes',
    emoji: '🍎',
    speechVictory: 'Super ! C’est le chiffre trois, un, deux, trois pommes !',
    tracePoints: [
      { x: 0.32, y: 0.24 }, { x: 0.52, y: 0.20 }, { x: 0.66, y: 0.34 },
      { x: 0.48, y: 0.48 }, { x: 0.68, y: 0.62 }, { x: 0.52, y: 0.80 }, { x: 0.30, y: 0.74 }
    ]
  },
  {
    id: 'chiffre_5',
    category: 'educatif',
    type: 'number',
    symbol: '5',
    countTarget: 5,
    title: '5 Étoiles',
    emoji: '⭐',
    speechVictory: 'Incroyable ! C’est le chiffre cinq, cinq belles étoiles !',
    tracePoints: [
      { x: 0.66, y: 0.20 }, { x: 0.36, y: 0.20 }, { x: 0.36, y: 0.45 },
      { x: 0.56, y: 0.46 }, { x: 0.68, y: 0.62 }, { x: 0.54, y: 0.80 }, { x: 0.32, y: 0.75 }
    ]
  },

  // --- CATÉGORIE 3 : SPÉCIAL ANNIVERSAIRE (1 illustration bonus) ---
  {
    id: 'anniversaire',
    category: 'anniversaire',
    title: 'Le Gâteau d’Anniversaire',
    emoji: '🎂',
    speechVictory: 'Joyeux Anniversaire ! Quel magnifique gâteau !'
  }
];

const IllustrationRenderer = {
  renderToCanvas(puzzleId, targetCanvas, customImageElement = null) {
    const size = 800;
    targetCanvas.width = size;
    targetCanvas.height = size;
    const ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    if (customImageElement) {
      this.drawCoverImage(ctx, customImageElement, size, size);
      return targetCanvas;
    }

    ctx.save();
    switch (puzzleId) {
      case 'licorne': this.drawLicorne(ctx, size); break;
      case 'chaton': this.drawChaton(ctx, size); break;
      case 'fusee': this.drawFusee(ctx, size); break;
      case 'diplodocus': this.drawDiplodocus(ctx, size); break;
      case 'chateau': this.drawChateau(ctx, size); break;
      case 'baleine': this.drawBaleine(ctx, size); break;
      case 'lettre_a': this.drawLettreA(ctx, size); break;
      case 'lettre_l': this.drawLettreL(ctx, size); break;
      case 'lettre_m': this.drawLettreM(ctx, size); break;
      case 'chiffre_1': this.drawChiffre1(ctx, size); break;
      case 'chiffre_3': this.drawChiffre3(ctx, size); break;
      case 'chiffre_5': this.drawChiffre5(ctx, size); break;
      case 'anniversaire': this.drawAnniversaire(ctx, size); break;
      default: this.drawLicorne(ctx, size);
    }
    ctx.restore();
    return targetCanvas;
  },

  drawCoverImage(ctx, img, w, h) {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  },

  fillBgGradient(ctx, s, c1, c2) {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  },

  drawSoftCloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.arc(38, -12, 50, 0, Math.PI * 2);
    ctx.arc(82, 0, 40, 0, Math.PI * 2);
    ctx.arc(40, 14, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  drawCuteFace(ctx, x, y, eyeGap = 42, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Yeux
    ctx.fillStyle = '#2B2D42';
    ctx.beginPath();
    ctx.arc(-eyeGap, 0, 12, 0, Math.PI * 2);
    ctx.arc(eyeGap, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    // Reflets
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-eyeGap + 4, -4, 4.5, 0, Math.PI * 2);
    ctx.arc(eyeGap + 4, -4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Joues roses
    ctx.fillStyle = 'rgba(255, 117, 143, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-eyeGap - 14, 18, 16, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeGap + 14, 18, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sourire
    ctx.strokeStyle = '#2B2D42';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 14, 18, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  },

  drawStarShape(ctx, cx, cy, spikes, outerR, innerR, fill, stroke = null) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  },

  // 1. LICORNE ARC-EN-CIEL
  drawLicorne(ctx, s) {
    this.fillBgGradient(ctx, s, '#C8E7FF', '#FFE5F4');
    // Arc-en-ciel
    const rbColors = ['#FF595E', '#FF924C', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93'];
    rbColors.forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(400, 580, 340 - i * 24, Math.PI, 0);
      ctx.strokeStyle = col;
      ctx.lineWidth = 26;
      ctx.stroke();
    });
    this.drawSoftCloud(ctx, 130, 580, 1.3);
    this.drawSoftCloud(ctx, 560, 580, 1.3);

    // Crinière colorée
    const maneColors = ['#FF6B9D', '#FFD166', '#06D6A0', '#4CC9F0'];
    maneColors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(285 - idx * 14, 340 + idx * 45, 48, 0, Math.PI * 2);
      ctx.fill();
    });

    // Corps et tête licorne
    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(300, 430, 220, 230, 90);
    ctx.fill();

    // Tête
    ctx.beginPath();
    ctx.arc(400, 350, 125, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Oreilles
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(310, 265); ctx.lineTo(290, 185); ctx.lineTo(355, 235); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(490, 265); ctx.lineTo(510, 185); ctx.lineTo(445, 235); ctx.closePath(); ctx.fill();

    // Corne dorée spirale
    const hornGrad = ctx.createLinearGradient(400, 100, 400, 240);
    hornGrad.addColorStop(0, '#FFF3B0');
    hornGrad.addColorStop(1, '#FF9F1C');
    ctx.fillStyle = hornGrad;
    ctx.beginPath();
    ctx.moveTo(374, 235);
    ctx.lineTo(400, 105);
    ctx.lineTo(426, 235);
    ctx.closePath();
    ctx.fill();

    // Museau rose pastel
    ctx.fillStyle = '#FFD6E0';
    ctx.beginPath();
    ctx.ellipse(400, 405, 76, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawCuteFace(ctx, 400, 345, 46, 1.1);
    this.drawStarShape(ctx, 160, 170, 5, 28, 13, '#FFE66D');
    this.drawStarShape(ctx, 640, 190, 5, 24, 11, '#FFE66D');
  },

  // 2. CHATON AVEC PELOTE
  drawChaton(ctx, s) {
    this.fillBgGradient(ctx, s, '#FFF1D0', '#FFD6E0');
    // Tapis doux
    ctx.fillStyle = '#CDB4DB';
    ctx.beginPath();
    ctx.ellipse(400, 670, 340, 95, 0, 0, Math.PI * 2);
    ctx.fill();

    // Queue
    ctx.strokeStyle = '#FF9F1C';
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(460, 580);
    ctx.bezierCurveTo(610, 560, 630, 410, 560, 390);
    ctx.stroke();

    // Corps chaton
    ctx.fillStyle = '#FFBF69';
    ctx.beginPath();
    ctx.ellipse(360, 520, 125, 145, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ventre crème
    ctx.fillStyle = '#FFF8EB';
    ctx.beginPath();
    ctx.ellipse(360, 540, 75, 95, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tête
    ctx.fillStyle = '#FFBF69';
    ctx.beginPath();
    ctx.arc(360, 310, 130, 0, Math.PI * 2);
    ctx.fill();

    // Oreilles
    ctx.beginPath();
    ctx.moveTo(245, 245); ctx.lineTo(235, 135); ctx.lineTo(325, 195); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(475, 245); ctx.lineTo(485, 135); ctx.lineTo(395, 195); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#FF8FA3';
    ctx.beginPath();
    ctx.moveTo(258, 232); ctx.lineTo(252, 162); ctx.lineTo(310, 200); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(462, 232); ctx.lineTo(468, 162); ctx.lineTo(410, 200); ctx.closePath(); ctx.fill();

    // Moustaches
    ctx.strokeStyle = '#5C4033';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(220, 325); ctx.lineTo(275, 332);
    ctx.moveTo(220, 350); ctx.lineTo(275, 346);
    ctx.moveTo(500, 325); ctx.lineTo(445, 332);
    ctx.moveTo(500, 350); ctx.lineTo(445, 346);
    ctx.stroke();

    this.drawCuteFace(ctx, 360, 310, 48, 1.1);

    // Pelote de laine turquoise
    ctx.fillStyle = '#2EC4B6';
    ctx.beginPath();
    ctx.arc(570, 625, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#CBF3F0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(570, 625, 52, 0.2, 2.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(570, 625, 36, 1.2, 4.1);
    ctx.stroke();
  },

  // 3. FUSÉE DANS L'ESPACE
  drawFusee(ctx, s) {
    this.fillBgGradient(ctx, s, '#1B1F4B', '#4A2C7A');
    // Étoiles
    const stars = [[120,130],[680,140],[150,620],[660,580],[240,260],[610,330],[110,410]];
    stars.forEach(([x, y]) => this.drawStarShape(ctx, x, y, 5, 18, 8, '#FFE66D'));

    // Planète Saturne
    ctx.fillStyle = '#FF9F1C';
    ctx.beginPath();
    ctx.arc(640, 210, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFD166';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(640, 210, 96, 24, -0.35, 0, Math.PI * 2);
    ctx.stroke();

    // Flammes fusée
    ctx.fillStyle = '#FF595E';
    ctx.beginPath();
    ctx.moveTo(340, 560); ctx.lineTo(400, 720); ctx.lineTo(460, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFCA3A';
    ctx.beginPath();
    ctx.moveTo(362, 560); ctx.lineTo(400, 665); ctx.lineTo(438, 560); ctx.closePath(); ctx.fill();

    // Ailerons
    ctx.fillStyle = '#FF4D6D';
    ctx.beginPath();
    ctx.moveTo(300, 440); ctx.lineTo(220, 570); ctx.lineTo(315, 550); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(500, 440); ctx.lineTo(580, 570); ctx.lineTo(485, 550); ctx.closePath(); ctx.fill();

    // Corps fusée
    ctx.fillStyle = '#F8F9FA';
    ctx.beginPath();
    ctx.ellipse(400, 390, 105, 195, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pointe rouge
    ctx.fillStyle = '#FF4D6D';
    ctx.beginPath();
    ctx.arc(400, 250, 88, Math.PI, 0);
    ctx.fill();

    // Hublot
    ctx.fillStyle = '#4CC9F0';
    ctx.beginPath();
    ctx.arc(400, 385, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFD166';
    ctx.lineWidth = 12;
    ctx.stroke();

    this.drawCuteFace(ctx, 400, 382, 24, 0.75);
  },

  // 4. GENTIL DIPLODOCUS
  drawDiplodocus(ctx, s) {
    this.fillBgGradient(ctx, s, '#D8F3DC', '#95D5B2');
    // Collines
    ctx.fillStyle = '#74C69D';
    ctx.beginPath();
    ctx.arc(220, 760, 320, Math.PI, 0);
    ctx.arc(620, 760, 280, Math.PI, 0);
    ctx.fill();

    // Soleil souriant
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(140, 140, 65, 0, Math.PI * 2);
    ctx.fill();

    // Queue + Corps + Cou du diplodocus
    ctx.fillStyle = '#4CC9F0';
    ctx.beginPath();
    ctx.moveTo(150, 580);
    ctx.quadraticCurveTo(220, 420, 390, 440);
    ctx.quadraticCurveTo(470, 440, 480, 230);
    ctx.arc(525, 230, 58, Math.PI, 0);
    ctx.quadraticCurveTo(560, 480, 530, 640);
    ctx.lineTo(465, 640);
    ctx.lineTo(465, 575);
    ctx.lineTo(355, 575);
    ctx.lineTo(355, 640);
    ctx.lineTo(290, 640);
    ctx.quadraticCurveTo(270, 560, 150, 580);
    ctx.fill();

    // Taches pastel sur le dos
    ctx.fillStyle = '#B5179E';
    [[340,465,18],[395,460,22],[445,480,16]].forEach(([x,y,r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });

    this.drawCuteFace(ctx, 532, 228, 22, 0.72);
  },

  // 5. CHÂTEAU DE PRINCESSE
  drawChateau(ctx, s) {
    this.fillBgGradient(ctx, s, '#FFE5EC', '#E2ECE9');
    this.drawSoftCloud(ctx, 130, 140, 1.1);
    this.drawSoftCloud(ctx, 580, 120, 1.1);

    // Prairies
    ctx.fillStyle = '#80ED99';
    ctx.fillRect(0, 610, s, 190);

    // Tours latérales
    const drawTower = (x, y, w, h, roofColor) => {
      ctx.fillStyle = '#FFF0F5';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(x - 14, y);
      ctx.lineTo(x + w / 2, y - 110);
      ctx.lineTo(x + w + 14, y);
      ctx.closePath();
      ctx.fill();
      // Drapeau
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y - 110);
      ctx.lineTo(x + w / 2 + 42, y - 95);
      ctx.lineTo(x + w / 2, y - 80);
      ctx.fill();
    };

    drawTower(160, 330, 110, 290, '#FF70A6');
    drawTower(530, 330, 110, 290, '#FF70A6');
    drawTower(315, 250, 170, 370, '#9B5DE5');

    // Grande porte en arche
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(400, 520, 55, Math.PI, 0);
    ctx.lineTo(455, 620);
    ctx.lineTo(345, 620);
    ctx.closePath();
    ctx.fill();

    // Cœur sur le donjon
    ctx.fillStyle = '#FF4D6D';
    ctx.beginPath();
    ctx.arc(385, 340, 18, 0, Math.PI * 2);
    ctx.arc(415, 340, 18, 0, Math.PI * 2);
    ctx.lineTo(400, 380);
    ctx.fill();
  },

  // 6. BALEINE DANS L'OCÉAN
  drawBaleine(ctx, s) {
    this.fillBgGradient(ctx, s, '#90E0EF', '#0077B6');
    // Bulles
    [[180,220,24],[230,160,16],[620,250,28],[660,180,15]].forEach(([x,y,r]) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    });

    // Jet d'eau
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(390, 270); ctx.quadraticCurveTo(340, 150, 290, 185);
    ctx.moveTo(390, 270); ctx.quadraticCurveTo(440, 150, 490, 185);
    ctx.stroke();

    // Corps baleine
    ctx.fillStyle = '#48CAE4';
    ctx.beginPath();
    ctx.ellipse(380, 450, 220, 155, 0, 0, Math.PI * 2);
    ctx.fill();

    // Queue
    ctx.beginPath();
    ctx.moveTo(570, 450);
    ctx.lineTo(690, 360);
    ctx.lineTo(665, 450);
    ctx.lineTo(690, 540);
    ctx.closePath();
    ctx.fill();

    // Ventre clair
    ctx.fillStyle = '#CAF0F8';
    ctx.beginPath();
    ctx.arc(360, 480, 175, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.fill();

    this.drawCuteFace(ctx, 290, 430, 38, 1);
  },

  // --- ÉDUCATIF : LETTRES & CHIFFRES ---
  drawSymbolBadge(ctx, symbol, color) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.15)';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.roundRect(45, 45, 190, 190, 44);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = color;
    ctx.font = '900 140px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 140, 148);
    ctx.restore();
  },

  // LETTRE A (ABEILLE)
  drawLettreA(ctx, s) {
    this.fillBgGradient(ctx, s, '#FFF3B0', '#FFE66D');
    this.drawSymbolBadge(ctx, 'A', '#FF6B9D');

    // Ailes abeille
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(370, 310, 65, 95, -0.3, 0, Math.PI * 2);
    ctx.ellipse(510, 310, 65, 95, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Corps abeille
    ctx.fillStyle = '#FFB703';
    ctx.beginPath();
    ctx.ellipse(440, 470, 165, 125, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rayures
    ctx.fillStyle = '#2B2D42';
    ctx.fillRect(390, 355, 32, 230);
    ctx.fillRect(465, 360, 32, 220);

    // Tête abeille
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(310, 460, 92, 0, Math.PI * 2);
    ctx.fill();
    this.drawCuteFace(ctx, 305, 460, 32, 0.9);
  },

  // LETTRE L (LICORNE)
  drawLettreL(ctx, s) {
    this.drawLicorne(ctx, s);
    this.drawSymbolBadge(ctx, 'L', '#9B5DE5');
  },

  // LETTRE M (MAISON)
  drawLettreM(ctx, s) {
    this.fillBgGradient(ctx, s, '#D8F3DC', '#B7E4C7');
    this.drawSymbolBadge(ctx, 'M', '#FF595E');

    // Façade maison
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(240, 370, 340, 290);
    // Toit
    ctx.fillStyle = '#FF595E';
    ctx.beginPath();
    ctx.moveTo(205, 370);
    ctx.lineTo(410, 200);
    ctx.lineTo(615, 370);
    ctx.closePath();
    ctx.fill();
    // Porte
    ctx.fillStyle = '#4CC9F0';
    ctx.beginPath();
    ctx.roundRect(365, 490, 90, 170, [45, 45, 0, 0]);
    ctx.fill();
    // Fenêtres
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(275, 420, 65, 65);
    ctx.fillRect(480, 420, 65, 65);
  },

  // CHIFFRE 1 (1 SOLEIL)
  drawChiffre1(ctx, s) {
    this.fillBgGradient(ctx, s, '#CAF0F8', '#90E0EF');
    this.drawSymbolBadge(ctx, '1', '#F77F00');

    // 1 Grand Soleil central
    ctx.fillStyle = '#FFD166';
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.translate(440, 450);
      ctx.rotate((i * Math.PI) / 6);
      ctx.beginPath();
      ctx.roundRect(-16, -210, 32, 65, 16);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FFE66D';
    ctx.beginPath();
    ctx.arc(440, 450, 135, 0, Math.PI * 2);
    ctx.fill();
    this.drawCuteFace(ctx, 440, 450, 46, 1.15);
  },

  // CHIFFRE 3 (3 POMMES)
  drawChiffre3(ctx, s) {
    this.fillBgGradient(ctx, s, '#FFE5EC', '#FFC2D1');
    this.drawSymbolBadge(ctx, '3', '#E63946');

    const drawApple = (x, y) => {
      ctx.fillStyle = '#6A994E';
      ctx.beginPath();
      ctx.ellipse(x + 22, y - 78, 28, 14, -0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.arc(x - 24, y, 56, 0, Math.PI * 2);
      ctx.arc(x + 24, y, 56, 0, Math.PI * 2);
      ctx.fill();
      this.drawCuteFace(ctx, x, y + 6, 22, 0.65);
    };

    drawApple(440, 270);
    drawApple(290, 530);
    drawApple(550, 530);
  },

  // CHIFFRE 5 (5 ÉTOILES)
  drawChiffre5(ctx, s) {
    this.fillBgGradient(ctx, s, '#240046', '#5A189A');
    this.drawSymbolBadge(ctx, '5', '#FF9E00');

    const positions = [
      [480, 230], [270, 410], [560, 420], [320, 620], [540, 620]
    ];
    positions.forEach(([x, y]) => {
      this.drawStarShape(ctx, x, y, 5, 76, 36, '#FFE66D', '#FF9E00');
      this.drawCuteFace(ctx, x, y + 6, 18, 0.55);
    });
  },

  // GÂTEAU D'ANNIVERSAIRE (BONUS)
  drawAnniversaire(ctx, s) {
    this.fillBgGradient(ctx, s, '#FFCCD5', '#FFF0F3');
    // Confettis de fond
    const cols = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#9B5DE5'];
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.arc((i * 137) % 760 + 20, (i * 89) % 350 + 20, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Plateau
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(400, 665, 290, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Étage bas
    ctx.fillStyle = '#FF758F';
    ctx.beginPath();
    ctx.roundRect(180, 490, 440, 165, 36);
    ctx.fill();

    // Glaçage blanc étage bas
    ctx.fillStyle = '#FFF8F0';
    ctx.beginPath();
    ctx.roundRect(180, 490, 440, 48, 24);
    ctx.fill();

    // Étage haut
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.roundRect(250, 350, 300, 145, 32);
    ctx.fill();

    // 4 Bougies allumées
    [300, 366, 433, 500].forEach((bx, idx) => {
      ctx.fillStyle = cols[idx];
      ctx.fillRect(bx - 10, 265, 20, 85);
      // Flamme
      ctx.fillStyle = '#FF9F1C';
      ctx.beginPath();
      ctx.ellipse(bx, 240, 14, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.ellipse(bx, 244, 7, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    this.drawCuteFace(ctx, 400, 585, 42, 1);
  }
};
