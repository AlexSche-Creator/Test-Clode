const SHAPE_SYNONYMS = {
  cube: ['cube', 'box', 'куб', 'кубик', 'кубики', 'кубов', 'куба', 'коробка', 'ящик', 'ящики'],
  sphere: ['sphere', 'ball', 'orb', 'сфера', 'сферу', 'сферы', 'сфер', 'шар', 'шары', 'шаров', 'шарик', 'шарики', 'мяч'],
  cylinder: ['cylinder', 'pipe', 'tube', 'цилиндр', 'цилиндры', 'цилиндра', 'труба', 'трубка'],
  cone: ['cone', 'конус', 'конусы', 'конусов'],
  torus: ['torus', 'donut', 'doughnut', 'ring', 'тор', 'торы', 'бублик', 'кольцо', 'пончик'],
  pyramid: ['pyramid', 'пирамида', 'пирамиду', 'пирамиды', 'пирамид'],
  tetrahedron: ['tetrahedron', 'тетраэдр'],
  octahedron: ['octahedron', 'октаэдр'],
  dodecahedron: ['dodecahedron', 'додекаэдр'],
  icosahedron: ['icosahedron', 'икосаэдр'],
  capsule: ['capsule', 'pill', 'капсула', 'капсулы', 'таблетка'],
  plane: ['plane', 'floor', 'ground', 'плоскость', 'пол', 'земля', 'площадка'],
  ring: ['flatring', 'диск', 'кольцо плоское'],
  star: ['star', 'звезда', 'звёзды', 'звезды', 'звёздочка'],
};

const COLOR_MAP = {
  red: 0xff3b30, красный: 0xff3b30, красная: 0xff3b30, красное: 0xff3b30, красные: 0xff3b30, алый: 0xff3b30,
  orange: 0xff9500, оранжевый: 0xff9500, оранжевая: 0xff9500, оранжевое: 0xff9500,
  yellow: 0xffd60a, жёлтый: 0xffd60a, желтый: 0xffd60a, жёлтая: 0xffd60a, желтая: 0xffd60a,
  green: 0x34c759, зелёный: 0x34c759, зеленый: 0x34c759, зелёная: 0x34c759, зеленая: 0x34c759, салатовый: 0x9bf06a,
  blue: 0x0a84ff, синий: 0x0a84ff, синяя: 0x0a84ff, синее: 0x0a84ff, голубой: 0x64d2ff, голубая: 0x64d2ff,
  cyan: 0x32ade6, бирюзовый: 0x32ade6,
  purple: 0xaf52de, фиолетовый: 0xaf52de, фиолетовая: 0xaf52de, сиреневый: 0xbf5af2,
  pink: 0xff2d92, розовый: 0xff2d92, розовая: 0xff2d92,
  white: 0xf2f2f7, белый: 0xf2f2f7, белая: 0xf2f2f7,
  black: 0x1c1c1e, чёрный: 0x1c1c1e, черный: 0x1c1c1e, чёрная: 0x1c1c1e, черная: 0x1c1c1e,
  gray: 0x8e8e93, grey: 0x8e8e93, серый: 0x8e8e93, серая: 0x8e8e93,
  brown: 0xa2845e, коричневый: 0xa2845e, коричневая: 0xa2845e,
  gold: 0xd4af37, золотой: 0xd4af37, золотая: 0xd4af37,
  silver: 0xc0c0c8, серебряный: 0xc0c0c8, серебристый: 0xc0c0c8,
};

const SIZE_WORDS = {
  tiny: 0.4, маленький: 0.6, маленькая: 0.6, маленькое: 0.6, мелкий: 0.6, малый: 0.6,
  small: 0.7, небольшой: 0.75,
  medium: 1.0, средний: 1.0, средняя: 1.0, обычный: 1.0,
  big: 1.6, large: 1.6, большой: 1.6, большая: 1.6, большое: 1.6,
  huge: 2.4, огромный: 2.4, огромная: 2.4, гигантский: 2.8, гигантская: 2.8,
};

