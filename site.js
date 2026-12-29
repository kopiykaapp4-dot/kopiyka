// Адреса програми в Microsoft Store. Поки порожня, замість кнопки видно «Скоро».
const STORE_URL = "";

if (STORE_URL) for (const place of document.querySelectorAll("[data-get]")) {
  const link = document.createElement("a");
  link.className = place.className;
  link.href = STORE_URL;
  link.textContent = "Завантажити";
  place.replaceWith(link);
}

const PATHS = {
  shirt: "M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-4 0-5-4-2.500-4S12 7 12 7zM12 7c4 0 5-4 2.500-4S12 7 12 7z",
  cart: "M3 4h2l2.500 11h10L20 7H6M9 20h.01M17 20h.01",
  cup: "M5 9h12v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 10h1.500a2.500 2.500 0 0 1 0 5H17M9 3v3M13 3v3",
  bus: "M5 5h14v12H5zM5 11h14M8 17v2M16 17v2M8.500 14h.01M15.500 14h.01",
  house: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  signal: "M4 10a12 12 0 0 1 16 0M7 13.500a7.500 7.500 0 0 1 10 0M10 17a3 3 0 0 1 4 0M12 20h.01",
  pill: "M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z",
  books: "M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14",
  game: "M7 8h10a4 4 0 0 1 4 4l.5 4a2.500 2.500 0 0 1-4.500 1.500L15.500 16h-7L7 17.500A2.500 2.500 0 0 1 2.500 16L3 12a4 4 0 0 1 4-4zM8 10.500v3M6.500 12h3M16 12h.01",
  box: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  case: "M3 8h18v11H3zM9 8V5h6v3M3 13h18",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2.500 9 2.500 12 0v-5",
  tools: "M14 7a4 4 0 0 1 5-4l-2.500 2.500 2 2L21 5a4 4 0 0 1-5.500 5L7 18.500a2 2 0 0 1-3-3L12.500 8",
  stars: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
};

// Категорії та ключові слова з програми: назва, значок, колір, дохід, слова
const CATEGORIES = [
  ["Продукти", "cart", 6, false, "сільпо атб новус продукти хліб"],
  ["Кафе та ресторани", "cup", 2, false, "кава обід піца суші кафе"],
  ["Транспорт", "bus", 1, false, "таксі метро автобус бензин потяг"],
  ["Житло та комунальні", "house", 7, false, "оренда світло опалення комуналка"],
  ["Зв'язок та інтернет", "signal", 3, false, "інтернет мобільний"],
  ["Здоров'я", "pill", 8, false, "аптека ліки лікар"],
  ["Навчання", "books", 4, false, "книга курс"],
  ["Одяг", "shirt", 5, false, ""],
  ["Подарунки", "gift", 5, false, ""],
  ["Розваги", "game", 7, false, "кіно гра концерт steam"],
  ["Зарплата", "case", 6, true, "зарплата аванс"],
  ["Стипендія", "cap", 1, true, "стипендія"],
  ["Підробіток", "tools", 2, true, "фриланс підробіток"],
];
const OTHER = ["Інше", "box", 1, false, ""], OTHER_INCOME = ["Інші доходи", "stars", 4, true, ""];
const DAYS = { "сьогодні": 0, "вчора": 1, "позавчора": 2 };

const isMoney = word => /^[+-]?\d+(?:[.,]\d{1,2})?(?:грн|₴)?$/.test(word);

