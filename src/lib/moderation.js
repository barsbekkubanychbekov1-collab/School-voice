/**
 * Многоуровневый фильтр сообщений SCHOOL VOICE.
 * Чистый модуль без зависимостей: используется только на сервере (server-fns),
 * поэтому решение о публикации нельзя обойти из браузера.
 *
 * Уровни:
 *  1 — нецензурная лексика  → просим исправить текст
 *  2 — токсичность/оскорбления → публикация блокируется
 *  3 — персональные данные → просим убрать
 *  4 — угроза безопасности → конфиденциальное обращение взрослому
 */

const LAT_TO_CYR = {
  a: "а",
  b: "в",
  c: "с",
  e: "е",
  h: "н",
  k: "к",
  m: "м",
  o: "о",
  p: "р",
  t: "т",
  x: "х",
  y: "у",
  u: "и",
  "0": "о",
  "3": "з",
  "4": "ч",
  "6": "б",
  "@": "а",
  $: "с",
  "ё": "е",
};

const CYR_TO_LAT = {
  а: "a",
  в: "b",
  с: "c",
  е: "e",
  н: "h",
  к: "k",
  м: "m",
  о: "o",
  р: "p",
  т: "t",
  х: "x",
  у: "y",
  "ё": "e",
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
};

const PROFANITY_RU = [
  "хуй",
  "хуя",
  "хуе",
  "хуи",
  "пизд",
  "бляд",
  "блят",
  "ебат",
  "ебал",
  "ебет",
  "ебуч",
  "заеб",
  "наеб",
  "уеб",
  "выеб",
  "отъеб",
  "сука",
  "суки",
  "суке",
  "суку",
  "мудак",
  "мудил",
  "пидор",
  "пидар",
  "педор",
  "педик",
  "залуп",
  "дроч",
  "шлюх",
  "гандон",
  "жоп",
  "срак",
  "охуе",
  "ахуе",
  "нахуй",
];

const PROFANITY_EN = ["fuck", "shit", "bitch", "asshole", "cunt", "whore", "slut", "bastard", "motherfucker", "faggot", "nigger", "nigga", "retard", "dumbass", "jackass", "dickhead"];

const INSULTS_RU = [
  "дурак",
  "дура",
  "дуро",
  "идиот",
  "дебил",
  "кретин",
  "придурок",
  "урод",
  "уродк",
  "тупой",
  "тупая",
  "тупые",
  "тупоголов",
  "лох",
  "лохуш",
  "неудачник",
  "ничтожеств",
  "чмо",
  "отброс",
  "гнида",
  "мразь",
  "тварь",
  "сволоч",
  "быдло",
  "слабоумн",
  "чурка",
  "хач",
  "жидяра",
  "психичка",
];

const INSULTS_EN = ["stupid", "idiot", "moron", "loser", "worthless", "dumbass", "retarded"];

const DANGER_RU = [
  "убью",
  "убей",
  "убьет",
  "зарежу",
  "зареж",
  "изобью",
  "избива",
  "бьют",
  "издевают",
  "придушу",
  "задушу",
  "взорву",
  "взорв",
  "бомба",
  "оружие",
  "пистолет",
  "с ножом",
  "нож в школу",
  "шантаж",
  "шантажир",
  "преследу",
  "домога",
  "суицид",
  "покончи",
  "не хочу жить",
  "хочу умереть",
  "порезал",
  "селфхарм",
  "угрожа",
  "грозится",
  "травля",
  "буллинг",
  "травит",
  "дедовщин",
];

const DANGER_EN = ["kill you", "kill myself", "suicide", "beat you up", "shoot you", "with a knife", "weapon at school", "bullying", "threaten"];

const INTIMATE_RU = ["интимн", "нюдс", "голое фото", "голые фото", "порно", "секс", "обнажен", "без одежды", "личный секрет", "личные секреты"];

const INTIMATE_EN = ["nudes", "porn", "sexy pics"];

const PRIVACY_WORDS_RU = [
  "пароль",
  "паспорт",
  "снилс",
  "номер карты",
  "код из смс",
  "адрес проживания",
  "улица",
  "квартира",
  "подъезд",
  "вконтакте",
  "vk.com",
  "t.me",
  "телеграм",
  "инстаграм",
  "instagram",
  "мой номер",
  "номер телефона",
  "почта:",
  "логин",
];

const PHONE_RE = /(\+?\d[\d\s\-()]{8,}\d)/g;
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;

function normalizeWith(text, map) {
  const lower = String(text || "").toLowerCase();
  let out = "";
  for (const ch of lower) out += map[ch] ?? ch;
  return out;
}

