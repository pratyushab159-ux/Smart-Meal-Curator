import { MEAL_TIMES, WEEKDAYS, createEmptyWeeklyPlan } from "../constants.js";

const GEMINI_MODEL = "gemini-3.6-flash";

function buildPrompt(dishes) {
  const dishLines = dishes
    .map(
      (dish) =>
        `- id: ${dish.id} | name: ${dish.name} | role: ${dish.role || "not set"} | mealTimes: ${(dish.mealTimes || []).join(", ")}`
    )
    .join("\n");

  return `You are an expert in Indian home cooking and weekly meal planning.

Create a 7-day meal plan using ONLY the dishes listed below. Return valid JSON only.

DISHES:
${dishLines}

RULES:
1. Use only dish ids from the list above.
2. For dishes with role "not set", infer whether each is complete, main, or accompaniment based on Indian cooking norms before building meals.
3. "complete" dishes can appear alone in a meal slot.
4. "main" dishes must be paired with appropriate "accompaniment" dishes from the same meal time.
5. "accompaniment" dishes must NEVER appear alone.
6. Beverages like coffee or tea are not meal accompaniments for idly, dosa, or rice.
7. Breakfast examples: Idly + chutney, Dosa + sambar/chutney.
8. Lunch/Dinner with rice should usually include rice + dal/sambar/rasam + a curry/vegetable when available.
9. Do not repeat the exact same combination on consecutive days when alternatives exist.
10. Vary dishes across the week.
11. Snacks can be a single complete dish or a sensible small combination.

Return JSON in exactly this shape:
{
  "Monday": {
    "Breakfast": ["dishId1", "dishId2"],
    "Lunch": ["dishId3", "dishId4", "dishId5"],
    "Dinner": [],
    "Snacks": []
  },
  "Tuesday": { ... },
  "Wednesday": { ... },
  "Thursday": { ... },
  "Friday": { ... },
  "Saturday": { ... },
  "Sunday": { ... }
}`;
}

function extractJson(text) {
  const fenced = text.match(/```json\s*([\s\S]*?)```/);
  if (fenced) return fenced[1];

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return text.slice(start, end + 1);
  }

  return text;
}

function validatePlan(parsed, dishes) {
  const validIds = new Set(dishes.map((dish) => dish.id));
  const plan = createEmptyWeeklyPlan();

  WEEKDAYS.forEach((day) => {
    MEAL_TIMES.forEach((mealTime) => {
      const ids = parsed?.[day]?.[mealTime] || [];
      plan.meals[day][mealTime] = ids.filter((id) => validIds.has(id));
    });
  });

  return plan;
}

async function readApiError(response) {
  try {
    const data = await response.json();
    return data?.error?.message || `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function curateWeeklyPlanWithAI(dishes) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(dishes) }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!response.ok) {
    const message = await readApiError(response);
    throw new Error(message);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("AI returned an empty response");
  }

  const parsed = JSON.parse(extractJson(text));
  return validatePlan(parsed, dishes);
}

export function isAICurationAvailable() {
  return Boolean(import.meta.env.VITE_GEMINI_API_KEY);
}
