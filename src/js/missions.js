// Настройките на петте мисии. Един и същ алгоритъм, различни данни.
// Същите стойности са в database/seed.sql — тестът проверява, че съвпадат.
// Числата са начални предложения; балансирането е описано в TESTS.md.
const MISSIONS = [
  {
    number: 1,
    title: "Първи живот",
    goalText: "И трите вида оцеляват 10 хода.",
    level: "🌿",
    locked: false,
    initialWater: 60,
    start: { grass: 200, rabbits: 20, foxes: 4 },
    events: { 5: { type: "rain" } },
    goal: { type: "all_alive" },
  },
  {
    number: 2,
    title: "Пресъхналият поток",
    goalText: "Водата остава поне 20 във всеки ход и трите вида оцеляват.",
    level: "🌿🌿",
    locked: false,
    initialWater: 30,
    start: { grass: 150, rabbits: 15, foxes: 3 },
    events: { 3: { type: "drought" }, 7: { type: "drought" } },
    goal: { type: "water_min", minWater: 20 },
  },
  {
    number: 3,
    title: "Твърде много зайци",
    goalText: "Тревата и зайците остават жизнеспособни.",
    level: "🌿🌿",
    locked: false,
    initialWater: 60,
    start: { grass: 200, rabbits: 80, foxes: 2 },
    events: {},
    goal: { type: "min_counts", min: { grass: 50, rabbits: 10 } },
  },
  {
    number: 4,
    title: "Изчезващият хищник",
    goalText: "Спаси хищника: накрая поне 3 лисици и 5 зайци, и трите вида са живи.",
    level: "🌿🌿🌿",
    locked: false,
    initialWater: 60,
    start: { grass: 220, rabbits: 40, foxes: 6 },
    events: { 2: { type: "disease", species: "foxes" } },
    // Преди: „под 20% промяна в последните 3 хода“ — печелеше се само с „Добави зайци“
    // на ходове 8–10 (0,04% от всички игри). Сега разумна игра (трева + вода) печели.
    goal: { type: "min_counts", allAlive: true, min: { foxes: 3, rabbits: 5 } },
  },
  {
    number: 5,
    title: "Непредвидима година",
    goalText: "Балансът се запазва въпреки събитията.",
    level: "🌿🌿🌿",
    locked: false,
    initialWater: 50,
    start: { grass: 200, rabbits: 25, foxes: 4 },
    events: {
      2: { type: "rain" },
      4: { type: "drought" },
      6: { type: "disease", species: "rabbits" },
      8: { type: "drought" },
    },
    goal: { type: "all_alive_and_water" },
  },
];