const COUNT_WORDS = {
  один: 1, одна: 1, одно: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

const ARRANGEMENT_WORDS = {
  ряд: 'row', ряду: 'row', рядом: 'row', row: 'row', линия: 'row', линией: 'row', line: 'row',
  круг: 'circle', кругу: 'circle', кругом: 'circle', circle: 'circle', кольцом: 'circle',
  башня: 'tower', башней: 'tower', tower: 'tower', стопка: 'tower', стопкой: 'tower', stack: 'tower', столб: 'tower', столбом: 'tower',
  сетка: 'grid', сеткой: 'grid', grid: 'grid', решётка: 'grid', решёткой: 'grid', решетка: 'grid', решеткой: 'grid',
  случайно: 'random', random: 'random', хаотично: 'random', разбросать: 'random', разбросанно: 'random',
};

function buildShapeIndex() {
  const idx = {};
  for (const [canonical, list] of Object.entries(SHAPE_SYNONYMS)) {
    for (const word of list) idx[word.toLowerCase()] = canonical;
  }
  return idx;
}
const SHAPE_INDEX = buildShapeIndex();

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[.,!?;:()"'«»\[\]]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function findShape(tokens) {
  for (const t of tokens) {
    if (SHAPE_INDEX[t]) return SHAPE_INDEX[t];
  }
  return null;
}

function findColor(tokens) {
  for (const t of tokens) {
    if (COLOR_MAP[t] !== undefined) return COLOR_MAP[t];
  }
  for (const t of tokens) {
    if (/^#[0-9a-f]{6}$/i.test(t)) return parseInt(t.slice(1), 16);
  }
  return null;
}

function findSize(tokens) {
  for (const t of tokens) {
    if (SIZE_WORDS[t] !== undefined) return SIZE_WORDS[t];
  }
  return null;
}

function findCount(tokens) {
  for (const t of tokens) {
    const n = parseInt(t, 10);
    if (!Number.isNaN(n) && n > 0 && n < 100) return n;
  }
  for (const t of tokens) {
    if (COUNT_WORDS[t] !== undefined) return COUNT_WORDS[t];
  }
  return 1;
}

function findArrangement(tokens) {
  for (const t of tokens) {
    if (ARRANGEMENT_WORDS[t]) return ARRANGEMENT_WORDS[t];
  }
  return null;
}

function splitClauses(text) {
  return text
    .split(/(?:,| и | and |;|\bплюс\b|\bplus\b)/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseClause(clause) {
  const tokens = tokenize(clause);
  if (!tokens.length) return null;
  const shape = findShape(tokens);
  if (!shape) return null;
  return {
    shape,
    color: findColor(tokens),
    sizeMul: findSize(tokens),
    count: findCount(tokens),
    arrangement: findArrangement(tokens),
    raw: clause,
  };
}

export function parsePrompt(text) {
  const clauses = splitClauses(text);
  const items = [];
  for (const c of clauses) {
    const item = parseClause(c);
    if (item) items.push(item);
  }
  if (!items.length) {
    const fallback = parseClause(text);
    if (fallback) items.push(fallback);
  }
  return items;
}

export function layoutPositions(count, arrangement, spacing = 1.6) {
  const positions = [];
  if (count === 1) {
    positions.push({ x: 0, y: 0, z: 0 });
    return positions;
  }
  switch (arrangement) {
    case 'tower': {
      for (let i = 0; i < count; i++) positions.push({ x: 0, y: i * spacing, z: 0 });
      break;
    }
    case 'circle': {
      const r = Math.max(spacing, (count * spacing) / (2 * Math.PI));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        positions.push({ x: Math.cos(a) * r, y: 0, z: Math.sin(a) * r });
      }
      break;
    }
    case 'grid': {
      const side = Math.ceil(Math.sqrt(count));
      for (let i = 0; i < count; i++) {
        const cx = i % side;
        const cz = Math.floor(i / side);
        positions.push({
          x: (cx - (side - 1) / 2) * spacing,
          y: 0,
          z: (cz - (side - 1) / 2) * spacing,
        });
      }
      break;
    }
    case 'random': {
      for (let i = 0; i < count; i++) {
        positions.push({
          x: (Math.random() - 0.5) * spacing * Math.sqrt(count) * 1.5,
          y: (Math.random() - 0.5) * spacing,
          z: (Math.random() - 0.5) * spacing * Math.sqrt(count) * 1.5,
        });
      }
      break;
    }
    case 'row':
    default: {
      for (let i = 0; i < count; i++) {
        positions.push({ x: (i - (count - 1) / 2) * spacing, y: 0, z: 0 });
      }
    }
  }
  return positions;
}

export const PARSER_INFO = {
  shapes: Object.keys(SHAPE_SYNONYMS),
  colors: Object.keys(COLOR_MAP),
  sizes: Object.keys(SIZE_WORDS),
  arrangements: Object.keys(ARRANGEMENT_WORDS),
};
