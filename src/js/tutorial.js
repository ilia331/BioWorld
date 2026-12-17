// Обучение: сова-водач показва логиката на долината и води ученика през първия му ход.
//
// Част 1 (карти):   хранителната верига → опит „какво става, ако изчезне…?“
// Част 2 (в играта): истинският екран на мисия 1 с осветен бутон на всяка стъпка.
//
// Няма измислени числа: опитите и верните стрелки идват от simulateTurn() (simulation.js).
// Играта от обучението не се записва, за да не замени истинската в „Продължи“.

const TUT_CHAIN = [
  { key: "water", icon: "💧", name: "Вода", right: "Водата е началото. Без нея тревата не расте.", hint: "Започни от това, без което и тревата не може да порасне." },
  { key: "grass", icon: "🌿", name: "Трева", right: "Тревата пие вода и расте. Тя е храната на зайците.", hint: "Водата вече я има. Какво пораства от нея?" },
  { key: "rabbits", icon: "🐇", name: "Зайци", right: "Зайците ядат тревата и се размножават.", hint: "Има трева. Кой ще дойде да я изяде?" },
  { key: "foxes", icon: "🦊", name: "Лисици", right: "Лисиците ловят зайци. Веригата е готова!", hint: "Остана само ловецът." },
];
const TUT_TILE_ORDER = ["foxes", "grass", "water", "rabbits"];

// Колко „струва“ една картинка в опита и какво научаваме от него.
const TUT_PER_ICON = { water: 8, grass: 40, rabbits: 4, foxes: 1 };
const TUT_LESSONS = {
  foxes: "Изненада! Без лисици зайците първо стават много, изяждат тревата и после сами гладуват. Лисиците не са лошите — те пазят баланса.",
  water: "Без вода тревата не расте. Първо свършва тя, после зайците, накрая и лисиците. Пада цялата верига!",
  rabbits: "Тревата превзема долината, но лисиците остават без храна и изчезват.",
  grass: "Зайците гладуват веднага, а след тях и лисиците. Всичко живо тръгва от тревата.",
};
const TUT_TURNS = 8;

// Подсказки за четирите прогнози след „Засади трева“ в мисия 1.
const TUT_PREDICTIONS = {
  water: { name: "💧 Вода", clue: "Засаждането харчи 10 вода, а още 2 се изпаряват.", legend: true },
  grass: { name: "🌿 Трева", clue: "Садиш 50 и пораства още. Двайсетте зайци изяждат по 3." },
  rabbits: { name: "🐇 Зайци", clue: "Има трева за всички, значи се раждат 10 нови. Лисиците ще хванат около 6." },
  foxes: { name: "🦊 Лисици", clue: "20 зайци за 4 лисици — плячка има предостатъчно." },
};
const TUT_PRAISE = ["Точно така!", "Браво, мислиш като еколог!", "Да! Виждаш връзката.", "Четири от четири!"];

const tut = { active: false, steps: [], index: 0, frame: 0, timer: 0, tried: new Set() };

const tutRoot = document.createElement("div");
tutRoot.id = "tutorial";
tutRoot.hidden = true;
document.body.append(tutRoot);

// ---------- Начало и край ----------

function startTutorial() {
  tut.active = true;
  tut.tried.clear();
  tutRoot.hidden = false;
  showChainCard();
}

function stopTutorial() {
  tut.active = false;
  clearTimeout(tut.timer);
  cancelAnimationFrame(tut.frame);
  tut.steps = [];
  tutRoot.hidden = true;
  tutRoot.innerHTML = "";
  setBackgroundInert(false);
}

function skipTutorial() {
  stopTutorial();
  showScreen("home");
  document.getElementById("home-tutorial").focus();
}

// Докато е отворена карта, останалата страница не приема фокус и кликове.
function setBackgroundInert(value) {
  document.querySelector("main").inert = value;
  document.querySelector(".top-bar").inert = value;
}

function showCard(part, title, text, body, buttons) {
  clearTimeout(tut.timer);
  setBackgroundInert(true);
  tutRoot.className = "tut-cards";
  tutRoot.innerHTML = `
    <div class="tut-card" role="dialog" aria-modal="true" aria-labelledby="tut-title">
      <div class="tut-top"><span class="tut-dots" aria-label="Част ${part} от 3">${[1, 2, 3].map((n) => `<i class="${n <= part ? "on" : ""}"></i>`).join("")}</span>
        <button type="button" class="tut-skip" data-tut="skip">Пропусни ✕</button></div>
      <div class="tut-say"><span class="tut-owl" aria-hidden="true">🦉</span><div><h2 id="tut-title">${title}</h2><p id="tut-text" aria-live="polite">${text}</p></div></div>
      ${body}
      <div class="tut-actions">${buttons}</div>
    </div>`;
  tutRoot.querySelector(".tut-card button:not(.tut-skip):not(:disabled)")?.focus();
}

