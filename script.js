// Public API (no API key needed). limit=0 returns all quotes.
const QUOTES_API = "https://dummyjson.com/quotes?limit=0";

// By default only quotes of this one author are shown.
const AUTHOR = "Albert Einstein";

// Themes for the long-press menu. Quotes are sorted by keywords in their text.
const THEMES = {
  Motivational: ["success", "dream", "believe", "courage", "goal", "achieve", "strive", "never", "future", "work", "try", "hope", "action"],
  Sad: ["sad", "pain", "tear", "lonely", "alone", "loss", "grief", "sorrow", "death", "hurt", "fear", "fail", "regret", "suffer"],
  Love: ["love", "heart", "friend", "kind", "care", "forgive"],
  Wisdom: ["wisdom", "knowledge", "learn", "truth", "mind", "think", "know", "understand", "question"],
  Life: ["life", "live", "time", "world", "day", "happy", "happiness"],
  Funny: ["laugh", "humor", "joke", "fun", "smile", "foolish", "fool"],
};

const quoteBox = document.getElementById("quote-box");
const textEl = document.getElementById("text");
const authorEl = document.getElementById("author");
const newBtn = document.getElementById("new");
const tweetEl = document.getElementById("tweet");
const menuEl = document.getElementById("menu");

const fallback = { text: "Imagination is more important than knowledge.", author: AUTHOR };

let allQuotes = [];   // every quote from the API
let theme = null;     // null = only the chosen author
let current = -1;

async function loadQuotes() {
  const res = await fetch(QUOTES_API);
  if (!res.ok) throw new Error("API error " + res.status);
  const data = await res.json();
  allQuotes = data.quotes;
}

// Quotes for the current mode
function getList() {
  if (!theme) {
    return allQuotes.filter((q) => q.author.toLowerCase() === AUTHOR.toLowerCase());
  }
  const words = THEMES[theme];
  return allQuotes.filter((q) => {
    const text = q.quote.toLowerCase();
    return words.some((w) => new RegExp("\\b" + w).test(text));
  });
}

function show(item) {
  textEl.textContent = item.text;
  authorEl.textContent = item.author;
  const tweet = '"' + item.text + '" - ' + item.author;
  tweetEl.href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(tweet);
}

async function generate() {
  newBtn.disabled = true;
  textEl.classList.add("fade");
  try {
    if (allQuotes.length === 0) await loadQuotes();
    const list = getList();
    if (list.length === 0) {
      show({ text: "No quotes found for this theme.", author: theme || AUTHOR });
    } else {
      let i;
      do {
        i = Math.floor(Math.random() * list.length);
      } while (list.length > 1 && list[i].id === current);
      current = list[i].id;
      show({ text: list[i].quote, author: list[i].author });
    }
  } catch (err) {
    console.error(err);
    show(fallback);
  } finally {
    textEl.classList.remove("fade");
    newBtn.disabled = false;
  }
}

/* ---------- Theme menu (long press on the dice button) ---------- */

function buildMenu() {
  const names = [AUTHOR].concat(Object.keys(THEMES));
  names.forEach((name, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "menu-item";
    btn.textContent = name;
    btn.dataset.theme = index === 0 ? "" : name;
    btn.addEventListener("click", () => {
      theme = index === 0 ? null : name;
      closeMenu();
      generate();
    });
    menuEl.appendChild(btn);
  });
}

function markActive() {
  menuEl.querySelectorAll(".menu-item").forEach((b) => {
    b.classList.toggle("active", b.dataset.theme === (theme || ""));
  });
}

function openMenu() {
  markActive();
  menuEl.hidden = false;
}

function closeMenu() {
  menuEl.hidden = true;
}

let pressTimer = null;
let longPressed = false;

newBtn.addEventListener("pointerdown", () => {
  longPressed = false;
  pressTimer = setTimeout(() => {
    longPressed = true;
    openMenu();
  }, 500);
});
["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
  newBtn.addEventListener(ev, () => clearTimeout(pressTimer))
);

// Short click = new quote. After a long press the click is ignored.
newBtn.addEventListener("click", () => {
  if (longPressed) {
    longPressed = false;
    return;
  }
  closeMenu();
  generate();
});

// Right click on the dice also opens the menu (desktop)
newBtn.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  openMenu();
});

document.addEventListener("pointerdown", (e) => {
  if (!menuEl.hidden && !menuEl.contains(e.target) && !newBtn.contains(e.target)) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

buildMenu();
generate();
