export const MEAL_TIMES = ["Breakfast", "Lunch", "Dinner", "Snacks"];

export const DISH_ROLES = [
  {
    value: "complete",
    label: "Complete meal",
    hint: "Stands alone — e.g. Paratha, Pasta, Biryani",
  },
  {
    value: "main",
    label: "Main",
    hint: "Needs sides — e.g. Idly, Dosa, Rice",
  },
  {
    value: "accompaniment",
    label: "Accompaniment",
    hint: "Goes with a main — e.g. Sambar, Rasam, Chutney",
  },
];

export const DISH_ROLE_ICONS = {
  complete: "🍽️",
  main: "🍚",
  accompaniment: "🥗",
};

export const MEAL_TIME_ICONS = {
  Breakfast: "🍳",
  Lunch: "☀️",
  Dinner: "🌙",
  Snacks: "🍪",
};

export const DISH_TABS = ["All Dishes", ...MEAL_TIMES];

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function getMonday(date = new Date()) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() + diff);
  return copy;
}

export function formatWeekKey(date) {
  return date.toISOString().slice(0, 10);
}

export function formatWeekLabel(startDate) {
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);

  const options = { month: "short", day: "numeric" };
  const start = startDate.toLocaleDateString(undefined, options);
  const end = endDate.toLocaleDateString(undefined, options);
  const year = startDate.getFullYear();

  return `${start} – ${end}, ${year}`;
}

export function formatDayDate(weekStart, dayIndex) {
  const date = new Date(weekStart);
  date.setDate(date.getDate() + dayIndex);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function createEmptyWeeklyPlan() {
  const meals = {};

  WEEKDAYS.forEach((day) => {
    meals[day] = {};
    MEAL_TIMES.forEach((mealTime) => {
      meals[day][mealTime] = [];
    });
  });

  return { meals };
}
