// Dev режим: панел, който обяснява как е устроен кодът и как работи алгоритъмът.
// Само показва информация — не променя играта. Числата идват направо от SIM
// (simulation.js), а „живата сметка“ — от последния изигран ход (game в main.js).

const devButton = document.getElementById("dev-button");
const devOverlay = document.getElementById("dev-overlay");
const devContent = document.getElementById("dev-content");

const DEV_ACTIONS = {
  "plant-grass": "Засади трева",
  "restore-water": "Възстанови водоем",
  "add-rabbits": "Добави зайци",
  "add-foxes": "Добави лисици",
  "none": "Без намеса",
};
const DEV_SPECIES = { grass: "тревата", rabbits: "зайците", foxes: "лисиците" };

// Число с до 2 знака след запетаята, с българска запетая.
function num(value) {
  return (Math.round(value * 100) / 100).toString().replace(".", ",");
}
function pct(value) {
  return `${Math.round(value * 100)}%`;
}

function devFiles() {
  const files = [
    ["index.html", "Всички екрани: начало, мисии, игра, резултат. Няма build — браузърът зарежда файловете директно."],
    ["actionRules.js", "Може ли действието да се направи (вода ≥ 10 за засаждане, лимити 2 / 3 / 2)."],
    ["simulation.js", "<b>Алгоритъмът.</b> Чисти функции без HTML: simulateTurn, comparePrediction, evaluateGoal. Затова се тестват отделно."],
    ["missions.js", "Петте мисии — само ДАННИ: начални числа, събития по ходове и цел. Формулата е една за всички."],
    ["main.js", "Интерфейсът: бутони, прогнози, дневник, обратна връзка, екран с резултат."],
    ["tutorial.js", "Обучението с Бухльо: веригата, опитът „какво, ако изчезне…“ и воденият първи ход. Ползва същия simulateTurn()."],
    ["historyChart.js", "Графиката с Chart.js и „ключовите ходове“."],
    ["scene3d.js", "3D долината с Three.js. Показва същите числа — няма отделна симулация."],
    ["storage.js", "Supabase: вход, запис на всеки ход и „Продължи“. RLS правила пазят чуждите данни."],
    ["tests/*.test.cjs", "31 автоматични теста с node:test (без инсталиране)."],
  ];
  return `<table class="dev-table"><thead><tr><th>Файл</th><th>Какво прави</th></tr></thead><tbody>${
    files.map(([f, d]) => `<tr><td><code>${f}</code></td><td>${d}</td></tr>`).join("")
  }</tbody></table>`;
}

function devFlow() {
  const steps = [
    "Ученикът избира действие",
    "actionRules.js: позволено ли е?",
    "Ученикът дава прогноза ↑ = ↓",
    "simulation.js: simulateTurn()",
    "comparePrediction(): точки",
    "main.js: дневник + обратна връзка",
    "storage.js: запис в Supabase",
    "scene3d.js + графика се обновяват",
  ];
  return `<ol class="dev-flow">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`;
}

function devAlgorithm() {
  const S = SIM;
  return `<ol class="dev-steps">
    <li><b>Проверка.</b> Невалидно действие или ход след 10-ия → нищо не се променя.</li>
    <li><b>Действие.</b> Прилага се първо: P = трева, H = зайци, C = лисици (след действието).</li>
    <li><b>Вода.</b> <code>W = вода + действие + събитие − ${S.evaporation}</code>
      (дъжд +${S.rainWater}, суша −${Math.abs(S.droughtWater)}). Първа, защото тревата зависи от нея.</li>
    <li><b>Трева</b> (логистичен растеж):<br>
      <code>пораснала = ${num(S.grassGrowth)} × P × (1 − P/${S.max.grass}) × (W/${S.max.water})</code><br>
      <code>изядена = min(${num(S.maxGrazing)} × P, ${S.grassPerRabbit} × H)</code></li>
    <li><b>Зайци:</b> <code>храна = изядена / (${S.grassPerRabbit} × H)</code> (от 0 до 1)<br>
      <code>родени = ${num(S.rabbitBirth)} × H × храна</code> (само ако H ≥ 2) ·
      <code>гладни = ${num(S.rabbitStarve)} × H × (1 − храна)</code> ·
      <code>изловени = min(H, ${num(S.rabbitsPerFox)} × C)</code></li>
    <li><b>Лисици</b> (хищник–жертва):<br><code>плячка = H / (${num(S.rabbitsPerFox)} × C)</code> (от 0 до 1)<br>
      <code>родени = ${num(S.foxBirth)} × C × плячка</code> (само ако C ≥ 2) ·
      <code>гладни = ${num(S.foxStarve)} × C × (1 − плячка)</code> ·
      <code>умрели = ${num(S.foxDeath)} × C</code></li>
    <li><b>Болест</b> (ако има): засегнатият вид губи ${pct(S.diseaseLoss)}.</li>
    <li><b>Край.</b> Закръгляне до цели числа и граници 0…максимум
      (вода ${S.max.water}, трева ${S.max.grass}, зайци ${S.max.rabbits}, лисици ${S.max.foxes}).</li>
  </ol>
  <p class="dev-note">Прогноза: „=“ значи промяна до ±${pct(S.sameThreshold)}. Всяка вярна стрелка = 1 точка (до 4 на ход).
  Моделът е опростен учебен модел, вдъхновен от логистичния растеж и модела „хищник–жертва“ (Лотка–Волтера), но смята по ходове.</p>`;
}

