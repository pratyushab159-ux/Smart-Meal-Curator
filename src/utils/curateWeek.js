import { MEAL_TIMES, WEEKDAYS, createEmptyWeeklyPlan } from "../constants.js";

const BEVERAGE_KEYWORDS = [
  "coffee",
  "tea",
  "chai",
  "juice",
  "milk",
  "lassi",
  "horlicks",
  "boost",
];

const DAL_KEYWORDS = ["dal", "daal", "sambar", "sambhar", "rasam", "pappu", "pulusu"];
const CHUTNEY_KEYWORDS = ["chutney", "podi", "gunpowder"];
const CURRY_KEYWORDS = [
  "curry",
  "chicken",
  "mutton",
  "fish",
  "prawn",
  "poriyal",
  "sabzi",
  "fry",
  "kootu",
  "masala",
  "korma",
];

function shuffle(items) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function normalizeName(name) {
  return name.toLowerCase();
}

function matchesKeywords(name, keywords) {
  const normalized = normalizeName(name);
  return keywords.some((keyword) => normalized.includes(keyword));
}

function isBeverage(dish) {
  return matchesKeywords(dish.name, BEVERAGE_KEYWORDS);
}

function getRole(dish) {
  if (dish.role) return dish.role;
  return inferRoleFromName(dish.name);
}

function inferRoleFromName(name) {
  const normalized = normalizeName(name);

  if (
    matchesKeywords(normalized, [
      "biryani",
      "pasta",
      "sandwich",
      "pizza",
      "burger",
      "noodles",
    ])
  ) {
    return "complete";
  }

  if (
    matchesKeywords(normalized, CHUTNEY_KEYWORDS.concat(DAL_KEYWORDS, CURRY_KEYWORDS))
  ) {
    return "accompaniment";
  }

  if (
    matchesKeywords(normalized, ["idly", "idli", "dosa", "rice", "roti", "chapati"])
  ) {
    return "main";
  }

  return "complete";
}

function dishesForMealTime(dishes, mealTime) {
  return dishes.filter((dish) => (dish.mealTimes || []).includes(mealTime));
}

function groupByRole(dishes) {
  return {
    complete: dishes.filter((dish) => getRole(dish) === "complete"),
    main: dishes.filter((dish) => getRole(dish) === "main"),
    accompaniment: dishes.filter((dish) => getRole(dish) === "accompaniment"),
  };
}

function pickFromPool(pool, dayIndex, previousId = null) {
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  const rotated = shuffle(pool);
  let candidate = rotated[dayIndex % rotated.length];

  if (previousId && candidate.id === previousId) {
    candidate = rotated.find((dish) => dish.id !== previousId) || candidate;
  }

  return candidate;
}

function pickAccompaniment(pool, dayIndex, keywords, excludeIds = []) {
  const matches = pool.filter(
    (dish) =>
      matchesKeywords(dish.name, keywords) &&
      !excludeIds.includes(dish.id) &&
      !isBeverage(dish)
  );

  if (matches.length > 0) {
    return pickFromPool(matches, dayIndex);
  }

  return null;
}

function buildMealSlot(dishes, mealTime, dayIndex, previousSignature) {
  const pool = dishesForMealTime(dishes, mealTime);
  const { complete, main, accompaniment } = groupByRole(pool);
  const sides = accompaniment.filter((dish) => !isBeverage(dish));

  if (main.length > 0 && sides.length > 0) {
    const mainDish = pickFromPool(main, dayIndex, previousSignature?.mainId);
    const selected = [mainDish.id];

    if (mealTime === "Breakfast") {
      const chutney =
        pickAccompaniment(sides, dayIndex, CHUTNEY_KEYWORDS) ||
        pickAccompaniment(sides, dayIndex, DAL_KEYWORDS) ||
        pickFromPool(sides, dayIndex);

      if (chutney) selected.push(chutney.id);
    } else if (mealTime === "Lunch" || mealTime === "Dinner") {
      const dal = pickAccompaniment(sides, dayIndex, DAL_KEYWORDS);
      const curry = pickAccompaniment(
        sides,
        dayIndex,
        CURRY_KEYWORDS,
        dal ? [dal.id] : []
      );

      if (dal) selected.push(dal.id);
      if (curry) selected.push(curry.id);

      if (!dal && !curry) {
        const fallback = pickFromPool(sides, dayIndex);
        if (fallback) selected.push(fallback.id);
      }
    } else {
      const snackSide = pickFromPool(sides, dayIndex);
      if (snackSide) selected.push(snackSide.id);
    }

    return {
      ids: selected,
      signature: { mainId: mainDish.id },
    };
  }

  if (complete.length > 0) {
    const dish = pickFromPool(complete, dayIndex, previousSignature?.mainId);
    return { ids: [dish.id], signature: { mainId: dish.id } };
  }

  if (main.length > 0) {
    const dish = pickFromPool(main, dayIndex);
    return { ids: [dish.id], signature: { mainId: dish.id } };
  }

  return { ids: [], signature: null };
}

export function curateWeeklyPlan(dishes) {
  const plan = createEmptyWeeklyPlan();
  const previousSignatures = {};

  MEAL_TIMES.forEach((mealTime) => {
    previousSignatures[mealTime] = null;

    WEEKDAYS.forEach((day, dayIndex) => {
      const { ids, signature } = buildMealSlot(
        dishes,
        mealTime,
        dayIndex,
        previousSignatures[mealTime]
      );

      plan.meals[day][mealTime] = ids;
      previousSignatures[mealTime] = signature;
    });
  });

  return plan;
}

export function weekHasMeals(plan) {
  return WEEKDAYS.some((day) =>
    MEAL_TIMES.some((mealTime) => (plan.meals?.[day]?.[mealTime] || []).length > 0)
  );
}

export function hasDishesForCuration(dishes) {
  return dishes.some((dish) => (dish.mealTimes || []).length > 0);
}