function asDate(word, today) {
  const match = /^(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?$/.exec(word);
  if (!match) return null;
  const [, day, month, year] = match.map(Number);
  const found = new Date(year || today.getFullYear(), month - 1, day);
  if (found.getMonth() !== month - 1 || found.getDate() !== day) return null;
  if (!year && found > today) found.setFullYear(found.getFullYear() - 1);
  return found;
}

function guess(note, income) {
  const words = note.toLowerCase().split(/[^\p{L}\p{N}_]+/u);
  let best = null, length = 0;
  for (const category of CATEGORIES) {
    if (income && !category[3]) continue;
    for (const key of category[4].split(" "))
      if (key && key.length > length && words.some(word => word.startsWith(key))) [best, length] = [category, key.length];
  }
  // Немає ключового слова: шукаємо саму назву категорії
  best ||= CATEGORIES.find(category => (!income || category[3]) && note.toLowerCase().includes(category[0].toLowerCase()));
  return best || (income ? OTHER_INCOME : OTHER);
}

// Ті самі правила, що в програмі: «кава 65 вчора #друзі»
function parse(line) {
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  line = line.trim().replace(/(?<![\d.,])(\d{1,3}) (\d{3})(?![\d.,])/g, "$1$2");
  const tags = line.match(/#[\p{L}\p{N}_-]+/gu) || [];
  const words = line.replace(/#[\p{L}\p{N}_-]+/gu, " ").split(/\s+/).filter(Boolean);
  let amounts = words.filter(isMoney).length, amount = null, income = false, date = today;
  const note = [];
  for (const word of words) {
    const found = asDate(word, today), lower = word.toLowerCase();
    if (found && (amounts > 1 || !isMoney(word))) { date = found; if (isMoney(word)) amounts--; }
    else if (Object.hasOwn(DAYS, lower)) date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - DAYS[lower]);
    else if (isMoney(word) && amount === null) { income = word.startsWith("+"); amount = Number(word.replace(/[^\d.,]/g, "").replace(",", ".")); }
    else if (lower !== "грн" && lower !== "₴") note.push(word);
  }
  if (!amount) return null;
  const text = note.join(" "), category = guess(text, income);
  const day = date.toLocaleDateString("uk-UA", { day: "numeric", month: "long", ...(date.getFullYear() === today.getFullYear() ? {} : { year: "numeric" }) });
  return { amount, income: category[3], category, day, tags, note: text ? text[0].toUpperCase() + text.slice(1) : category[0] };
}

const element = (tag, className, text = "") => Object.assign(document.createElement(tag), { className, textContent: text });

function record(item) {
  const row = element("div", "record"), icon = element("span", "ico"), about = element("div", "");
  icon.style.setProperty("--k", `var(--c${item.category[2]})`);
  icon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[item.category[1]]}"/></svg>`;
  about.append(element("strong", "", item.note), element("span", "", [item.category[0], item.day, ...item.tags].join(", ")));
  const sum = item.amount.toLocaleString("uk-UA", { minimumFractionDigits: item.amount % 1 ? 2 : 0, maximumFractionDigits: 2 });
  row.append(icon, about, element("b", item.income ? "plus" : "", `${item.income ? "+" : "−"}${sum} ₴`));
  return row;
}

const coin = document.querySelector(".coin");
if (coin) {
  coin.innerHTML = `<div class="coin3d">${Array.from({ length: 16 }, (_, i) => `<i style="--z:${i - 7.5}"></i>`).join("")}<b>₴</b><b class="back">₴</b></div>`;
  coin.addEventListener("animationend", event => { if (event.target === coin) coin.classList.remove("flip"); });
}

const form = document.getElementById("try");
if (form) {
  const input = document.getElementById("line"), result = document.getElementById("result");
  let saved = [];
  const show = () => {
    const item = parse(input.value);
    const preview = item ? record(item)
      : element("div", "hint", input.value.trim() ? "Додай суму, наприклад: кава 65" : saved.length ? "Записано. Напиши ще щось" : "Напиши витрату або дохід");
    result.replaceChildren(preview, ...saved.map(record));
  };
  input.addEventListener("input", show);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const item = parse(input.value);
    if (item) {
      saved = [item, ...saved].slice(0, 3);
      input.value = "";
      coin.classList.add("flip");
    }
    show();
    input.focus();
  });
  form.querySelector(".examples").addEventListener("click", event => {
    if (event.target.tagName !== "BUTTON") return;
    input.value = event.target.textContent;
    show();
  });
  form.hidden = false;
  show();
}
