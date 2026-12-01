/* ==========================================================================
   Sunseed — Vanilla JavaScript
   Features: Navigation, Task Planner (+5 seeds once), Virtual Garden,
             Daily Habits Tracker, Journal, Petal Confetti, and LocalStorage
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Constants & Game Configuration
  // --------------------------------------------------------------------------
  const STORAGE_KEY = "sunseedData_v1";
  const LEGACY_STORAGE_KEY = "bloomAndBeyondData_v1";
  const TASK_REWARD_SEEDS = 5;
  const SAVINGS_SEED_STEP = 10;
  const JOURNAL_REWARD_SEEDS = 5;
  const WATER_COST_SEEDS = 2;
  const TOTAL_POTS = 9;

  function makeUniqueId(prefix) {
    return prefix + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
  }

  const PROFILE_PIXEL_AVATARS = [
    { id: "sunflower", label: "Sunflower" },
    { id: "daisy", label: "Daisy" },
    { id: "tulip", label: "Tulip" },
    { id: "sakura", label: "Sakura" },
    { id: "cat", label: "Kitty" },
    { id: "bunny", label: "Bunny" },
    { id: "bear", label: "Teddy" },
    { id: "panda", label: "Panda" },
    { id: "polar-bear", label: "Polar Bear" },
    { id: "star", label: "Star" }
  ];

  const FLOWER_CATALOG = [
    { id: "daisy", name: "Cream Daisy", cost: 5, petalColor: "#fff8d6", centerColor: "#f2b84b" },
    { id: "tulip", name: "Pink Tulip", cost: 8, petalColor: "#f28cb1", shadeColor: "#d4638c" },
    { id: "lavender", name: "Lavender Sprig", cost: 8, petalColor: "#b89ee6", shadeColor: "#8f71c7" },
    { id: "fern", name: "Sage Fern", cost: 6, petalColor: "#7bb384", shadeColor: "#508759" },
    { id: "sunflower", name: "Sunflower", cost: 9, petalColor: "#f7cd54", centerColor: "#7d5138" },
    { id: "lily", name: "Pastel Lilies", cost: 7, petalColor: "#fce3ee", shadeColor: "#e88fb3" },
    { id: "sakura", name: "Cherry Blossom", cost: 10, petalColor: "#f7b5cf", centerColor: "#e6739f" }
  ];

  const POT_SHOP_CATALOG = [
    { id: "classic", name: "Classic Pot", cost: 10 },
    { id: "striped", name: "Striped Pot", cost: 12 },
    { id: "heart", name: "Heart Pot", cost: 14 },
    { id: "starry", name: "Starry Pot", cost: 16 },
    { id: "smile", name: "Happy Pot", cost: 18 }
  ];

  const PASTEL_COLORS = [
    { id: "cream", label: "Cream", hex: "#faf2e3" },
    { id: "pink", label: "Pink", hex: "#f7cbe0" },
    { id: "sage", label: "Sage", hex: "#c7e0c2" },
    { id: "lavender", label: "Lavender", hex: "#dcd0f5" },
    { id: "butter", label: "Butter", hex: "#f9e7a7" },
    { id: "sky", label: "Sky", hex: "#c8e4f7" }
  ];

  const POT_COLORS = [
    { id: "terracotta", label: "Terracotta", main: "#d99173", light: "#e8a589", dark: "#bf775a" },
    { id: "pink", label: "Pink", main: "#eaa9c4", light: "#f5c4d8", dark: "#d48aa9" },
    { id: "sage", label: "Sage", main: "#9fc49a", light: "#bad9b6", dark: "#81a87c" },
    { id: "lavender", label: "Lavender", main: "#bfb0e3", light: "#d5cbf0", dark: "#9f8ec9" },
    { id: "cream", label: "Cream", main: "#e8dec8", light: "#f5eedc", dark: "#cfc1a7" },
    { id: "butter", label: "Butter", main: "#f2d679", light: "#fae8a5", dark: "#d4b556" },
    { id: "sky", label: "Sky", main: "#a4cbe6", light: "#c2dff2", dark: "#84afc9" }
  ];

  const PAGE_THEMES = [
    { id: "cream", label: "Warm Cream", hex: "#f5e6cc" },
    { id: "pink", label: "Blossom Pink", hex: "#f7cbe0" },
    { id: "sage", label: "Sage Meadow", hex: "#c7e0c2" },
    { id: "lavender", label: "Soft Lavender", hex: "#dcd0f5" },
    { id: "butter", label: "Sunny Butter", hex: "#f9e7a7" },
    { id: "sky", label: "Sky Breeze", hex: "#c8e4f7" }
  ];

  const WEATHER_CONDITION_LABELS = {
    sunny: "Sunny",
    "partly-cloudy": "Partly Cloudy",
    cloudy: "Cloudy",
    rainy: "Rainy",
    breezy: "Breezy",
    snowy: "Snowy"
  };

  const EXPENSE_CATEGORIES = [
    { id: "Food & Coffee", emoji: "☕" },
    { id: "Groceries", emoji: "🛒" },
    { id: "Transport", emoji: "🚌" },
    { id: "Bills & Utilities", emoji: "💡" },
    { id: "Shopping", emoji: "🛍️" },
    { id: "Health", emoji: "💊" },
    { id: "Fun", emoji: "🎟️" },
    { id: "Other", emoji: "📦" }
  ];

  const ACHIEVEMENT_CATALOG = [
    { id: "first-sprout", emoji: "🌱", title: "First Sprout", desc: "Plant 1 seed", metric: "seedsPlanted", target: 1 },
    { id: "seed-planter", emoji: "🌿", title: "Seed Planter", desc: "Plant 5 seeds", metric: "seedsPlanted", target: 5 },
    { id: "meadow-sower", emoji: "🪴", title: "Meadow Sower", desc: "Plant 15 seeds", metric: "seedsPlanted", target: 15 },
    { id: "petal-keeper", emoji: "💐", title: "Petal Keeper", desc: "Bloom 1 flower", metric: "flowersBloomed", target: 1 },
    { id: "bouquet-maker", emoji: "🌺", title: "Bouquet Maker", desc: "Bloom 5 flowers", metric: "flowersBloomed", target: 5 },
    { id: "garden-curator", emoji: "📖", title: "Garden Curator", desc: "Collect 4 species in Book", metric: "uniqueSpecies", target: 4 },
    { id: "daisy-darling", emoji: "🌼", title: "Daisy Darling", desc: "Bloom 2 Cream Daisies", metric: "flower:daisy", target: 2 },
    { id: "tulip-tamer", emoji: "🌷", title: "Tulip Tamer", desc: "Bloom 2 Pink Tulips", metric: "flower:tulip", target: 2 },
    { id: "lavender-dreamer", emoji: "🪻", title: "Lavender Dreamer", desc: "Bloom 2 Lavender Sprigs", metric: "flower:lavender", target: 2 },
    { id: "fern-keeper", emoji: "🍃", title: "Fern Keeper", desc: "Bloom 2 Sage Ferns", metric: "flower:fern", target: 2 },
    { id: "sun-chaser", emoji: "🌻", title: "Sun Chaser", desc: "Bloom 2 Sunflowers", metric: "flower:sunflower", target: 2 },
    { id: "lily-whisperer", emoji: "🪷", title: "Lily Whisperer", desc: "Bloom 2 Pastel Lilies", metric: "flower:lily", target: 2 },
    { id: "sakura-spirit", emoji: "🌸", title: "Sakura Spirit", desc: "Bloom 2 Cherry Blossoms", metric: "flower:sakura", target: 2 },
    { id: "goal-getter", emoji: "✅", title: "Goal Getter", desc: "Complete 3 tasks", metric: "tasksCompleted", target: 3 },
    { id: "planner-pro", emoji: "📝", title: "Planner Pro", desc: "Complete 10 tasks", metric: "tasksCompleted", target: 10 },
    { id: "sunseed-legend", emoji: "⭐", title: "Sunseed Legend", desc: "Complete 25 tasks", metric: "tasksCompleted", target: 25 },
    { id: "habit-builder", emoji: "💧", title: "Habit Builder", desc: "Log 5 habit check-ins", metric: "habitCheckins", target: 5 },
    { id: "memory-keeper", emoji: "📓", title: "Memory Keeper", desc: "Write 3 journal entries", metric: "journalEntries", target: 3 },
    { id: "golden-saver", emoji: "🪙", title: "Golden Jar Saver", desc: "Save 200 in Savings Goal", metric: "savingsCurrent", target: 200 }
  ];

  // --------------------------------------------------------------------------
  // 2. Date Helpers & Initial Sample Data
  // --------------------------------------------------------------------------
  function getTodayString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getOffsetDateString(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function asStr(val, fallback) {
    return typeof val === "string" ? val : (fallback !== undefined ? fallback : "");
  }

  function sanitizeIsoDate(val, fallback) {
    const fb = typeof fallback === "string" && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(fallback)
      ? fallback
      : getTodayString();
    if (typeof val !== "string") return fb;
    const trimmed = val.trim();
    if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(trimmed)) return fb;
    const parts = trimmed.split("-");
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return fb;
    return trimmed;
  }

  function compareStringsDesc(a, b) {
    const strA = asStr(a, "");
    const strB = asStr(b, "");
    return strB.localeCompare(strA);
  }

  function formatDisplayDate(dateObj) {
    if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) {
      return "";
    }
    return dateObj.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  function formatShortDate(isoDate) {
    if (typeof isoDate !== "string" || !isoDate.trim()) return "No due date";
    const parts = isoDate.trim().split("-");
    if (parts.length !== 3) return isoDate;
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return isoDate;
    const date = new Date(y, m - 1, d);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function formatExpenseDayHeading(isoDate) {
    if (typeof isoDate !== "string" || !isoDate.trim()) return "Undated";
    const today = getTodayString();
    const yesterday = getOffsetDateString(-1);
    const parts = isoDate.trim().split("-");
    if (parts.length !== 3) return isoDate;
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return isoDate;
    const date = new Date(y, m - 1, d);
    if (Number.isNaN(date.getTime())) return isoDate;
    const formatted = date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });
    if (isoDate === today) {
      return "Today · " + date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
    if (isoDate === yesterday) {
      return "Yesterday · " + date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
    return formatted;
  }

  function createDefaultState() {
    const today = getTodayString();
    const yesterday = getOffsetDateString(-1);
    return {
      seeds: 10,
      pageTheme: "pink",
      selectedFlowerId: "daisy",
      selectedPotColor: "terracotta",
      selectedTaskColor: "theme",
      selectedHabitColor: "theme",
      selectedJournalColor: "theme",
      selectedReminderColor: "theme",
      calendarColor: "theme",
      weather: {
        condition: "sunny",
        tempC: null,
        unit: "C",
        location: "Detecting location...",
        lastUpdated: 0
      },
      taskFilter: "all",
      lastHabitDate: today,
      tasks: [
        {
          id: "task-1",
          title: "Review lecture slides for Web Tech",
          category: "Study",
          dueDate: today,
          color: "theme",
          customEmoji: "",
          completed: true,
          rewarded: true
        },
        {
          id: "task-2",
          title: "Complete HTML & CSS assignment draft",
          category: "Study",
          dueDate: today,
          color: "theme",
          customEmoji: "",
          completed: false,
          rewarded: false
        },
        {
          id: "task-3",
          title: "Tidy up study desk and water desk plant",
          category: "Chores",
          dueDate: today,
          color: "theme",
          customEmoji: "",
          completed: false,
          rewarded: false
        }
      ],
      gardenPots: [
        { potIndex: 0, flowerId: "tulip", stage: 2, potColor: "terracotta", potStyle: "classic" },
        { potIndex: 1, flowerId: null, stage: 0, potColor: "pink", potStyle: "classic" },
        { potIndex: 2, flowerId: null, stage: 0, potColor: "sage", potStyle: "classic" },
        { potIndex: 3, flowerId: null, stage: 0, potColor: "lavender", potStyle: "classic" },
        { potIndex: 4, flowerId: null, stage: 0, potColor: "cream", potStyle: "classic" },
        { potIndex: 5, flowerId: null, stage: 0, potColor: "sky", potStyle: "classic" },
        { potIndex: 6, flowerId: null, stage: 0, potColor: "pink", potStyle: "classic" },
        { potIndex: 7, flowerId: null, stage: 0, potColor: "sage", potStyle: "classic" },
        { potIndex: 8, flowerId: null, stage: 0, potColor: "lavender", potStyle: "classic" }
      ],
      collectionBook: [],
      habits: [
        { id: "habit-study", name: "Studying", icon: "study", customEmoji: "", color: "theme", doneToday: false, totalDays: 2 },
        { id: "habit-water", name: "Drinking Water", icon: "water", customEmoji: "", color: "theme", doneToday: true, totalDays: 4 },
        { id: "habit-read", name: "Reading", icon: "read", customEmoji: "", color: "theme", doneToday: false, totalDays: 1 },
        { id: "habit-exercise", name: "Exercising", icon: "exercise", customEmoji: "", color: "theme", doneToday: false, totalDays: 2 }
      ],
      journalEntries: [
        {
          id: "journal-1",
          title: "Fresh start in Sunseed",
          date: today,
          mood: "☀️ Sunny",
          color: "theme",
          body: "Planted a pink tulip sprout in my garden and organized today's study tasks. Taking things one step at a time!"
        }
      ],
      reminders: [
        {
          id: "rem-1",
          title: "Web Tech Assignment Check-In",
          date: today,
          category: "Deadline",
          emoji: "📌",
          color: "theme",
          isSpecial: false
        }
      ],
      expenseCurrency: "$",
      monthlyBudget: 500,
      monthlyBudgets: {},
      monthlyExtras: {},
      selectedExpenseColor: "butter",
      expenseFilter: "all",
      expenseCategoryFilter: "all",
      expenses: [
        {
          id: "exp-1",
          title: "Iced matcha latte",
          amount: 4.75,
          category: "Food & Coffee",
          date: today,
          color: "butter"
        },
        {
          id: "exp-2",
          title: "Fresh fruit & groceries",
          amount: 24.5,
          category: "Groceries",
          date: today,
          color: "sage"
        },
        {
          id: "exp-3",
          title: "Bus pass top-up",
          amount: 12.0,
          category: "Transport",
          date: yesterday,
          color: "sky"
        }
      ],
      savingsGoal: {
        name: "Emergency Fund",
        target: 500,
        current: 120,
        history: [
          {
            id: "sav-1",
            amount: 120,
            note: "Starting savings",
            date: today
          }
        ]
      },
      profile: {
        nickname: "",
        tagline: "",
        bio: "",
        avatarMode: "google",
        pixelAvatarId: "sunflower",
        customEmoji: "🌻",
        customImage: "",
        accentColor: "pink",
        selectedTitleId: ""
      },
      stats: {
        seedsPlanted: 1,
        flowersBloomed: 0,
        plantsWatered: 1,
        tasksCompleted: 1,
        flowerCounts: {}
      }
    };
  }

  // --------------------------------------------------------------------------
  // 3. LocalStorage & Cloud State Management
  // --------------------------------------------------------------------------
  let appState = loadState();
  let currentAuthUser = null;
  let hasHydratedFromCloud = false;
  let activeSection = "home";
  let editingTaskId = null;
  let editingHabitId = null;
  let editingJournalId = null;
  let editingReminderId = null;
  let editingExpenseId = null;
  let editingSavingsGoal = false;
  let activeShopTab = "seeds";
  let pendingBookPotIndex = null;
  let editingBookEntryId = null;
  let draftProfile = null;
  let selectedBudgetMonth = getTodayString().slice(0, 7);
  let collapsedExpenseDays = {};
  let weatherLoading = false;
  let reminderViewMode = "selected";
  let selectedCalendarDate = getTodayString();
  let calendarViewYear = new Date().getFullYear();
  let calendarViewMonth = new Date().getMonth();
  let toastTimer = null;
  let resetConfirmArmed = false;
  let resetConfirmTimer = null;
  let knownUnlockedTitles = {};
  let hasInitializedAchievementCache = false;
  let pendingUnlockSelectionId = null;
  let pendingTaskColor = "theme";
  let pendingHabitColor = "theme";
  let pendingJournalColor = "theme";
  let pendingReminderColor = "theme";

  function normalizeState(parsed) {
    const fallback = createDefaultState();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fallback;

    const today = getTodayString();
    const isPlainObj = function (v) {
      return Boolean(v && typeof v === "object" && !Array.isArray(v));
    };

    const tasks = Array.isArray(parsed.tasks)
      ? parsed.tasks
          .filter(isPlainObj)
          .slice(0, 300)
          .map(function (t, idx) {
            return {
              id: typeof t.id === "string" && t.id ? t.id.slice(0, 64) : "task-" + idx,
              title: typeof t.title === "string" && t.title.trim() ? t.title.trim().slice(0, 120) : "Untitled Task",
              category: typeof t.category === "string" && t.category ? t.category.slice(0, 32) : "Personal",
              dueDate: sanitizeIsoDate(t.dueDate, today),
              color: typeof t.color === "string" && t.color ? t.color.slice(0, 16) : "theme",
              customEmoji: typeof t.customEmoji === "string" ? t.customEmoji.slice(0, 16) : "",
              completed: Boolean(t.completed),
              rewarded: Boolean(t.rewarded)
            };
          })
      : fallback.tasks;

    let gardenPots = fallback.gardenPots;
    if (Array.isArray(parsed.gardenPots) && parsed.gardenPots.length > 0) {
      const validPots = parsed.gardenPots.filter(isPlainObj).slice(0, 60);
      if (validPots.length > 0) {
        gardenPots = validPots.map(function (savedPot, index) {
          const defaultPot = fallback.gardenPots[index] || {
            potIndex: index,
            flowerId: null,
            stage: 0,
            potColor: "terracotta",
            potStyle: "classic"
          };
          const rawFlowerId =
            typeof savedPot.flowerId === "string" && savedPot.flowerId
              ? savedPot.flowerId.slice(0, 32)
              : null;
          const rawStage = Number(savedPot.stage);
          const safeStage = rawFlowerId
            ? Number.isFinite(rawStage)
              ? Math.min(3, Math.max(1, Math.round(rawStage)))
              : 1
            : 0;
          return {
            potIndex: index,
            flowerId: rawFlowerId,
            stage: safeStage,
            potColor:
              typeof savedPot.potColor === "string" && savedPot.potColor
                ? savedPot.potColor.slice(0, 24)
                : defaultPot.potColor || "terracotta",
            potStyle:
              typeof savedPot.potStyle === "string" && savedPot.potStyle
                ? savedPot.potStyle.slice(0, 24)
                : "classic",
            savedToBook: Boolean(savedPot.savedToBook)
          };
        });
      }
    }

    const collectionBook = Array.isArray(parsed.collectionBook)
      ? parsed.collectionBook
          .filter(isPlainObj)
          .slice(0, 300)
          .map(function (entry, idx) {
            const flowerMeta =
              FLOWER_CATALOG.find(function (f) {
                return f.id === entry.flowerId;
              }) || FLOWER_CATALOG[0];
            return {
              id: typeof entry.id === "string" && entry.id ? entry.id.slice(0, 64) : "flower-" + idx,
              flowerId: flowerMeta.id,
              speciesName:
                typeof entry.speciesName === "string" && entry.speciesName
                  ? entry.speciesName.slice(0, 40)
                  : flowerMeta.name,
              name:
                typeof entry.name === "string" && entry.name.trim()
                  ? entry.name.trim().slice(0, 40)
                  : flowerMeta.name,
              note: typeof entry.note === "string" ? entry.note.slice(0, 80) : "",
              potColor: typeof entry.potColor === "string" && entry.potColor ? entry.potColor.slice(0, 24) : "terracotta",
              potStyle: typeof entry.potStyle === "string" && entry.potStyle ? entry.potStyle.slice(0, 24) : "classic",
              collectedAt: sanitizeIsoDate(entry.collectedAt, today)
            };
          })
      : [];

    let habits = Array.isArray(parsed.habits)
      ? parsed.habits
          .filter(isPlainObj)
          .slice(0, 100)
          .map(function (h, idx) {
            const rawTotal = Number(h.totalDays);
            return {
              id: typeof h.id === "string" && h.id ? h.id.slice(0, 64) : "habit-" + idx,
              name: typeof h.name === "string" && h.name.trim() ? h.name.trim().slice(0, 80) : "Daily Habit",
              icon: typeof h.icon === "string" && h.icon ? h.icon.slice(0, 24) : "star",
              customEmoji: typeof h.customEmoji === "string" ? h.customEmoji.slice(0, 16) : "",
              color: typeof h.color === "string" && h.color ? h.color.slice(0, 16) : "theme",
              doneToday: Boolean(h.doneToday),
              totalDays: Number.isFinite(rawTotal) && rawTotal >= 0 ? Math.min(100000, Math.round(rawTotal)) : 0
            };
          })
      : fallback.habits;

    const journalEntries = Array.isArray(parsed.journalEntries)
      ? parsed.journalEntries
          .filter(isPlainObj)
          .slice(0, 300)
          .map(function (entry, idx) {
            return {
              id: typeof entry.id === "string" && entry.id ? entry.id.slice(0, 64) : "journal-" + idx,
              title: typeof entry.title === "string" ? entry.title.slice(0, 120) : "",
              date: sanitizeIsoDate(entry.date, today),
              mood: typeof entry.mood === "string" && entry.mood ? entry.mood.slice(0, 32) : "☀️ Sunny",
              color: typeof entry.color === "string" && entry.color ? entry.color.slice(0, 16) : "theme",
              body: typeof entry.body === "string" ? entry.body.slice(0, 2000) : ""
            };
          })
      : fallback.journalEntries;

    const reminders = Array.isArray(parsed.reminders)
      ? parsed.reminders
          .filter(isPlainObj)
          .slice(0, 300)
          .map(function (r, idx) {
            return {
              id: typeof r.id === "string" && r.id ? r.id.slice(0, 64) : "rem-" + idx,
              title: typeof r.title === "string" && r.title.trim() ? r.title.trim().slice(0, 100) : "Reminder",
              date: sanitizeIsoDate(r.date, today),
              category: typeof r.category === "string" && r.category ? r.category.slice(0, 32) : "Reminder",
              emoji: typeof r.emoji === "string" ? r.emoji.slice(0, 16) : "",
              color: typeof r.color === "string" && r.color ? r.color.slice(0, 16) : "theme",
              isSpecial: Boolean(r.isSpecial)
            };
          })
      : fallback.reminders;

    const savedWeather = isPlainObj(parsed.weather) ? parsed.weather : {};
    const weather = {
      condition:
        typeof savedWeather.condition === "string" && savedWeather.condition
          ? savedWeather.condition.slice(0, 32)
          : "sunny",
      tempC:
        typeof savedWeather.tempC === "number" && Number.isFinite(savedWeather.tempC)
          ? Math.round(savedWeather.tempC)
          : null,
      unit: savedWeather.unit === "F" ? "F" : "C",
      location:
        typeof savedWeather.location === "string" && savedWeather.location
          ? savedWeather.location.slice(0, 120)
          : "Detecting location...",
      lastUpdated:
        typeof savedWeather.lastUpdated === "number" &&
        Number.isFinite(savedWeather.lastUpdated) &&
        savedWeather.lastUpdated >= 0
          ? savedWeather.lastUpdated
          : 0
    };

    // Reset daily habit checkmarks automatically when a new day begins
    let lastHabitDate = sanitizeIsoDate(parsed.lastHabitDate, today);
    if (lastHabitDate !== today) {
      habits = habits.map(function (habit) {
        return Object.assign({}, habit, { doneToday: false });
      });
      lastHabitDate = today;
    }

    const expenses = Array.isArray(parsed.expenses)
      ? parsed.expenses
          .filter(isPlainObj)
          .slice(0, 500)
          .map(function (e, idx) {
            const amt = Number(e.amount);
            return {
              id: typeof e.id === "string" && e.id ? e.id.slice(0, 64) : "exp-" + idx,
              title: typeof e.title === "string" && e.title.trim() ? e.title.trim().slice(0, 120) : "Expense",
              amount:
                Number.isFinite(amt) && amt >= 0
                  ? Math.min(1000000000, Math.round(amt * 100) / 100)
                  : 0,
              category: typeof e.category === "string" && e.category ? e.category.slice(0, 32) : "Other",
              date: sanitizeIsoDate(e.date, today),
              color: typeof e.color === "string" && e.color ? e.color.slice(0, 16) : "butter"
            };
          })
      : fallback.expenses;

    const savedGoal = isPlainObj(parsed.savingsGoal) ? parsed.savingsGoal : fallback.savingsGoal;
    const rawGoalTarget = Number(savedGoal.target);
    const rawGoalCurrent = Number(savedGoal.current);
    const savingsGoal = {
      name:
        typeof savedGoal.name === "string" && savedGoal.name.trim()
          ? savedGoal.name.trim().slice(0, 80)
          : fallback.savingsGoal.name,
      target:
        Number.isFinite(rawGoalTarget) && rawGoalTarget > 0
          ? Math.min(1000000000, rawGoalTarget)
          : fallback.savingsGoal.target,
      current:
        Number.isFinite(rawGoalCurrent) && rawGoalCurrent >= 0
          ? Math.min(1000000000, rawGoalCurrent)
          : fallback.savingsGoal.current,
      history: Array.isArray(savedGoal.history)
        ? savedGoal.history
            .filter(isPlainObj)
            .slice(0, 200)
            .map(function (entry, idx) {
              const rawAmt = Number(entry.amount);
              return {
                id: typeof entry.id === "string" && entry.id ? entry.id.slice(0, 64) : "sav-" + idx,
                amount: Number.isFinite(rawAmt)
                  ? Math.max(-1000000000, Math.min(1000000000, Math.round(rawAmt * 100) / 100))
                  : 0,
                note: typeof entry.note === "string" ? entry.note.slice(0, 80) : "",
                date: sanitizeIsoDate(entry.date, today)
              };
            })
        : fallback.savingsGoal.history
    };

    const savedProfile = isPlainObj(parsed.profile) ? parsed.profile : {};
    const validCustomImage =
      typeof savedProfile.customImage === "string" &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(savedProfile.customImage) &&
      savedProfile.customImage.length <= 40000
        ? savedProfile.customImage
        : "";
    const profile = {
      nickname:
        typeof savedProfile.nickname === "string"
          ? savedProfile.nickname.slice(0, 40)
          : "",
      tagline:
        typeof savedProfile.tagline === "string"
          ? savedProfile.tagline.slice(0, 40)
          : "",
      bio:
        typeof savedProfile.bio === "string"
          ? savedProfile.bio.slice(0, 100)
          : "",
      avatarMode:
        typeof savedProfile.avatarMode === "string" &&
        ["google", "pixel", "emoji", "upload"].indexOf(savedProfile.avatarMode) !== -1
          ? savedProfile.avatarMode
          : "google",
      pixelAvatarId:
        typeof savedProfile.pixelAvatarId === "string" && savedProfile.pixelAvatarId
          ? savedProfile.pixelAvatarId.slice(0, 32)
          : "sunflower",
      customEmoji:
        typeof savedProfile.customEmoji === "string" && savedProfile.customEmoji
          ? savedProfile.customEmoji.slice(0, 16)
          : "🌻",
      customImage: validCustomImage,
      accentColor:
        typeof savedProfile.accentColor === "string" && savedProfile.accentColor
          ? savedProfile.accentColor.slice(0, 16)
          : "pink",
      selectedTitleId:
        typeof savedProfile.selectedTitleId === "string"
          ? savedProfile.selectedTitleId.slice(0, 40)
          : ""
    };

    const rawStats = isPlainObj(parsed.stats) ? parsed.stats : {};
    const clampStatVal = function (v) {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.min(1000000, Math.round(n)) : 0;
    };
    const safeFlowerCounts = {};
    if (isPlainObj(rawStats.flowerCounts)) {
      Object.keys(rawStats.flowerCounts)
        .slice(0, 30)
        .forEach(function (fId) {
          if (/^[a-z0-9_-]{1,32}$/i.test(fId)) {
            safeFlowerCounts[fId] = clampStatVal(rawStats.flowerCounts[fId]);
          }
        });
    }
    const stats = {
      seedsPlanted: clampStatVal(rawStats.seedsPlanted),
      flowersBloomed: clampStatVal(rawStats.flowersBloomed),
      plantsWatered: clampStatVal(rawStats.plantsWatered),
      tasksCompleted: clampStatVal(rawStats.tasksCompleted),
      flowerCounts: safeFlowerCounts
    };

    const monthlyBudgets = {};
    if (isPlainObj(parsed.monthlyBudgets)) {
      Object.keys(parsed.monthlyBudgets).slice(0, 60).forEach(function (monthKey) {
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey)) {
          const val = Number(parsed.monthlyBudgets[monthKey]);
          if (Number.isFinite(val) && val >= 0) {
            monthlyBudgets[monthKey] = Math.min(val, 1000000000);
          }
        }
      });
    }

    const monthlyExtras = {};
    if (isPlainObj(parsed.monthlyExtras)) {
      Object.keys(parsed.monthlyExtras).slice(0, 60).forEach(function (monthKey) {
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey)) {
          const val = Number(parsed.monthlyExtras[monthKey]);
          if (Number.isFinite(val) && val >= 0) {
            monthlyExtras[monthKey] = Math.min(val, 1000000000);
          }
        }
      });
    }

    const rawSeedsVal = Number(parsed.seeds);
    const rawMonthlyBudgetVal = Number(parsed.monthlyBudget);
    const safeStrChoice = function (v, len, fb) {
      return typeof v === "string" && v ? v.slice(0, len) : fb;
    };

    return {
      seeds:
        Number.isFinite(rawSeedsVal) && rawSeedsVal >= 0
          ? Math.min(1000000, Math.round(rawSeedsVal))
          : fallback.seeds,
      pageTheme: safeStrChoice(parsed.pageTheme, 32, fallback.pageTheme),
      selectedFlowerId: safeStrChoice(parsed.selectedFlowerId, 32, "daisy"),
      selectedPotColor: safeStrChoice(parsed.selectedPotColor, 24, "terracotta"),
      selectedTaskColor: safeStrChoice(parsed.selectedTaskColor, 16, "theme"),
      selectedHabitColor: safeStrChoice(parsed.selectedHabitColor, 16, "theme"),
      selectedJournalColor: safeStrChoice(parsed.selectedJournalColor, 16, "theme"),
      selectedReminderColor: safeStrChoice(parsed.selectedReminderColor, 16, "theme"),
      calendarColor: safeStrChoice(parsed.calendarColor, 16, fallback.calendarColor),
      weather: weather,
      taskFilter:
        parsed.taskFilter === "pending" || parsed.taskFilter === "completed"
          ? parsed.taskFilter
          : "all",
      lastHabitDate: lastHabitDate,
      tasks: tasks,
      gardenPots: gardenPots,
      collectionBook: collectionBook,
      habits: habits,
      journalEntries: journalEntries,
      reminders: reminders,
      expenseCurrency: safeStrChoice(parsed.expenseCurrency, 16, "$"),
      monthlyBudget:
        Number.isFinite(rawMonthlyBudgetVal) && rawMonthlyBudgetVal >= 0
          ? Math.min(1000000000, rawMonthlyBudgetVal)
          : fallback.monthlyBudget,
      monthlyBudgets: monthlyBudgets,
      monthlyExtras: monthlyExtras,
      selectedExpenseColor: safeStrChoice(parsed.selectedExpenseColor, 16, "butter"),
      expenseFilter:
        parsed.expenseFilter === "today" || parsed.expenseFilter === "month"
          ? parsed.expenseFilter
          : "all",
      expenseCategoryFilter: safeStrChoice(parsed.expenseCategoryFilter, 32, "all"),
      expenses: expenses,
      savingsGoal: savingsGoal,
      profile: profile,
      stats: stats
    };
  }

  function loadState() {
    const fallback = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return fallback;
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      return fallback;
    }
  }

  function saveState(skipCloudSync) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (error) {
      // Ignore storage quota errors in restricted browsing modes
    }
    if (!skipCloudSync && window.sunseedFirebase) {
      window.sunseedFirebase.saveCloudState(appState);
    }
  }

  // --------------------------------------------------------------------------
  // 4. Pixel-Art SVG Generators (Crisp 16x16 Grid Illustrations)
  // --------------------------------------------------------------------------
  function makePixelSvg(rects, sizePx) {
    const size = sizePx || 64;
    return (
      '<svg width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
      rects +
      "</svg>"
    );
  }

  function px(x, y, w, h, fill) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"/>';
  }

  function getSeedIconSvg(size) {
    const rects =
      px(7, 3, 2, 1, "#9c7248") +
      px(6, 4, 4, 2, "#b88958") +
      px(5, 6, 6, 4, "#c99a68") +
      px(6, 7, 1, 2, "#f0d4ae") +
      px(6, 10, 4, 2, "#9c7248") +
      px(7, 12, 2, 1, "#7d5935");
    return makePixelSvg(rects, size);
  }

  function getSunflowerLogoSvg(size) {
    const rects =
      px(5, 1, 6, 2, "#f7cd54") +
      px(3, 3, 2, 2, "#eab638") +
      px(11, 3, 2, 2, "#eab638") +
      px(1, 5, 2, 6, "#f7cd54") +
      px(13, 5, 2, 6, "#f7cd54") +
      px(3, 11, 2, 2, "#eab638") +
      px(11, 11, 2, 2, "#eab638") +
      px(5, 13, 6, 2, "#f7cd54") +
      px(3, 5, 10, 6, "#f7cd54") +
      px(5, 3, 6, 10, "#f7cd54") +
      px(5, 5, 6, 6, "#7d5138") +
      px(6, 6, 1, 1, "#9c6b4e") +
      px(9, 7, 1, 1, "#9c6b4e") +
      px(7, 9, 1, 1, "#9c6b4e");
    return makePixelSvg(rects, size);
  }

  function getBookIconSvg(size) {
    const rects =
      px(3, 2, 10, 12, "#8c5c40") +
      px(3, 2, 2, 12, "#6b432c") +
      px(5, 3, 7, 10, "#e6b87d") +
      px(6, 4, 5, 3, "#fff6df") +
      px(7, 5, 3, 1, "#c95b87") +
      px(8, 8, 1, 3, "#4f8c5c") +
      px(7, 8, 3, 1, "#f7cd54") +
      px(4, 13, 9, 1, "#fff8e8");
    return makePixelSvg(rects, size);
  }

  function getPotBasePixels(potColorId, potStyle) {
    const palette =
      POT_COLORS.find(function (c) {
        return c.id === potColorId;
      }) || POT_COLORS[0];

    let base =
      px(4, 11, 8, 1, palette.main) +
      px(3, 10, 10, 1, palette.light) +
      px(4, 10, 8, 1, "#6b4c3b") + // soil line
      px(5, 12, 6, 3, palette.main) +
      px(5, 12, 1, 3, palette.light) +
      px(10, 12, 1, 3, palette.dark);

    if (potStyle === "striped") {
      base += px(5, 12, 6, 1, "#fff8ec") + px(5, 14, 6, 1, palette.dark);
    } else if (potStyle === "heart") {
      base +=
        px(6, 12, 1, 1, "#e8769b") +
        px(9, 12, 1, 1, "#e8769b") +
        px(6, 13, 4, 1, "#e8769b") +
        px(7, 14, 2, 1, "#e8769b");
    } else if (potStyle === "starry") {
      base +=
        px(7, 11, 2, 1, "#fff3b8") +
        px(6, 12, 4, 1, "#f7cd54") +
        px(7, 13, 2, 1, "#fff3b8");
    } else if (potStyle === "smile") {
      base +=
        px(6, 12, 1, 1, "#3b3035") +
        px(9, 12, 1, 1, "#3b3035") +
        px(7, 13, 2, 1, "#3b3035") +
        px(5, 13, 1, 1, "#f28cb1") +
        px(10, 13, 1, 1, "#f28cb1");
    }

    return base;
  }

  function getPlantGrowthPixels(flowerId, stage) {
    if (stage === 0 || !flowerId) {
      return px(6, 10, 4, 1, "#6b4c3b");
    }

    if (stage === 1) {
      return (
        px(7, 8, 2, 3, "#6ea375") +
        px(5, 7, 2, 2, "#8cc493") +
        px(9, 7, 2, 2, "#8cc493")
      );
    }

    const flower = FLOWER_CATALOG.find(function (f) {
      return f.id === flowerId;
    }) || FLOWER_CATALOG[0];

    if (stage === 2) {
      return (
        px(7, 5, 2, 6, "#5c9164") +
        px(5, 7, 2, 1, "#8cc493") +
        px(9, 6, 2, 1, "#8cc493") +
        px(6, 3, 4, 2, flower.petalColor) +
        px(7, 2, 2, 1, flower.petalColor)
      );
    }

    const stem =
      px(7, 6, 2, 5, "#5c9164") +
      px(5, 8, 2, 1, "#8cc493") +
      px(9, 7, 2, 1, "#8cc493");

    if (flowerId === "daisy") {
      return (
        stem +
        px(6, 1, 4, 2, "#ffffff") +
        px(4, 3, 2, 3, "#ffffff") +
        px(10, 3, 2, 3, "#ffffff") +
        px(6, 5, 4, 2, "#ffffff") +
        px(6, 3, 4, 2, flower.centerColor)
      );
    }
    if (flowerId === "tulip") {
      return (
        stem +
        px(5, 3, 6, 4, flower.petalColor) +
        px(5, 2, 2, 1, flower.petalColor) +
        px(9, 2, 2, 1, flower.petalColor) +
        px(7, 3, 2, 2, flower.shadeColor)
      );
    }
    if (flowerId === "lavender") {
      return (
        px(7, 3, 2, 8, "#5c9164") +
        px(5, 8, 2, 1, "#8cc493") +
        px(9, 8, 2, 1, "#8cc493") +
        px(7, 1, 2, 2, flower.petalColor) +
        px(6, 3, 4, 2, flower.shadeColor) +
        px(6, 5, 4, 2, flower.petalColor)
      );
    }
    if (flowerId === "fern") {
      return (
        px(7, 3, 2, 8, "#4d7c59") +
        px(4, 7, 3, 1, "#7bb384") +
        px(9, 7, 3, 1, "#7bb384") +
        px(3, 5, 4, 1, "#8cc493") +
        px(9, 5, 4, 1, "#8cc493") +
        px(5, 3, 6, 1, "#a3d4aa") +
        px(6, 2, 4, 1, "#7bb384")
      );
    }
    if (flowerId === "sunflower") {
      return (
        px(7, 7, 2, 4, "#5c9164") +
        px(4, 8, 3, 2, "#7bb384") +
        px(9, 8, 3, 2, "#8cc493") +
        px(5, 1, 6, 1, flower.petalColor) +
        px(4, 2, 8, 5, flower.petalColor) +
        px(3, 3, 1, 3, "#eab638") +
        px(12, 3, 1, 3, "#eab638") +
        px(5, 7, 6, 1, "#eab638") +
        px(6, 3, 4, 3, flower.centerColor) +
        px(7, 4, 1, 1, "#9c6b4e")
      );
    }
    if (flowerId === "lily") {
      return (
        px(7, 5, 2, 6, "#5c9164") +
        px(5, 8, 2, 1, "#8cc493") +
        px(9, 7, 2, 1, "#8cc493") +
        // Left & right lily bell blossoms
        px(3, 3, 4, 3, flower.petalColor) +
        px(4, 2, 2, 1, flower.shadeColor) +
        px(4, 4, 1, 1, "#f2b84b") +
        px(9, 3, 4, 3, flower.petalColor) +
        px(10, 2, 2, 1, flower.shadeColor) +
        px(11, 4, 1, 1, "#f2b84b") +
        // Top center lily bloom
        px(6, 1, 4, 3, "#ffffff") +
        px(7, 2, 2, 2, flower.shadeColor) +
        px(7, 1, 2, 1, "#f2b84b")
      );
    }

    // Cherry Blossom (sakura)
    return (
      px(7, 6, 2, 5, "#8c6550") +
      px(5, 5, 2, 1, "#8c6550") +
      px(9, 5, 2, 1, "#8c6550") +
      px(4, 2, 3, 3, flower.petalColor) +
      px(9, 2, 3, 3, flower.petalColor) +
      px(6, 1, 4, 3, flower.petalColor) +
      px(7, 2, 2, 1, flower.centerColor) +
      px(5, 3, 1, 1, flower.centerColor) +
      px(10, 3, 1, 1, flower.centerColor)
    );
  }

  function getPlantStageSvg(flowerId, stage, size, potColorId, potStyle) {
    const pot = getPotBasePixels(potColorId || "terracotta", potStyle || "classic");
    const plant = getPlantGrowthPixels(flowerId, stage);
    return makePixelSvg(pot + plant, size);
  }

  function getHabitIconSvg(iconType, size) {
    if (iconType === "study") {
      // Pixel open book
      return makePixelSvg(
        px(2, 4, 5, 8, "#8f71c7") +
          px(9, 4, 5, 8, "#8f71c7") +
          px(3, 5, 4, 6, "#ffffff") +
          px(9, 5, 4, 6, "#ffffff") +
          px(7, 5, 2, 7, "#6c52a3") +
          px(4, 7, 2, 1, "#d9cdc2") +
          px(10, 7, 2, 1, "#d9cdc2"),
        size
      );
    }
    if (iconType === "water") {
      // Pixel water droplet
      return makePixelSvg(
        px(7, 2, 2, 2, "#7ab8e8") +
          px(6, 4, 4, 2, "#7ab8e8") +
          px(5, 6, 6, 4, "#5fa4db") +
          px(6, 10, 4, 2, "#5fa4db") +
          px(6, 7, 1, 2, "#d8f0ff"),
        size
      );
    }
    if (iconType === "read") {
      // Pixel stacked books
      return makePixelSvg(
        px(3, 4, 10, 3, "#f28cb1") +
          px(4, 5, 8, 1, "#ffffff") +
          px(3, 8, 10, 3, "#7bb384") +
          px(4, 9, 8, 1, "#ffffff"),
        size
      );
    }
    if (iconType === "exercise") {
      // Pixel heart / energy
      return makePixelSvg(
        px(3, 4, 3, 2, "#e8769b") +
          px(10, 4, 3, 2, "#e8769b") +
          px(2, 5, 12, 3, "#e8769b") +
          px(4, 8, 8, 2, "#e8769b") +
          px(6, 10, 4, 2, "#e8769b") +
          px(7, 12, 2, 1, "#e8769b") +
          px(4, 5, 2, 1, "#ffd4e3"),
        size
      );
    }
    if (iconType === "flower") {
      // Pixel flower icon
      return makePixelSvg(
        px(7, 8, 2, 5, "#5c9164") +
          px(6, 2, 4, 2, "#f28cb1") +
          px(4, 4, 2, 3, "#f28cb1") +
          px(10, 4, 2, 3, "#f28cb1") +
          px(6, 6, 4, 2, "#f28cb1") +
          px(6, 4, 4, 2, "#f7cd54"),
        size
      );
    }
    if (iconType === "journal") {
      // Pixel pastel notebook & ribbon
      return makePixelSvg(
        px(3, 2, 10, 12, "#e88fb3") +
          px(4, 3, 8, 10, "#fff8ec") +
          px(3, 2, 2, 12, "#c95b87") +
          px(6, 5, 5, 1, "#b89ee6") +
          px(6, 7, 5, 1, "#d9cdc2") +
          px(6, 9, 4, 1, "#d9cdc2") +
          px(9, 11, 2, 3, "#f2b84b"),
        size
      );
    }
    // Custom habit pixel sparkle/star
    return makePixelSvg(
      px(7, 2, 2, 12, "#f2b84b") +
        px(2, 7, 12, 2, "#f2b84b") +
        px(5, 5, 6, 6, "#f7cf77"),
      size
    );
  }

  function getExpenseCoinSvg(size) {
    return makePixelSvg(
      px(5, 2, 6, 1, "#c98c16") +
        px(4, 3, 8, 1, "#f7cd54") +
        px(3, 4, 10, 8, "#f7cd54") +
        px(4, 4, 1, 8, "#fff3b8") +
        px(11, 4, 2, 8, "#e6b032") +
        px(4, 12, 8, 1, "#e6b032") +
        px(5, 13, 6, 1, "#c98c16") +
        px(7, 5, 2, 6, "#c98c16") +
        px(6, 6, 1, 2, "#c98c16") +
        px(9, 8, 1, 2, "#c98c16"),
      size
    );
  }

  function getSavingsJarSvg(fillPercent, isReached, size) {
    const svgSize = size || 78;
    const clampedPct = Math.max(0, Math.min(100, Number(fillPercent) || 0));

    function jpx(x, y, w, h, fill) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"/>';
    }

    function coin(x, y) {
      return (
        jpx(x, y, 3, 2, "#f7cd54") +
        jpx(x, y, 1, 1, "#fff3b8") +
        jpx(x + 2, y + 1, 1, 1, "#c98c16") +
        jpx(x, y + 2, 3, 1, "#c98c16")
      );
    }

    // Pixel glass jar frame (24x24 grid)
    let jar =
      // Cork lid
      jpx(8, 1, 8, 2, "#c99a68") +
      jpx(9, 1, 2, 1, "#f0d4ae") +
      jpx(8, 3, 8, 1, "#9c7248") +
      // Jar neck & rim
      jpx(7, 4, 10, 1, "#8fb5cf") +
      jpx(8, 4, 8, 1, "#ffffff") +
      // Jar outer outline + translucent glass interior
      jpx(5, 5, 14, 1, "#8fb5cf") +
      jpx(4, 6, 1, 15, "#8fb5cf") +
      jpx(19, 6, 1, 15, "#8fb5cf") +
      jpx(5, 21, 14, 1, "#8fb5cf") +
      jpx(5, 6, 14, 15, "#eef7fc") +
      // Glass inner bottom shadow
      jpx(5, 20, 14, 1, "#d8ebf7");

    // Ordered stack of 18 coins nestled inside the jar bottom-to-top
    const coinPositions = [
      // Bottom layer (y=18)
      [6, 18], [9, 18], [12, 18], [15, 18],
      // Row 2 (y=16)
      [7, 16], [10, 16], [13, 16], [15, 15],
      // Row 3 (y=13..14)
      [6, 14], [9, 13], [12, 13],
      // Row 4 (y=11..12)
      [7, 11], [11, 11], [14, 10],
      // Row 5 (y=8..9)
      [8, 9], [12, 8],
      // Top coins (y=6..7)
      [9, 6], [13, 6]
    ];

    const visibleCoins =
      clampedPct <= 0
        ? 0
        : Math.min(coinPositions.length, Math.max(1, Math.round((clampedPct / 100) * coinPositions.length)));

    if (visibleCoins > 0) {
      // Soft golden coin bed glow behind bottom coins
      jar += jpx(5, 19, 14, 2, "#fae596");
      for (let i = 0; i < visibleCoins; i += 1) {
        jar += coin(coinPositions[i][0], coinPositions[i][1]);
      }
    }

    // Crisp vertical glass shine & measuring tick marks on top of coins
    jar +=
      jpx(6, 7, 1, 11, "#ffffff") +
      jpx(7, 7, 1, 2, "#ffffff") +
      jpx(17, 9, 1, 1, "#b8d7eb") +
      jpx(17, 13, 1, 1, "#b8d7eb") +
      jpx(17, 17, 1, 1, "#b8d7eb");

    // Celebration sparkles when goal is reached
    if (isReached) {
      jar +=
        jpx(2, 4, 1, 3, "#f7cd54") +
        jpx(1, 5, 3, 1, "#f7cd54") +
        jpx(21, 3, 1, 3, "#f28cb1") +
        jpx(20, 4, 3, 1, "#f28cb1");
    }

    return (
      '<svg width="' +
      svgSize +
      '" height="' +
      svgSize +
      '" viewBox="0 0 24 24" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
      jar +
      "</svg>"
    );
  }

  function getProfilePixelAvatarSvg(avatarId, size) {
    const svgSize = size || 36;
    if (avatarId === "sunflower") return getSunflowerLogoSvg(svgSize);
    if (avatarId === "daisy") return getPlantStageSvg("daisy", 3, svgSize, "cream", "classic");
    if (avatarId === "tulip") return getPlantStageSvg("tulip", 3, svgSize, "pink", "heart");
    if (avatarId === "sakura") return getPlantStageSvg("sakura", 3, svgSize, "lavender", "classic");
    if (avatarId === "cat") {
      return makePixelSvg(
        px(3, 3, 2, 3, "#f5b8c8") +
          px(11, 3, 2, 3, "#f5b8c8") +
          px(3, 5, 10, 7, "#fff4e6") +
          px(4, 4, 2, 1, "#fff4e6") +
          px(10, 4, 2, 1, "#fff4e6") +
          px(5, 8, 1, 2, "#3b3035") +
          px(10, 8, 1, 2, "#3b3035") +
          px(7, 9, 2, 1, "#e8769b") +
          px(4, 10, 2, 1, "#f7b5cf") +
          px(10, 10, 2, 1, "#f7b5cf"),
        svgSize
      );
    }
    if (avatarId === "bunny") {
      return makePixelSvg(
        px(4, 1, 2, 5, "#ffffff") +
          px(10, 1, 2, 5, "#ffffff") +
          px(5, 2, 1, 3, "#f7b5cf") +
          px(10, 2, 1, 3, "#f7b5cf") +
          px(4, 6, 8, 7, "#ffffff") +
          px(3, 7, 10, 5, "#ffffff") +
          px(5, 9, 1, 1, "#3b3035") +
          px(10, 9, 1, 1, "#3b3035") +
          px(7, 10, 2, 1, "#e8769b") +
          px(4, 11, 2, 1, "#ffd4e3") +
          px(10, 11, 2, 1, "#ffd4e3"),
        svgSize
      );
    }
    if (avatarId === "bear") {
      return makePixelSvg(
        px(3, 3, 3, 3, "#c99a68") +
          px(10, 3, 3, 3, "#c99a68") +
          px(4, 4, 1, 1, "#f0d4ae") +
          px(11, 4, 1, 1, "#f0d4ae") +
          px(3, 5, 10, 8, "#d4a373") +
          px(6, 9, 4, 3, "#f5e6d3") +
          px(5, 8, 1, 1, "#3b3035") +
          px(10, 8, 1, 1, "#3b3035") +
          px(7, 9, 2, 1, "#6b4c3b") +
          px(4, 10, 2, 1, "#f28cb1") +
          px(10, 10, 2, 1, "#f28cb1"),
        svgSize
      );
    }
    if (avatarId === "panda") {
      return makePixelSvg(
        px(3, 3, 3, 3, "#3b3035") +
          px(10, 3, 3, 3, "#3b3035") +
          px(4, 4, 8, 1, "#d9dfe6") +
          px(3, 5, 10, 8, "#d9dfe6") +
          px(4, 5, 8, 7, "#ffffff") +
          px(3, 6, 10, 6, "#ffffff") +
          px(4, 7, 3, 3, "#3b3035") +
          px(9, 7, 3, 3, "#3b3035") +
          px(5, 8, 1, 1, "#ffffff") +
          px(10, 8, 1, 1, "#ffffff") +
          px(7, 10, 2, 1, "#3b3035") +
          px(4, 11, 2, 1, "#f7b5cf") +
          px(10, 11, 2, 1, "#f7b5cf"),
        svgSize
      );
    }
    if (avatarId === "polar-bear") {
      return makePixelSvg(
        px(3, 3, 3, 3, "#c5dced") +
          px(10, 3, 3, 3, "#c5dced") +
          px(4, 4, 1, 1, "#eef6fc") +
          px(11, 4, 1, 1, "#eef6fc") +
          px(3, 5, 10, 8, "#c5dced") +
          px(4, 5, 8, 7, "#ffffff") +
          px(3, 6, 10, 6, "#ffffff") +
          px(6, 9, 4, 3, "#e4f0fa") +
          px(5, 8, 1, 1, "#3b3035") +
          px(10, 8, 1, 1, "#3b3035") +
          px(7, 9, 2, 1, "#55687a") +
          px(4, 10, 2, 1, "#f7c5d8") +
          px(10, 10, 2, 1, "#f7c5d8"),
        svgSize
      );
    }
    // Star
    return makePixelSvg(
      px(7, 1, 2, 3, "#f7cd54") +
        px(6, 4, 4, 2, "#f7cd54") +
        px(2, 6, 12, 3, "#f7cd54") +
        px(4, 9, 8, 2, "#eab638") +
        px(4, 11, 3, 3, "#eab638") +
        px(9, 11, 3, 3, "#eab638") +
        px(6, 7, 1, 1, "#3b3035") +
        px(9, 7, 1, 1, "#3b3035"),
      svgSize
    );
  }

  function getWeatherSvg(condition, size) {
    if (condition === "partly-cloudy") {
      return makePixelSvg(
        px(3, 2, 4, 4, "#f7cd54") +
          px(2, 3, 1, 2, "#eab638") +
          px(4, 1, 2, 1, "#eab638") +
          px(6, 7, 7, 5, "#ffffff") +
          px(5, 8, 9, 4, "#e8eff5") +
          px(6, 6, 5, 2, "#ffffff") +
          px(5, 11, 9, 1, "#c8d7e3"),
        size
      );
    }
    if (condition === "cloudy") {
      return makePixelSvg(
        px(5, 5, 6, 2, "#ffffff") +
          px(3, 7, 10, 4, "#ffffff") +
          px(2, 8, 12, 3, "#e8eff5") +
          px(3, 11, 10, 1, "#c8d7e3"),
        size
      );
    }
    if (condition === "rainy") {
      return makePixelSvg(
        px(5, 3, 6, 2, "#d8e4ee") +
          px(3, 5, 10, 4, "#c5d6e6") +
          px(4, 9, 8, 1, "#a7bfd4") +
          px(4, 11, 1, 2, "#6faee0") +
          px(7, 12, 1, 2, "#6faee0") +
          px(10, 11, 1, 2, "#6faee0") +
          px(12, 12, 1, 2, "#6faee0"),
        size
      );
    }
    if (condition === "breezy") {
      return makePixelSvg(
        px(2, 5, 8, 1, "#8cc493") +
          px(10, 4, 2, 2, "#8cc493") +
          px(3, 8, 10, 1, "#7ab8e8") +
          px(12, 7, 2, 2, "#7ab8e8") +
          px(2, 11, 7, 1, "#a3d4aa"),
        size
      );
    }
    if (condition === "snowy") {
      return makePixelSvg(
        px(5, 3, 6, 2, "#ffffff") +
          px(3, 5, 10, 4, "#e8eff5") +
          px(4, 11, 2, 2, "#ffffff") +
          px(8, 12, 2, 2, "#b8d7eb") +
          px(11, 10, 2, 2, "#ffffff"),
        size
      );
    }
    // Sunny
    return makePixelSvg(
      px(7, 1, 2, 2, "#eab638") +
        px(7, 13, 2, 2, "#eab638") +
        px(1, 7, 2, 2, "#eab638") +
        px(13, 7, 2, 2, "#eab638") +
        px(3, 3, 2, 2, "#eab638") +
        px(11, 3, 2, 2, "#eab638") +
        px(3, 11, 2, 2, "#eab638") +
        px(11, 11, 2, 2, "#eab638") +
        px(5, 4, 6, 8, "#f7cd54") +
        px(4, 5, 8, 6, "#f7cd54") +
        px(6, 6, 2, 2, "#fff3b8"),
      size
    );
  }

  function applyPageTheme(themeOverride) {
    const validThemes = ["cream", "pink", "sage", "lavender", "butter", "sky"];
    const profileTheme = appState && appState.profile ? appState.profile.accentColor : "";
    const candidate = themeOverride || profileTheme || (appState && appState.pageTheme) || "pink";
    const resolvedTheme = validThemes.indexOf(candidate) !== -1 ? candidate : "cream";

    validThemes.forEach(function (t) {
      document.body.classList.remove("theme-" + t);
    });
    document.body.classList.add("theme-" + resolvedTheme);
  }

  function getItemColorClass(colorId) {
    if (!colorId || colorId === "theme") return "";
    const valid = PASTEL_COLORS.some(function (c) {
      return c.id === colorId;
    });
    return valid ? " pastel-" + colorId : "";
  }

  function renderEntryColorSwatches(container, currentColorId, onSelect) {
    if (!container) return;
    container.innerHTML = "";
    let activeId = currentColorId && currentColorId !== "theme" ? currentColorId : "theme";

    const updateActiveState = function (chosenId) {
      activeId = chosenId;
      container.querySelectorAll("button[data-entry-color]").forEach(function (b) {
        const isCurrent = b.getAttribute("data-entry-color") === activeId;
        b.classList.toggle("is-active", isCurrent);
        b.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      });
    };

    const themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.setAttribute("data-entry-color", "theme");
    themeBtn.className =
      "swatch-btn swatch-btn-sm swatch-btn-theme" + (activeId === "theme" ? " is-active" : "");
    themeBtn.title = "Match App Theme";
    themeBtn.setAttribute("aria-label", "Match App Theme");
    themeBtn.setAttribute("aria-pressed", activeId === "theme" ? "true" : "false");
    themeBtn.addEventListener("click", function () {
      updateActiveState("theme");
      onSelect("theme");
    });
    container.appendChild(themeBtn);

    PASTEL_COLORS.forEach(function (opt) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-entry-color", opt.id);
      btn.className = "swatch-btn swatch-btn-sm" + (opt.id === activeId ? " is-active" : "");
      btn.style.backgroundColor = opt.hex;
      btn.title = opt.label;
      btn.setAttribute("aria-label", opt.label);
      btn.setAttribute("aria-pressed", opt.id === activeId ? "true" : "false");
      btn.addEventListener("click", function () {
        updateActiveState(opt.id);
        onSelect(opt.id);
      });
      container.appendChild(btn);
    });
  }

  function createInlineColorField(initialColorId, onSelect) {
    const field = document.createElement("div");
    field.className = "form-field form-field-color";
    const lbl = document.createElement("span");
    lbl.className = "field-label-text";
    lbl.textContent = "Color";
    const swatches = document.createElement("div");
    swatches.className = "swatch-group entry-color-swatches";
    swatches.setAttribute("role", "group");
    swatches.setAttribute("aria-label", "Choose entry color");
    renderEntryColorSwatches(swatches, initialColorId, onSelect);
    field.appendChild(lbl);
    field.appendChild(swatches);
    return field;
  }

  function renderCreateFormColorPickers() {
    renderEntryColorSwatches(
      document.getElementById("reminder-color-picker"),
      pendingReminderColor,
      function (colorId) {
        pendingReminderColor = colorId;
      }
    );
    renderEntryColorSwatches(
      document.getElementById("task-color-picker"),
      pendingTaskColor,
      function (colorId) {
        pendingTaskColor = colorId;
      }
    );
    renderEntryColorSwatches(
      document.getElementById("habit-color-picker"),
      pendingHabitColor,
      function (colorId) {
        pendingHabitColor = colorId;
      }
    );
    renderEntryColorSwatches(
      document.getElementById("journal-color-picker"),
      pendingJournalColor,
      function (colorId) {
        pendingJournalColor = colorId;
      }
    );
  }

  function renderSwatchButtons(container, options, activeId, isSmall, onSelect) {
    if (!container) return;
    container.innerHTML = "";

    options.forEach(function (opt) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "swatch-btn" +
        (isSmall ? " swatch-btn-sm" : "") +
        (opt.id === activeId ? " is-active" : "");
      btn.style.backgroundColor = opt.hex || opt.main;
      btn.title = opt.label;
      btn.setAttribute("aria-label", opt.label);
      btn.setAttribute("aria-pressed", opt.id === activeId ? "true" : "false");
      btn.addEventListener("click", function () {
        onSelect(opt.id);
      });
      container.appendChild(btn);
    });
  }

  // --------------------------------------------------------------------------
  // 5. Status Banner Helper
  // --------------------------------------------------------------------------
  function showMessage(text, isWarning, durationMs) {
    const banner = document.getElementById("status-banner");
    if (!banner) return;

    banner.textContent = text;
    banner.hidden = false;
    banner.classList.toggle("status-warn", Boolean(isWarning));

    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    const timeout = typeof durationMs === "number" && durationMs > 0 ? durationMs : 3600;
    toastTimer = setTimeout(function () {
      banner.hidden = true;
    }, timeout);
  }

  function triggerPetalConfetti(count) {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const layer = document.getElementById("petal-confetti-layer");
    if (!layer) return;

    const petalColors = [
      "#f7cd54", // sunflower gold
      "#f7b5cf", // blossom pink
      "#dcd0f5", // soft lavender
      "#9fd1a6", // sage leaf
      "#fff3b8", // butter cream
      "#ffffff"  // daisy white
    ];

    const total = count || 26;
    for (let i = 0; i < total; i += 1) {
      const petal = document.createElement("span");
      petal.className = "petal-confetti";
      const leftPct = Math.random() * 98;
      const delayMs = Math.round(Math.random() * 340);
      const durationSec = (1.8 + Math.random() * 1.1).toFixed(2);
      const driftPx = Math.round((Math.random() - 0.5) * 140);
      const spinDeg = Math.round((Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 260));
      const sizeW = 9 + Math.floor(Math.random() * 6);
      const sizeH = 8 + Math.floor(Math.random() * 5);

      petal.style.left = leftPct + "vw";
      petal.style.width = sizeW + "px";
      petal.style.height = sizeH + "px";
      petal.style.backgroundColor = petalColors[i % petalColors.length];
      petal.style.animationDelay = delayMs + "ms";
      petal.style.setProperty("--petal-duration", durationSec + "s");
      petal.style.setProperty("--petal-drift", driftPx + "px");
      petal.style.setProperty("--petal-spin", spinDeg + "deg");

      layer.appendChild(petal);

      setTimeout(function () {
        if (petal.parentNode) petal.parentNode.removeChild(petal);
      }, (parseFloat(durationSec) * 1000) + delayMs + 120);
    }
  }

  // --------------------------------------------------------------------------
  // 6. Navigation
  // --------------------------------------------------------------------------
  function switchSection(sectionName) {
    const validSections = ["home", "planner", "garden", "habits", "journal", "expenses"];
    if (validSections.indexOf(sectionName) === -1) return;

    activeSection = sectionName;

    const sections = document.querySelectorAll(".page-section");
    sections.forEach(function (sec) {
      const isMatch = sec.id === "section-" + sectionName;
      sec.hidden = !isMatch;
      sec.classList.toggle("active", isMatch);
    });

    const navBtns = document.querySelectorAll(".nav-btn");
    navBtns.forEach(function (btn) {
      const isMatch = btn.getAttribute("data-section") === sectionName;
      btn.classList.toggle("active", isMatch);
      if (isMatch) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    renderAll();
  }

  // --------------------------------------------------------------------------
  // 7. Render Functions for Each Section
  // --------------------------------------------------------------------------
  function renderHeader() {
    const seedCountEl = document.getElementById("header-seed-count");
    if (seedCountEl) {
      seedCountEl.textContent = String(appState.seeds);
    }
  }

  function renderHomeSection() {
    applyPageTheme();

    const dateEl = document.getElementById("home-date");
    if (dateEl) {
      dateEl.textContent = formatDisplayDate(new Date());
    }

    const totalTasks = appState.tasks.length;
    const completedTasks = appState.tasks.filter(function (t) {
      return t.completed;
    }).length;
    const percent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const trackEl = document.getElementById("home-progress-track");
    const fillEl = document.getElementById("home-progress-fill");
    const taskCardEl = document.querySelector('.summary-card[data-section-jump="planner"]');

    if (trackEl) trackEl.setAttribute("aria-valuenow", String(percent));
    if (fillEl) fillEl.style.width = percent + "%";
    if (taskCardEl) {
      taskCardEl.title = "Tasks: " + completedTasks + " / " + totalTasks + " done (" + percent + "%)";
    }

    const totalHabits = appState.habits.length;
    const doneHabits = appState.habits.filter(function (h) {
      return h.doneToday;
    }).length;
    const habitPercent = totalHabits === 0 ? 0 : Math.round((doneHabits / totalHabits) * 100);
    const habitTrackEl = document.getElementById("home-habit-progress-track");
    const habitFillEl = document.getElementById("home-habit-progress-fill");
    const habitCardEl = document.querySelector('.summary-card[data-section-jump="habits"]');

    if (habitTrackEl) habitTrackEl.setAttribute("aria-valuenow", String(habitPercent));
    if (habitFillEl) habitFillEl.style.width = habitPercent + "%";
    if (habitCardEl) {
      habitCardEl.title = "Habits: " + doneHabits + " / " + totalHabits + " today (" + habitPercent + "%)";
    }

    const totalPots = appState.gardenPots.length || TOTAL_POTS;
    const bloomedCount = appState.gardenPots.filter(function (p) {
      return p.stage === 3;
    }).length;
    const gardenPercent = Math.round((bloomedCount / totalPots) * 100);
    const gardenTrackEl = document.getElementById("home-garden-progress-track");
    const gardenFillEl = document.getElementById("home-garden-progress-fill");
    const gardenCardEl = document.querySelector('.summary-card[data-section-jump="garden"]');

    if (gardenTrackEl) gardenTrackEl.setAttribute("aria-valuenow", String(gardenPercent));
    if (gardenFillEl) gardenFillEl.style.width = gardenPercent + "%";
    if (gardenCardEl) {
      gardenCardEl.title = "Garden: " + bloomedCount + " / " + totalPots + " pots blooming";
    }

    const entries = Array.isArray(appState.journalEntries) ? appState.journalEntries : [];
    const todayStr = getTodayString();
    const entriesToday = entries.filter(function (e) {
      return e.date === todayStr;
    }).length;
    const journalPercent = entriesToday > 0 ? 100 : 0;
    const journalTrackEl = document.getElementById("home-journal-progress-track");
    const journalFillEl = document.getElementById("home-journal-progress-fill");
    const journalCardEl = document.querySelector('.summary-card[data-section-jump="journal"]');

    if (journalTrackEl) journalTrackEl.setAttribute("aria-valuenow", String(journalPercent));
    if (journalFillEl) journalFillEl.style.width = journalPercent + "%";
    if (journalCardEl) {
      journalCardEl.title =
        entriesToday > 0
          ? "Journal: Reflected today (" + entries.length + " total)"
          : "Journal: No entry today yet (" + entries.length + " total)";
    }

    const expenseSummary = getExpenseTotals();
    const homeExpenseTrack = document.getElementById("home-expense-progress-track");
    const homeExpenseFill = document.getElementById("home-expense-progress-fill");
    const expenseCardEl = document.querySelector('.summary-card[data-section-jump="expenses"]');

    if (homeExpenseTrack) {
      homeExpenseTrack.setAttribute("aria-valuenow", String(Math.min(100, expenseSummary.budgetPercent)));
    }
    if (homeExpenseFill) {
      homeExpenseFill.style.width = Math.min(100, expenseSummary.budgetPercent) + "%";
      homeExpenseFill.classList.toggle("progress-fill-over", expenseSummary.isOverBudget);
    }
    if (expenseCardEl) {
      expenseCardEl.title =
        "Expenses: " +
        formatCurrency(expenseSummary.monthTotal) +
        " spent" +
        (expenseSummary.monthSaved > 0 ? " + " + formatCurrency(expenseSummary.monthSaved) + " saved" : "") +
        " this month (" +
        expenseSummary.budgetPercent +
        "% of budget)";
    }

    // Interactive Up Next Today preview (up to 4 tasks, pending first, preserving custom colors & emojis)
    const previewList = document.getElementById("home-task-preview");
    if (previewList) {
      previewList.innerHTML = "";

      if (appState.tasks.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "empty-state";
        emptyLi.textContent = "No tasks yet! Open the Planner to add your first task.";
        previewList.appendChild(emptyLi);
      } else {
        const sortedTasks = appState.tasks.slice().sort(function (a, b) {
          return Number(a.completed) - Number(b.completed);
        });

        sortedTasks.slice(0, 4).forEach(function (task) {
          const li = document.createElement("li");
          const colorClass = getItemColorClass(task.color);
          li.className = "overview-task-item" + colorClass + (task.completed ? " is-done" : "");

          const left = document.createElement("div");
          left.className = "overview-task-left";

          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.className = "task-checkbox";
          checkbox.checked = task.completed;
          checkbox.setAttribute("aria-label", "Mark " + task.title + " as completed");
          checkbox.addEventListener("change", function () {
            toggleTaskComplete(task.id);
          });

          const textWrap = document.createElement("div");
          const title = document.createElement("p");
          title.className = "overview-task-title";
          if (task.customEmoji) {
            const emojiSpan = document.createElement("span");
            emojiSpan.className = "task-emoji-badge";
            emojiSpan.setAttribute("aria-hidden", "true");
            emojiSpan.textContent = task.customEmoji;
            title.appendChild(emojiSpan);
          }
          title.appendChild(document.createTextNode(task.title));

          const meta = document.createElement("p");
          meta.className = "muted-text";
          meta.textContent = task.category + " · Due " + formatShortDate(task.dueDate);

          textWrap.appendChild(title);
          textWrap.appendChild(meta);

          left.appendChild(checkbox);
          left.appendChild(textWrap);

          const status = document.createElement("span");
          status.className = "muted-text";
          status.textContent = task.completed ? "Completed" : "+5 Seeds";

          li.appendChild(left);
          li.appendChild(status);
          previewList.appendChild(li);
        });
      }
    }

    renderWeatherWidget();
    renderCalendarWidget();
  }

  function mapWmoToWeatherCondition(code, windSpeedKmh) {
    if (code === 0) {
      return windSpeedKmh >= 28 ? "breezy" : "sunny";
    }
    if (code === 1 || code === 2) {
      return windSpeedKmh >= 30 ? "breezy" : "partly-cloudy";
    }
    if (code === 3 || code === 45 || code === 48) {
      return windSpeedKmh >= 30 ? "breezy" : "cloudy";
    }
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      return "snowy";
    }
    if (
      (code >= 51 && code <= 67) ||
      (code >= 80 && code <= 82) ||
      (code >= 95 && code <= 99)
    ) {
      return "rainy";
    }
    return windSpeedKmh >= 28 ? "breezy" : "partly-cloudy";
  }

  function getCoordinatesFromBrowserGps() {
    return new Promise(function (resolve, reject) {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation unavailable"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        function (position) {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            source: "gps"
          });
        },
        function (err) {
          reject(err);
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
      );
    });
  }

  async function detectLocationCoordinates(preferGps) {
    let gpsAllowed = Boolean(preferGps);
    if (!gpsAllowed && navigator.permissions && navigator.permissions.query) {
      try {
        const perm = await navigator.permissions.query({ name: "geolocation" });
        if (perm && perm.state === "granted") {
          gpsAllowed = true;
        }
      } catch (e) {
        // Ignore Permissions API errors
      }
    }

    if (gpsAllowed) {
      try {
        const coords = await getCoordinatesFromBrowserGps();
        let cityLabel = "Current Location";
        try {
          const revRes = await fetch(
            "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" +
              encodeURIComponent(coords.latitude) +
              "&longitude=" +
              encodeURIComponent(coords.longitude) +
              "&localityLanguage=en"
          );
          if (revRes.ok) {
            const revData = await revRes.json();
            cityLabel =
              revData.city ||
              revData.locality ||
              revData.principalSubdivision ||
              revData.countryName ||
              cityLabel;
          }
        } catch (e) {
          // Keep default cityLabel if reverse-geocoding fails
        }
        return {
          latitude: coords.latitude,
          longitude: coords.longitude,
          location: cityLabel
        };
      } catch (e) {
        // Fall through to IP geolocation
      }
    }

    try {
      const geoRes = await fetch("https://get.geojs.io/v1/ip/geo.json");
      if (geoRes.ok) {
        const geo = await geoRes.json();
        if (geo && geo.latitude && geo.longitude) {
          const labelParts = [geo.city, geo.country].filter(Boolean);
          return {
            latitude: Number(geo.latitude),
            longitude: Number(geo.longitude),
            location: labelParts[0] || "Local Weather"
          };
        }
      }
    } catch (e) {
      // Fall through to secondary IP provider
    }

    const backupRes = await fetch("https://ipwho.is/");
    if (backupRes.ok) {
      const backup = await backupRes.json();
      if (backup && backup.success !== false && typeof backup.latitude === "number") {
        return {
          latitude: backup.latitude,
          longitude: backup.longitude,
          location: backup.city || backup.country || "Local Weather"
        };
      }
    }

    throw new Error("Could not detect location");
  }

  async function detectLocalWeather(preferGps) {
    weatherLoading = true;
    renderWeatherWidget();

    try {
      const coords = await detectLocationCoordinates(preferGps);
      const url =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        encodeURIComponent(coords.latitude) +
        "&longitude=" +
        encodeURIComponent(coords.longitude) +
        "&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto";

      const weatherRes = await fetch(url);
      if (!weatherRes.ok) {
        throw new Error("Weather request failed");
      }

      const data = await weatherRes.json();
      const current = data && data.current ? data.current : null;
      if (!current || typeof current.temperature_2m !== "number") {
        throw new Error("Invalid weather payload");
      }

      const condition = mapWmoToWeatherCondition(
        Number(current.weather_code),
        Number(current.wind_speed_10m || 0)
      );

      appState.weather = {
        condition: condition,
        tempC: Math.round(current.temperature_2m),
        unit: appState.weather && appState.weather.unit === "F" ? "F" : "C",
        location: coords.location || "Local Weather",
        lastUpdated: Date.now()
      };
      // Avoid overwriting cloud data with initial starter state if background weather
      // detection resolves before initial cloud hydration finishes.
      const skipPreHydrationSync = !preferGps && !hasHydratedFromCloud;
      saveState(skipPreHydrationSync);
    } catch (error) {
      if (!appState.weather || typeof appState.weather.tempC !== "number") {
        appState.weather = {
          condition: "sunny",
          tempC: 22,
          unit: appState.weather && appState.weather.unit === "F" ? "F" : "C",
          location: "Weather unavailable offline",
          lastUpdated: 0
        };
      }
    } finally {
      weatherLoading = false;
      renderWeatherWidget();
    }
  }

  function renderWeatherWidget() {
    const weather = appState.weather || {
      condition: "sunny",
      tempC: null,
      unit: "C",
      location: "Detecting location..."
    };

    const artEl = document.getElementById("weather-pixel-art");
    if (artEl) {
      artEl.innerHTML = getWeatherSvg(weather.condition || "sunny", 46);
    }

    const tempEl = document.getElementById("weather-temp-display");
    const unit = weather.unit === "F" ? "F" : "C";
    if (tempEl) {
      if (typeof weather.tempC === "number") {
        const displayVal =
          unit === "F" ? Math.round((weather.tempC * 9) / 5 + 32) : Math.round(weather.tempC);
        tempEl.textContent = displayVal + "°" + unit;
      } else {
        tempEl.textContent = "--°" + unit;
      }
    }

    const unitBtn = document.getElementById("weather-unit-btn");
    if (unitBtn) {
      unitBtn.textContent = unit === "C" ? "°F" : "°C";
    }

    const refreshBtn = document.getElementById("weather-refresh-btn");
    if (refreshBtn) {
      refreshBtn.disabled = weatherLoading;
    }

    const condEl = document.getElementById("weather-condition-display");
    if (condEl) {
      condEl.textContent = weatherLoading
        ? "Detecting..."
        : WEATHER_CONDITION_LABELS[weather.condition] || "Sunny";
    }

    const locEl = document.getElementById("weather-location-display");
    if (locEl) {
      locEl.textContent = weather.location || "Local Weather";
    }
  }

  function isSpecialReminder(rem) {
    if (!rem) return false;
    return Boolean(
      rem.isSpecial ||
        rem.category === "Special Date" ||
        rem.category === "Birthday" ||
        rem.category === "Anniversary"
    );
  }

  function doesReminderMatchDate(rem, isoDate) {
    if (!rem || typeof rem.date !== "string" || typeof isoDate !== "string" || !rem.date || !isoDate) {
      return false;
    }
    if (isSpecialReminder(rem)) {
      return rem.date.slice(5) === isoDate.slice(5);
    }
    return rem.date === isoDate;
  }

  function getNextOccurrenceIso(rem, todayIso) {
    if (!rem || typeof rem.date !== "string" || !rem.date) return todayIso;
    if (!isSpecialReminder(rem)) return rem.date;
    const todayYear = Number(asStr(todayIso, "").slice(0, 4));
    if (!Number.isFinite(todayYear)) return rem.date;
    const mmdd = rem.date.slice(5);
    const thisYearIso = todayYear + "-" + mmdd;
    if (thisYearIso >= todayIso) {
      return thisYearIso;
    }
    return (todayYear + 1) + "-" + mmdd;
  }

  function getDaysUntilLabel(targetIso, todayIso) {
    if (typeof targetIso !== "string" || typeof todayIso !== "string") return "";
    const tParts = targetIso.split("-");
    const cParts = todayIso.split("-");
    if (tParts.length !== 3 || cParts.length !== 3) return "";
    const ty = Number(tParts[0]);
    const tm = Number(tParts[1]);
    const td = Number(tParts[2]);
    const cy = Number(cParts[0]);
    const cm = Number(cParts[1]);
    const cd = Number(cParts[2]);
    if (!Number.isFinite(ty + tm + td + cy + cm + cd)) return "";
    const targetMs = new Date(ty, tm - 1, td).getTime();
    const todayMs = new Date(cy, cm - 1, cd).getTime();
    if (Number.isNaN(targetMs) || Number.isNaN(todayMs)) return "";
    const diffDays = Math.round((targetMs - todayMs) / 86400000);
    if (diffDays === 0) return "Today!";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays > 1) return "In " + diffDays + " days";
    return "";
  }

  function jumpCalendarToDate(isoDate, openSelectedDay) {
    if (typeof isoDate !== "string" || !isoDate) return;
    const parts = isoDate.split("-");
    if (parts.length !== 3) return;
    const yr = Number(parts[0]);
    const mo = Number(parts[1]) - 1;
    if (!Number.isFinite(yr) || yr < 1900 || yr > 2199 || !Number.isFinite(mo) || mo < 0 || mo > 11) {
      return;
    }
    calendarViewYear = yr;
    calendarViewMonth = mo;
    selectedCalendarDate = isoDate;
    if (openSelectedDay) {
      reminderViewMode = "selected";
    }
    const remDateInput = document.getElementById("reminder-date");
    if (remDateInput) remDateInput.value = isoDate;
    renderCalendarWidget();
  }

  function createCalendarDayButton(isoDate, dayNum, isOutsideMonth, todayIso, reminders) {
    const dayReminders = reminders.filter(function (r) {
      return doesReminderMatchDate(r, isoDate);
    });
    const hasSpecial = dayReminders.some(function (r) {
      return isSpecialReminder(r);
    });

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "cal-day-btn" +
      (isOutsideMonth ? " is-outside-month" : "") +
      (dayReminders.length > 0 ? " has-reminders" : "") +
      (hasSpecial ? " has-special" : "") +
      (isoDate === todayIso ? " is-today" : "") +
      (isoDate === selectedCalendarDate ? " is-selected" : "");
    btn.setAttribute(
      "aria-label",
      formatShortDate(isoDate) +
        (dayReminders.length > 0 ? ", " + dayReminders.length + " reminder(s)" : "")
    );
    btn.setAttribute("aria-pressed", isoDate === selectedCalendarDate ? "true" : "false");
    if (dayReminders.length > 0) {
      btn.title = dayReminders
        .map(function (r) {
          return (isSpecialReminder(r) ? "★ " : "") + (r.emoji ? r.emoji + " " : "") + r.title;
        })
        .join(" · ");
    }

    const topMini = document.createElement("span");
    topMini.className = "cal-day-top";

    const numSpan = document.createElement("span");
    numSpan.className = "tabular-num";
    numSpan.textContent = String(dayNum);
    topMini.appendChild(numSpan);

    if (hasSpecial) {
      const starSpan = document.createElement("span");
      starSpan.className = "cal-day-star";
      starSpan.setAttribute("aria-hidden", "true");
      starSpan.textContent = "★";
      topMini.appendChild(starSpan);
    }

    const firstEmoji = dayReminders.find(function (r) {
      return r.emoji;
    });
    if (firstEmoji) {
      const emojiSpan = document.createElement("span");
      emojiSpan.className = "cal-day-emoji";
      emojiSpan.setAttribute("aria-hidden", "true");
      emojiSpan.textContent = firstEmoji.emoji;
      topMini.appendChild(emojiSpan);
    }

    btn.appendChild(topMini);

    const dotsRow = document.createElement("span");
    dotsRow.className = "cal-dots-row";
    dayReminders.slice(0, 3).forEach(function (r) {
      const colorInfo =
        r.color && r.color !== "theme"
          ? PASTEL_COLORS.find(function (c) {
              return c.id === r.color;
            })
          : null;
      const dot = document.createElement("span");
      if (colorInfo) {
        dot.className = "cal-dot";
        dot.style.backgroundColor = colorInfo.hex;
      } else {
        dot.className = "cal-dot is-theme";
      }
      dotsRow.appendChild(dot);
    });
    btn.appendChild(dotsRow);

    btn.addEventListener("click", function () {
      jumpCalendarToDate(isoDate, true);
    });

    return btn;
  }

  function renderCalendarWidget() {
    const calendarCard = document.getElementById("calendar-card");
    if (calendarCard) {
      calendarCard.classList.remove(
        "pastel-cream",
        "pastel-pink",
        "pastel-sage",
        "pastel-lavender",
        "pastel-butter",
        "pastel-sky"
      );
    }

    if (!Number.isFinite(calendarViewYear) || calendarViewYear < 1900 || calendarViewYear > 2199) {
      calendarViewYear = new Date().getFullYear();
    }
    if (!Number.isFinite(calendarViewMonth) || calendarViewMonth < 0 || calendarViewMonth > 11) {
      calendarViewMonth = new Date().getMonth();
    }

    const monthSelect = document.getElementById("cal-month-select");
    if (monthSelect) {
      monthSelect.value = String(calendarViewMonth);
    }

    const yearSelect = document.getElementById("cal-year-select");
    const reminders = Array.isArray(appState.reminders) ? appState.reminders : [];
    if (yearSelect) {
      const currentYear = new Date().getFullYear();
      const yearsSet = new Set();
      for (let y = currentYear - 10; y <= currentYear + 15; y += 1) {
        yearsSet.add(y);
      }
      yearsSet.add(calendarViewYear);
      reminders.forEach(function (r) {
        if (r && typeof r.date === "string" && r.date.length >= 4) {
          const yr = Number(r.date.slice(0, 4));
          if (Number.isFinite(yr) && yr > 1900 && yr < 2200) yearsSet.add(yr);
        }
      });

      const sortedYears = Array.from(yearsSet).sort(function (a, b) {
        return a - b;
      });
      yearSelect.innerHTML = "";
      sortedYears.forEach(function (yr) {
        const opt = document.createElement("option");
        opt.value = String(yr);
        opt.textContent = String(yr);
        if (yr === calendarViewYear) opt.selected = true;
        yearSelect.appendChild(opt);
      });
    }
    const daysGrid = document.getElementById("calendar-days-grid");
    const todayIso = getTodayString();

    if (daysGrid) {
      daysGrid.innerHTML = "";
      const firstDayOfWeek = new Date(calendarViewYear, calendarViewMonth, 1).getDay();
      const daysInMonth = new Date(calendarViewYear, calendarViewMonth + 1, 0).getDate();

      // Previous month trailing days so neighboring dates are 1 click away
      const prevMonthDate = new Date(calendarViewYear, calendarViewMonth, 0);
      const prevYear = prevMonthDate.getFullYear();
      const prevMonthIdx = prevMonthDate.getMonth();
      const prevMonthDays = prevMonthDate.getDate();

      for (let i = firstDayOfWeek - 1; i >= 0; i -= 1) {
        const prevDay = prevMonthDays - i;
        const isoDate =
          prevYear +
          "-" +
          String(prevMonthIdx + 1).padStart(2, "0") +
          "-" +
          String(prevDay).padStart(2, "0");
        daysGrid.appendChild(createCalendarDayButton(isoDate, prevDay, true, todayIso, reminders));
      }

      // Current month days
      for (let day = 1; day <= daysInMonth; day += 1) {
        const monthStr = String(calendarViewMonth + 1).padStart(2, "0");
        const dayStr = String(day).padStart(2, "0");
        const isoDate = calendarViewYear + "-" + monthStr + "-" + dayStr;
        daysGrid.appendChild(createCalendarDayButton(isoDate, day, false, todayIso, reminders));
      }

      // Next month leading days to complete the final week row
      const totalCells = firstDayOfWeek + daysInMonth;
      const remainder = totalCells % 7;
      if (remainder !== 0) {
        const trailingCount = 7 - remainder;
        const nextMonthDate = new Date(calendarViewYear, calendarViewMonth + 1, 1);
        const nextYear = nextMonthDate.getFullYear();
        const nextMonthIdx = nextMonthDate.getMonth();
        for (let d = 1; d <= trailingCount; d += 1) {
          const isoDate =
            nextYear +
            "-" +
            String(nextMonthIdx + 1).padStart(2, "0") +
            "-" +
            String(d).padStart(2, "0");
          daysGrid.appendChild(createCalendarDayButton(isoDate, d, true, todayIso, reminders));
        }
      }
    }

    // Update reminder view buttons
    document.querySelectorAll("[data-reminder-view]").forEach(function (btn) {
      const mode = btn.getAttribute("data-reminder-view");
      btn.classList.toggle("active", mode === reminderViewMode);
    });

    const headingEl = document.getElementById("selected-date-heading");
    if (headingEl) {
      headingEl.textContent =
        reminderViewMode === "upcoming"
          ? "All Upcoming Important Dates"
          : "Dates for " + formatShortDate(selectedCalendarDate);
    }

    const reminderFormEl = document.getElementById("reminder-form");
    const reminderErrorEl = document.getElementById("reminder-error");
    if (reminderFormEl) {
      reminderFormEl.hidden = reminderViewMode === "upcoming";
    }
    if (reminderErrorEl && reminderViewMode === "upcoming") {
      reminderErrorEl.hidden = true;
    }

    const listEl = document.getElementById("calendar-reminders-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    let visibleReminders = [];
    if (reminderViewMode === "upcoming") {
      visibleReminders = reminders
        .filter(function (r) {
          return asStr(getNextOccurrenceIso(r, todayIso), "") >= todayIso;
        })
        .sort(function (a, b) {
          return asStr(getNextOccurrenceIso(a, todayIso), "").localeCompare(
            asStr(getNextOccurrenceIso(b, todayIso), "")
          );
        });
    } else {
      visibleReminders = reminders.filter(function (r) {
        return doesReminderMatchDate(r, selectedCalendarDate);
      });
    }

    if (visibleReminders.length === 0) {
      if (reminderViewMode === "upcoming") {
        listEl.hidden = false;
        const emptyLi = document.createElement("li");
        emptyLi.className = "empty-state";
        emptyLi.textContent = "No upcoming important dates yet.";
        listEl.appendChild(emptyLi);
      } else {
        listEl.hidden = true;
      }
      return;
    }

    listEl.hidden = false;

    visibleReminders.forEach(function (rem) {
      const isSpecial = isSpecialReminder(rem);
      const li = document.createElement("li");
      li.className =
        "reminder-item" + getItemColorClass(rem.color) + (isSpecial ? " is-special" : "");

      const topRow = document.createElement("div");
      topRow.className = "reminder-item-top";

      const infoWrap = document.createElement("div");
      const titleEl = document.createElement("p");
      titleEl.className = "reminder-item-title";
      if (rem.emoji) {
        const emojiSpan = document.createElement("span");
        emojiSpan.className = "task-emoji-badge";
        emojiSpan.setAttribute("aria-hidden", "true");
        emojiSpan.textContent = rem.emoji;
        titleEl.appendChild(emojiSpan);
      }
      titleEl.appendChild(document.createTextNode((isSpecial ? "★ " : "") + rem.title));

      const nextIso = getNextOccurrenceIso(rem, todayIso);
      const countdown = getDaysUntilLabel(nextIso, todayIso);
      const metaEl = document.createElement("p");
      metaEl.className = "reminder-item-meta";
      metaEl.textContent =
        (rem.category || "Reminder") +
        " · " +
        formatShortDate(isSpecial ? nextIso : rem.date) +
        (isSpecial ? " · Yearly" : "") +
        (countdown ? " (" + countdown + ")" : "");

      infoWrap.appendChild(titleEl);
      infoWrap.appendChild(metaEl);

      if (reminderViewMode === "upcoming") {
        infoWrap.className = "reminder-jump-trigger";
        infoWrap.title = "Jump to this date on the calendar";
        infoWrap.addEventListener("click", function () {
          jumpCalendarToDate(nextIso, true);
        });
      }

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "task-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-small btn-outline";
      editBtn.textContent = editingReminderId === rem.id ? "Close" : "Edit";
      editBtn.addEventListener("click", function () {
        editingReminderId = editingReminderId === rem.id ? null : rem.id;
        renderCalendarWidget();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-small btn-danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function () {
        deleteReminder(rem.id);
      });

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      topRow.appendChild(infoWrap);
      topRow.appendChild(actionsDiv);
      li.appendChild(topRow);

      // Inline edit form for reminder
      if (editingReminderId === rem.id) {
        const editPanel = document.createElement("form");
        editPanel.className = "inline-edit-panel";

        const titleField = document.createElement("div");
        titleField.className = "form-field form-field-grow";
        const titleLbl = document.createElement("label");
        titleLbl.textContent = "Title";
        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.maxLength = 70;
        titleInput.required = true;
        titleInput.value = rem.title;
        titleField.appendChild(titleLbl);
        titleField.appendChild(titleInput);

        const emojiField = document.createElement("div");
        emojiField.className = "form-field form-field-compact";
        const emojiLbl = document.createElement("label");
        emojiLbl.textContent = "Emoji";
        const emojiInput = document.createElement("input");
        emojiInput.type = "text";
        emojiInput.className = "input-emoji";
        emojiInput.maxLength = 12;
        emojiInput.placeholder = "📌";
        emojiInput.value = rem.emoji || "";
        emojiField.appendChild(emojiLbl);
        emojiField.appendChild(emojiInput);

        const dateField = document.createElement("div");
        dateField.className = "form-field";
        const dateLbl = document.createElement("label");
        dateLbl.textContent = "Date";
        const dateInput = document.createElement("input");
        dateInput.type = "date";
        dateInput.value = rem.date || getTodayString();
        dateField.appendChild(dateLbl);
        dateField.appendChild(dateInput);

        const catField = document.createElement("div");
        catField.className = "form-field";
        const catLbl = document.createElement("label");
        catLbl.textContent = "Type";
        const catSelect = document.createElement("select");
        ["Reminder", "Special Date", "Birthday", "Anniversary", "Exam", "Deadline", "Event", "Holiday", "Personal"].forEach(function (cat) {
          const opt = document.createElement("option");
          opt.value = cat;
          opt.textContent = cat;
          if (rem.category === cat) opt.selected = true;
          catSelect.appendChild(opt);
        });
        catField.appendChild(catLbl);
        catField.appendChild(catSelect);

        let editedColor = rem.color || "theme";
        const colorField = createInlineColorField(editedColor, function (newColor) {
          editedColor = newColor;
          li.className =
            "reminder-item" + getItemColorClass(editedColor) + (isSpecial ? " is-special" : "");
        });

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn btn-small btn-primary";
        saveBtn.textContent = "Save";

        editPanel.appendChild(titleField);
        editPanel.appendChild(emojiField);
        editPanel.appendChild(dateField);
        editPanel.appendChild(catField);
        editPanel.appendChild(colorField);
        editPanel.appendChild(saveBtn);

        editPanel.addEventListener("submit", function (event) {
          event.preventDefault();
          const updatedTitle = titleInput.value.trim();
          if (!updatedTitle) {
            titleInput.focus();
            return;
          }
          updateReminderDetails(
            rem.id,
            updatedTitle,
            dateInput.value || getTodayString(),
            catSelect.value,
            emojiInput.value.trim(),
            editedColor
          );
        });

        li.appendChild(editPanel);
      }

      listEl.appendChild(li);
    });
  }

  function renderPlannerSection() {
    const totalTasks = appState.tasks.length;
    const completedTasks = appState.tasks.filter(function (t) {
      return t.completed;
    }).length;

    const summaryStat = document.getElementById("planner-summary-stat");
    if (summaryStat) {
      summaryStat.textContent = completedTasks + " / " + totalTasks;
    }

    // Update active filter buttons
    const filterBtns = document.querySelectorAll("[data-task-filter]");
    filterBtns.forEach(function (btn) {
      const isActive = btn.getAttribute("data-task-filter") === appState.taskFilter;
      btn.classList.toggle("active", isActive);
    });

    const filteredTasks = appState.tasks.filter(function (task) {
      if (appState.taskFilter === "pending") return !task.completed;
      if (appState.taskFilter === "completed") return task.completed;
      return true;
    });

    const countLabel = document.getElementById("planner-count-label");
    if (countLabel) {
      countLabel.textContent =
        filteredTasks.length + (filteredTasks.length === 1 ? " task shown" : " tasks shown");
    }

    const listEl = document.getElementById("task-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    if (filteredTasks.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "empty-state";
      emptyLi.textContent =
        appState.tasks.length === 0
          ? "Your planner is empty. Add a task above to start earning seeds!"
          : "No tasks match this filter.";
      listEl.appendChild(emptyLi);
      return;
    }

    filteredTasks.forEach(function (task) {
      const li = document.createElement("li");
      const colorClass = getItemColorClass(task.color);
      li.className = "task-item" + colorClass + (task.completed ? " is-completed" : "");

      const topRow = document.createElement("div");
      topRow.className = "task-item-top";

      const mainDiv = document.createElement("div");
      mainDiv.className = "task-main";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task-checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute("aria-label", "Mark " + task.title + " as completed");
      checkbox.addEventListener("change", function () {
        toggleTaskComplete(task.id);
      });

      const detailsDiv = document.createElement("div");
      detailsDiv.className = "task-details";

      const titleEl = document.createElement("span");
      titleEl.className = "task-title";
      if (task.customEmoji) {
        const emojiSpan = document.createElement("span");
        emojiSpan.className = "task-emoji-badge";
        emojiSpan.setAttribute("aria-hidden", "true");
        emojiSpan.textContent = task.customEmoji;
        titleEl.appendChild(emojiSpan);
      }
      titleEl.appendChild(document.createTextNode(task.title));

      const metaEl = document.createElement("span");
      metaEl.className = "task-meta";
      const statusText = task.completed ? "Completed" : "Pending";
      const seedNote = task.rewarded ? " · +5 Seeds earned" : " · Worth +5 Seeds";
      metaEl.textContent =
        task.category + " · Due " + formatShortDate(task.dueDate) + " · " + statusText + seedNote;

      detailsDiv.appendChild(titleEl);
      detailsDiv.appendChild(metaEl);
      mainDiv.appendChild(checkbox);
      mainDiv.appendChild(detailsDiv);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "task-actions";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "btn btn-small btn-outline";
      toggleBtn.textContent = task.completed ? "Undo" : "Complete";
      toggleBtn.addEventListener("click", function () {
        toggleTaskComplete(task.id);
      });

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-small btn-outline";
      editBtn.textContent = editingTaskId === task.id ? "Close" : "Edit";
      editBtn.addEventListener("click", function () {
        editingTaskId = editingTaskId === task.id ? null : task.id;
        renderPlannerSection();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-small btn-danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function () {
        deleteTask(task.id);
      });

      actionsDiv.appendChild(toggleBtn);
      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      topRow.appendChild(mainDiv);
      topRow.appendChild(actionsDiv);
      li.appendChild(topRow);

      // Inline edit form when editing this task
      if (editingTaskId === task.id) {
        const editPanel = document.createElement("form");
        editPanel.className = "inline-edit-panel";

        const titleField = document.createElement("div");
        titleField.className = "form-field form-field-grow";
        const titleLabel = document.createElement("label");
        titleLabel.textContent = "Title";
        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.maxLength = 80;
        titleInput.value = task.title;
        titleInput.required = true;
        titleField.appendChild(titleLabel);
        titleField.appendChild(titleInput);

        const emojiField = document.createElement("div");
        emojiField.className = "form-field form-field-compact";
        const emojiLabel = document.createElement("label");
        emojiLabel.textContent = "Emoji";
        const emojiInput = document.createElement("input");
        emojiInput.type = "text";
        emojiInput.className = "input-emoji";
        emojiInput.maxLength = 12;
        emojiInput.placeholder = "🌸";
        emojiInput.value = task.customEmoji || "";
        emojiField.appendChild(emojiLabel);
        emojiField.appendChild(emojiInput);

        const catField = document.createElement("div");
        catField.className = "form-field";
        const catLabel = document.createElement("label");
        catLabel.textContent = "Category";
        const catSelect = document.createElement("select");
        ["Study", "Personal", "Chores", "Creative", "Health"].forEach(function (cat) {
          const opt = document.createElement("option");
          opt.value = cat;
          opt.textContent = cat;
          if (task.category === cat) opt.selected = true;
          catSelect.appendChild(opt);
        });
        catField.appendChild(catLabel);
        catField.appendChild(catSelect);

        const dateField = document.createElement("div");
        dateField.className = "form-field";
        const dateLabel = document.createElement("label");
        dateLabel.textContent = "Due Date";
        const dateInput = document.createElement("input");
        dateInput.type = "date";
        dateInput.value = task.dueDate || getTodayString();
        dateField.appendChild(dateLabel);
        dateField.appendChild(dateInput);

        let editedColor = task.color || "theme";
        const colorField = createInlineColorField(editedColor, function (newColor) {
          editedColor = newColor;
          li.className =
            "task-item" + getItemColorClass(editedColor) + (task.completed ? " is-completed" : "");
        });

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn btn-small btn-primary";
        saveBtn.textContent = "Save";

        editPanel.appendChild(titleField);
        editPanel.appendChild(emojiField);
        editPanel.appendChild(catField);
        editPanel.appendChild(dateField);
        editPanel.appendChild(colorField);
        editPanel.appendChild(saveBtn);

        editPanel.addEventListener("submit", function (event) {
          event.preventDefault();
          const updatedTitle = titleInput.value.trim();
          if (!updatedTitle) {
            titleInput.focus();
            return;
          }
          updateTaskDetails(
            task.id,
            updatedTitle,
            catSelect.value,
            dateInput.value || getTodayString(),
            emojiInput.value.trim(),
            editedColor
          );
        });

        li.appendChild(editPanel);
      }

      listEl.appendChild(li);
    });
  }

  function renderGardenSection() {
    document.querySelectorAll("[data-shop-tab]").forEach(function (btn) {
      const isTabActive = btn.getAttribute("data-shop-tab") === activeShopTab;
      btn.classList.toggle("active", isTabActive);
    });
    const seedsPanel = document.getElementById("shop-seeds-panel");
    const potsPanel = document.getElementById("shop-pots-panel");
    if (seedsPanel) seedsPanel.hidden = activeShopTab !== "seeds";
    if (potsPanel) potsPanel.hidden = activeShopTab !== "pots";

    const balanceEl = document.getElementById("garden-seed-balance");
    if (balanceEl) {
      balanceEl.textContent = appState.seeds + (appState.seeds === 1 ? " Seed" : " Seeds");
    }

    const bookCountBadge = document.getElementById("garden-book-count-badge");
    if (bookCountBadge) {
      const bookCount = Array.isArray(appState.collectionBook) ? appState.collectionBook.length : 0;
      bookCountBadge.textContent = String(bookCount);
    }

    const totalPots = appState.gardenPots.length || TOTAL_POTS;
    const bloomedCount = appState.gardenPots.filter(function (p) {
      return p.stage === 3;
    }).length;
    const bloomCountEl = document.getElementById("garden-bloom-count");
    if (bloomCountEl) {
      bloomCountEl.textContent = bloomedCount + " / " + totalPots + " Pots Blooming";
    }

    const selectedFlower =
      FLOWER_CATALOG.find(function (f) {
        return f.id === appState.selectedFlowerId;
      }) || FLOWER_CATALOG[0];

    const noticeEl = document.getElementById("selected-seed-notice");
    if (noticeEl) {
      noticeEl.textContent =
        "Selected seed: " +
        selectedFlower.name +
        " (" +
        selectedFlower.cost +
        " seeds). Click any empty pot below to plant it.";
    }

    // Render Seed Shop
    const shopGrid = document.getElementById("seed-shop-grid");
    if (shopGrid) {
      shopGrid.innerHTML = "";

      FLOWER_CATALOG.forEach(function (flower) {
        const card = document.createElement("div");
        const isSelected = appState.selectedFlowerId === flower.id;
        card.className = "seed-packet-card" + (isSelected ? " is-selected" : "");

        const art = document.createElement("div");
        art.className = "seed-packet-art";
        art.innerHTML = getPlantStageSvg(flower.id, 3, 46);

        const name = document.createElement("span");
        name.className = "seed-packet-name";
        name.textContent = flower.name;

        const cost = document.createElement("span");
        cost.className = "seed-packet-cost tabular-num";
        cost.textContent = flower.cost + " Seeds";

        const selectBtn = document.createElement("button");
        selectBtn.type = "button";
        selectBtn.className = isSelected
          ? "btn btn-small btn-primary"
          : "btn btn-small btn-outline";
        selectBtn.textContent = isSelected ? "Selected" : "Select";
        selectBtn.addEventListener("click", function () {
          appState.selectedFlowerId = flower.id;
          saveState();
          renderGardenSection();
        });

        card.appendChild(art);
        card.appendChild(name);
        card.appendChild(cost);
        card.appendChild(selectBtn);
        shopGrid.appendChild(card);
      });
    }

    // Render Pot Shop Styles
    const potShopGrid = document.getElementById("pot-shop-grid");
    if (potShopGrid) {
      potShopGrid.innerHTML = "";

      POT_SHOP_CATALOG.forEach(function (potItem, idx) {
        const card = document.createElement("div");
        card.className = "seed-packet-card";
        const previewColor = POT_COLORS[idx % POT_COLORS.length].id;

        const art = document.createElement("div");
        art.className = "seed-packet-art";
        art.innerHTML = getPlantStageSvg(null, 0, 46, previewColor, potItem.id);

        const name = document.createElement("span");
        name.className = "seed-packet-name";
        name.textContent = potItem.name;

        const cost = document.createElement("span");
        cost.className = "seed-packet-cost tabular-num";
        cost.textContent = potItem.cost + " Seeds";

        const buyBtn = document.createElement("button");
        buyBtn.type = "button";
        buyBtn.className = "btn btn-small btn-primary";
        buyBtn.textContent = "Buy Pot";
        buyBtn.addEventListener("click", function () {
          const nextPotColor = POT_COLORS[appState.gardenPots.length % POT_COLORS.length].id;
          buyNewPot(potItem.id, nextPotColor);
        });

        card.appendChild(art);
        card.appendChild(name);
        card.appendChild(cost);
        card.appendChild(buyBtn);
        potShopGrid.appendChild(card);
      });
    }

    // Render Garden Pots
    const potsGrid = document.getElementById("garden-pots-grid");
    if (potsGrid) {
      potsGrid.innerHTML = "";

      appState.gardenPots.forEach(function (pot) {
        const card = document.createElement("article");
        let stateClass = "";
        if (pot.stage === 3) stateClass = " is-bloomed";
        else if (pot.flowerId !== null) stateClass = " is-growing";
        card.className = "pot-card" + stateClass;

        const artFrame = document.createElement("div");
        artFrame.className = "pot-art-frame";
        artFrame.innerHTML = getPlantStageSvg(
          pot.flowerId,
          pot.stage,
          84,
          pot.potColor,
          pot.potStyle || "classic"
        );

        const titleEl = document.createElement("h3");
        titleEl.className = "pot-title";

        const stageEl = document.createElement("p");
        stageEl.className = "pot-stage-text";

        const actionsDiv = document.createElement("div");
        actionsDiv.className = "pot-actions";

        const potStyleInfo = POT_SHOP_CATALOG.find(function (p) {
          return p.id === (pot.potStyle || "classic");
        });
        const styleSuffix =
          potStyleInfo && potStyleInfo.id !== "classic" ? " · " + potStyleInfo.name : "";

        if (!pot.flowerId) {
          titleEl.textContent = "Pot #" + (pot.potIndex + 1) + styleSuffix + " · Empty";
          stageEl.textContent = "Ready for a seed";

          const plantBtn = document.createElement("button");
          plantBtn.type = "button";
          plantBtn.className = "btn btn-small btn-primary";
          plantBtn.textContent = "Plant " + selectedFlower.name + " (" + selectedFlower.cost + ")";
          plantBtn.addEventListener("click", function () {
            plantFlowerInPot(pot.potIndex);
          });
          actionsDiv.appendChild(plantBtn);
        } else {
          const flowerInfo =
            FLOWER_CATALOG.find(function (f) {
              return f.id === pot.flowerId;
            }) || FLOWER_CATALOG[0];

          titleEl.textContent = flowerInfo.name;

          if (pot.stage === 1) {
            stageEl.textContent = "Stage 1/3 · Sprout" + styleSuffix;
          } else if (pot.stage === 2) {
            stageEl.textContent = "Stage 2/3 · Budding" + styleSuffix;
          } else {
            stageEl.textContent = "Stage 3/3 · Full Bloom" + styleSuffix;
          }

          if (pot.stage < 3) {
            const waterBtn = document.createElement("button");
            waterBtn.type = "button";
            waterBtn.className = "btn btn-small btn-secondary";
            waterBtn.textContent = "Water (" + WATER_COST_SEEDS + " Seeds)";
            waterBtn.addEventListener("click", function () {
              waterPot(pot.potIndex);
            });
            actionsDiv.appendChild(waterBtn);
          } else {
            const bookActionBtn = document.createElement("button");
            bookActionBtn.type = "button";
            if (pot.savedToBook) {
              bookActionBtn.className = "btn btn-small btn-secondary";
              bookActionBtn.textContent = "In Book ✓";
              bookActionBtn.addEventListener("click", openCollectionBookModal);
            } else {
              bookActionBtn.className = "btn btn-small btn-primary";
              bookActionBtn.textContent = "Add to Book";
              bookActionBtn.addEventListener("click", function () {
                openSaveFlowerModal(pot.potIndex);
              });
            }
            actionsDiv.appendChild(bookActionBtn);
          }

          const clearBtn = document.createElement("button");
          clearBtn.type = "button";
          clearBtn.className = "btn btn-small btn-outline";
          clearBtn.textContent = "Clear";
          clearBtn.addEventListener("click", function () {
            clearPot(pot.potIndex);
          });
          actionsDiv.appendChild(clearBtn);
        }

        card.appendChild(artFrame);
        card.appendChild(titleEl);
        card.appendChild(stageEl);
        card.appendChild(actionsDiv);
        potsGrid.appendChild(card);
      });
    }
  }

  function renderHabitsSection() {
    const totalHabits = appState.habits.length;
    const doneHabits = appState.habits.filter(function (h) {
      return h.doneToday;
    }).length;
    const percent = totalHabits === 0 ? 0 : Math.round((doneHabits / totalHabits) * 100);

    const progressTextEl = document.getElementById("habits-progress-text");
    const trackEl = document.getElementById("habits-progress-track");
    const fillEl = document.getElementById("habits-progress-fill");

    if (progressTextEl) {
      progressTextEl.textContent =
        percent + "% completed today (" + doneHabits + " of " + totalHabits + " habits)";
    }
    if (trackEl) trackEl.setAttribute("aria-valuenow", String(percent));
    if (fillEl) fillEl.style.width = percent + "%";

    const gridEl = document.getElementById("habits-grid");
    if (!gridEl) return;
    gridEl.innerHTML = "";

    if (appState.habits.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "empty-state";
      emptyBox.textContent = "No habits tracked yet. Add a daily habit above!";
      gridEl.appendChild(emptyBox);
      return;
    }

    appState.habits.forEach(function (habit) {
      const card = document.createElement("article");
      const colorClass = getItemColorClass(habit.color);
      card.className = "habit-card" + colorClass + (habit.doneToday ? " is-done" : "");

      const topRow = document.createElement("div");
      topRow.className = "habit-card-top";

      const leftDiv = document.createElement("div");
      leftDiv.className = "habit-left";

      const iconBox = document.createElement("div");
      iconBox.className = "habit-icon-box";
      if (habit.icon === "custom" && habit.customEmoji) {
        const emojiSpan = document.createElement("span");
        emojiSpan.className = "habit-emoji-display";
        emojiSpan.setAttribute("aria-hidden", "true");
        emojiSpan.textContent = habit.customEmoji;
        iconBox.appendChild(emojiSpan);
      } else {
        iconBox.innerHTML = getHabitIconSvg(habit.icon, 36);
      }

      const infoDiv = document.createElement("div");
      infoDiv.className = "habit-info";

      const nameEl = document.createElement("h3");
      nameEl.className = "habit-name";
      nameEl.textContent = habit.name;

      const metaEl = document.createElement("p");
      metaEl.className = "habit-meta tabular-num";
      const statusLabel = habit.doneToday ? "Done today" : "Not done yet";
      metaEl.textContent = statusLabel + " · Total days: " + habit.totalDays;

      infoDiv.appendChild(nameEl);
      infoDiv.appendChild(metaEl);

      leftDiv.appendChild(iconBox);
      leftDiv.appendChild(infoDiv);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "habit-actions";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = habit.doneToday
        ? "btn btn-small btn-primary"
        : "btn btn-small btn-secondary";
      toggleBtn.textContent = habit.doneToday ? "Done" : "Check Off";
      toggleBtn.addEventListener("click", function () {
        toggleHabit(habit.id);
      });

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-small btn-outline";
      editBtn.textContent = editingHabitId === habit.id ? "Close" : "Edit";
      editBtn.addEventListener("click", function () {
        editingHabitId = editingHabitId === habit.id ? null : habit.id;
        renderHabitsSection();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-small btn-danger";
      deleteBtn.textContent = "Remove";
      deleteBtn.addEventListener("click", function () {
        deleteHabit(habit.id);
      });

      actionsDiv.appendChild(toggleBtn);
      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      topRow.appendChild(leftDiv);
      topRow.appendChild(actionsDiv);
      card.appendChild(topRow);

      // Inline edit form for habit name & icon
      if (editingHabitId === habit.id) {
        const editPanel = document.createElement("form");
        editPanel.className = "inline-edit-panel";

        const nameField = document.createElement("div");
        nameField.className = "form-field form-field-grow";
        const nameLabel = document.createElement("label");
        nameLabel.textContent = "Habit Name";
        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.maxLength = 50;
        nameInput.value = habit.name;
        nameInput.required = true;
        nameField.appendChild(nameLabel);
        nameField.appendChild(nameInput);

        const iconField = document.createElement("div");
        iconField.className = "form-field";
        const iconLabel = document.createElement("label");
        iconLabel.textContent = "Icon";
        const iconSelect = document.createElement("select");
        [
          { value: "star", label: "Sparkle Star" },
          { value: "study", label: "Open Book" },
          { value: "water", label: "Water Drop" },
          { value: "read", label: "Book Stack" },
          { value: "exercise", label: "Pixel Heart" },
          { value: "flower", label: "Flower" }
        ].forEach(function (optInfo) {
          const opt = document.createElement("option");
          opt.value = optInfo.value;
          opt.textContent = optInfo.label;
          if ((habit.icon === "custom" ? "star" : habit.icon) === optInfo.value) opt.selected = true;
          iconSelect.appendChild(opt);
        });
        iconField.appendChild(iconLabel);
        iconField.appendChild(iconSelect);

        let editedColor = habit.color || "theme";
        const colorField = createInlineColorField(editedColor, function (newColor) {
          editedColor = newColor;
          card.className =
            "habit-card" + getItemColorClass(editedColor) + (habit.doneToday ? " is-done" : "");
        });

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn btn-small btn-primary";
        saveBtn.textContent = "Save";

        editPanel.appendChild(nameField);
        editPanel.appendChild(iconField);
        editPanel.appendChild(colorField);
        editPanel.appendChild(saveBtn);

        editPanel.addEventListener("submit", function (event) {
          event.preventDefault();
          const newName = nameInput.value.trim();
          if (!newName) {
            nameInput.focus();
            return;
          }
          updateHabitDetails(habit.id, newName, iconSelect.value, editedColor);
        });

        card.appendChild(editPanel);
      }

      gridEl.appendChild(card);
    });
  }

  function renderJournalSection() {
    const entries = Array.isArray(appState.journalEntries) ? appState.journalEntries : [];
    const summaryStat = document.getElementById("journal-summary-stat");
    const countLabel = document.getElementById("journal-count-label");

    if (summaryStat) {
      summaryStat.textContent = entries.length + (entries.length === 1 ? " Entry" : " Entries");
    }
    if (countLabel) {
      countLabel.textContent = entries.length + (entries.length === 1 ? " entry saved" : " entries saved");
    }

    const listEl = document.getElementById("journal-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    if (entries.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "empty-state";
      emptyBox.textContent = "Your journal is empty. Write your first reflection above!";
      listEl.appendChild(emptyBox);
      return;
    }

    const sortedEntries = entries.slice().sort(function (a, b) {
      const dateDiff = compareStringsDesc(a && a.date, b && b.date);
      if (dateDiff !== 0) return dateDiff;
      return compareStringsDesc(a && a.id, b && b.id);
    });

    sortedEntries.forEach(function (entry) {
      const card = document.createElement("article");
      const colorClass = getItemColorClass(entry.color);
      card.className = "journal-entry-card" + colorClass;

      const header = document.createElement("div");
      header.className = "journal-entry-header";

      const titleRow = document.createElement("div");
      titleRow.className = "journal-entry-title-row";

      const titleEl = document.createElement("h3");
      titleEl.className = "journal-entry-title";
      titleEl.textContent = entry.title || "Daily Reflection";

      const metaEl = document.createElement("p");
      metaEl.className = "journal-entry-meta";
      metaEl.textContent =
        formatShortDate(entry.date) + (entry.mood ? " · Mood: " + entry.mood : "");

      titleRow.appendChild(titleEl);
      titleRow.appendChild(metaEl);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "journal-entry-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-small btn-outline";
      editBtn.textContent = editingJournalId === entry.id ? "Close" : "Edit";
      editBtn.addEventListener("click", function () {
        editingJournalId = editingJournalId === entry.id ? null : entry.id;
        renderJournalSection();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-small btn-danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function () {
        deleteJournalEntry(entry.id);
      });

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      header.appendChild(titleRow);
      header.appendChild(actionsDiv);
      card.appendChild(header);

      const bodyEl = document.createElement("p");
      bodyEl.className = "journal-entry-body";
      bodyEl.textContent = entry.body;
      card.appendChild(bodyEl);

      // Inline edit form
      if (editingJournalId === entry.id) {
        const editPanel = document.createElement("form");
        editPanel.className = "inline-edit-panel";

        const titleField = document.createElement("div");
        titleField.className = "form-field form-field-grow";
        const titleLbl = document.createElement("label");
        titleLbl.textContent = "Title";
        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.maxLength = 80;
        titleInput.value = entry.title || "";
        titleInput.placeholder = "Daily Reflection";
        titleField.appendChild(titleLbl);
        titleField.appendChild(titleInput);

        const dateField = document.createElement("div");
        dateField.className = "form-field";
        const dateLbl = document.createElement("label");
        dateLbl.textContent = "Date";
        const dateInput = document.createElement("input");
        dateInput.type = "date";
        dateInput.value = entry.date || getTodayString();
        dateField.appendChild(dateLbl);
        dateField.appendChild(dateInput);

        const moodField = document.createElement("div");
        moodField.className = "form-field";
        const moodLbl = document.createElement("label");
        moodLbl.textContent = "Mood";
        const moodSelect = document.createElement("select");
        const presetMoods = ["☀️ Sunny", "🌸 Happy", "🌿 Calm", "✨ Focused", "🍵 Cozy", "🌙 Tired"];
        const isPreset = presetMoods.indexOf(entry.mood) !== -1;
        presetMoods.forEach(function (m) {
          const opt = document.createElement("option");
          opt.value = m;
          opt.textContent = m;
          if (entry.mood === m) opt.selected = true;
          moodSelect.appendChild(opt);
        });
        const customOpt = document.createElement("option");
        customOpt.value = "custom";
        customOpt.textContent = "Custom Emoji";
        if (!isPreset && entry.mood) customOpt.selected = true;
        moodSelect.appendChild(customOpt);
        moodField.appendChild(moodLbl);
        moodField.appendChild(moodSelect);

        const emojiField = document.createElement("div");
        emojiField.className = "form-field form-field-compact";
        emojiField.hidden = moodSelect.value !== "custom";
        const emojiLbl = document.createElement("label");
        emojiLbl.textContent = "Mood Emoji";
        const emojiInput = document.createElement("input");
        emojiInput.type = "text";
        emojiInput.className = "input-emoji";
        emojiInput.maxLength = 12;
        emojiInput.placeholder = "🌻";
        emojiInput.value = !isPreset ? (entry.mood || "") : "";
        emojiField.appendChild(emojiLbl);
        emojiField.appendChild(emojiInput);

        moodSelect.addEventListener("change", function () {
          const isCustom = moodSelect.value === "custom";
          emojiField.hidden = !isCustom;
          if (isCustom) emojiInput.focus();
        });

        let editedColor = entry.color || "theme";
        const colorField = createInlineColorField(editedColor, function (newColor) {
          editedColor = newColor;
          card.className = "journal-entry-card" + getItemColorClass(editedColor);
        });

        const bodyField = document.createElement("div");
        bodyField.className = "form-field journal-body-field";
        const bodyLbl = document.createElement("label");
        bodyLbl.textContent = "Journal Note";
        const bodyTextarea = document.createElement("textarea");
        bodyTextarea.rows = 3;
        bodyTextarea.maxLength = 1200;
        bodyTextarea.required = true;
        bodyTextarea.value = entry.body;
        bodyField.appendChild(bodyLbl);
        bodyField.appendChild(bodyTextarea);

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn btn-small btn-primary";
        saveBtn.textContent = "Save";

        editPanel.appendChild(titleField);
        editPanel.appendChild(dateField);
        editPanel.appendChild(moodField);
        editPanel.appendChild(emojiField);
        editPanel.appendChild(colorField);
        editPanel.appendChild(bodyField);
        editPanel.appendChild(saveBtn);

        editPanel.addEventListener("submit", function (event) {
          event.preventDefault();
          const newBody = bodyTextarea.value.trim();
          if (!newBody) {
            bodyTextarea.focus();
            return;
          }
          let chosenMood = moodSelect.value;
          if (chosenMood === "custom") {
            const customMoodEmoji = emojiInput.value.trim();
            if (!customMoodEmoji) {
              showMessage("Please enter a custom mood emoji before saving.", true);
              emojiInput.focus();
              return;
            }
            chosenMood = customMoodEmoji;
          }
          updateJournalDetails(
            entry.id,
            titleInput.value.trim(),
            dateInput.value || getTodayString(),
            chosenMood,
            newBody,
            editedColor
          );
        });

        card.appendChild(editPanel);
      }

      listEl.appendChild(card);
    });
  }

  function formatCurrency(amount, currencyOverride) {
    const symbol = currencyOverride || appState.expenseCurrency || "$";
    const num = Number(amount) || 0;
    const isYen = symbol === "¥";
    const formatted = isYen
      ? Math.round(num).toLocaleString("en-US")
      : num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return symbol + formatted;
  }

  function getExpenseCategoryEmoji(categoryId) {
    const match = EXPENSE_CATEGORIES.find(function (c) {
      return c.id === categoryId;
    });
    return match ? match.emoji : "📦";
  }

  function formatMonthLabel(monthKey) {
    if (!monthKey || !/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey)) {
      return "This Month";
    }
    const parts = monthKey.split("-");
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    return dt.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }

  function getMonthlyBudgetForMonth(monthKey) {
    const key = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey || "")
      ? monthKey
      : getTodayString().slice(0, 7);
    const budgets =
      appState.monthlyBudgets && typeof appState.monthlyBudgets === "object"
        ? appState.monthlyBudgets
        : {};
    if (Object.prototype.hasOwnProperty.call(budgets, key)) {
      return Math.max(0, Number(budgets[key]) || 0);
    }
    if (key === getTodayString().slice(0, 7)) {
      return Math.max(0, Number(appState.monthlyBudget) || 0);
    }
    return 0;
  }

  function getMonthlyExtraForMonth(monthKey) {
    const key = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey || "")
      ? monthKey
      : getTodayString().slice(0, 7);
    const extras =
      appState.monthlyExtras && typeof appState.monthlyExtras === "object"
        ? appState.monthlyExtras
        : {};
    if (Object.prototype.hasOwnProperty.call(extras, key)) {
      return Math.max(0, Number(extras[key]) || 0);
    }
    return 0;
  }

  function getExpenseTotals(targetMonthKey) {
    const today = getTodayString();
    const currentMonthPrefix = today.slice(0, 7);
    const activeMonthKey = /^\d{4}-(0[1-9]|1[0-2])$/.test(targetMonthKey || "")
      ? targetMonthKey
      : currentMonthPrefix;
    const expenses = Array.isArray(appState.expenses) ? appState.expenses : [];

    let todayTotal = 0;
    let monthTotal = 0;
    const categoryTotals = {};

    expenses.forEach(function (exp) {
      if (!exp || typeof exp !== "object") return;
      const amt = Number(exp.amount) || 0;
      const expDate = typeof exp.date === "string" ? exp.date : "";
      if (expDate === today) {
        todayTotal += amt;
      }
      if (expDate && expDate.slice(0, 7) === activeMonthKey) {
        monthTotal += amt;
        const cat = typeof exp.category === "string" && exp.category ? exp.category : "Other";
        categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
      }
    });

    const savingsHistory =
      appState.savingsGoal && Array.isArray(appState.savingsGoal.history)
        ? appState.savingsGoal.history
        : [];
    let rawMonthSaved = 0;
    savingsHistory.forEach(function (entry) {
      if (entry && typeof entry.date === "string" && entry.date.slice(0, 7) === activeMonthKey) {
        rawMonthSaved += Number(entry.amount) || 0;
      }
    });
    const monthSaved = Math.max(0, Math.round(rawMonthSaved * 100) / 100);
    const monthUsed = Math.round((monthTotal + monthSaved) * 100) / 100;

    const baseBudget = getMonthlyBudgetForMonth(activeMonthKey);
    const extraBudget = getMonthlyExtraForMonth(activeMonthKey);
    const budget = baseBudget + extraBudget;
    const remaining = Math.round((budget - monthUsed) * 100) / 100;
    const isOverBudget = budget > 0 && monthUsed > budget;
    const budgetPercent = budget > 0 ? Math.round((monthUsed / budget) * 100) : 0;

    return {
      monthKey: activeMonthKey,
      todayTotal: todayTotal,
      monthTotal: monthTotal,
      monthSaved: monthSaved,
      monthUsed: monthUsed,
      baseBudget: baseBudget,
      extraBudget: extraBudget,
      budget: budget,
      remaining: remaining,
      isOverBudget: isOverBudget,
      budgetPercent: budgetPercent,
      categoryTotals: categoryTotals
    };
  }

  function formatWholeCurrency(amount) {
    const symbol = appState.expenseCurrency || "$";
    const num = Math.round(Number(amount) || 0);
    return symbol + num.toLocaleString("en-US");
  }

  function renderSavingsGoalCard() {
    const goal = appState.savingsGoal || {
      name: "Savings Goal",
      target: 500,
      current: 0,
      history: []
    };

    const subtitleEl = document.getElementById("savings-goal-subtitle");
    const editBtn = document.getElementById("savings-edit-goal-btn");
    const editForm = document.getElementById("savings-goal-form");
    const nameInput = document.getElementById("savings-goal-name-input");
    const targetInput = document.getElementById("savings-goal-target-input");
    const jarArtEl = document.getElementById("savings-jar-art");
    const currentEl = document.getElementById("savings-current-total");
    const targetCaptionEl = document.getElementById("savings-target-caption");
    const seedRateHintEl = document.getElementById("savings-seed-rate-hint");
    const leftBadgeEl = document.getElementById("savings-left-badge");
    const trackEl = document.getElementById("savings-progress-track");
    const fillEl = document.getElementById("savings-progress-fill");
    const historyListEl = document.getElementById("savings-history-list");

    const target = Number(goal.target) > 0 ? Number(goal.target) : 500;
    const current = Math.max(0, Number(goal.current) || 0);
    const pct = Math.round((current / target) * 100);
    const remaining = Math.max(0, target - current);
    const isReached = current >= target;

    if (subtitleEl) {
      subtitleEl.textContent = goal.name || "Savings Goal";
    }
    if (editBtn) {
      editBtn.textContent = editingSavingsGoal ? "Close" : "Edit Goal";
    }
    if (editForm) {
      editForm.hidden = !editingSavingsGoal;
    }
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = goal.name || "";
    }
    if (targetInput && document.activeElement !== targetInput) {
      targetInput.value = String(target);
    }

    if (jarArtEl) {
      const visualFill = current <= 0 ? 0 : Math.max(6, Math.min(100, pct));
      jarArtEl.innerHTML = getSavingsJarSvg(visualFill, isReached, 68);
    }

    if (currentEl) {
      currentEl.textContent = formatCurrency(current);
    }
    if (targetCaptionEl) {
      targetCaptionEl.textContent = "of " + formatCurrency(target) + " goal · " + pct + "%";
    }
    if (seedRateHintEl) {
      const mod = current % SAVINGS_SEED_STEP;
      const toNextSeed = mod === 0 ? SAVINGS_SEED_STEP : SAVINGS_SEED_STEP - mod;
      const formattedRem = Number.isInteger(toNextSeed)
        ? formatWholeCurrency(toNextSeed)
        : formatCurrency(toNextSeed);
      seedRateHintEl.textContent =
        "+1 seed every " +
        formatWholeCurrency(SAVINGS_SEED_STEP) +
        " (+1 min · " +
        formattedRem +
        " to bonus)";
    }
    if (leftBadgeEl) {
      leftBadgeEl.textContent = isReached ? "Goal Reached!" : formatCurrency(remaining) + " to go";
      leftBadgeEl.classList.toggle("is-reached", isReached);
    }
    if (trackEl) {
      trackEl.setAttribute("aria-valuenow", String(Math.min(100, pct)));
    }
    if (fillEl) {
      fillEl.style.width = Math.min(100, pct) + "%";
    }

    if (historyListEl) {
      historyListEl.innerHTML = "";
      const history = Array.isArray(goal.history) ? goal.history : [];
      history.slice(0, 4).forEach(function (entry) {
        const li = document.createElement("li");
        li.className = "savings-history-item";

        const leftSpan = document.createElement("span");
        const noteText = entry.note || (entry.amount >= 0 ? "Added savings" : "Used savings");
        leftSpan.textContent = noteText + " ";
        const dateSpan = document.createElement("span");
        dateSpan.className = "savings-history-meta";
        dateSpan.textContent = "· " + formatShortDate(entry.date);
        leftSpan.appendChild(dateSpan);

        const rightSpan = document.createElement("span");
        rightSpan.className = "savings-history-right";

        const amtSpan = document.createElement("span");
        const isNegative = Number(entry.amount) < 0;
        amtSpan.className = (isNegative ? "savings-amount-neg" : "savings-amount-pos") + " tabular-num";
        amtSpan.textContent =
          (isNegative ? "-" : "+") + formatCurrency(Math.abs(Number(entry.amount) || 0));

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn btn-outline btn-tiny-icon";
        removeBtn.setAttribute("aria-label", "Remove savings entry");
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", function () {
          deleteSavingsEntry(entry.id);
        });

        rightSpan.appendChild(amtSpan);
        rightSpan.appendChild(removeBtn);

        li.appendChild(leftSpan);
        li.appendChild(rightSpan);
        historyListEl.appendChild(li);
      });
    }
  }

  function renderExpensesSection() {
    renderSavingsGoalCard();

    const currentMonthPrefix = getTodayString().slice(0, 7);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedBudgetMonth || "")) {
      selectedBudgetMonth = currentMonthPrefix;
    }

    const currencySelect = document.getElementById("expense-currency-select");
    if (currencySelect) {
      currencySelect.value = appState.expenseCurrency || "$";
    }

    const budgetMonthInput = document.getElementById("expense-budget-month");
    if (budgetMonthInput && document.activeElement !== budgetMonthInput) {
      budgetMonthInput.value = selectedBudgetMonth;
    }

    const totals = getExpenseTotals(selectedBudgetMonth);
    const monthLabel = formatMonthLabel(totals.monthKey);

    const budgetInput = document.getElementById("expense-budget-input");
    if (budgetInput && document.activeElement !== budgetInput) {
      budgetInput.value = totals.baseBudget > 0 ? String(totals.baseBudget) : "";
    }

    const budgetClearBtn = document.getElementById("expense-budget-clear-btn");
    if (budgetClearBtn) {
      budgetClearBtn.disabled = totals.baseBudget <= 0;
    }

    const extraLabelEl = document.getElementById("expense-extra-label");
    const extraBadgeEl = document.getElementById("expense-extra-amount-badge");
    const extraClearBtn = document.getElementById("expense-extra-clear-btn");
    if (extraLabelEl) {
      extraLabelEl.textContent = "Extra for " + monthLabel + ":";
    }
    if (extraBadgeEl) {
      extraBadgeEl.textContent = "+" + formatCurrency(totals.extraBudget);
    }
    if (extraClearBtn) {
      extraClearBtn.hidden = totals.extraBudget <= 0;
    }

    const todayEl = document.getElementById("expense-today-total");
    const monthLabelEl = document.getElementById("expense-month-label");
    const monthEl = document.getElementById("expense-month-total");
    const remainingEl = document.getElementById("expense-remaining-total");
    const remainingLabelEl = document.getElementById("expense-remaining-label");
    const remainingBox = document.getElementById("expense-remaining-box");
    const budgetCaptionEl = document.getElementById("expense-budget-caption");
    const budgetTrackEl = document.getElementById("expense-budget-track");
    const budgetFillEl = document.getElementById("expense-budget-fill");

    if (todayEl) todayEl.textContent = formatCurrency(totals.todayTotal);
    if (monthLabelEl) {
      monthLabelEl.textContent =
        totals.monthKey === currentMonthPrefix ? "This Month (" + monthLabel + ")" : monthLabel;
    }
    if (monthEl) monthEl.textContent = formatCurrency(totals.monthTotal);

    if (remainingEl && remainingLabelEl && remainingBox) {
      if (totals.budget <= 0) {
        remainingLabelEl.textContent = "Budget";
        remainingEl.textContent = "Off";
        remainingBox.classList.remove("is-over");
      } else if (totals.isOverBudget) {
        remainingLabelEl.textContent = "Over";
        remainingEl.textContent = "-" + formatCurrency(Math.abs(totals.remaining));
        remainingBox.classList.add("is-over");
      } else {
        remainingLabelEl.textContent = "Left";
        remainingEl.textContent = formatCurrency(totals.remaining);
        remainingBox.classList.remove("is-over");
      }
    }

    if (budgetCaptionEl) {
      if (totals.budget <= 0) {
        budgetCaptionEl.textContent =
          "Optional: set a monthly budget for " + monthLabel + " (currently off)";
      } else {
        const savedNote =
          totals.monthSaved > 0 ? " · incl. " + formatCurrency(totals.monthSaved) + " saved" : "";
        if (totals.extraBudget > 0) {
          budgetCaptionEl.textContent =
            totals.budgetPercent +
            "% of " +
            formatCurrency(totals.budget) +
            " used (" +
            formatCurrency(totals.baseBudget) +
            " + " +
            formatCurrency(totals.extraBudget) +
            " extra" +
            savedNote +
            " · " +
            monthLabel +
            ")";
        } else {
          budgetCaptionEl.textContent =
            totals.budgetPercent +
            "% of " +
            formatCurrency(totals.budget) +
            " monthly budget used (" +
            monthLabel +
            savedNote +
            ")";
        }
      }
    }

    if (budgetTrackEl) {
      budgetTrackEl.setAttribute("aria-valuenow", String(Math.min(100, totals.budgetPercent)));
    }
    if (budgetFillEl) {
      budgetFillEl.style.width = (totals.budget > 0 ? Math.min(100, totals.budgetPercent) : 0) + "%";
      budgetFillEl.classList.toggle("progress-fill-over", totals.isOverBudget);
    }

    // Category breakdown chips for selected month
    const breakdownEl = document.getElementById("expense-category-breakdown");
    if (breakdownEl) {
      breakdownEl.innerHTML = "";
      const activeCats = Object.keys(totals.categoryTotals).sort(function (a, b) {
        return totals.categoryTotals[b] - totals.categoryTotals[a];
      });
      if (activeCats.length === 0) {
        const hint = document.createElement("span");
        hint.className = "muted-text";
        hint.textContent =
          "Category totals for " + monthLabel + " will appear here as you log expenses.";
        breakdownEl.appendChild(hint);
      } else {
        activeCats.forEach(function (cat) {
          const chip = document.createElement("span");
          chip.className = "expense-breakdown-chip";
          chip.textContent =
            getExpenseCategoryEmoji(cat) + " " + cat + ": " + formatCurrency(totals.categoryTotals[cat]);
          breakdownEl.appendChild(chip);
        });
      }
    }

    // Filter controls state
    const filterBtns = document.querySelectorAll("[data-expense-filter]");
    filterBtns.forEach(function (btn) {
      const isActive = btn.getAttribute("data-expense-filter") === (appState.expenseFilter || "all");
      btn.classList.toggle("active", isActive);
    });

    const catFilterSelect = document.getElementById("expense-category-filter");
    if (catFilterSelect) {
      catFilterSelect.value = appState.expenseCategoryFilter || "all";
    }

    const today = getTodayString();
    const monthPrefix = today.slice(0, 7);
    const expenses = Array.isArray(appState.expenses) ? appState.expenses : [];
    const timeFilter = appState.expenseFilter || "all";
    const catFilter = appState.expenseCategoryFilter || "all";

    const filteredExpenses = expenses
      .filter(function (exp) {
        if (!exp || typeof exp !== "object") return false;
        const expDate = typeof exp.date === "string" ? exp.date : "";
        if (timeFilter === "today" && expDate !== today) return false;
        if (timeFilter === "month" && (!expDate || expDate.slice(0, 7) !== monthPrefix)) return false;
        if (catFilter !== "all" && exp.category !== catFilter) return false;
        return true;
      })
      .sort(function (a, b) {
        const dateDiff = compareStringsDesc(a && a.date, b && b.date);
        if (dateDiff !== 0) return dateDiff;
        return compareStringsDesc(a && a.id, b && b.id);
      });

    // Group expenses by day
    const dayGroupsMap = {};
    filteredExpenses.forEach(function (exp) {
      const dayKey = typeof exp.date === "string" && exp.date ? exp.date : today;
      if (!dayGroupsMap[dayKey]) {
        dayGroupsMap[dayKey] = {
          date: dayKey,
          total: 0,
          items: []
        };
      }
      dayGroupsMap[dayKey].items.push(exp);
      dayGroupsMap[dayKey].total += Number(exp.amount) || 0;
    });

    const dayGroups = Object.keys(dayGroupsMap)
      .sort(function (a, b) {
        return compareStringsDesc(a, b);
      })
      .map(function (key) {
        return dayGroupsMap[key];
      });

    const filteredSum = filteredExpenses.reduce(function (sum, exp) {
      return sum + (Number(exp.amount) || 0);
    }, 0);

    const countLabel = document.getElementById("expense-count-label");
    if (countLabel) {
      countLabel.textContent =
        dayGroups.length +
        (dayGroups.length === 1 ? " day" : " days") +
        " · " +
        filteredExpenses.length +
        (filteredExpenses.length === 1 ? " item" : " items") +
        " · " +
        formatCurrency(filteredSum);
    }

    const listEl = document.getElementById("expense-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    if (dayGroups.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "empty-state";
      emptyBox.textContent = "No expenses match this view yet. Log an everyday expense above!";
      listEl.appendChild(emptyBox);
      return;
    }

    dayGroups.forEach(function (group) {
      const isCollapsed = Boolean(collapsedExpenseDays[group.date]);
      const dayCard = document.createElement("section");
      dayCard.className = "expense-day-card" + (isCollapsed ? " is-collapsed" : "");

      const headerBtn = document.createElement("button");
      headerBtn.type = "button";
      headerBtn.className = "expense-day-header";
      headerBtn.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
      headerBtn.addEventListener("click", function () {
        collapsedExpenseDays[group.date] = !collapsedExpenseDays[group.date];
        renderExpensesSection();
      });

      const headerLeft = document.createElement("div");
      headerLeft.className = "expense-day-header-left";

      const dayTitle = document.createElement("span");
      dayTitle.className = "expense-day-title";
      dayTitle.textContent = formatExpenseDayHeading(group.date);

      const dayCount = document.createElement("span");
      dayCount.className = "expense-day-count";
      dayCount.textContent =
        "(" + group.items.length + (group.items.length === 1 ? " item)" : " items)");

      headerLeft.appendChild(dayTitle);
      headerLeft.appendChild(dayCount);

      const headerRight = document.createElement("div");
      headerRight.className = "expense-day-header-right";

      const dayTotalBadge = document.createElement("span");
      dayTotalBadge.className = "expense-day-total-badge tabular-num";
      dayTotalBadge.textContent = formatCurrency(group.total) + " spent";

      const chevron = document.createElement("span");
      chevron.className = "expense-day-chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = isCollapsed ? "▸" : "▾";

      headerRight.appendChild(dayTotalBadge);
      headerRight.appendChild(chevron);

      headerBtn.appendChild(headerLeft);
      headerBtn.appendChild(headerRight);
      dayCard.appendChild(headerBtn);

      const itemsUl = document.createElement("ul");
      itemsUl.className = "expense-day-items";
      itemsUl.hidden = isCollapsed;

      group.items.forEach(function (exp) {
        const li = document.createElement("li");
        li.className = "expense-compact-row";

        const mainRow = document.createElement("div");
        mainRow.className = "expense-compact-main-row";

        const leftDiv = document.createElement("div");
        leftDiv.className = "expense-compact-left";

        const emojiSpan = document.createElement("span");
        emojiSpan.className = "expense-compact-emoji";
        emojiSpan.setAttribute("aria-hidden", "true");
        emojiSpan.textContent = getExpenseCategoryEmoji(exp.category);

        const titleSpan = document.createElement("span");
        titleSpan.className = "expense-compact-title";
        titleSpan.textContent = exp.title;

        const catSpan = document.createElement("span");
        catSpan.className = "expense-compact-cat";
        catSpan.textContent = "· " + (exp.category || "Other");

        leftDiv.appendChild(emojiSpan);
        leftDiv.appendChild(titleSpan);
        leftDiv.appendChild(catSpan);

        const rightDiv = document.createElement("div");
        rightDiv.className = "expense-compact-right";

        const amountSpan = document.createElement("span");
        amountSpan.className = "expense-amount-text tabular-num";
        amountSpan.textContent = formatCurrency(exp.amount);

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-outline expense-compact-btn";
        editBtn.textContent = editingExpenseId === exp.id ? "Close" : "Edit";
        editBtn.addEventListener("click", function () {
          editingExpenseId = editingExpenseId === exp.id ? null : exp.id;
          renderExpensesSection();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn btn-danger expense-compact-btn";
        deleteBtn.setAttribute("aria-label", "Delete " + exp.title);
        deleteBtn.textContent = "×";
        deleteBtn.addEventListener("click", function () {
          deleteExpense(exp.id);
        });

        rightDiv.appendChild(amountSpan);
        rightDiv.appendChild(editBtn);
        rightDiv.appendChild(deleteBtn);

        mainRow.appendChild(leftDiv);
        mainRow.appendChild(rightDiv);
        li.appendChild(mainRow);

        // Compact inline edit panel
        if (editingExpenseId === exp.id) {
          const editPanel = document.createElement("form");
          editPanel.className = "inline-edit-panel";

          const titleField = document.createElement("div");
          titleField.className = "form-field form-field-grow";
          const titleLbl = document.createElement("label");
          titleLbl.textContent = "Item";
          const titleInput = document.createElement("input");
          titleInput.type = "text";
          titleInput.maxLength = 80;
          titleInput.value = exp.title;
          titleInput.required = true;
          titleField.appendChild(titleLbl);
          titleField.appendChild(titleInput);

          const amountField = document.createElement("div");
          amountField.className = "form-field form-field-compact";
          const amountLbl = document.createElement("label");
          amountLbl.textContent = "Amount";
          const amountInput = document.createElement("input");
          amountInput.type = "number";
          amountInput.className = "input-amount";
          amountInput.min = "0.01";
          amountInput.step = "0.01";
          amountInput.value = String(exp.amount);
          amountInput.required = true;
          amountField.appendChild(amountLbl);
          amountField.appendChild(amountInput);

          const catField = document.createElement("div");
          catField.className = "form-field";
          const catLbl = document.createElement("label");
          catLbl.textContent = "Category";
          const catSelect = document.createElement("select");
          EXPENSE_CATEGORIES.forEach(function (c) {
            const opt = document.createElement("option");
            opt.value = c.id;
            opt.textContent = c.emoji + " " + c.id;
            if (exp.category === c.id) opt.selected = true;
            catSelect.appendChild(opt);
          });
          catField.appendChild(catLbl);
          catField.appendChild(catSelect);

          const dateField = document.createElement("div");
          dateField.className = "form-field";
          const dateLbl = document.createElement("label");
          dateLbl.textContent = "Date";
          const dateInput = document.createElement("input");
          dateInput.type = "date";
          dateInput.value = exp.date || getTodayString();
          dateField.appendChild(dateLbl);
          dateField.appendChild(dateInput);

          const saveBtn = document.createElement("button");
          saveBtn.type = "submit";
          saveBtn.className = "btn btn-small btn-primary";
          saveBtn.textContent = "Save";

          editPanel.appendChild(titleField);
          editPanel.appendChild(amountField);
          editPanel.appendChild(catField);
          editPanel.appendChild(dateField);
          editPanel.appendChild(saveBtn);

          editPanel.addEventListener("submit", function (event) {
            event.preventDefault();
            const newTitle = titleInput.value.trim();
            const newAmount = parseFloat(amountInput.value);
            if (!newTitle) {
              titleInput.focus();
              return;
            }
            if (!Number.isFinite(newAmount) || newAmount <= 0 || newAmount > 1000000000) {
              amountInput.focus();
              return;
            }
            updateExpenseDetails(
              exp.id,
              newTitle,
              newAmount,
              catSelect.value,
              dateInput.value || getTodayString()
            );
          });

          li.appendChild(editPanel);
        }

        itemsUl.appendChild(li);
      });

      dayCard.appendChild(itemsUl);
      listEl.appendChild(dayCard);
    });
  }

  function renderAll() {
    applyPageTheme();
    renderHeader();
    renderHomeSection();
    renderPlannerSection();
    renderGardenSection();
    renderHabitsSection();
    renderJournalSection();
    renderExpensesSection();
    renderAuthUi();
    renderProfileUi();
    const bookModal = document.getElementById("collection-book-modal");
    if (bookModal && !bookModal.hidden) {
      renderCollectionBookModal();
    }
  }

  // --------------------------------------------------------------------------
  // 8. Interactive Actions: Tasks, Garden, Habits
  // --------------------------------------------------------------------------
  function addTask(title, category, dueDate, color, customEmoji) {
    const newTask = {
      id: makeUniqueId("task"),
      title: String(title || "").trim().slice(0, 120),
      category: String(category || "Study").slice(0, 32),
      dueDate: sanitizeIsoDate(dueDate, getTodayString()),
      color: color || "theme",
      customEmoji: String(customEmoji || "").slice(0, 16),
      completed: false,
      rewarded: false
    };

    if (!Array.isArray(appState.tasks)) {
      appState.tasks = [];
    }
    appState.tasks.unshift(newTask);
    if (appState.tasks.length > 300) {
      appState.tasks = appState.tasks.slice(0, 300);
    }
    if (appState.taskFilter === "completed") {
      appState.taskFilter = "all";
    }
    saveState();
    renderAll();
    showMessage('Added task "' + newTask.title + '".', false);
    return true;
  }

  function updateTaskDetails(taskId, title, category, dueDate, customEmoji, color) {
    const task = appState.tasks.find(function (t) {
      return t.id === taskId;
    });
    if (!task) return;

    task.title = String(title || "").trim().slice(0, 120) || task.title;
    task.category = String(category || "Personal").slice(0, 32);
    task.dueDate = sanitizeIsoDate(dueDate, getTodayString());
    task.customEmoji = String(customEmoji || "").slice(0, 16);
    task.color = color || "theme";
    editingTaskId = null;

    saveState();
    renderAll();
    showMessage('Updated task "' + task.title + '".', false);
  }

  function toggleTaskComplete(taskId) {
    const task = appState.tasks.find(function (t) {
      return t.id === taskId;
    });
    if (!task) return;

    task.completed = !task.completed;

    // Award 5 seeds only the very first time this task is completed
    const isFirstTimeComplete = task.completed && !task.rewarded;
    if (isFirstTimeComplete) {
      task.rewarded = true;
      appState.seeds = Math.min(1000000, Math.max(0, (Number(appState.seeds) || 0) + TASK_REWARD_SEEDS));
      if (!appState.stats) appState.stats = { seedsPlanted: 0, flowersBloomed: 0, plantsWatered: 0, tasksCompleted: 0, flowerCounts: {} };
      appState.stats.tasksCompleted = Math.min(1000000, (Number(appState.stats.tasksCompleted) || 0) + 1);
      showMessage(
        'Completed "' + task.title + '"! Earned +' + TASK_REWARD_SEEDS + " seeds.",
        false
      );
      triggerPetalConfetti(28);
    } else if (task.completed) {
      showMessage('Marked "' + task.title + '" completed (seeds already awarded).', false);
      triggerPetalConfetti(24);
    } else {
      showMessage('Marked "' + task.title + '" as pending.', false);
    }

    saveState();
    renderAll();
    if (isFirstTimeComplete) {
      announceNewAchievements();
    }
  }

  function deleteTask(taskId) {
    const index = appState.tasks.findIndex(function (t) {
      return t.id === taskId;
    });
    if (index === -1) return;

    const removed = appState.tasks.splice(index, 1)[0];
    if (editingTaskId === taskId) {
      editingTaskId = null;
    }
    saveState();
    renderAll();
    showMessage('Deleted task "' + removed.title + '".', false);
  }

  function plantFlowerInPot(potIndex) {
    const pot = appState.gardenPots[potIndex];
    if (!pot || pot.flowerId !== null) return;

    const flower =
      FLOWER_CATALOG.find(function (f) {
        return f.id === appState.selectedFlowerId;
      }) || FLOWER_CATALOG[0];

    const currentSeeds = Math.max(0, Number(appState.seeds) || 0);
    if (currentSeeds < flower.cost) {
      const needed = flower.cost - currentSeeds;
      showMessage(
        "Need " + needed + " more seed(s) to plant " + flower.name + ". Complete tasks in Planner!",
        true
      );
      return;
    }

    appState.seeds = currentSeeds - flower.cost;
    pot.flowerId = flower.id;
    pot.stage = 1; // Sprout
    pot.savedToBook = false;

    if (!appState.stats) appState.stats = { seedsPlanted: 0, flowersBloomed: 0, plantsWatered: 0, tasksCompleted: 0, flowerCounts: {} };
    appState.stats.seedsPlanted = Math.min(1000000, (Number(appState.stats.seedsPlanted) || 0) + 1);

    saveState();
    renderAll();
    showMessage("Planted " + flower.name + " in Pot #" + (potIndex + 1) + "! (-" + flower.cost + " seeds)", false);
    announceNewAchievements();
  }

  function waterPot(potIndex) {
    const pot = appState.gardenPots[potIndex];
    if (!pot || !pot.flowerId || pot.stage >= 3) return;

    const currentSeeds = Math.max(0, Number(appState.seeds) || 0);
    if (currentSeeds < WATER_COST_SEEDS) {
      showMessage(
        "You need " + WATER_COST_SEEDS + " seeds to water a plant. Complete a task to earn +5 seeds!",
        true
      );
      return;
    }

    const flower =
      FLOWER_CATALOG.find(function (f) {
        return f.id === pot.flowerId;
      }) || FLOWER_CATALOG[0];

    appState.seeds = currentSeeds - WATER_COST_SEEDS;
    pot.stage += 1;

    if (!appState.stats) appState.stats = { seedsPlanted: 0, flowersBloomed: 0, plantsWatered: 0, tasksCompleted: 0, flowerCounts: {} };
    appState.stats.plantsWatered = Math.min(1000000, (Number(appState.stats.plantsWatered) || 0) + 1);
    if (pot.stage === 3) {
      appState.stats.flowersBloomed = Math.min(1000000, (Number(appState.stats.flowersBloomed) || 0) + 1);
      if (!appState.stats.flowerCounts || typeof appState.stats.flowerCounts !== "object") {
        appState.stats.flowerCounts = {};
      }
      appState.stats.flowerCounts[pot.flowerId] = Math.min(
        1000000,
        (Number(appState.stats.flowerCounts[pot.flowerId]) || 0) + 1
      );
    }

    saveState();
    renderAll();

    if (pot.stage === 3) {
      showMessage(
        flower.name + " reached Full Bloom in Pot #" + (potIndex + 1) + "! Add it to your Collection Book.",
        false
      );
      announceNewAchievements();
    } else {
      showMessage("Watered " + flower.name + "! It grew to Stage " + pot.stage + "/3.", false);
    }
  }

  function clearPot(potIndex) {
    const pot = appState.gardenPots[potIndex];
    if (!pot) return;

    pot.flowerId = null;
    pot.stage = 0;
    pot.savedToBook = false;

    saveState();
    renderAll();
    showMessage("Cleared Pot #" + (potIndex + 1) + " for a new seed.", false);
  }

  function setPotColor(potIndex, potColorId) {
    const pot = appState.gardenPots[potIndex];
    if (!pot) return;

    pot.potColor = potColorId;
    saveState();
    renderGardenSection();
  }

  function buyNewPot(potStyleId, potColorId) {
    const potItem =
      POT_SHOP_CATALOG.find(function (p) {
        return p.id === potStyleId;
      }) || POT_SHOP_CATALOG[0];

    const currentSeeds = Math.max(0, Number(appState.seeds) || 0);
    if (currentSeeds < potItem.cost) {
      const needed = potItem.cost - currentSeeds;
      showMessage(
        "Need " + needed + " more seed(s) to buy a " + potItem.name + ".",
        true
      );
      return;
    }

    if (appState.gardenPots.length >= 60) {
      showMessage("Your garden shelf is full at 60 pots!", true);
      return;
    }

    const chosenColor = potColorId || appState.selectedPotColor || "terracotta";
    const colorMeta = POT_COLORS.find(function (c) {
      return c.id === chosenColor;
    });
    const colorLabel = colorMeta ? colorMeta.label + " " : "";

    appState.seeds = currentSeeds - potItem.cost;
    appState.gardenPots.push({
      potIndex: appState.gardenPots.length,
      flowerId: null,
      stage: 0,
      potColor: chosenColor,
      potStyle: potItem.id
    });

    saveState();
    renderAll();
    triggerPetalConfetti(20);
    showMessage(
      "Bought a new " + colorLabel + potItem.name + " (-" + potItem.cost + " seeds)!",
      false
    );
  }

  function toggleHabit(habitId) {
    const habit = appState.habits.find(function (h) {
      return h.id === habitId;
    });
    if (!habit) return;

    const prevDays = Number(habit.totalDays) || 0;
    habit.doneToday = !habit.doneToday;
    if (habit.doneToday) {
      habit.totalDays = Math.min(100000, prevDays + 1);
      const allHabitsDone =
        appState.habits.length > 0 &&
        appState.habits.every(function (h) {
          return h.doneToday;
        });

      if (allHabitsDone) {
        showMessage("Amazing! All daily habits completed for today!", false);
        triggerPetalConfetti(42);
      } else {
        showMessage('Checked off "' + habit.name + '" for today!', false);
        triggerPetalConfetti(22);
      }
    } else {
      habit.totalDays = Math.max(0, prevDays - 1);
      showMessage('Unchecked "' + habit.name + '".', false);
    }

    saveState();
    renderAll();
    if (habit.doneToday) {
      announceNewAchievements();
    }
  }

  function addHabit(name, icon, color, customEmoji) {
    if (!Array.isArray(appState.habits)) {
      appState.habits = [];
    }
    if (appState.habits.length >= 100) {
      showMessage("Habit limit (100) reached. Remove one before adding another.", true);
      return false;
    }
    const cleanName = String(name || "").trim().slice(0, 80);
    const newHabit = {
      id: makeUniqueId("habit"),
      name: cleanName,
      icon: icon || "star",
      customEmoji: String(customEmoji || "").slice(0, 16),
      color: color || "theme",
      doneToday: false,
      totalDays: 0
    };

    appState.habits.push(newHabit);
    saveState();
    renderAll();
    showMessage('Added habit "' + cleanName + '".', false);
    return true;
  }

  function updateHabitDetails(habitId, name, icon, color) {
    const habit = appState.habits.find(function (h) {
      return h.id === habitId;
    });
    if (!habit) return;

    habit.name = String(name || "").trim().slice(0, 80) || habit.name;
    habit.icon = icon;
    habit.customEmoji = "";
    habit.color = color || "theme";
    editingHabitId = null;

    saveState();
    renderAll();
    showMessage('Updated habit "' + habit.name + '".', false);
  }

  function deleteHabit(habitId) {
    const index = appState.habits.findIndex(function (h) {
      return h.id === habitId;
    });
    if (index === -1) return;

    const removed = appState.habits.splice(index, 1)[0];
    if (editingHabitId === habitId) {
      editingHabitId = null;
    }
    saveState();
    renderAll();
    showMessage('Removed habit "' + removed.name + '".', false);
  }

  function resetTodayHabits() {
    appState.habits.forEach(function (habit) {
      habit.doneToday = false;
    });
    appState.lastHabitDate = getTodayString();
    saveState();
    renderAll();
    showMessage("Reset today's habit checkboxes for a fresh start.", false);
  }

  function addJournalEntry(title, date, mood, color, body) {
    const cleanDate = sanitizeIsoDate(date, getTodayString());
    const newEntry = {
      id: makeUniqueId("journal"),
      title: String(title || "").trim().slice(0, 120),
      date: cleanDate,
      mood: String(mood || "☀️ Sunny").slice(0, 32),
      color: color || "theme",
      body: String(body || "").trim().slice(0, 2000)
    };

    if (!Array.isArray(appState.journalEntries)) {
      appState.journalEntries = [];
    }
    appState.journalEntries.unshift(newEntry);
    if (appState.journalEntries.length > 300) {
      appState.journalEntries = appState.journalEntries.slice(0, 300);
    }
    appState.seeds = Math.min(1000000, Math.max(0, (Number(appState.seeds) || 0) + JOURNAL_REWARD_SEEDS));
    saveState();
    renderAll();
    triggerPetalConfetti(22);
    showMessage(
      "Saved journal entry for " +
        formatShortDate(newEntry.date) +
        "! Earned +" +
        JOURNAL_REWARD_SEEDS +
        " seeds.",
      false
    );
    announceNewAchievements();
    return true;
  }

  function updateJournalDetails(entryId, title, date, mood, body, color) {
    const entry = appState.journalEntries.find(function (e) {
      return e.id === entryId;
    });
    if (!entry) return;

    entry.title = String(title || "").trim().slice(0, 120);
    entry.date = sanitizeIsoDate(date, getTodayString());
    entry.mood = String(mood || "☀️ Sunny").slice(0, 32);
    entry.body = String(body || "").trim().slice(0, 2000);
    entry.color = color || "theme";
    editingJournalId = null;

    saveState();
    renderAll();
    showMessage("Updated journal entry.", false);
  }

  function deleteJournalEntry(entryId) {
    const index = appState.journalEntries.findIndex(function (e) {
      return e.id === entryId;
    });
    if (index === -1) return;

    appState.journalEntries.splice(index, 1);
    if (editingJournalId === entryId) {
      editingJournalId = null;
    }
    saveState();
    renderAll();
    showMessage("Deleted journal entry.", false);
  }

  function addReminder(title, date, category, emoji, color) {
    if (!Array.isArray(appState.reminders)) {
      appState.reminders = [];
    }
    if (appState.reminders.length >= 300) {
      showMessage("Reminder limit (300) reached. Remove an older date to add a new one.", true);
      return false;
    }
    const cleanDate = sanitizeIsoDate(date, getTodayString());
    const cleanTitle = String(title || "").trim().slice(0, 100);
    const isSpecial =
      category === "Special Date" || category === "Birthday" || category === "Anniversary";
    const newReminder = {
      id: makeUniqueId("rem"),
      title: cleanTitle,
      date: cleanDate,
      category: String(category || "Reminder").slice(0, 32),
      emoji: String(emoji || "").slice(0, 16),
      color: color || "theme",
      isSpecial: isSpecial
    };

    appState.reminders.push(newReminder);
    selectedCalendarDate = newReminder.date;
    const parts = newReminder.date.split("-");
    if (parts.length === 3) {
      const yr = Number(parts[0]);
      const mo = Number(parts[1]) - 1;
      if (Number.isFinite(yr) && Number.isFinite(mo) && mo >= 0 && mo <= 11) {
        calendarViewYear = yr;
        calendarViewMonth = mo;
      }
    }

    saveState();
    renderCalendarWidget();
    showMessage(
      (isSpecial ? 'Saved special date "' : 'Added reminder "') +
        cleanTitle +
        '" for ' +
        formatShortDate(newReminder.date) +
        ".",
      false
    );
    return true;
  }

  function updateReminderDetails(reminderId, title, date, category, emoji, color) {
    const rem = appState.reminders.find(function (r) {
      return r.id === reminderId;
    });
    if (!rem) return;

    const cleanDate = sanitizeIsoDate(date, getTodayString());
    rem.title = String(title || "").trim().slice(0, 100) || rem.title;
    rem.date = cleanDate;
    rem.category = String(category || "Reminder").slice(0, 32);
    rem.emoji = String(emoji || "").slice(0, 16);
    rem.color = color || "theme";
    rem.isSpecial =
      category === "Special Date" || category === "Birthday" || category === "Anniversary";
    editingReminderId = null;
    selectedCalendarDate = cleanDate;

    saveState();
    renderCalendarWidget();
    showMessage('Updated reminder "' + rem.title + '".', false);
  }

  function deleteReminder(reminderId) {
    const index = appState.reminders.findIndex(function (r) {
      return r.id === reminderId;
    });
    if (index === -1) return;

    const removed = appState.reminders.splice(index, 1)[0];
    if (editingReminderId === reminderId) {
      editingReminderId = null;
    }
    saveState();
    renderCalendarWidget();
    showMessage('Removed reminder "' + removed.title + '".', false);
  }

  function addExpense(title, amount, category, date) {
    const targetDate = sanitizeIsoDate(date, getTodayString());
    const cleanAmount = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || cleanAmount > 1000000000) {
      showMessage("Please enter a valid expense amount greater than 0.", true);
      return false;
    }

    const cleanTitle = String(title || "").trim().slice(0, 120);
    const newExpense = {
      id: makeUniqueId("exp"),
      title: cleanTitle,
      amount: cleanAmount,
      category: String(category || "Other").slice(0, 32),
      date: targetDate,
      color: "butter"
    };

    if (!Array.isArray(appState.expenses)) {
      appState.expenses = [];
    }
    appState.expenses.unshift(newExpense);
    if (appState.expenses.length > 500) {
      appState.expenses = appState.expenses.slice(0, 500);
    }
    collapsedExpenseDays[targetDate] = false;

    const today = getTodayString();
    if (appState.expenseFilter === "today" && targetDate !== today) {
      appState.expenseFilter = "all";
    } else if (
      appState.expenseFilter === "month" &&
      targetDate.slice(0, 7) !== today.slice(0, 7)
    ) {
      appState.expenseFilter = "all";
    }
    if (
      appState.expenseCategoryFilter &&
      appState.expenseCategoryFilter !== "all" &&
      appState.expenseCategoryFilter !== newExpense.category
    ) {
      appState.expenseCategoryFilter = "all";
    }

    saveState();
    renderAll();
    showMessage('Logged "' + cleanTitle + '" (' + formatCurrency(newExpense.amount) + ").", false);
    return true;
  }

  function updateExpenseDetails(expenseId, title, amount, category, date) {
    const exp = appState.expenses.find(function (e) {
      return e.id === expenseId;
    });
    if (!exp) return;

    const cleanAmount = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || cleanAmount > 1000000000) {
      showMessage("Please enter a valid expense amount greater than 0.", true);
      return;
    }

    exp.title = String(title || "").trim().slice(0, 120) || exp.title;
    exp.amount = cleanAmount;
    exp.category = String(category || "Other").slice(0, 32);
    exp.date = sanitizeIsoDate(date, getTodayString());
    editingExpenseId = null;

    saveState();
    renderAll();
    showMessage('Updated expense "' + exp.title + '".', false);
  }

  function deleteExpense(expenseId) {
    const index = appState.expenses.findIndex(function (e) {
      return e.id === expenseId;
    });
    if (index === -1) return;

    const removed = appState.expenses.splice(index, 1)[0];
    if (editingExpenseId === expenseId) {
      editingExpenseId = null;
    }
    saveState();
    renderAll();
    showMessage('Removed expense "' + removed.title + '".', false);
  }

  function updateSavingsGoal(name, target) {
    const cleanTarget = Math.min(1000000000, Math.max(1, Math.round(Number(target) * 100) / 100 || 500));
    const cleanName = String(name || "").trim().slice(0, 80) || "Savings Goal";
    if (!appState.savingsGoal) {
      appState.savingsGoal = { name: cleanName, target: cleanTarget, current: 0, history: [] };
    } else {
      appState.savingsGoal.name = cleanName;
      appState.savingsGoal.target = cleanTarget;
    }
    editingSavingsGoal = false;
    saveState();
    renderAll();
    showMessage('Updated savings goal "' + cleanName + '" (' + formatCurrency(cleanTarget) + ").", false);
  }

  function addSavingsTransaction(amount, note, isWithdraw) {
    if (!appState.savingsGoal) {
      appState.savingsGoal = { name: "Savings Goal", target: 500, current: 0, history: [] };
    }
    const cleanAmt = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(cleanAmt) || cleanAmt <= 0 || cleanAmt > 1000000000) {
      showMessage("Please enter a valid savings amount greater than 0.", true);
      return false;
    }
    const prevCurrent = Math.max(0, Number(appState.savingsGoal.current) || 0);
    const delta = isWithdraw ? -Math.min(cleanAmt, prevCurrent) : cleanAmt;

    if (isWithdraw && prevCurrent <= 0) {
      showMessage("Your savings balance is already " + formatCurrency(0) + ".", true);
      return false;
    }

    appState.savingsGoal.current = Math.min(
      1000000000,
      Math.max(0, Math.round((prevCurrent + delta) * 100) / 100)
    );
    if (!Array.isArray(appState.savingsGoal.history)) {
      appState.savingsGoal.history = [];
    }
    appState.savingsGoal.history.unshift({
      id: makeUniqueId("sav"),
      amount: delta,
      note: String(note || "").trim().slice(0, 80) || (isWithdraw ? "Withdrew savings" : "Saved toward goal"),
      date: getTodayString()
    });
    if (appState.savingsGoal.history.length > 200) {
      appState.savingsGoal.history = appState.savingsGoal.history.slice(0, 200);
    }

    const target = Number(appState.savingsGoal.target) || 500;
    const justReached = !isWithdraw && prevCurrent < target && appState.savingsGoal.current >= target;

    let earnedSeeds = 0;
    if (!isWithdraw) {
      const prevSteps = Math.floor(prevCurrent / SAVINGS_SEED_STEP);
      const newSteps = Math.floor(appState.savingsGoal.current / SAVINGS_SEED_STEP);
      const stepSeeds = Math.max(0, newSteps - prevSteps);
      earnedSeeds = cleanAmt >= 1 ? Math.max(1, stepSeeds) : stepSeeds;
      appState.seeds = Math.min(1000000, Math.max(0, (Number(appState.seeds) || 0) + earnedSeeds));
    }

    saveState();
    renderAll();

    if (justReached) {
      triggerPetalConfetti(36);
      showMessage(
        'Congratulations! Reached "' +
          appState.savingsGoal.name +
          '" goal' +
          (earnedSeeds > 0
            ? " and earned +" + earnedSeeds + (earnedSeeds === 1 ? " seed!" : " seeds!")
            : "!"),
        false
      );
    } else if (isWithdraw) {
      showMessage("Used " + formatCurrency(Math.abs(delta)) + " from your savings jar.", false);
    } else if (earnedSeeds > 0) {
      triggerPetalConfetti(20);
      showMessage(
        "Added " +
          formatCurrency(cleanAmt) +
          " to your savings jar! Earned +" +
          earnedSeeds +
          (earnedSeeds === 1 ? " seed." : " seeds."),
        false
      );
    } else {
      const rem = SAVINGS_SEED_STEP - (appState.savingsGoal.current % SAVINGS_SEED_STEP);
      const remText = Number.isInteger(rem) ? formatWholeCurrency(rem) : formatCurrency(rem);
      showMessage(
        "Added " +
          formatCurrency(cleanAmt) +
          " to your savings jar! (" +
          remText +
          " more for +1 seed)",
        false
      );
    }
    if (!isWithdraw) {
      announceNewAchievements();
    }
    return true;
  }

  function deleteSavingsEntry(entryId) {
    if (!appState.savingsGoal || !Array.isArray(appState.savingsGoal.history)) return;
    const index = appState.savingsGoal.history.findIndex(function (e) {
      return e.id === entryId;
    });
    if (index === -1) return;

    const removed = appState.savingsGoal.history.splice(index, 1)[0];
    const current = Number(appState.savingsGoal.current) || 0;
    appState.savingsGoal.current = Math.min(
      1000000000,
      Math.max(0, Math.round((current - (Number(removed.amount) || 0)) * 100) / 100)
    );
    saveState();
    renderAll();
    showMessage("Removed savings log entry.", false);
  }

  // --------------------------------------------------------------------------
  // 9. Static Pixel-Art Slots & Event Listeners Setup
  // --------------------------------------------------------------------------
  function compressProfileImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please pick an image file (JPG, PNG, or WebP)."));
        return;
      }

      const reader = new FileReader();
      reader.onerror = function () {
        reject(new Error("Could not read the selected image."));
      };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () {
          reject(new Error("Could not load that image format."));
        };
        img.onload = function () {
          const srcW = img.naturalWidth || img.width;
          const srcH = img.naturalHeight || img.height;
          if (!srcW || !srcH) {
            reject(new Error("Invalid image dimensions."));
            return;
          }

          const cropSize = Math.min(srcW, srcH);
          const sx = Math.floor((srcW - cropSize) / 2);
          const sy = Math.floor((srcH - cropSize) / 2);

          const attempts = [
            { size: 160, quality: 0.82 },
            { size: 128, quality: 0.74 },
            { size: 96, quality: 0.66 },
            { size: 72, quality: 0.56 }
          ];

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Image processing is unavailable in this browser."));
            return;
          }

          for (let i = 0; i < attempts.length; i += 1) {
            const step = attempts[i];
            canvas.width = step.size;
            canvas.height = step.size;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, step.size, step.size);
            ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, step.size, step.size);
            const dataUrl = canvas.toDataURL("image/jpeg", step.quality);
            if (dataUrl && dataUrl.length <= 38000) {
              resolve(dataUrl);
              return;
            }
          }

          reject(new Error("That image is still too large after compression. Please try a simpler image."));
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function getAchievementMetrics() {
    const stats = appState.stats && typeof appState.stats === "object" ? appState.stats : {};
    const statsFlowers =
      stats.flowerCounts && typeof stats.flowerCounts === "object" ? stats.flowerCounts : {};

    const pots = Array.isArray(appState.gardenPots) ? appState.gardenPots : [];
    const book = Array.isArray(appState.collectionBook) ? appState.collectionBook : [];
    const tasks = Array.isArray(appState.tasks) ? appState.tasks : [];
    const habits = Array.isArray(appState.habits) ? appState.habits : [];
    const entries = Array.isArray(appState.journalEntries) ? appState.journalEntries : [];

    const activePlantedCount = pots.filter(function (p) {
      return Boolean(p.flowerId);
    }).length;
    const potBloomedCount = pots.filter(function (p) {
      return p.stage === 3 && Boolean(p.flowerId);
    }).length;
    const currentCompletedTasks = tasks.filter(function (t) {
      return Boolean(t.completed);
    }).length;
    const habitCheckins = habits.reduce(function (sum, h) {
      return sum + (Number(h.totalDays) || 0);
    }, 0);

    const flowerCounts = {};
    FLOWER_CATALOG.forEach(function (flower) {
      const potCount = pots.filter(function (p) {
        return p.stage === 3 && p.flowerId === flower.id;
      }).length;
      const bookCount = book.filter(function (b) {
        return b.flowerId === flower.id;
      }).length;
      flowerCounts[flower.id] = Math.max(
        Number(statsFlowers[flower.id]) || 0,
        potCount,
        bookCount
      );
    });

    const uniqueSpeciesMap = {};
    book.forEach(function (b) {
      if (b.flowerId) uniqueSpeciesMap[b.flowerId] = true;
    });

    return {
      seedsPlanted: Math.max(Number(stats.seedsPlanted) || 0, activePlantedCount, book.length),
      flowersBloomed: Math.max(Number(stats.flowersBloomed) || 0, potBloomedCount, book.length),
      uniqueSpecies: Object.keys(uniqueSpeciesMap).length,
      tasksCompleted: Math.max(Number(stats.tasksCompleted) || 0, currentCompletedTasks),
      habitCheckins: habitCheckins,
      journalEntries: entries.length,
      savingsCurrent: Math.floor(Number(appState.savingsGoal && appState.savingsGoal.current) || 0),
      flowerCounts: flowerCounts
    };
  }

  function getAchievementProgressList() {
    const metrics = getAchievementMetrics();
    return ACHIEVEMENT_CATALOG.map(function (ach) {
      let current = 0;
      if (ach.metric.indexOf("flower:") === 0) {
        const fId = ach.metric.slice(7);
        current = metrics.flowerCounts[fId] || 0;
      } else {
        current = metrics[ach.metric] || 0;
      }
      const unlocked = current >= ach.target;
      return {
        id: ach.id,
        emoji: ach.emoji,
        title: ach.title,
        desc: ach.desc,
        target: ach.target,
        current: Math.min(current, ach.target),
        unlocked: unlocked,
        displayLabel: ach.emoji + " " + ach.title
      };
    });
  }

  function getTitleDisplayForProfile(profile) {
    const titleId = profile && profile.selectedTitleId ? profile.selectedTitleId : "";
    if (!titleId) return "";
    const list = getAchievementProgressList();
    const match = list.find(function (item) {
      return item.id === titleId && item.unlocked;
    });
    return match ? match.displayLabel : "";
  }

  function syncKnownAchievements() {
    const map = {};
    getAchievementProgressList().forEach(function (item) {
      if (item.unlocked) map[item.id] = true;
    });
    knownUnlockedTitles = map;
    hasInitializedAchievementCache = true;
  }

  function openTitleUnlockModal(newlyUnlocked) {
    if (!Array.isArray(newlyUnlocked) || newlyUnlocked.length === 0) return;

    const modal = document.getElementById("title-unlock-modal");
    if (!modal) return;

    const eyebrowEl = document.getElementById("title-unlock-eyebrow");
    const emojiEl = document.getElementById("title-unlock-emoji");
    const headingEl = document.getElementById("title-unlock-heading");
    const descEl = document.getElementById("title-unlock-desc");
    const extraListEl = document.getElementById("title-unlock-extra-list");
    const equipBtn = document.getElementById("title-unlock-equip-btn");

    pendingUnlockSelectionId = newlyUnlocked[0].id;

    const renderSelectedUnlock = function (selectedItem) {
      if (!selectedItem) return;
      pendingUnlockSelectionId = selectedItem.id;
      if (emojiEl) emojiEl.textContent = selectedItem.emoji || "🏆";
      if (headingEl) headingEl.textContent = selectedItem.title;
      if (descEl) descEl.textContent = selectedItem.desc;
      if (equipBtn) {
        const currentSelected = (draftProfile || getSafeProfile()).selectedTitleId;
        equipBtn.textContent = currentSelected === selectedItem.id ? "Equipped ✓" : "Equip Title";
      }
      if (extraListEl) {
        extraListEl.querySelectorAll(".title-unlock-extra-chip").forEach(function (chip) {
          chip.classList.toggle("is-active", chip.getAttribute("data-unlock-id") === selectedItem.id);
        });
      }
    };

    if (eyebrowEl) {
      eyebrowEl.textContent =
        newlyUnlocked.length > 1 ? newlyUnlocked.length + " Titles Unlocked!" : "Title Unlocked!";
    }

    if (extraListEl) {
      extraListEl.innerHTML = "";
      if (newlyUnlocked.length > 1) {
        extraListEl.hidden = false;
        newlyUnlocked.forEach(function (item) {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "title-unlock-extra-chip";
          chip.setAttribute("data-unlock-id", item.id);
          chip.textContent = item.displayLabel;
          chip.addEventListener("click", function () {
            renderSelectedUnlock(item);
          });
          extraListEl.appendChild(chip);
        });
      } else {
        extraListEl.hidden = true;
      }
    }

    renderSelectedUnlock(newlyUnlocked[0]);
    modal.hidden = false;
    triggerPetalConfetti(28);
    if (equipBtn) equipBtn.focus();
  }

  function closeTitleUnlockModal() {
    const modal = document.getElementById("title-unlock-modal");
    if (!modal) return;
    modal.hidden = true;
    pendingUnlockSelectionId = null;
  }

  function announceNewAchievements() {
    const list = getAchievementProgressList();
    if (!hasInitializedAchievementCache) {
      syncKnownAchievements();
      return;
    }
    const newlyUnlocked = [];
    list.forEach(function (item) {
      if (item.unlocked && !knownUnlockedTitles[item.id]) {
        knownUnlockedTitles[item.id] = true;
        newlyUnlocked.push(item);
      }
    });
    if (newlyUnlocked.length > 0) {
      openTitleUnlockModal(newlyUnlocked);
    }
  }

  function getSafeProfile() {
    const saved = appState.profile && typeof appState.profile === "object" ? appState.profile : {};
    return {
      nickname: typeof saved.nickname === "string" ? saved.nickname : "",
      tagline: typeof saved.tagline === "string" ? saved.tagline : "",
      bio: typeof saved.bio === "string" ? saved.bio : "",
      avatarMode: saved.avatarMode || (currentAuthUser && currentAuthUser.photoURL ? "google" : "pixel"),
      pixelAvatarId: saved.pixelAvatarId || "sunflower",
      customEmoji: saved.customEmoji || "🌻",
      customImage: typeof saved.customImage === "string" ? saved.customImage : "",
      accentColor: saved.accentColor || "pink",
      selectedTitleId: typeof saved.selectedTitleId === "string" ? saved.selectedTitleId : ""
    };
  }

  function getEffectiveAvatarMode(profile) {
    if (profile.avatarMode === "upload" && profile.customImage) {
      return "upload";
    }
    if (profile.avatarMode === "google" && currentAuthUser && currentAuthUser.photoURL) {
      return "google";
    }
    if (profile.avatarMode === "emoji") {
      return "emoji";
    }
    return "pixel";
  }

  function renderProfilePreview(profile) {
    const bannerEl = document.getElementById("profile-preview-banner");
    const avatarEl = document.getElementById("profile-preview-avatar");
    const nameEl = document.getElementById("profile-preview-name");
    const taglineEl = document.getElementById("profile-preview-tagline");
    const bioEl = document.getElementById("profile-preview-bio");

    const colorClass = "pastel-" + (profile.accentColor || "pink");
    if (bannerEl) {
      bannerEl.className = "profile-preview-banner " + colorClass;
    }

    if (avatarEl) {
      avatarEl.className = "profile-preview-avatar " + colorClass;
      avatarEl.innerHTML = "";
      const mode = getEffectiveAvatarMode(profile);
      if (mode === "upload" && profile.customImage) {
        const img = document.createElement("img");
        img.src = profile.customImage;
        img.alt = profile.nickname || "Uploaded profile picture";
        avatarEl.appendChild(img);
      } else if (mode === "google" && currentAuthUser && currentAuthUser.photoURL) {
        const img = document.createElement("img");
        img.src = currentAuthUser.photoURL;
        img.alt = profile.nickname || currentAuthUser.displayName || "Profile picture";
        avatarEl.appendChild(img);
      } else if (mode === "emoji") {
        const span = document.createElement("span");
        span.className = "profile-preview-emoji";
        span.textContent = profile.customEmoji || "🌻";
        avatarEl.appendChild(span);
      } else {
        avatarEl.innerHTML = getProfilePixelAvatarSvg(profile.pixelAvatarId || "sunflower", 44);
      }
    }

    if (nameEl) {
      const displayName =
        (profile.nickname && profile.nickname.trim()) ||
        (currentAuthUser && currentAuthUser.displayName) ||
        "Sunseed Friend";
      nameEl.textContent = displayName;
    }

    if (taglineEl) {
      const tag = getTitleDisplayForProfile(profile);
      taglineEl.textContent = tag;
      taglineEl.hidden = !tag;
    }

    if (bioEl) {
      const bio = (profile.bio || "").trim();
      bioEl.textContent = bio || "Add a nickname, bio, and custom avatar!";
    }
  }

  function renderProfileModalControls(profile) {
    const googleBtn = document.getElementById("avatar-mode-google-btn");
    const hasGooglePhoto = Boolean(currentAuthUser && currentAuthUser.photoURL);
    if (googleBtn) {
      googleBtn.hidden = !hasGooglePhoto;
      googleBtn.disabled = !hasGooglePhoto;
    }

    const selectedTabMode =
      profile.avatarMode === "upload"
        ? "upload"
        : profile.avatarMode === "google" && hasGooglePhoto
          ? "google"
          : profile.avatarMode === "emoji"
            ? "emoji"
            : "pixel";

    document.querySelectorAll("[data-avatar-mode]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-avatar-mode") === selectedTabMode);
    });

    const pixelSection = document.getElementById("profile-pixel-section");
    const emojiSection = document.getElementById("profile-emoji-section");
    const uploadSection = document.getElementById("profile-upload-section");
    const clearImgBtn = document.getElementById("profile-clear-image-btn");
    const uploadNote = document.getElementById("profile-upload-note");

    if (pixelSection) pixelSection.hidden = selectedTabMode !== "pixel";
    if (emojiSection) emojiSection.hidden = selectedTabMode !== "emoji";
    if (uploadSection) uploadSection.hidden = selectedTabMode !== "upload";
    if (clearImgBtn) clearImgBtn.hidden = !profile.customImage;
    if (uploadNote) {
      uploadNote.textContent = profile.customImage
        ? "Custom photo loaded! Click Save Profile to apply it."
        : "Upload any photo — it is automatically cropped and resized for fast sync.";
    }

    const achievementsCountEl = document.getElementById("profile-achievements-count");
    const equippedTitleTextEl = document.getElementById("profile-equipped-title-text");
    const achievements = getAchievementProgressList();
    const unlockedCount = achievements.filter(function (a) {
      return a.unlocked;
    }).length;
    const equippedLabel = getTitleDisplayForProfile(profile);

    if (achievementsCountEl) {
      achievementsCountEl.textContent = unlockedCount + " / " + achievements.length + " Unlocked";
    }
    if (equippedTitleTextEl) {
      equippedTitleTextEl.textContent = equippedLabel || "No title equipped";
    }

    const titlesModal = document.getElementById("titles-modal");
    if (titlesModal && !titlesModal.hidden) {
      renderTitlesModal(profile);
    }

    const colorPicker = document.getElementById("profile-color-picker");
    renderSwatchButtons(colorPicker, PAGE_THEMES, profile.accentColor || "pink", true, function (colorId) {
      if (!draftProfile) draftProfile = getSafeProfile();
      draftProfile.accentColor = colorId;
      applyPageTheme(colorId);
      renderProfilePreview(draftProfile);
      renderProfileModalControls(draftProfile);
    });

    const pixelPicker = document.getElementById("profile-pixel-picker");
    if (pixelPicker) {
      pixelPicker.innerHTML = "";
      PROFILE_PIXEL_AVATARS.forEach(function (opt) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "profile-pixel-option" +
          ((profile.pixelAvatarId || "sunflower") === opt.id ? " is-active" : "");
        btn.innerHTML = getProfilePixelAvatarSvg(opt.id, 34);
        const label = document.createElement("span");
        label.textContent = opt.label;
        btn.appendChild(label);
        btn.addEventListener("click", function () {
          if (!draftProfile) draftProfile = getSafeProfile();
          draftProfile.avatarMode = "pixel";
          draftProfile.pixelAvatarId = opt.id;
          renderProfilePreview(draftProfile);
          renderProfileModalControls(draftProfile);
        });
        pixelPicker.appendChild(btn);
      });
    }
  }

  function renderProfileUi() {
    const profile = getSafeProfile();
    const effectiveMode = getEffectiveAvatarMode(profile);
    applyPageTheme(draftProfile ? draftProfile.accentColor : profile.accentColor);

    // 1. Header picture-only profile button
    const headerBtn = document.getElementById("header-profile-btn");
    const headerImg = document.getElementById("header-profile-img");
    const headerPixel = document.getElementById("header-profile-pixel");
    const headerEmoji = document.getElementById("header-profile-emoji");

    if (headerBtn) {
      headerBtn.className = "profile-avatar-btn";
      const friendlyName =
        (profile.nickname && profile.nickname.trim()) ||
        (currentAuthUser && currentAuthUser.displayName) ||
        "your profile";
      headerBtn.title = "Customize " + friendlyName;
      headerBtn.setAttribute("aria-label", "Customize " + friendlyName);
    }

    if (headerImg && headerPixel && headerEmoji) {
      if (effectiveMode === "upload" && profile.customImage) {
        headerImg.src = profile.customImage;
        headerImg.alt = profile.nickname || "Profile picture";
        headerImg.hidden = false;
        headerPixel.hidden = true;
        headerEmoji.hidden = true;
      } else if (effectiveMode === "google" && currentAuthUser && currentAuthUser.photoURL) {
        headerImg.src = currentAuthUser.photoURL;
        headerImg.alt = profile.nickname || currentAuthUser.displayName || "Profile picture";
        headerImg.hidden = false;
        headerPixel.hidden = true;
        headerEmoji.hidden = true;
      } else if (effectiveMode === "emoji") {
        headerImg.hidden = true;
        headerPixel.hidden = true;
        headerEmoji.hidden = false;
        headerEmoji.textContent = profile.customEmoji || "🌻";
      } else {
        headerImg.hidden = true;
        headerEmoji.hidden = true;
        headerPixel.hidden = false;
        headerPixel.innerHTML = getProfilePixelAvatarSvg(profile.pixelAvatarId || "sunflower", 28);
      }
    }

    // 2. Home hero custom name, equipped achievement title & bio
    const homeHeading = document.getElementById("home-heading");
    const homeTagline = document.getElementById("home-profile-tagline");
    const homeBio = document.getElementById("home-profile-bio");

    if (homeHeading) {
      homeHeading.textContent = "Today's Overview";
    }
    if (homeTagline) {
      const tag = getTitleDisplayForProfile(profile);
      homeTagline.textContent = tag;
      homeTagline.hidden = !tag;
    }
    if (homeBio) {
      const bio = (profile.bio || "").trim();
      homeBio.textContent = bio;
      homeBio.hidden = !bio;
    }

    // 3. Intro screen name & art
    const introTitle = document.getElementById("intro-title");
    const introSubtitle = document.getElementById("intro-welcome-subtitle");
    const introHero = document.getElementById("intro-hero-art");
    const customName =
      (profile.nickname && profile.nickname.trim()) ||
      (currentAuthUser && currentAuthUser.displayName) ||
      "";

    if (introTitle) {
      introTitle.textContent = customName ? "Welcome, " + customName + "!" : "Welcome!";
    }
    if (introSubtitle) {
      if (profile.bio && profile.bio.trim()) {
        introSubtitle.textContent = profile.bio.trim();
      } else if (currentAuthUser) {
        introSubtitle.textContent = "Your cozy daily planner, habit tracker, and virtual garden.";
      } else {
        introSubtitle.textContent =
          "Sign in with Google to save across devices, or continue locally.";
      }
    }
    if (introHero) {
      if (effectiveMode === "upload" && profile.customImage) {
        introHero.innerHTML = "";
        const heroImg = document.createElement("img");
        heroImg.src = profile.customImage;
        heroImg.alt = customName || "Profile picture";
        introHero.appendChild(heroImg);
      } else if (effectiveMode === "google" && currentAuthUser && currentAuthUser.photoURL) {
        introHero.innerHTML = "";
        const heroImg = document.createElement("img");
        heroImg.src = currentAuthUser.photoURL;
        heroImg.alt = customName || "Profile picture";
        introHero.appendChild(heroImg);
      } else if (effectiveMode === "emoji") {
        introHero.innerHTML = "";
        const emojiSpan = document.createElement("span");
        emojiSpan.className = "profile-preview-emoji";
        emojiSpan.textContent = profile.customEmoji || "🌻";
        introHero.appendChild(emojiSpan);
      } else {
        introHero.innerHTML = getProfilePixelAvatarSvg(profile.pixelAvatarId || "sunflower", 58);
      }
    }

    // 4. Keep modal preview synced if modal is open
    const modal = document.getElementById("profile-modal");
    if (modal && !modal.hidden && draftProfile) {
      renderProfilePreview(draftProfile);
      renderProfileModalControls(draftProfile);
    }
  }

  function renderAuthUi() {
    const introGoogleBtn = document.getElementById("intro-google-btn");
    const introSignedInRow = document.getElementById("intro-signedin-row");
    const introSignedInName = document.getElementById("intro-signedin-name");
    const headerLoginBtn = document.getElementById("header-google-login-btn");

    const modalStatusText = document.getElementById("profile-google-status-text");
    const modalSignInBtn = document.getElementById("profile-google-signin-btn");
    const modalSignOutBtn = document.getElementById("profile-google-signout-btn");

    if (currentAuthUser) {
      const displayName = currentAuthUser.displayName || "Friend";
      if (introGoogleBtn) introGoogleBtn.hidden = true;
      if (introSignedInRow) introSignedInRow.hidden = false;
      if (introSignedInName) introSignedInName.textContent = "Signed in as " + displayName;
      if (headerLoginBtn) headerLoginBtn.hidden = true;

      if (modalStatusText) modalStatusText.textContent = "Synced with " + displayName;
      if (modalSignInBtn) modalSignInBtn.hidden = true;
      if (modalSignOutBtn) modalSignOutBtn.hidden = false;
    } else {
      if (introGoogleBtn) introGoogleBtn.hidden = false;
      if (introSignedInRow) introSignedInRow.hidden = true;
      if (headerLoginBtn) headerLoginBtn.hidden = false;

      if (modalStatusText) modalStatusText.textContent = "Using local mode";
      if (modalSignInBtn) modalSignInBtn.hidden = false;
      if (modalSignOutBtn) modalSignOutBtn.hidden = true;
    }

    renderProfileUi();
  }

  function openProfileModal() {
    const modal = document.getElementById("profile-modal");
    if (!modal) return;

    draftProfile = getSafeProfile();

    const nicknameInput = document.getElementById("profile-nickname-input");
    const bioInput = document.getElementById("profile-bio-input");
    const emojiInput = document.getElementById("profile-emoji-input");

    if (nicknameInput) nicknameInput.value = draftProfile.nickname;
    if (bioInput) bioInput.value = draftProfile.bio;
    if (emojiInput) emojiInput.value = draftProfile.customEmoji || "🌻";

    renderProfilePreview(draftProfile);
    renderProfileModalControls(draftProfile);
    modal.hidden = false;

    if (nicknameInput) nicknameInput.focus();
  }

  function closeProfileModal() {
    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    modal.hidden = true;
    draftProfile = null;
    applyPageTheme();
  }

  function applySelectedTitleChoice(titleId, displayLabel) {
    if (draftProfile) {
      draftProfile.selectedTitleId = titleId || "";
      draftProfile.tagline = displayLabel || "";
      renderProfilePreview(draftProfile);
      renderProfileModalControls(draftProfile);
      renderTitlesModal(draftProfile);
      return;
    }

    if (!appState.profile || typeof appState.profile !== "object") {
      appState.profile = getSafeProfile();
    }
    appState.profile.selectedTitleId = titleId || "";
    appState.profile.tagline = (displayLabel || "").slice(0, 40);
    saveState();
    renderAll();
    renderTitlesModal(getSafeProfile());
  }

  function renderTitlesModal(profileOverride) {
    const profile = profileOverride || draftProfile || getSafeProfile();
    const listEl = document.getElementById("profile-achievements-list");
    const countEl = document.getElementById("titles-modal-count");
    const achievements = getAchievementProgressList();
    const unlockedCount = achievements.filter(function (a) {
      return a.unlocked;
    }).length;

    if (countEl) {
      countEl.textContent = unlockedCount + " / " + achievements.length + " Unlocked";
    }
    if (!listEl) return;

    listEl.innerHTML = "";
    const activeTitleId = getTitleDisplayForProfile(profile) ? profile.selectedTitleId : "";

    const noneBtn = document.createElement("button");
    noneBtn.type = "button";
    noneBtn.className = "achievement-option is-unlocked" + (!activeTitleId ? " is-selected" : "");
    noneBtn.setAttribute("role", "radio");
    noneBtn.setAttribute("aria-checked", String(!activeTitleId));

    const noneTop = document.createElement("div");
    noneTop.className = "achievement-top-row";
    const noneTitle = document.createElement("span");
    noneTitle.className = "achievement-title-text";
    noneTitle.textContent = "No Title";
    const noneState = document.createElement("span");
    noneState.className = "achievement-progress";
    noneState.textContent = !activeTitleId ? "Equipped" : "Hidden";
    noneTop.appendChild(noneTitle);
    noneTop.appendChild(noneState);

    const noneDesc = document.createElement("span");
    noneDesc.className = "achievement-desc";
    noneDesc.textContent = "Hide title badge next to your name";

    noneBtn.appendChild(noneTop);
    noneBtn.appendChild(noneDesc);
    noneBtn.addEventListener("click", function () {
      applySelectedTitleChoice("", "");
    });
    listEl.appendChild(noneBtn);

    const sortedAchievements = achievements.slice().sort(function (a, b) {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      return 0;
    });

    sortedAchievements.forEach(function (ach) {
      const isSelected = activeTitleId === ach.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "achievement-option " +
        (ach.unlocked ? "is-unlocked" : "is-locked") +
        (isSelected ? " is-selected" : "");
      btn.disabled = !ach.unlocked;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(isSelected));

      const topRow = document.createElement("div");
      topRow.className = "achievement-top-row";

      const titleSpan = document.createElement("span");
      titleSpan.className = "achievement-title-text";
      titleSpan.textContent = (ach.unlocked ? ach.emoji : "🔒") + " " + ach.title;

      const progressSpan = document.createElement("span");
      progressSpan.className = "achievement-progress tabular-num";
      progressSpan.textContent = isSelected
        ? "Equipped"
        : ach.unlocked
          ? "Unlocked"
          : ach.current + "/" + ach.target;

      topRow.appendChild(titleSpan);
      topRow.appendChild(progressSpan);

      const descSpan = document.createElement("span");
      descSpan.className = "achievement-desc";
      descSpan.textContent = ach.desc;

      btn.appendChild(topRow);
      btn.appendChild(descSpan);

      if (ach.unlocked) {
        btn.addEventListener("click", function () {
          applySelectedTitleChoice(ach.id, ach.displayLabel);
        });
      }

      listEl.appendChild(btn);
    });
  }

  function openTitlesModal() {
    const modal = document.getElementById("titles-modal");
    if (!modal) return;
    renderTitlesModal(draftProfile || getSafeProfile());
    modal.hidden = false;
    const closeBtn = document.getElementById("titles-modal-close-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeTitlesModal() {
    const modal = document.getElementById("titles-modal");
    if (!modal) return;
    modal.hidden = true;
  }

  function openGardenShopModal() {
    const modal = document.getElementById("garden-shop-modal");
    if (!modal) return;
    renderGardenSection();
    modal.hidden = false;
    const closeBtn = document.getElementById("garden-shop-close-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeGardenShopModal() {
    const modal = document.getElementById("garden-shop-modal");
    if (!modal) return;
    modal.hidden = true;
  }

  function openSaveFlowerModal(potIndex) {
    const pot = appState.gardenPots[potIndex];
    if (!pot || !pot.flowerId || pot.stage < 3) return;

    const modal = document.getElementById("save-flower-modal");
    if (!modal) return;

    const flowerInfo =
      FLOWER_CATALOG.find(function (f) {
        return f.id === pot.flowerId;
      }) || FLOWER_CATALOG[0];

    pendingBookPotIndex = potIndex;

    const previewArt = document.getElementById("save-flower-preview-art");
    const speciesLabel = document.getElementById("save-flower-species-label");
    const potLabel = document.getElementById("save-flower-pot-label");
    const nameInput = document.getElementById("save-flower-name-input");
    const noteInput = document.getElementById("save-flower-note-input");

    if (previewArt) {
      previewArt.innerHTML = getPlantStageSvg(
        pot.flowerId,
        3,
        66,
        pot.potColor,
        pot.potStyle || "classic"
      );
    }
    if (speciesLabel) speciesLabel.textContent = flowerInfo.name;
    if (potLabel) potLabel.textContent = "Full Bloom · Pot #" + (pot.potIndex + 1);
    if (nameInput) nameInput.value = "";
    if (noteInput) noteInput.value = "";

    modal.hidden = false;
    if (nameInput) nameInput.focus();
  }

  function closeSaveFlowerModal() {
    const modal = document.getElementById("save-flower-modal");
    if (!modal) return;
    modal.hidden = true;
    pendingBookPotIndex = null;
  }

  function saveFlowerToBook(potIndex, customName, customNote) {
    const pot = appState.gardenPots[potIndex];
    if (!pot || !pot.flowerId || pot.stage < 3) return;

    const flowerInfo =
      FLOWER_CATALOG.find(function (f) {
        return f.id === pot.flowerId;
      }) || FLOWER_CATALOG[0];

    const finalName = (customName || "").trim().slice(0, 40) || flowerInfo.name;
    const finalNote = (customNote || "").trim().slice(0, 80);

    if (!Array.isArray(appState.collectionBook)) {
      appState.collectionBook = [];
    }

    appState.collectionBook.unshift({
      id: makeUniqueId("flower"),
      flowerId: flowerInfo.id,
      speciesName: flowerInfo.name,
      name: finalName,
      note: finalNote,
      potColor: pot.potColor || "terracotta",
      potStyle: pot.potStyle || "classic",
      collectedAt: getTodayString()
    });
    if (appState.collectionBook.length > 300) {
      appState.collectionBook = appState.collectionBook.slice(0, 300);
    }

    pot.savedToBook = true;
    saveState();
    renderAll();
    closeSaveFlowerModal();
    triggerPetalConfetti(22);
    showMessage('Added "' + finalName + '" to your Collection Book!', false);
    announceNewAchievements();
  }

  function renameCollectionEntry(entryId, newName) {
    if (!Array.isArray(appState.collectionBook)) return;
    const entry = appState.collectionBook.find(function (item) {
      return item.id === entryId;
    });
    if (!entry) return;

    const trimmed = (newName || "").trim().slice(0, 40);
    if (!trimmed) {
      showMessage("Please enter a flower name.", true);
      return;
    }

    entry.name = trimmed;
    editingBookEntryId = null;
    saveState();
    renderAll();
    showMessage('Renamed flower to "' + trimmed + '".', false);
  }

  function deleteCollectionEntry(entryId) {
    if (!Array.isArray(appState.collectionBook)) return;
    const idx = appState.collectionBook.findIndex(function (item) {
      return item.id === entryId;
    });
    if (idx === -1) return;

    const removed = appState.collectionBook.splice(idx, 1)[0];
    if (editingBookEntryId === entryId) {
      editingBookEntryId = null;
    }
    saveState();
    renderAll();
    showMessage('Removed "' + removed.name + '" from Collection Book.', false);
  }

  function renderCollectionBookModal() {
    const entries = Array.isArray(appState.collectionBook) ? appState.collectionBook : [];
    const collectedSpecies = {};
    entries.forEach(function (entry) {
      collectedSpecies[entry.flowerId] = true;
    });

    const speciesCountEl = document.getElementById("collection-species-count");
    if (speciesCountEl) {
      const discovered = Object.keys(collectedSpecies).length;
      speciesCountEl.textContent = discovered + " / " + FLOWER_CATALOG.length + " Species";
    }

    const stripEl = document.getElementById("collection-species-strip");
    if (stripEl) {
      stripEl.innerHTML = "";
      FLOWER_CATALOG.forEach(function (flower) {
        const isCollected = Boolean(collectedSpecies[flower.id]);
        const chip = document.createElement("span");
        chip.className = "species-chip" + (isCollected ? " is-collected" : "");
        chip.title = isCollected ? flower.name + " collected" : flower.name + " not yet collected";

        const miniArt = document.createElement("span");
        miniArt.className = "mini-icon-slot";
        miniArt.innerHTML = getPlantStageSvg(flower.id, 3, 20);

        const label = document.createElement("span");
        label.textContent = flower.name + (isCollected ? " ✓" : "");

        chip.appendChild(miniArt);
        chip.appendChild(label);
        stripEl.appendChild(chip);
      });
    }

    const gridEl = document.getElementById("collection-book-grid");
    if (!gridEl) return;
    gridEl.innerHTML = "";

    if (entries.length === 0) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-state";
      emptyDiv.style.gridColumn = "1 / -1";
      emptyDiv.textContent =
        "Your Collection Book is empty. Water any flower to Full Bloom (Stage 3/3) and click Add to Book to save and name it!";
      gridEl.appendChild(emptyDiv);
      return;
    }

    entries.forEach(function (entry) {
      const card = document.createElement("article");
      card.className = "collection-flower-card";

      const art = document.createElement("div");
      art.className = "collection-flower-art";
      art.innerHTML = getPlantStageSvg(
        entry.flowerId,
        3,
        66,
        entry.potColor || "terracotta",
        entry.potStyle || "classic"
      );

      card.appendChild(art);

      if (editingBookEntryId === entry.id) {
        const renameForm = document.createElement("form");
        renameForm.className = "collection-rename-form";
        renameForm.noValidate = true;

        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.maxLength = 40;
        nameInput.value = entry.name;
        nameInput.setAttribute("aria-label", "Rename flower");

        const btnRow = document.createElement("div");
        btnRow.className = "collection-flower-actions";

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn btn-small btn-primary";
        saveBtn.textContent = "Save";

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn btn-small btn-outline";
        cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", function () {
          editingBookEntryId = null;
          renderCollectionBookModal();
        });

        btnRow.appendChild(saveBtn);
        btnRow.appendChild(cancelBtn);
        renameForm.appendChild(nameInput);
        renameForm.appendChild(btnRow);

        renameForm.addEventListener("submit", function (event) {
          event.preventDefault();
          renameCollectionEntry(entry.id, nameInput.value);
        });

        card.appendChild(renameForm);
      } else {
        const nameEl = document.createElement("h3");
        nameEl.className = "collection-flower-name";
        nameEl.textContent = entry.name;

        const metaEl = document.createElement("p");
        metaEl.className = "collection-flower-meta";
        metaEl.textContent = entry.speciesName + " · " + formatShortDate(entry.collectedAt);

        card.appendChild(nameEl);
        card.appendChild(metaEl);

        if (entry.note) {
          const noteEl = document.createElement("p");
          noteEl.className = "collection-flower-note";
          noteEl.textContent = entry.note;
          card.appendChild(noteEl);
        }

        const actions = document.createElement("div");
        actions.className = "collection-flower-actions";

        const renameBtn = document.createElement("button");
        renameBtn.type = "button";
        renameBtn.className = "btn btn-small btn-outline";
        renameBtn.textContent = "Rename";
        renameBtn.addEventListener("click", function () {
          editingBookEntryId = entry.id;
          renderCollectionBookModal();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn btn-small btn-danger";
        deleteBtn.textContent = "Remove";
        deleteBtn.addEventListener("click", function () {
          deleteCollectionEntry(entry.id);
        });

        actions.appendChild(renameBtn);
        actions.appendChild(deleteBtn);
        card.appendChild(actions);
      }

      gridEl.appendChild(card);
    });
  }

  function openCollectionBookModal() {
    const modal = document.getElementById("collection-book-modal");
    if (!modal) return;
    editingBookEntryId = null;
    renderCollectionBookModal();
    modal.hidden = false;
    const closeBtn = document.getElementById("collection-book-close-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeCollectionBookModal() {
    const modal = document.getElementById("collection-book-modal");
    if (!modal) return;
    modal.hidden = true;
    editingBookEntryId = null;
  }

  function populateStaticPixelArt() {
    const introHero = document.getElementById("intro-hero-art");
    if (introHero) introHero.innerHTML = getPlantStageSvg("sunflower", 3, 58);

    const brandIcon = document.getElementById("brand-pixel-icon");
    if (brandIcon) brandIcon.innerHTML = getSunflowerLogoSvg(28);

    const headerSeed = document.getElementById("header-seed-icon");
    if (headerSeed) headerSeed.innerHTML = getSeedIconSvg(20);

    const gardenBookBtnIcon = document.getElementById("garden-book-btn-icon");
    if (gardenBookBtnIcon) gardenBookBtnIcon.innerHTML = getBookIconSvg(18);

    const collectionBookHeaderIcon = document.getElementById("collection-book-header-icon");
    if (collectionBookHeaderIcon) collectionBookHeaderIcon.innerHTML = getBookIconSvg(24);

    const homeSeedArt = document.getElementById("home-seed-art");
    if (homeSeedArt) homeSeedArt.innerHTML = getSeedIconSvg(28);

    const homeTaskArt = document.getElementById("home-task-art");
    if (homeTaskArt) homeTaskArt.innerHTML = getHabitIconSvg("study", 28);

    const homeHabitArt = document.getElementById("home-habit-art");
    if (homeHabitArt) homeHabitArt.innerHTML = getPlantStageSvg("daisy", 3, 30);

    const homeJournalArt = document.getElementById("home-journal-art");
    if (homeJournalArt) homeJournalArt.innerHTML = getHabitIconSvg("journal", 28);

    const homeExpenseArt = document.getElementById("home-expense-art");
    if (homeExpenseArt) homeExpenseArt.innerHTML = getExpenseCoinSvg(28);
  }

  let introLoadingTimer = null;

  function startIntroLoadingAnimation() {
    const labelEl = document.getElementById("intro-loading-label");
    const percentEl = document.getElementById("intro-loading-percent");
    const trackEl = document.getElementById("intro-progress-track");
    const fillEl = document.getElementById("intro-progress-fill");

    if (introLoadingTimer) {
      clearInterval(introLoadingTimer);
      introLoadingTimer = null;
    }

    const setIntroProgress = function (value) {
      const clamped = Math.min(100, Math.max(0, value));
      if (fillEl) fillEl.style.width = clamped + "%";
      if (percentEl) percentEl.textContent = clamped + "%";
      if (trackEl) trackEl.setAttribute("aria-valuenow", String(clamped));
      if (labelEl) {
        const potCount = appState.gardenPots ? appState.gardenPots.length : TOTAL_POTS;
        if (clamped < 45) {
          labelEl.textContent = "Preparing your planner and seed pouch...";
        } else if (clamped < 90) {
          labelEl.textContent = "Setting up your " + potCount + " flower pots...";
        } else if (clamped < 100) {
          labelEl.textContent = "Polishing your daily habit tracker...";
        } else {
          labelEl.textContent = "Ready to bloom!";
        }
      }
    };

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setIntroProgress(100);
      return;
    }

    let progress = 0;
    setIntroProgress(0);

    introLoadingTimer = setInterval(function () {
      progress += 10;
      setIntroProgress(progress);
      if (progress >= 100) {
        clearInterval(introLoadingTimer);
        introLoadingTimer = null;
      }
    }, 95);
  }

  function enterMainApp() {
    const introScreen = document.getElementById("intro-screen");
    const appShell = document.getElementById("app-shell");
    if (!introScreen || !appShell) return;

    if (introLoadingTimer) {
      clearInterval(introLoadingTimer);
      introLoadingTimer = null;
    }

    introScreen.classList.add("is-leaving");
    setTimeout(function () {
      introScreen.hidden = true;
      introScreen.classList.remove("is-leaving");
      appShell.hidden = false;
      window.scrollTo({ top: 0, behavior: "auto" });
      const homeHeading = document.getElementById("home-heading");
      if (homeHeading) {
        homeHeading.setAttribute("tabindex", "-1");
        homeHeading.focus();
      }
    }, 180);
  }

  function openIntroScreen() {
    const introScreen = document.getElementById("intro-screen");
    const appShell = document.getElementById("app-shell");
    if (!introScreen || !appShell) return;

    renderProfileUi();
    appShell.hidden = true;
    introScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });
    startIntroLoadingAnimation();

    const enterBtn = document.getElementById("enter-app-btn");
    if (enterBtn) enterBtn.focus();
  }

  function bindEventListeners() {
    // Top navigation buttons
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = btn.getAttribute("data-section");
        if (target) switchSection(target);
      });
    });

    // Brand link -> Home
    const brandLink = document.querySelector(".brand-link");
    if (brandLink) {
      brandLink.addEventListener("click", function (event) {
        event.preventDefault();
        switchSection("home");
      });
    }

    // Section jump buttons & clickable progress cards on Home & Header Seed button
    document.querySelectorAll("[data-section-jump]").forEach(function (el) {
      el.addEventListener("click", function () {
        const target = el.getAttribute("data-section-jump");
        if (target) switchSection(target);
      });
      if (el.tagName !== "BUTTON" && el.tagName !== "A") {
        el.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            const target = el.getAttribute("data-section-jump");
            if (target) switchSection(target);
          }
        });
      }
    });

    // Garden Shop category toggle (Seeds / Pots)
    document.querySelectorAll("[data-shop-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeShopTab = btn.getAttribute("data-shop-tab") || "seeds";
        renderGardenSection();
      });
    });

    // Task filter tabs
    document.querySelectorAll("[data-task-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.taskFilter = btn.getAttribute("data-task-filter") || "all";
        saveState();
        renderPlannerSection();
      });
    });

    renderCreateFormColorPickers();

    // Add Task form submission
    const taskForm = document.getElementById("task-form");
    const taskTitleInput = document.getElementById("task-title");
    const taskEmojiInput = document.getElementById("task-emoji");
    const taskCategoryInput = document.getElementById("task-category");
    const taskDateInput = document.getElementById("task-date");
    const taskErrorEl = document.getElementById("task-error");

    if (taskDateInput && !taskDateInput.value) {
      taskDateInput.value = getTodayString();
    }

    if (taskForm) {
      taskForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = taskTitleInput ? taskTitleInput.value.trim() : "";
        const customEmoji = taskEmojiInput ? taskEmojiInput.value.trim() : "";
        const category = taskCategoryInput ? taskCategoryInput.value : "Study";
        const dueDate = taskDateInput ? taskDateInput.value : getTodayString();

        if (!title) {
          if (taskErrorEl) {
            taskErrorEl.textContent = "Please enter a task title before adding.";
            taskErrorEl.hidden = false;
          }
          if (taskTitleInput) taskTitleInput.focus();
          return;
        }

        if (taskErrorEl) taskErrorEl.hidden = true;
        const added = addTask(title, category, dueDate || getTodayString(), pendingTaskColor, customEmoji);
        if (!added) return;

        pendingTaskColor = "theme";
        renderCreateFormColorPickers();
        if (taskTitleInput) taskTitleInput.value = "";
        if (taskEmojiInput) taskEmojiInput.value = "";
      });
    }

    // Add Habit form submission
    const habitForm = document.getElementById("habit-form");
    const habitInput = document.getElementById("habit-input");
    const habitIconSelect = document.getElementById("habit-icon-select");
    const habitErrorEl = document.getElementById("habit-error");

    if (habitForm) {
      habitForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = habitInput ? habitInput.value.trim() : "";
        const icon = habitIconSelect ? habitIconSelect.value : "star";

        if (!name) {
          if (habitErrorEl) {
            habitErrorEl.textContent = "Please enter a habit name.";
            habitErrorEl.hidden = false;
          }
          if (habitInput) habitInput.focus();
          return;
        }

        if (habitErrorEl) habitErrorEl.hidden = true;
        const added = addHabit(name, icon, pendingHabitColor, "");
        if (!added) return;

        pendingHabitColor = "theme";
        renderCreateFormColorPickers();
        if (habitInput) habitInput.value = "";
      });
    }

    // Add Journal Entry form submission
    const journalForm = document.getElementById("journal-form");
    const journalTitleInput = document.getElementById("journal-title");
    const journalDateInput = document.getElementById("journal-date");
    const journalMoodSelect = document.getElementById("journal-mood-select");
    const journalEmojiField = document.getElementById("journal-emoji-field");
    const journalEmojiInput = document.getElementById("journal-emoji-input");
    const journalBodyInput = document.getElementById("journal-body");
    const journalErrorEl = document.getElementById("journal-error");

    if (journalDateInput && !journalDateInput.value) {
      journalDateInput.value = getTodayString();
    }

    if (journalMoodSelect && journalEmojiField) {
      journalMoodSelect.addEventListener("change", function () {
        const isCustom = journalMoodSelect.value === "custom";
        journalEmojiField.hidden = !isCustom;
        if (journalErrorEl) journalErrorEl.hidden = true;
        if (isCustom && journalEmojiInput) {
          journalEmojiInput.focus();
        }
      });
    }

    if (journalForm) {
      journalForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = journalTitleInput ? journalTitleInput.value.trim() : "";
        const date = journalDateInput ? journalDateInput.value : getTodayString();
        let mood = journalMoodSelect ? journalMoodSelect.value : "☀️ Sunny";
        const customEmoji = journalEmojiInput ? journalEmojiInput.value.trim() : "";
        const body = journalBodyInput ? journalBodyInput.value.trim() : "";

        if (mood === "custom") {
          if (!customEmoji) {
            if (journalErrorEl) {
              journalErrorEl.textContent = "Please enter a mood emoji or choose a preset mood.";
              journalErrorEl.hidden = false;
            }
            if (journalEmojiInput) journalEmojiInput.focus();
            return;
          }
          mood = customEmoji;
        }

        if (!body) {
          if (journalErrorEl) {
            journalErrorEl.textContent = "Please write a short reflection before saving.";
            journalErrorEl.hidden = false;
          }
          if (journalBodyInput) journalBodyInput.focus();
          return;
        }

        if (journalErrorEl) journalErrorEl.hidden = true;
        addJournalEntry(
          title,
          date || getTodayString(),
          mood,
          pendingJournalColor,
          body
        );

        pendingJournalColor = "theme";
        renderCreateFormColorPickers();
        if (journalTitleInput) journalTitleInput.value = "";
        if (journalEmojiInput) journalEmojiInput.value = "";
        if (journalBodyInput) journalBodyInput.value = "";
      });
    }

    // Auto-detected weather unit toggle & manual refresh
    const weatherUnitBtn = document.getElementById("weather-unit-btn");
    const weatherRefreshBtn = document.getElementById("weather-refresh-btn");

    if (weatherUnitBtn) {
      weatherUnitBtn.addEventListener("click", function () {
        if (!appState.weather) appState.weather = createDefaultState().weather;
        appState.weather.unit = appState.weather.unit === "F" ? "C" : "F";
        saveState();
        renderWeatherWidget();
      });
    }

    if (weatherRefreshBtn) {
      weatherRefreshBtn.addEventListener("click", function () {
        detectLocalWeather(true);
      });
    }

    // Calendar month & year navigation + view toggle
    const calPrevYearBtn = document.getElementById("cal-prev-year-btn");
    const calNextYearBtn = document.getElementById("cal-next-year-btn");
    const calMonthSelect = document.getElementById("cal-month-select");
    const calYearSelect = document.getElementById("cal-year-select");

    if (calPrevYearBtn) {
      calPrevYearBtn.addEventListener("click", function () {
        calendarViewYear = Math.max(1900, calendarViewYear - 1);
        renderCalendarWidget();
      });
    }

    if (calNextYearBtn) {
      calNextYearBtn.addEventListener("click", function () {
        calendarViewYear = Math.min(2199, calendarViewYear + 1);
        renderCalendarWidget();
      });
    }

    if (calMonthSelect) {
      calMonthSelect.addEventListener("change", function () {
        const nextMonth = Number(calMonthSelect.value);
        if (Number.isFinite(nextMonth) && nextMonth >= 0 && nextMonth <= 11) {
          calendarViewMonth = nextMonth;
          renderCalendarWidget();
        }
      });
    }

    if (calYearSelect) {
      calYearSelect.addEventListener("change", function () {
        const nextYear = Number(calYearSelect.value);
        if (Number.isFinite(nextYear) && nextYear >= 1900 && nextYear <= 2199) {
          calendarViewYear = nextYear;
          renderCalendarWidget();
        }
      });
    }

    document.querySelectorAll("[data-reminder-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        reminderViewMode = btn.getAttribute("data-reminder-view") || "selected";
        renderCalendarWidget();
      });
    });

    // Add Important Date / Reminder form
    const reminderForm = document.getElementById("reminder-form");
    const reminderTitleInput = document.getElementById("reminder-title");
    const reminderEmojiInput = document.getElementById("reminder-emoji");
    const reminderDateInput = document.getElementById("reminder-date");
    const reminderCategoryInput = document.getElementById("reminder-category");
    const reminderErrorEl = document.getElementById("reminder-error");

    if (reminderDateInput && !reminderDateInput.value) {
      reminderDateInput.value = selectedCalendarDate;
    }

    if (reminderDateInput) {
      reminderDateInput.addEventListener("change", function () {
        if (reminderDateInput.value) {
          jumpCalendarToDate(reminderDateInput.value, true);
        }
      });
    }

    if (reminderForm) {
      reminderForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = reminderTitleInput ? reminderTitleInput.value.trim() : "";
        const emoji = reminderEmojiInput ? reminderEmojiInput.value.trim() : "";
        const date = reminderDateInput ? reminderDateInput.value : selectedCalendarDate;
        const category = reminderCategoryInput ? reminderCategoryInput.value : "Reminder";

        if (!title) {
          if (reminderErrorEl) {
            reminderErrorEl.textContent = "Please enter a reminder title.";
            reminderErrorEl.hidden = false;
          }
          if (reminderTitleInput) reminderTitleInput.focus();
          return;
        }

        if (reminderErrorEl) reminderErrorEl.hidden = true;
        const added = addReminder(title, date || getTodayString(), category, emoji, pendingReminderColor);
        if (!added) return;

        pendingReminderColor = "theme";
        renderCreateFormColorPickers();
        if (reminderTitleInput) reminderTitleInput.value = "";
        if (reminderEmojiInput) reminderEmojiInput.value = "";
      });
    }

    // Add Expense form, monthly budget settings & filters
    const expenseBudgetForm = document.getElementById("expense-budget-form");
    const expenseBudgetMonthInput = document.getElementById("expense-budget-month");
    const expenseCurrencySelect = document.getElementById("expense-currency-select");
    const expenseBudgetInput = document.getElementById("expense-budget-input");
    const expenseBudgetClearBtn = document.getElementById("expense-budget-clear-btn");
    const expenseExtraForm = document.getElementById("expense-extra-form");
    const expenseExtraInput = document.getElementById("expense-extra-input");
    const expenseExtraClearBtn = document.getElementById("expense-extra-clear-btn");

    if (expenseBudgetMonthInput) {
      expenseBudgetMonthInput.value = selectedBudgetMonth;
      expenseBudgetMonthInput.addEventListener("change", function () {
        const picked = expenseBudgetMonthInput.value;
        selectedBudgetMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(picked)
          ? picked
          : getTodayString().slice(0, 7);
        renderExpensesSection();
      });
    }

    if (expenseCurrencySelect) {
      expenseCurrencySelect.addEventListener("change", function () {
        appState.expenseCurrency = expenseCurrencySelect.value || "$";
        saveState();
        renderAll();
      });
    }

    const saveMonthlyBudgetValue = function (monthKey, budgetVal) {
      if (!appState.monthlyBudgets || typeof appState.monthlyBudgets !== "object") {
        appState.monthlyBudgets = {};
      }
      const existingKeys = Object.keys(appState.monthlyBudgets);
      if (
        !Object.prototype.hasOwnProperty.call(appState.monthlyBudgets, monthKey) &&
        existingKeys.length >= 60
      ) {
        existingKeys.sort();
        delete appState.monthlyBudgets[existingKeys[0]];
      }
      appState.monthlyBudgets[monthKey] = budgetVal;
      if (monthKey === getTodayString().slice(0, 7)) {
        appState.monthlyBudget = budgetVal;
      }
    };

    const saveMonthlyExtraValue = function (monthKey, extraVal) {
      if (!appState.monthlyExtras || typeof appState.monthlyExtras !== "object") {
        appState.monthlyExtras = {};
      }
      const existingKeys = Object.keys(appState.monthlyExtras);
      if (
        !Object.prototype.hasOwnProperty.call(appState.monthlyExtras, monthKey) &&
        existingKeys.length >= 60
      ) {
        existingKeys.sort();
        delete appState.monthlyExtras[existingKeys[0]];
      }
      appState.monthlyExtras[monthKey] = Math.min(1000000000, Math.max(0, extraVal));
    };

    if (expenseBudgetForm) {
      expenseBudgetForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const monthKey =
          expenseBudgetMonthInput && /^\d{4}-(0[1-9]|1[0-2])$/.test(expenseBudgetMonthInput.value)
            ? expenseBudgetMonthInput.value
            : selectedBudgetMonth || getTodayString().slice(0, 7);
        selectedBudgetMonth = monthKey;

        const rawBudget = expenseBudgetInput ? parseFloat(expenseBudgetInput.value) : 0;
        const cleanBudget = !Number.isNaN(rawBudget) && rawBudget > 0 ? Math.min(rawBudget, 1000000000) : 0;
        saveMonthlyBudgetValue(monthKey, cleanBudget);
        if (expenseCurrencySelect) {
          appState.expenseCurrency = expenseCurrencySelect.value || "$";
        }
        saveState();
        renderAll();
        showMessage(
          cleanBudget > 0
            ? "Set " + formatMonthLabel(monthKey) + " budget to " + formatCurrency(cleanBudget) + "."
            : "Monthly budget turned off for " + formatMonthLabel(monthKey) + ".",
          false
        );
      });
    }

    if (expenseBudgetClearBtn) {
      expenseBudgetClearBtn.addEventListener("click", function () {
        const monthKey = selectedBudgetMonth || getTodayString().slice(0, 7);
        saveMonthlyBudgetValue(monthKey, 0);
        if (expenseBudgetInput) expenseBudgetInput.value = "";
        saveState();
        renderAll();
        showMessage("Monthly budget turned off for " + formatMonthLabel(monthKey) + ".", false);
      });
    }

    if (expenseExtraForm) {
      expenseExtraForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const monthKey =
          expenseBudgetMonthInput && /^\d{4}-(0[1-9]|1[0-2])$/.test(expenseBudgetMonthInput.value)
            ? expenseBudgetMonthInput.value
            : selectedBudgetMonth || getTodayString().slice(0, 7);
        selectedBudgetMonth = monthKey;
        const rawAdd = expenseExtraInput ? parseFloat(expenseExtraInput.value) : NaN;
        const addVal = Math.round(rawAdd * 100) / 100;
        if (!Number.isFinite(addVal) || addVal <= 0 || addVal > 1000000000) {
          showMessage("Please enter a valid extra amount greater than 0.", true);
          if (expenseExtraInput) expenseExtraInput.focus();
          return;
        }
        const currentExtra = getMonthlyExtraForMonth(monthKey);
        const nextExtra = Math.min(1000000000, Number((currentExtra + addVal).toFixed(2)));
        saveMonthlyExtraValue(monthKey, nextExtra);
        if (expenseExtraInput) expenseExtraInput.value = "";
        saveState();
        renderAll();
        showMessage(
          "Added " +
            formatCurrency(addVal) +
            " extra to " +
            formatMonthLabel(monthKey) +
            " (extra total: " +
            formatCurrency(nextExtra) +
            ").",
          false
        );
      });
    }

    if (expenseExtraClearBtn) {
      expenseExtraClearBtn.addEventListener("click", function () {
        const monthKey = selectedBudgetMonth || getTodayString().slice(0, 7);
        saveMonthlyExtraValue(monthKey, 0);
        saveState();
        renderAll();
        showMessage("Cleared extra allowance for " + formatMonthLabel(monthKey) + ".", false);
      });
    }

    const expenseForm = document.getElementById("expense-form");
    const expenseTitleInput = document.getElementById("expense-title");
    const expenseAmountInput = document.getElementById("expense-amount");
    const expenseCategoryInput = document.getElementById("expense-category");
    const expenseDateInput = document.getElementById("expense-date");
    const expenseErrorEl = document.getElementById("expense-error");

    if (expenseDateInput && !expenseDateInput.value) {
      expenseDateInput.value = getTodayString();
    }

    if (expenseForm) {
      expenseForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = expenseTitleInput ? expenseTitleInput.value.trim() : "";
        const rawAmount = expenseAmountInput ? parseFloat(expenseAmountInput.value) : NaN;
        const cleanAmount = Math.round(rawAmount * 100) / 100;
        const category = expenseCategoryInput ? expenseCategoryInput.value : "Other";
        const date = expenseDateInput ? expenseDateInput.value : getTodayString();

        if (!title) {
          if (expenseErrorEl) {
            expenseErrorEl.textContent = "Please enter what you spent on.";
            expenseErrorEl.hidden = false;
          }
          if (expenseTitleInput) expenseTitleInput.focus();
          return;
        }

        if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || cleanAmount > 1000000000) {
          if (expenseErrorEl) {
            expenseErrorEl.textContent = "Please enter a valid amount greater than 0.";
            expenseErrorEl.hidden = false;
          }
          if (expenseAmountInput) expenseAmountInput.focus();
          return;
        }

        if (expenseErrorEl) expenseErrorEl.hidden = true;
        const added = addExpense(title, cleanAmount, category, date || getTodayString());
        if (!added) return;

        if (expenseTitleInput) expenseTitleInput.value = "";
        if (expenseAmountInput) expenseAmountInput.value = "";
      });
    }

    // Savings goal edit & quick save/withdraw handlers
    const savingsEditGoalBtn = document.getElementById("savings-edit-goal-btn");
    const savingsGoalForm = document.getElementById("savings-goal-form");
    const savingsGoalNameInput = document.getElementById("savings-goal-name-input");
    const savingsGoalTargetInput = document.getElementById("savings-goal-target-input");
    const savingsAddForm = document.getElementById("savings-add-form");
    const savingsAmountInput = document.getElementById("savings-amount-input");
    const savingsNoteInput = document.getElementById("savings-note-input");
    const savingsWithdrawBtn = document.getElementById("savings-withdraw-btn");
    const savingsErrorEl = document.getElementById("savings-error");

    if (savingsEditGoalBtn) {
      savingsEditGoalBtn.addEventListener("click", function () {
        editingSavingsGoal = !editingSavingsGoal;
        renderSavingsGoalCard();
        if (editingSavingsGoal && savingsGoalNameInput) {
          savingsGoalNameInput.focus();
        }
      });
    }

    if (savingsGoalForm) {
      savingsGoalForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const goalName = savingsGoalNameInput ? savingsGoalNameInput.value.trim() : "";
        const targetVal = savingsGoalTargetInput ? parseFloat(savingsGoalTargetInput.value) : NaN;
        if (!goalName) {
          if (savingsErrorEl) {
            savingsErrorEl.textContent = "Please enter a name for your savings goal.";
            savingsErrorEl.hidden = false;
          }
          if (savingsGoalNameInput) savingsGoalNameInput.focus();
          return;
        }
        if (!Number.isFinite(targetVal) || targetVal <= 0 || targetVal > 1000000000) {
          if (savingsErrorEl) {
            savingsErrorEl.textContent = "Please enter a valid savings target greater than 0.";
            savingsErrorEl.hidden = false;
          }
          if (savingsGoalTargetInput) savingsGoalTargetInput.focus();
          return;
        }
        if (savingsErrorEl) savingsErrorEl.hidden = true;
        updateSavingsGoal(goalName, targetVal);
      });
    }

    const handleSavingsSubmit = function (isWithdraw) {
      const rawAmt = savingsAmountInput ? parseFloat(savingsAmountInput.value) : NaN;
      const cleanAmt = Math.round(rawAmt * 100) / 100;
      const note = savingsNoteInput ? savingsNoteInput.value.trim() : "";
      if (!Number.isFinite(cleanAmt) || cleanAmt <= 0 || cleanAmt > 1000000000) {
        if (savingsErrorEl) {
          savingsErrorEl.textContent = "Please enter a valid savings amount greater than 0.";
          savingsErrorEl.hidden = false;
        }
        if (savingsAmountInput) savingsAmountInput.focus();
        return;
      }
      const currentSaved = Number(appState.savingsGoal && appState.savingsGoal.current) || 0;
      if (isWithdraw && currentSaved <= 0) {
        if (savingsErrorEl) {
          savingsErrorEl.textContent = "Your savings balance is already " + formatCurrency(0) + ".";
          savingsErrorEl.hidden = false;
        }
        if (savingsAmountInput) savingsAmountInput.focus();
        return;
      }
      if (savingsErrorEl) savingsErrorEl.hidden = true;
      const saved = addSavingsTransaction(cleanAmt, note, isWithdraw);
      if (!saved) return;
      if (savingsAmountInput) savingsAmountInput.value = "";
      if (savingsNoteInput) savingsNoteInput.value = "";
    };

    if (savingsAddForm) {
      savingsAddForm.addEventListener("submit", function (event) {
        event.preventDefault();
        handleSavingsSubmit(false);
      });
    }

    if (savingsWithdrawBtn) {
      savingsWithdrawBtn.addEventListener("click", function () {
        handleSavingsSubmit(true);
      });
    }

    document.querySelectorAll("[data-expense-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.expenseFilter = btn.getAttribute("data-expense-filter") || "all";
        saveState();
        renderExpensesSection();
      });
    });

    const expenseCategoryFilter = document.getElementById("expense-category-filter");
    if (expenseCategoryFilter) {
      expenseCategoryFilter.addEventListener("change", function () {
        appState.expenseCategoryFilter = expenseCategoryFilter.value || "all";
        saveState();
        renderExpensesSection();
      });
    }

    // Reset today's habits button
    const resetTodayBtn = document.getElementById("reset-today-habits-btn");
    if (resetTodayBtn) {
      resetTodayBtn.addEventListener("click", resetTodayHabits);
    }

    // Intro loading screen Enter & Welcome Guide buttons
    const enterAppBtn = document.getElementById("enter-app-btn");
    if (enterAppBtn) {
      enterAppBtn.addEventListener("click", enterMainApp);
    }

    const showIntroBtn = document.getElementById("show-intro-btn");
    if (showIntroBtn) {
      showIntroBtn.addEventListener("click", openIntroScreen);
    }

    // Google Sign-In & Sign-Out buttons (intro + header)
    const handleGoogleSignIn = function () {
      if (!window.sunseedFirebase) {
        showMessage("Google Sign-In is still initializing. Please try again in a moment.", true);
        return;
      }
      window.sunseedFirebase
        .signInWithGoogle()
        .then(function (profile) {
          if (profile) {
            showMessage("Welcome, " + (profile.displayName || "Friend") + "! Synced with Google.", false);
          }
        })
        .catch(function (err) {
          const code = err && err.code ? String(err.code) : "";
          if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
            showMessage("Google sign-in was cancelled.", true, 5000);
          } else if (code === "auth/popup-blocked") {
            showMessage("Sign-in popup was blocked by your browser. Allow popups for this site and try again.", true, 7000);
          } else if (code === "auth/unauthorized-domain") {
            showMessage("This app domain must be added to Firebase Authentication Authorized Domains in Firebase Console.", true, 7000);
          } else if (code === "auth/network-request-failed") {
            showMessage("Network error during Google sign-in. Check your connection and try again.", true, 6000);
          } else {
            showMessage("Could not sign in with Google right now. Please allow popups/cookies and try again.", true, 6000);
          }
        });
    };

    const handleGoogleSignOut = function () {
      if (!window.sunseedFirebase) return;
      window.sunseedFirebase
        .signOutUser()
        .then(function () {
          showMessage("Signed out. Switched back to local browser mode.", false);
        })
        .catch(function () {
          showMessage("Could not sign out right now. Please try again.", true);
        });
    };

    const introGoogleBtn = document.getElementById("intro-google-btn");
    if (introGoogleBtn) introGoogleBtn.addEventListener("click", handleGoogleSignIn);

    const headerGoogleLoginBtn = document.getElementById("header-google-login-btn");
    if (headerGoogleLoginBtn) headerGoogleLoginBtn.addEventListener("click", handleGoogleSignIn);

    const introSignOutBtn = document.getElementById("intro-signout-btn");
    if (introSignOutBtn) introSignOutBtn.addEventListener("click", handleGoogleSignOut);

    const profileGoogleSignInBtn = document.getElementById("profile-google-signin-btn");
    if (profileGoogleSignInBtn) profileGoogleSignInBtn.addEventListener("click", handleGoogleSignIn);

    const profileGoogleSignOutBtn = document.getElementById("profile-google-signout-btn");
    if (profileGoogleSignOutBtn) profileGoogleSignOutBtn.addEventListener("click", handleGoogleSignOut);

    // Garden Shop & Collection Book top-right buttons & modals
    const openGardenShopBtn = document.getElementById("open-garden-shop-btn");
    const gardenShopModal = document.getElementById("garden-shop-modal");
    const gardenShopCloseBtn = document.getElementById("garden-shop-close-btn");
    const openCollectionBookBtn = document.getElementById("open-collection-book-btn");
    const collectionBookModal = document.getElementById("collection-book-modal");
    const collectionBookCloseBtn = document.getElementById("collection-book-close-btn");
    const saveFlowerModal = document.getElementById("save-flower-modal");
    const saveFlowerCloseBtn = document.getElementById("save-flower-close-btn");
    const saveFlowerCancelBtn = document.getElementById("save-flower-cancel-btn");
    const saveFlowerForm = document.getElementById("save-flower-form");

    if (openGardenShopBtn) {
      openGardenShopBtn.addEventListener("click", openGardenShopModal);
    }

    if (gardenShopCloseBtn) {
      gardenShopCloseBtn.addEventListener("click", closeGardenShopModal);
    }

    if (gardenShopModal) {
      gardenShopModal.addEventListener("click", function (event) {
        if (event.target === gardenShopModal) {
          closeGardenShopModal();
        }
      });
    }

    if (openCollectionBookBtn) {
      openCollectionBookBtn.addEventListener("click", openCollectionBookModal);
    }

    if (collectionBookCloseBtn) {
      collectionBookCloseBtn.addEventListener("click", closeCollectionBookModal);
    }

    if (collectionBookModal) {
      collectionBookModal.addEventListener("click", function (event) {
        if (event.target === collectionBookModal) {
          closeCollectionBookModal();
        }
      });
    }

    if (saveFlowerCloseBtn) {
      saveFlowerCloseBtn.addEventListener("click", closeSaveFlowerModal);
    }

    if (saveFlowerCancelBtn) {
      saveFlowerCancelBtn.addEventListener("click", closeSaveFlowerModal);
    }

    if (saveFlowerModal) {
      saveFlowerModal.addEventListener("click", function (event) {
        if (event.target === saveFlowerModal) {
          closeSaveFlowerModal();
        }
      });
    }

    if (saveFlowerForm) {
      saveFlowerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (pendingBookPotIndex === null) return;
        const nameInput = document.getElementById("save-flower-name-input");
        const noteInput = document.getElementById("save-flower-note-input");
        saveFlowerToBook(
          pendingBookPotIndex,
          nameInput ? nameInput.value : "",
          noteInput ? noteInput.value : ""
        );
      });
    }

    // Profile customization, Showcase Titles & Title Unlocked modals
    const headerProfileBtn = document.getElementById("header-profile-btn");
    const homeTitleBadgeBtn = document.getElementById("home-profile-tagline");
    const profileModal = document.getElementById("profile-modal");
    const profileModalCloseBtn = document.getElementById("profile-modal-close-btn");
    const openTitlesModalBtn = document.getElementById("open-titles-modal-btn");
    const titlesModal = document.getElementById("titles-modal");
    const titlesModalCloseBtn = document.getElementById("titles-modal-close-btn");
    const titlesModalDoneBtn = document.getElementById("titles-modal-done-btn");
    const titleUnlockModal = document.getElementById("title-unlock-modal");
    const titleUnlockCloseBtn = document.getElementById("title-unlock-close-btn");
    const titleUnlockEquipBtn = document.getElementById("title-unlock-equip-btn");
    const titleUnlockViewAllBtn = document.getElementById("title-unlock-view-all-btn");
    const profileForm = document.getElementById("profile-form");
    const profileNicknameInput = document.getElementById("profile-nickname-input");
    const profileBioInput = document.getElementById("profile-bio-input");
    const profileEmojiInput = document.getElementById("profile-emoji-input");

    if (headerProfileBtn) {
      headerProfileBtn.addEventListener("click", openProfileModal);
    }

    if (homeTitleBadgeBtn) {
      homeTitleBadgeBtn.addEventListener("click", openTitlesModal);
    }

    if (openTitlesModalBtn) {
      openTitlesModalBtn.addEventListener("click", openTitlesModal);
    }

    if (titlesModalCloseBtn) {
      titlesModalCloseBtn.addEventListener("click", closeTitlesModal);
    }

    if (titlesModalDoneBtn) {
      titlesModalDoneBtn.addEventListener("click", closeTitlesModal);
    }

    if (titlesModal) {
      titlesModal.addEventListener("click", function (event) {
        if (event.target === titlesModal) {
          closeTitlesModal();
        }
      });
    }

    if (titleUnlockCloseBtn) {
      titleUnlockCloseBtn.addEventListener("click", closeTitleUnlockModal);
    }

    if (titleUnlockModal) {
      titleUnlockModal.addEventListener("click", function (event) {
        if (event.target === titleUnlockModal) {
          closeTitleUnlockModal();
        }
      });
    }

    if (titleUnlockEquipBtn) {
      titleUnlockEquipBtn.addEventListener("click", function () {
        if (!pendingUnlockSelectionId) {
          closeTitleUnlockModal();
          return;
        }
        const match = getAchievementProgressList().find(function (item) {
          return item.id === pendingUnlockSelectionId && item.unlocked;
        });
        if (match) {
          if (!appState.profile || typeof appState.profile !== "object") {
            appState.profile = getSafeProfile();
          }
          appState.profile.selectedTitleId = match.id;
          appState.profile.tagline = match.displayLabel.slice(0, 40);
          if (draftProfile) {
            draftProfile.selectedTitleId = match.id;
            draftProfile.tagline = match.displayLabel.slice(0, 40);
          }
          saveState();
          renderAll();
          showMessage('Equipped "' + match.displayLabel + '" as your showcase title!', false);
        }
        closeTitleUnlockModal();
      });
    }

    if (titleUnlockViewAllBtn) {
      titleUnlockViewAllBtn.addEventListener("click", function () {
        closeTitleUnlockModal();
        openTitlesModal();
      });
    }

    if (profileModalCloseBtn) {
      profileModalCloseBtn.addEventListener("click", closeProfileModal);
    }

    if (profileModal) {
      profileModal.addEventListener("click", function (event) {
        if (event.target === profileModal) {
          closeProfileModal();
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (titleUnlockModal && !titleUnlockModal.hidden) {
          closeTitleUnlockModal();
          return;
        }
        if (titlesModal && !titlesModal.hidden) {
          closeTitlesModal();
          return;
        }
        if (saveFlowerModal && !saveFlowerModal.hidden) {
          closeSaveFlowerModal();
          return;
        }
        if (collectionBookModal && !collectionBookModal.hidden) {
          closeCollectionBookModal();
          return;
        }
        if (gardenShopModal && !gardenShopModal.hidden) {
          closeGardenShopModal();
          return;
        }
        if (profileModal && !profileModal.hidden) {
          closeProfileModal();
        }
      }
    });

    document.querySelectorAll("[data-avatar-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!draftProfile) draftProfile = getSafeProfile();
        const mode = btn.getAttribute("data-avatar-mode") || "pixel";
        draftProfile.avatarMode = mode;
        renderProfilePreview(draftProfile);
        renderProfileModalControls(draftProfile);
      });
    });

    [profileNicknameInput, profileBioInput, profileEmojiInput].forEach(function (inputEl) {
      if (!inputEl) return;
      inputEl.addEventListener("input", function () {
        if (!draftProfile) draftProfile = getSafeProfile();
        draftProfile.nickname = profileNicknameInput ? profileNicknameInput.value.slice(0, 40) : "";
        draftProfile.bio = profileBioInput ? profileBioInput.value.slice(0, 100) : "";
        draftProfile.customEmoji = profileEmojiInput ? profileEmojiInput.value.slice(0, 16) : "🌻";
        renderProfilePreview(draftProfile);
      });
    });

    const profileImageInput = document.getElementById("profile-image-input");
    const profileUploadBtn = document.getElementById("profile-upload-btn");
    const profileClearImageBtn = document.getElementById("profile-clear-image-btn");

    if (profileUploadBtn && profileImageInput) {
      profileUploadBtn.addEventListener("click", function () {
        profileImageInput.click();
      });
    }

    if (profileImageInput) {
      profileImageInput.addEventListener("change", function () {
        const file = profileImageInput.files && profileImageInput.files[0];
        if (!file) return;
        compressProfileImageFile(file)
          .then(function (dataUrl) {
            if (!draftProfile) draftProfile = getSafeProfile();
            draftProfile.customImage = dataUrl;
            draftProfile.avatarMode = "upload";
            renderProfilePreview(draftProfile);
            renderProfileModalControls(draftProfile);
          })
          .catch(function (err) {
            showMessage(err && err.message ? err.message : "Could not load that image.", true);
          })
          .finally(function () {
            profileImageInput.value = "";
          });
      });
    }

    if (profileClearImageBtn) {
      profileClearImageBtn.addEventListener("click", function () {
        if (!draftProfile) draftProfile = getSafeProfile();
        draftProfile.customImage = "";
        draftProfile.avatarMode = currentAuthUser && currentAuthUser.photoURL ? "google" : "pixel";
        renderProfilePreview(draftProfile);
        renderProfileModalControls(draftProfile);
      });
    }

    if (profileForm) {
      profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const base = draftProfile || getSafeProfile();
        const chosenTheme = base.accentColor || "pink";
        const equippedTitle = getTitleDisplayForProfile(base);
        const safeTitleId = equippedTitle ? base.selectedTitleId : "";
        appState.pageTheme = chosenTheme;
        appState.profile = {
          nickname: (profileNicknameInput ? profileNicknameInput.value : base.nickname).trim().slice(0, 40),
          tagline: equippedTitle.slice(0, 40),
          bio: (profileBioInput ? profileBioInput.value : base.bio).trim().slice(0, 100),
          avatarMode: getEffectiveAvatarMode(base),
          pixelAvatarId: base.pixelAvatarId || "sunflower",
          customEmoji: ((profileEmojiInput ? profileEmojiInput.value : base.customEmoji).trim() || "🌻").slice(0, 16),
          customImage: base.customImage || "",
          accentColor: chosenTheme,
          selectedTitleId: safeTitleId
        };
        saveState();
        closeProfileModal();
        renderAll();
        triggerPetalConfetti(16);
        showMessage("Saved your profile and theme!", false);
      });
    }

    // Reset sample data button (two-click inline confirmation)
    const resetDemoBtn = document.getElementById("reset-demo-btn");
    if (resetDemoBtn) {
      resetDemoBtn.addEventListener("click", function () {
        if (!resetConfirmArmed) {
          resetConfirmArmed = true;
          resetDemoBtn.textContent = "Click again to confirm reset";
          if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
          resetConfirmTimer = setTimeout(function () {
            resetConfirmArmed = false;
            resetDemoBtn.textContent = "Reset Demo Data";
          }, 4000);
          return;
        }

        resetConfirmArmed = false;
        if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
        resetDemoBtn.textContent = "Reset Demo Data";
        editingTaskId = null;
        editingHabitId = null;
        editingJournalId = null;
        editingReminderId = null;
        editingExpenseId = null;
        editingSavingsGoal = false;
        pendingBookPotIndex = null;
        editingBookEntryId = null;
        pendingTaskColor = "theme";
        pendingHabitColor = "theme";
        pendingJournalColor = "theme";
        pendingReminderColor = "theme";
        renderCreateFormColorPickers();
        selectedBudgetMonth = getTodayString().slice(0, 7);
        collapsedExpenseDays = {};
        const now = new Date();
        calendarViewYear = now.getFullYear();
        calendarViewMonth = now.getMonth();
        selectedCalendarDate = getTodayString();
        appState = createDefaultState();
        syncKnownAchievements();
        saveState();
        renderAll();
        detectLocalWeather(false);
        showMessage("Reset Sunseed back to sample starter data.", false);
      });
    }
  }

  let hasBoundFirebaseBridge = false;

  function initFirebaseAuthBridge() {
    if (hasBoundFirebaseBridge || !window.sunseedFirebase) return;
    hasBoundFirebaseBridge = true;
    window.sunseedFirebase.initAuthSync({
      getLocalState: function () {
        return appState;
      },
      onUserChanged: function (profile) {
        currentAuthUser = profile;
        if (!profile) {
          hasHydratedFromCloud = false;
        }
        renderAuthUi();
      },
      onCloudState: function (cloudState) {
        hasHydratedFromCloud = true;
        appState = normalizeState(cloudState);
        syncKnownAchievements();
        saveState(true);
        renderAll();
      },
      onCloudReady: function () {
        hasHydratedFromCloud = true;
      },
      onAuthError: function (rawMsg) {
        const lower = String(rawMsg || "").toLowerCase();
        if (lower.includes("quota exceeded")) {
          showMessage("Daily cloud database quota reached (resets tomorrow); using your local copy.", true, 7000);
        } else if (lower.includes("emailverified\":false")) {
          showMessage("Please verify your Google account email to enable cloud sync. Using local copy.", true, 7000);
        } else if (lower.includes("offline") || lower.includes("unavailable")) {
          showMessage("You appear to be offline; using your local copy.", true, 6000);
        } else if (lower.includes("permission")) {
          showMessage("Cloud sync could not access your account record. Try signing out and back in.", true, 7000);
        } else {
          showMessage("Could not sync account data from cloud. Using local copy.", true, 6000);
        }
      },
      onSyncError: function (rawMsg) {
        const lower = String(rawMsg || "").toLowerCase();
        if (lower.includes("quota exceeded")) {
          showMessage("Saved locally. Daily cloud database quota was reached and resets tomorrow.", true, 7000);
        } else if (lower.includes("emailverified\":false")) {
          showMessage("Saved locally. Please verify your Google account email to sync to cloud.", true, 7000);
        } else if (lower.includes("permission")) {
          showMessage("Saved locally, but cloud sync lacked permission. Try signing out and back in.", true, 7000);
        } else if (lower.includes("offline") || lower.includes("unavailable")) {
          showMessage("Saved locally. You appear to be offline right now.", true, 6000);
        } else {
          showMessage("Saved locally, but cloud sync encountered an error.", true, 6000);
        }
      }
    });
  }

  window.addEventListener("sunseed:firebase-ready", initFirebaseAuthBridge);

  // --------------------------------------------------------------------------
  // 10. Initialize App on DOM Ready
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", function () {
    try {
      syncKnownAchievements();
      populateStaticPixelArt();
      bindEventListeners();
      initFirebaseAuthBridge();
      switchSection(activeSection);
      startIntroLoadingAnimation();
      detectLocalWeather(false);
    } catch (err) {
      console.error("Sunseed initialization error:", err);
      showMessage("Recovered from a startup data issue using safe defaults.", true, 6000);
    }
  });
})();
