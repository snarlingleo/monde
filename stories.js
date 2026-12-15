/* ==========================================================================
   MON MONDE PUZZLE - BOÎTE À HISTOIRES AUDIO & PONT ROUTINES ALEXA
   ========================================================================== */

const PUZZLE_STORIES = {
  licorne: {
    id: 'licorne',
    title: 'Lili la Licorne Arc-en-Ciel',
    emoji: '🦄',
    alexaPhrase: 'Alexa, raconte l’histoire de la licorne magique !',
    soundEffect: 'magic',
    text: 'Tout en haut des nuages de barbe à papa vit Lili, la petite licorne. Chaque matin, elle galope sur le grand arc-en-ciel pour distribuer des étoiles brillantes et des beaux rêves à tous les enfants sages.'
  },
  chaton: {
    id: 'chaton',
    title: 'Mimi et la Pelote Magique',
    emoji: '🐱',
    alexaPhrase: 'Alexa, raconte l’histoire du petit chaton !',
    soundEffect: 'meow',
    text: 'Mimi le petit chaton roux adore jouer avec sa pelote de laine turquoise. Quand il la fait rouler dans le salon, la pelote dessine des cœurs et des étoiles sur le tapis avant la sieste.'
  },
  fusee: {
    id: 'fusee',
    title: 'Voyage vers les Étoiles',
    emoji: '🚀',
    alexaPhrase: 'Alexa, fais décoller la fusée dans l’espace !',
    soundEffect: 'rocket',
    text: 'Cinq, quatre, trois, deux, un, décollage ! La fusée souriante traverse les nuages, fait coucou à la Lune et tourne autour des anneaux dorés de Saturne.'
  },
  diplodocus: {
    id: 'diplodocus',
    title: 'Dino le Gentil Géant',
    emoji: '🦕',
    alexaPhrase: 'Alexa, raconte l’histoire du gentil dinosaure !',
    soundEffect: 'magic',
    text: 'Dans la vallée verte, Dino le diplodocus est si grand qu’il peut chatouiller les nuages avec son long cou. Il adore croquer des feuilles sucrées et jouer à cache-cache avec les papillons.'
  },
  chateau: {
    id: 'chateau',
    title: 'Le Bal du Château Enchanté',
    emoji: '🏰',
    alexaPhrase: 'Alexa, ouvre les portes du château magique !',
    soundEffect: 'fanfare',
    text: 'Derrière les grandes portes dorées du château rose, toutes les princesses et les chevaliers dansent sous une pluie de confettis lumineux au son de la musique enchantée.'
  },
  baleine: {
    id: 'baleine',
    title: 'Bloop la Baleine Chanteuse',
    emoji: '🐳',
    alexaPhrase: 'Alexa, chante avec la baleine de l’océan !',
    soundEffect: 'bubble',
    text: 'Au fond de l’océan bleu turquoise, Bloop la grande baleine fait de gigantesques fontaines d’eau qui forment des arcs-en-ciel au-dessus des vagues.'
  },
  lettre_a: {
    id: 'lettre_a',
    title: 'A comme Abeille',
    emoji: '🐝',
    alexaPhrase: 'Alexa, quel bruit fait l’abeille de la lettre A ?',
    soundEffect: 'magic',
    text: 'Bzz, bzz ! La petite abeille dorée butine les fleurs du jardin pour fabriquer un miel tout doux. A, comme Abeille, comme Amour et Arc-en-ciel !'
  },
  lettre_l: {
    id: 'lettre_l',
    title: 'L comme Licorne',
    emoji: '🦄',
    alexaPhrase: 'Alexa, épelle le mot Licorne !',
    soundEffect: 'magic',
    text: 'Un grand trait debout, un petit trait couché : c’est la lettre L ! L comme Licorne, comme Lune et comme Lapin.'
  },
  lettre_m: {
    id: 'lettre_m',
    title: 'M comme Maison',
    emoji: '🏠',
    alexaPhrase: 'Alexa, raconte l’histoire de ma jolie maison !',
    soundEffect: 'magic',
    text: 'Deux montagnes pointues côte à côte forment la lettre M ! M comme Maison, comme Maman et comme Mercredi.'
  },
  chiffre_1: {
    id: 'chiffre_1',
    title: 'Le Chiffre 1 : Un Soleil',
    emoji: '☀️',
    alexaPhrase: 'Alexa, compte jusqu’à un avec moi !',
    soundEffect: 'magic',
    text: 'Dans le ciel bleu, il y a un seul grand soleil tout rond qui réchauffe la Terre. Un, c’est le tout premier chiffre !'
  },
  chiffre_3: {
    id: 'chiffre_3',
    title: 'Le Chiffre 3 : Trois Pommes',
    emoji: '🍎',
    alexaPhrase: 'Alexa, compte trois pommes croquantes !',
    soundEffect: 'magic',
    text: 'Une pomme rouge, deux pommes rouges, trois pommes rouges ! Trois délicieuses pommes pour le goûter de toute la famille.'
  },
  chiffre_5: {
    id: 'chiffre_5',
    title: 'Le Chiffre 5 : Cinq Étoiles',
    emoji: '⭐',
    alexaPhrase: 'Alexa, allume cinq étoiles dans le ciel !',
    soundEffect: 'magic',
    text: 'Un, deux, trois, quatre, cinq étoiles scintillent dans la nuit calme, comme les cinq doigts de ta main !'
  },
  anniversaire: {
    id: 'anniversaire',
    title: 'La Fête d’Anniversaire Magique',
    emoji: '🎂',
    alexaPhrase: 'Alexa, chante Joyeux Anniversaire !',
    soundEffect: 'birthday',
    text: 'Aujourd’hui est un jour extraordinaire ! Tout le monde est réuni autour du grand gâteau avec ses bougies brillantes. Fais un vœu très fort et souffle !'
  }
};