function tutSay(text, mood = "") {
  const box = document.getElementById("tut-text");
  box.textContent = text;
  box.dataset.mood = mood;
}

// ---------- Карта 1: подреди веригата ----------

function showChainCard() {
  const tiles = TUT_TILE_ORDER.map((key) => {
    const item = TUT_CHAIN.find((link) => link.key === key);
    return `<button type="button" class="tut-tile" data-chain="${key}"><span aria-hidden="true">${item.icon}</span>${item.name}</button>`;
  }).join("");
  showCard(1, "Здравей! Аз съм Бухльо, пазителят на долината.",
    "Отивам на почивка и ти ме заместваш. Първо: кой от кого зависи? Докосни ги по ред, като започнеш от най-важното.",
    `<div class="tut-chain" aria-label="Подредена верига">${TUT_CHAIN.map((_, i) => `<span class="tut-slot" data-slot="${i}">${i + 1}</span>`).join('<b aria-hidden="true">→</b>')}</div>
     <div class="tut-tiles">${tiles}</div>`,
    `<button type="button" class="tut-main" data-tut="lab" disabled>Нататък →</button>`);
  tut.chain = 0;
}

function pickChain(button) {
  const expected = TUT_CHAIN[tut.chain];
  if (button.dataset.chain !== expected.key) {
    button.classList.remove("shake");
    void button.offsetWidth; // рестартира анимацията при повторна грешка
    button.classList.add("shake");
    tutSay(`Още не. ${expected.hint}`, "wrong");
    return;
  }
  const slot = tutRoot.querySelector(`[data-slot="${tut.chain}"]`);
  slot.textContent = expected.icon;
  slot.classList.add("filled");
  button.disabled = true;
  tut.chain += 1;
  tutSay(expected.right, "right");
  if (tut.chain === TUT_CHAIN.length) {
    const next = tutRoot.querySelector('[data-tut="lab"]');
    next.disabled = false;
    next.focus();
  } else {
    tutRoot.querySelector(".tut-tile:not(:disabled)").focus();
  }
}

// ---------- Карта 2: опит с истинския алгоритъм ----------

function showLabCard() {
  showCard(2, "А сега нека счупим нещо!",
    "Махни едно звено и гледай какво става за 8 хода. Познай предварително!",
    `<div class="tut-lab"><p id="tut-turn" class="tut-turn">Долината в началото</p>${TUT_CHAIN.map((link) => `
       <div class="tut-row" data-row="${link.key}"><span class="tut-herd" aria-hidden="true"></span><strong></strong></div>`).join("")}</div>
     <div class="tut-tiles">${["foxes", "water", "rabbits", "grass"].map((key) => {
       const item = TUT_CHAIN.find((link) => link.key === key);
       return `<button type="button" class="tut-tile small" data-remove="${key}">Без ${item.icon}<span class="visually-hidden"> ${item.name}</span></button>`;
     }).join("")}</div>`,
    `<button type="button" class="tut-main" data-tut="play" disabled>Дай ми долината →</button>`);
  drawLab(createInitialState(MISSIONS[0]));
}

function drawLab(state) {
  for (const { key, icon, name } of TUT_CHAIN) {
    const row = tutRoot.querySelector(`[data-row="${key}"]`);
    const count = state[key] === 0 ? 0 : Math.max(1, Math.round(state[key] / TUT_PER_ICON[key]));
    row.querySelector(".tut-herd").textContent = count ? icon.repeat(Math.min(count, 14)) : "✖";
    row.querySelector("strong").textContent = `${name}: ${state[key]}`;
    row.classList.toggle("gone", count === 0);
  }
}