function devParameters() {
  const rows = Object.entries(SIM)
    .filter(([, v]) => typeof v === "number")
    .map(([k, v]) => `<tr><td><code>${k}</code></td><td>${num(v)}</td></tr>`).join("");
  return `<table class="dev-table dev-params"><tbody>${rows}</tbody></table>`;
}

// Сметката на последния изигран ход с истинските числа.
function devLiveTurn() {
  const entry = typeof game !== "undefined" && game ? [...game.entries].reverse().find((e) => e.details) : null;
  if (!entry) {
    return `<p class="dev-note">Започни мисия и изиграй един ход — тук ще се появи сметката му с истинските числа.</p>`;
  }
  const d = entry.details;
  const b = entry.before;
  const a = entry.after;
  const event = entry.event.type;
  const eventText = { none: "няма", rain: `дъжд +${SIM.rainWater}`, drought: `суша −${Math.abs(SIM.droughtWater)}`, disease: `болест при ${DEV_SPECIES[entry.event.species]}` }[event];
  const disease = d.diseaseLoss ? ` − болест ${num(d.diseaseLoss.loss)}` : "";
  const dz = (species) => (d.diseaseLoss && d.diseaseLoss.species === species ? disease : "");
  return `
  <p>Ход <b>${entry.turn}</b> · действие: <b>${DEV_ACTIONS[d.action] || d.action}</b> · събитие: <b>${eventText}</b></p>
  <p>Преди: вода ${b.water}, трева ${b.grass}, зайци ${b.rabbits}, лисици ${b.foxes} →
     след действието P = ${d.P}, H = ${d.H}, C = ${d.C}</p>
  <table class="dev-table dev-live"><tbody>
    <tr><th>💧 Вода</th><td>${b.water} ${d.waterChange >= 0 ? "+" : "−"} ${Math.abs(d.waterChange)} = <b>${d.W}</b></td></tr>
    <tr><th>🌿 Трева</th><td>пораснала = ${num(SIM.grassGrowth)} × ${d.P} × ${num(d.freeSpace)} × ${num(d.waterFactor)} = ${num(d.grassGrown)}<br>
      изядена = min(${num(SIM.maxGrazing * d.P)}, ${num(SIM.grassPerRabbit * d.H)}) = ${num(d.grassEaten)}<br>
      ${d.P} + ${num(d.grassGrown)} − ${num(d.grassEaten)}${dz("grass")} = ${num(d.newGrass)} → <b>${a.grass}</b></td></tr>
    <tr><th>🐇 Зайци</th><td>храна = ${pct(d.food)} · родени ${num(d.rabbitsBorn)} · гладни ${num(d.rabbitsStarved)} · изловени ${num(d.rabbitsHunted)}<br>
      ${d.H} + ${num(d.rabbitsBorn)} − ${num(d.rabbitsStarved)} − ${num(d.rabbitsHunted)}${dz("rabbits")} = ${num(d.newRabbits)} → <b>${a.rabbits}</b></td></tr>
    <tr><th>🦊 Лисици</th><td>плячка = ${pct(d.prey)} · родени ${num(d.foxesBorn)} · гладни ${num(d.foxesStarved)} · умрели ${num(d.foxesDied)}<br>
      ${d.C} + ${num(d.foxesBorn)} − ${num(d.foxesStarved)} − ${num(d.foxesDied)}${dz("foxes")} = ${num(d.newFoxes)} → <b>${a.foxes}</b></td></tr>
  </tbody></table>
  <p class="dev-note">Тези междинни числа връща самата simulateTurn() (поле <code>details</code>) — това е същата сметка, която движи играта.</p>`;
}

function renderDev() {
  devContent.innerHTML = `
    <section><h4>1. Живата сметка на последния ход</h4>${devLiveTurn()}</section>
    <section><h4>2. Алгоритъмът за един ход</h4>${devAlgorithm()}</section>
    <section><h4>3. Какво става при едно натискане</h4>${devFlow()}</section>
    <section><h4>4. Файловете в проекта</h4>${devFiles()}</section>
    <section><h4>5. Параметрите на модела (SIM)</h4>
      <p class="dev-note">Всички числа са на едно място в <code>simulation.js</code> — смени едно и цялата игра се променя.</p>${devParameters()}</section>
    <section><h4>6. Как проверяваме</h4>
      <ul><li>31 автоматични теста: <code>node --test tests/*.test.cjs</code></li>
      <li>Ръчен пример: мисия 1, ход 1 → 60 / 200 / 20 / 4 става 58 / 196 / 24 / 5 (тестът проверява същото).</li>
      <li>Всички възможни игри са пробвани с програма, за да видим дали всяка мисия може да се спечели.</li></ul></section>`;
}

let devReturnFocus = null;
function openDev() {
  renderDev();
  devReturnFocus = document.activeElement;
  devOverlay.hidden = false;
  document.getElementById("dev-close").focus();
}
function closeDev() {
  devOverlay.hidden = true;
  devReturnFocus?.focus();
}

devButton.addEventListener("click", openDev);
document.getElementById("dev-close").addEventListener("click", closeDev);
devOverlay.addEventListener("click", (event) => { if (event.target === devOverlay) closeDev(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !devOverlay.hidden) closeDev(); });
