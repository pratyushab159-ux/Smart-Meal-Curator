import {
  DISH_ROLE_ICONS,
  DISH_ROLES,
  MEAL_TIMES,
  MEAL_TIME_ICONS,
} from "../constants.js";

export default function DishFormFields({ form, setForm, error }) {
  function toggleMealTime(mealTime) {
    setForm((current) => ({
      ...current,
      mealTimes: current.mealTimes.includes(mealTime)
        ? current.mealTimes.filter((value) => value !== mealTime)
        : [...current.mealTimes, mealTime],
    }));
  }

  return (
    <>
      <label className="field">
        <span>Dish name</span>
        <input
          type="text"
          value={form.name}
          placeholder="e.g. Pasta, Biryani, Idly"
          onChange={(event) =>
            setForm((current) => ({ ...current, name: event.target.value }))
          }
        />
      </label>

      <fieldset className="meal-time-fieldset">
        <legend>Meal times</legend>
        <div className="checkbox-grid">
          {MEAL_TIMES.map((mealTime) => (
            <label key={mealTime} className="checkbox-pill">
              <input
                type="checkbox"
                checked={form.mealTimes.includes(mealTime)}
                onChange={() => toggleMealTime(mealTime)}
              />
              <span>
                {MEAL_TIME_ICONS[mealTime]} {mealTime}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="optional-role-section">
        <div className="optional-role-header">
          <span className="optional-role-label">
            Dish type <span className="optional-tag">optional</span>
          </span>
          <span className="optional-role-hint">
            Helps us curate more accurate meal combinations. If you skip this,
            our AI curator will figure out the type for you.
          </span>
        </div>
        <div className="role-pills-compact">
          {DISH_ROLES.map((role) => (
            <button
              key={role.value}
              type="button"
              className={`role-pill-small ${form.role === role.value ? "selected" : ""}`}
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  role: current.role === role.value ? "" : role.value,
                }))
              }
            >
              {DISH_ROLE_ICONS[role.value]} {role.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
    </>
  );
}