function runLab(key) {
  clearTimeout(tut.timer);
  // Мисия 1 без събития: виждаме само ефекта от липсващото звено.
  const calm = { ...MISSIONS[0], events: {} };
  let state = { ...createInitialState(MISSIONS[0]), [key]: 0 };
  const link = TUT_CHAIN.find((item) => item.key === key);
  for (const button of tutRoot.querySelectorAll("[data-remove]")) button.classList.toggle("active", button.dataset.remove === key);
  tutSay(`Махаме ${link.icon}. Гледай внимателно…`);
  drawLab(state);
  const turnLabel = document.getElementById("tut-turn");
  turnLabel.textContent = "Ход 0";

  const tick = () => {
    if (!tut.active || !document.getElementById("tut-turn")) return;
    state = simulateTurn(state, "none", calm).state;
    drawLab(state);
    turnLabel.textContent = `Ход ${state.turn} от ${TUT_TURNS}`;
    if (state.turn < TUT_TURNS) {
      tut.timer = setTimeout(tick, 480);
      return;
    }
    tut.tried.add(key);
    tutRoot.querySelector(`[data-remove="${key}"]`).classList.add("done");
    tutSay(TUT_LESSONS[key], "right");
    tutRoot.querySelector('[data-tut="play"]').disabled = false;
  };
  tut.timer = setTimeout(tick, 650);
}

// ---------- Част 3: първият ход на истинския екран ----------

function startCoach() {
  const mission = MISSIONS[0];
  const state = createInitialState(mission);
  clearTimeout(tut.timer);
  setBackgroundInert(false);
  openGame(mission, state, [state], null);
  saveNote.textContent = "Обучение — тази игра не се записва.";

  const after = simulateTurn(state, "plant-grass", mission).state;
  const predictionSteps = Object.entries(TUT_PREDICTIONS).map(([key, info], i) => ({
    target: `.choice-group[data-key="${key}"]`,
    title: `Прогноза ${i + 1} от 4: ${info.name}`,
    text: `${info.clue} Какво ще стане?${info.legend ? " ↑ расте, = почти същото (до 5%), ↓ намалява." : ""}`,
    done: () => document.querySelector(`.choice-group[data-key="${key}"] [aria-pressed="true"]`)?.dataset.value === changeDirection(state[key], after[key]),
    wrong: () => `Помисли пак. ${info.clue}`,
    praise: TUT_PRAISE[i],
  }));

  tut.steps = [
    { target: ".metrics", title: "Това е твоята долина", text: "Следи четирите числа. Целта в мисия 1: след 10 хода тревата, зайците и лисиците да са още живи.", next: "Ясно" },
    { target: "#event-label", title: "Прогнозата за времето", text: "Тук виждаш дали следващия ход идва 🌧 дъжд, ☀ суша или 🦠 болест. Умният пазител се подготвя отрано!", next: "Ще гледам" },
    { target: '#action-list [data-action="plant-grass"]', title: "Стъпка 1: действие", text: "На всеки ход правиш само едно нещо. Нека нахраним зайците — натисни „Засади трева“.",
      done: () => document.querySelector('#action-list [data-action="plant-grass"]').getAttribute("aria-pressed") === "true" },
    ...predictionSteps,
    { target: "#next-button", title: "Стъпка 3: изпълни хода", text: "Готов ли си да видиш дали позна? Натисни бутона!", done: () => game.state.turn === 1 },
    { target: "#turn-feedback", title: "Позна всичко: 4 от 4!", text: "Всяка вярна стрелка е 1 точка за разбиране. Тук пише какво се промени и защо. Натисни бутона, за да продължиш.",
      done: () => turnFeedback.hidden },
    { target: "#journal-button", title: "Дневникът знае защо", text: "Ако нещо те изненада, отвори го. Той помни всеки ход: какво си предвидил, какво е станало и причината.", next: "Готов съм!" },
  ];
  tutRoot.className = "tut-coach";
  tutRoot.innerHTML = `<div class="tut-spot" aria-hidden="true"></div>
    <div class="tut-bubble" role="dialog" aria-labelledby="tut-title">
      <button type="button" class="tut-skip" data-tut="skip" aria-label="Прекрати обучението">✕</button>
      <div class="tut-say"><span class="tut-owl" aria-hidden="true">🦉</span><div><h2 id="tut-title"></h2><p id="tut-text" aria-live="polite"></p></div></div>
      <div class="tut-foot"><span id="tut-count"></span><button type="button" class="tut-main" data-tut="next"></button></div>
    </div>`;
  showStep(0);
  followTarget();
}

