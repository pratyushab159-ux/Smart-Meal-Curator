import {
  MEAL_TIMES,
  WEEKDAYS,
  formatDayDate,
  formatWeekLabel,
} from "../constants.js";

function formatMealDishes(selectedIds, dishMap) {
  if (!selectedIds.length) return "—";

  return selectedIds
    .map((dishId) => dishMap[dishId]?.name || "Removed dish")
    .join(", ");
}

export default function ShareMealPlan({ weekStart, plan, dishMap, plannerName }) {
  const weekLabel = formatWeekLabel(weekStart);

  return (
    <div className="share-meal-plan">
      <header className="share-header">
        <p className="share-eyebrow">Weekly Meal Planner</p>
        <h1 className="share-title">This Week&apos;s Meals</h1>
        <p className="share-subtitle">{weekLabel}</p>
        {plannerName && <p className="share-byline">Planned by {plannerName}</p>}
      </header>

      <div className="share-days-grid">
        {WEEKDAYS.map((day, index) => (
          <section key={day} className="share-day-card">
            <header className="share-day-header">
              <h2>{day}</h2>
              <span>{formatDayDate(weekStart, index)}</span>
            </header>

            <div className="share-day-meals">
              {MEAL_TIMES.map((mealTime) => (
                <div key={mealTime} className="share-meal-row">
                  <span className="share-meal-label">{mealTime}</span>
                  <span className="share-meal-dishes">
                    {formatMealDishes(plan.meals?.[day]?.[mealTime] || [], dishMap)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="share-footer">Made with Weekly Meal Planner</footer>
    </div>
  );
}