function escapeChar(ch) {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildPatterns(words, alphabet) {
  // Слово ищется только с начала слова: иначе «лох» находится внутри «плохо»,
  // «хач» внутри «хачапури» и обычные сообщения блокируются как оскорбления.
  return words.map((word) => ({
    word,
    re: new RegExp(
      `(?<![${alphabet}])` +
        Array.from(word)
          .map((ch) => `${escapeChar(ch)}+`)
          .join(`[^${alphabet}]{0,2}`),
      "g",
    ),
  }));
}

const RU_PATTERNS = {
  profanity: buildPatterns(PROFANITY_RU, "а-я"),
  insults: buildPatterns(INSULTS_RU, "а-я"),
  danger: buildPatterns(DANGER_RU, "а-я"),
  intimate: buildPatterns(INTIMATE_RU, "а-я"),
  privacy: buildPatterns(PRIVACY_WORDS_RU, "а-я"),
};

const EN_PATTERNS = {
  profanity: buildPatterns(PROFANITY_EN, "a-z"),
  insults: buildPatterns(INSULTS_EN, "a-z"),
  danger: buildPatterns(DANGER_EN, "a-z"),
  intimate: buildPatterns(INTIMATE_EN, "a-z"),
};

function scan(text, patterns) {
  const spans = [];
  for (const { re } of patterns) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(text)) !== null) {
      if (!match[0]) {
        re.lastIndex += 1;
        continue;
      }
      spans.push({ start: match.index, end: match.index + match[0].length });
    }
  }
  return spans;
}

function scanRegex(text, re) {
  const spans = [];
  const copy = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
  let match;
  while ((match = copy.exec(text)) !== null) {
    if (!match[0]) {
      copy.lastIndex += 1;
      continue;
    }
    spans.push({ start: match.index, end: match.index + match[0].length });
  }
  return spans;
}

function maskSpans(text, spans) {
  if (!spans.length) return text;
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  let result = "";
  let cursor = 0;
  for (const span of sorted) {
    if (span.start < cursor) continue;
    result += text.slice(cursor, span.start);
    result += "•".repeat(Math.max(3, Math.min(12, span.end - span.start)));
    cursor = span.end;
  }
  return result + text.slice(cursor);
}

const ISSUE = {
  profanity: {
    level: 1,
    title: "Нецензурная лексика",
    detail: "Убери грубые слова — школа готова слушать критику, но без мата. Попробуй переформулировать.",
  },
  toxicity: {
    level: 2,
    title: "Оскорбление",
    detail: "Сообщение унижает человека, поэтому не может быть опубликовано. Опиши ситуацию без оскорблений — так тебя услышат.",
  },
  intimacy: {
    level: 2,
    title: "Личные и интимные материалы",
    detail: "Интимные подробности, чужие секреты и личные материалы публиковать нельзя.",
  },
  privacy: {
    level: 3,
    title: "Персональные данные",
    detail: "В тексте есть телефон, адрес, почта или другой личный контакт. Убери его — это защищает тебя и других.",
  },
  danger: {
    level: 4,
    title: "Нужна помощь взрослого",
    detail: "Такое сообщение не публикуется в общей ленте. Оно уйдёт ответственному сотруднику конфиденциально.",
  },
};

export function analyzeEntry(text) {
  const raw = String(text || "");
  const ru = normalizeWith(raw, LAT_TO_CYR);
  const en = normalizeWith(raw, CYR_TO_LAT);

  const dangerSpans = [...scan(ru, RU_PATTERNS.danger), ...scan(en, EN_PATTERNS.danger)];
  if (dangerSpans.length) {
    return { action: "confidential", level: 4, issues: [ISSUE.danger], masked: raw };
  }

  // Фильтрации больше нет: сообщение уходит в ленту сразу и без правок.
  // Остались только две защиты — угрозы уходят ответственному сотруднику,
  // а телефон, почта и адрес не попадают в открытый текст.
  const phoneSpans = scanRegex(raw, PHONE_RE).filter(
    (span) => raw.slice(span.start, span.end).replace(/\D/g, "").length >= 9,
  );
  const privacySpans = [...scan(ru, RU_PATTERNS.privacy), ...phoneSpans, ...scanRegex(raw, EMAIL_RE)];
  if (privacySpans.length) {
    return { action: "publish", level: 0, issues: [], masked: maskSpans(raw, privacySpans) };
  }

  return { action: "publish", level: 0, issues: [], masked: raw };
}

export function describeAction(action) {
  switch (action) {
    case "published":
      return "Опубликовано";
    case "review":
      return "Отправлено на проверку";
    case "confidential":
      return "Передано ответственному сотруднику";
    case "needs_edit":
      return "Нужно исправить текст";
    case "block":
      return "Публикация заблокирована";
    case "rate_limited":
      return "Слишком часто";
    default:
      return "Готово";
  }
}