function showStep(index, praise = "") {
  if (index >= tut.steps.length) { showFinishCard(); return; }
  tut.index = index;
  const step = tut.steps[index];
  document.getElementById("tut-title").textContent = step.title;
  tutSay(praise ? `${praise} ${step.text}` : step.text);
  document.getElementById("tut-count").textContent = `${index + 1} / ${tut.steps.length}`;
  const next = tutRoot.querySelector('[data-tut="next"]');
  next.hidden = !step.next;
  next.textContent = step.next || "";
  const target = document.querySelector(step.target);
  target.scrollIntoView({ block: "center", inline: "nearest" });
  placeCoach();
  if (step.next) next.focus();
  else (target.matches("button") ? target : target.querySelector("button"))?.focus({ preventScroll: true });
}

// Светлото петно следва бутона, а балонът застава там, където има място.
function placeCoach() {
  const target = document.querySelector(tut.steps[tut.index].target);
  const spot = tutRoot.querySelector(".tut-spot");
  const bubble = tutRoot.querySelector(".tut-bubble");
  const box = target.getBoundingClientRect();
  const pad = 6;
  spot.style.cssText = `left:${box.left - pad}px;top:${box.top - pad}px;width:${box.width + pad * 2}px;height:${box.height + pad * 2}px`;

  const gap = 16;
  const width = bubble.offsetWidth;
  const height = bubble.offsetHeight;
  const clampTo = (value, size, max) => Math.max(10, Math.min(value, max - size - 10));
  let left = clampTo(box.left + box.width / 2 - width / 2, width, innerWidth);
  let top;
  if (box.bottom + gap + height < innerHeight) top = box.bottom + gap;
  else if (box.top - gap - height > 0) top = box.top - gap - height;
  else {
    top = clampTo(box.top, height, innerHeight);
    if (box.left - gap - width > 0) left = box.left - gap - width;
    else if (box.right + gap + width < innerWidth) left = box.right + gap;
  }
  bubble.style.left = `${left}px`;
  bubble.style.top = `${top}px`;
}

function followTarget() {
  if (!tut.active || !tut.steps.length) return;
  placeCoach();
  tut.frame = requestAnimationFrame(followTarget);
}

// ---------- Финал ----------

function showFinishCard() {
  cancelAnimationFrame(tut.frame);
  tut.steps = [];
  showCard(3, "Долината вече е твоя, пазителю!",
    "Направи първия си ход и позна всичко. Ето трите ми тайни:",
    `<ul class="tut-tips"><li><span aria-hidden="true">💧</span>Пази водата. „Възстанови водоем“ има само 2 пъти — остави го за сушата.</li>
       <li><span aria-hidden="true">⚖️</span>Повече не значи по-добре. Много зайци изяждат тревата и после гладуват.</li>
       <li><span aria-hidden="true">🍃</span>„Без намеса“ също е ход. Понякога природата се справя сама.</li></ul>
     <div class="tut-party" aria-hidden="true">${["🌿", "🐇", "💧", "🦊", "🌼", "🐇", "🌿", "🦋", "💧", "🌼"].map((icon, i) => `<i style="left:${4 + i * 10}%;animation-delay:${(i * 7 % 10) / 10}s">${icon}</i>`).join("")}</div>`,
    `<button type="button" class="tut-main" data-tut="mission">▶ Играй мисия 1</button><button type="button" class="tut-second" data-tut="missions">Всички мисии</button>`);
}

// ---------- Събития ----------

tutRoot.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  if (button.dataset.chain) pickChain(button);
  if (button.dataset.remove) runLab(button.dataset.remove);
  const command = button.dataset.tut;
  if (command === "skip") skipTutorial();
  if (command === "lab") showLabCard();
  if (command === "play") startCoach();
  if (command === "next") showStep(tut.index + 1);
  if (command === "mission") { stopTutorial(); startMission(MISSIONS[0]); }
  if (command === "missions") { stopTutorial(); showScreen("missions"); }
});

// По време на първия ход работи само осветеният бутон (и с мишка, и с клавиатура).
document.addEventListener("click", (event) => {
  if (!tut.active || !tut.steps.length || tutRoot.contains(event.target)) return;
  const step = tut.steps[tut.index];
  const inside = document.querySelector(step.target).contains(event.target);
  if (!inside || step.next) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  // Играта обработва клика първа, после проверяваме дали стъпката е изпълнена.
  setTimeout(() => {
    if (!tut.active || tut.steps[tut.index] !== step) return;
    if (step.done()) showStep(tut.index + 1, step.praise);
    else if (step.wrong && event.target.closest("button")) tutSay(step.wrong(), "wrong");
  }, 0);
}, true);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && tut.active) skipTutorial();
});

document.getElementById("home-tutorial").addEventListener("click", startTutorial);
