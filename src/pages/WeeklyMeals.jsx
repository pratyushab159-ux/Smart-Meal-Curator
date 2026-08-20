import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import {
  MEAL_TIMES,
  WEEKDAYS,
  formatDayDate,
  formatWeekKey,
  formatWeekLabel,
  getMonday,
} from "../constants.js";
import { useDishes } from "../hooks/useDishes.js";
import { useWeeklyPlan } from "../hooks/useWeeklyPlan.js";
import {
  curateWeeklyPlan,
  hasDishesForCuration,
  weekHasMeals,
} from "../utils/curateWeek.js";
import {
  curateWeeklyPlanWithAI,
  isAICurationAvailable,
} from "../utils/curateWithAI.js";
import ShareMealPlan from "../components/ShareMealPlan.jsx";
import {
  ActionTooltip,
  IconActionButton,
  ResetIcon,
  ShareIcon,
} from "../components/ActionButtons.jsx";
import {
  downloadMealPlanImage,
  downloadMealPlanPdf,
} from "../utils/shareMealPlan.js";

function MealSlot({ day, mealTime, options, selectedIds, dishMap, onAdd, onRemove }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef(null);

  const availableOptions = options.filter((dish) => !selectedIds.includes(dish.id));
  const hasOptions = options.length > 0;

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleClickOutside(event) {
      if (!containerRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  function handlePick(dishId) {
    onAdd(day, mealTime, dishId);
    setMenuOpen(false);
  }

  return (
    <div className="meal-slot-row compact">
      <div className="meal-slot-label compact">{mealTime}</div>

      <div className="meal-slot-content" ref={containerRef}>
        <div className="meal-items-row">
          {selectedIds.map((dishId) => (
            <span key={dishId} className="meal-item-text">
              {dishMap[dishId]?.name || "Removed dish"}
              <button
                type="button"
                className="meal-item-remove"
                onClick={() => onRemove(day, mealTime, dishId)}
                aria-label={`Remove ${dishMap[dishId]?.name || "dish"}`}
              >
                ×
              </button>
            </span>
          ))}

          {!hasOptions && selectedIds.length === 0 && (
            <span className="add-meal-hint">Add dishes from side bar</span>
          )}

          {hasOptions && availableOptions.length > 0 && (
            <div className="add-meal-wrap">
              {selectedIds.length === 0 ? (
                <button
                  type="button"
                  className="add-meal-link"
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  Add meal
                </button>
              ) : (
                <button
                  type="button"
                  className="add-meal-plus"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-label={`Add another ${mealTime} dish`}
                >
                  +
                </button>
              )}

              {menuOpen && (
                <div className="dish-picker-menu" role="menu">
                  {availableOptions.map((dish) => (
                    <button
                      key={dish.id}
                      type="button"
                      className="dish-picker-option"
                      role="menuitem"
                      onClick={() => handlePick(dish.id)}
                    >
                      {dish.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WeeklyMeals() {
  const { user } = useAuth();
  const weekStart = getMonday();
  const weekKey = formatWeekKey(weekStart);
  const weekLabel = formatWeekLabel(weekStart);
  const [curating, setCurating] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const shareRef = useRef(null);
  const shareMenuRef = useRef(null);

  const { dishes, loading: dishesLoading } = useDishes(user.uid);
  const { plan, loading: planLoading, savePlan, resetPlan } = useWeeklyPlan(
    user.uid,
    weekKey
  );

  const dishMap = useMemo(
    () => Object.fromEntries(dishes.map((dish) => [dish.id, dish])),
    [dishes]
  );

  function dishesForMealTime(mealTime) {
    return dishes.filter((dish) => (dish.mealTimes || []).includes(mealTime));
  }

  async function addDishToSlot(day, mealTime, dishId) {
    if (!dishId) return;

    const currentIds = plan.meals?.[day]?.[mealTime] || [];
    if (currentIds.includes(dishId)) return;

    const nextPlan = {
      ...plan,
      meals: {
        ...plan.meals,
        [day]: {
          ...plan.meals[day],
          [mealTime]: [...currentIds, dishId],
        },
      },
    };

    await savePlan(nextPlan);
  }

  async function removeDishFromSlot(day, mealTime, dishId) {
    const currentIds = plan.meals?.[day]?.[mealTime] || [];

    const nextPlan = {
      ...plan,
      meals: {
        ...plan.meals,
        [day]: {
          ...plan.meals[day],
          [mealTime]: currentIds.filter((id) => id !== dishId),
        },
      },
    };

    await savePlan(nextPlan);
  }

  async function handleReset() {
    const confirmed = window.confirm(
      "Reset this week? This clears all dishes from every day."
    );
    if (!confirmed) return;
    await resetPlan();
  }

  async function handleCurate() {
    if (dishes.length === 0) {
      window.alert("Add a few dishes in My Dishes first, then come back to curate.");
      return;
    }

    if (!hasDishesForCuration(dishes)) {
      window.alert("Add a few dishes with meal times in My Dishes first.");
      return;
    }

    const hasExistingMeals = weekHasMeals(plan);
    const confirmed = window.confirm(
      hasExistingMeals
        ? "Curate my meals will replace your current plan with a fresh, varied week based on your dishes. Continue?"
        : "Curate my meals will fill this week with balanced meals from your dish list. Continue?"
    );

    if (!confirmed) return;

    setCurating(true);

    try {
      let curatedPlan = null;

      if (isAICurationAvailable()) {
        curatedPlan = await curateWeeklyPlanWithAI(dishes);
      }

      if (!curatedPlan) {
        curatedPlan = curateWeeklyPlan(dishes);
      }

      await savePlan(curatedPlan);
    } catch (error) {
      console.error("AI curation failed:", error);
      window.alert(
        `Smart curation could not connect (${error.message}). We used our built-in Indian meal rules instead.`
      );
      await savePlan(curateWeeklyPlan(dishes));
    } finally {
      setCurating(false);
    }
  }

  const loading = dishesLoading || planLoading;

  useEffect(() => {
    if (!shareMenuOpen) return undefined;

    function handleClickOutside(event) {
      if (!shareMenuRef.current?.contains(event.target)) {
        setShareMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [shareMenuOpen]);

  async function handleShare(type) {
    setShareMenuOpen(false);

    if (!weekHasMeals(plan)) {
      window.alert("Add some meals to your week before sharing.");
      return;
    }

    if (!shareRef.current) return;

    setSharing(true);

    try {
      const filenameBase = `weekly-meal-plan-${weekKey}`;

      if (type === "image") {
        await downloadMealPlanImage(shareRef.current, `${filenameBase}.png`);
      } else {
        await downloadMealPlanPdf(shareRef.current, `${filenameBase}.pdf`);
      }
    } catch (error) {
      console.error("Share failed:", error);
      window.alert("Could not create your share file. Please try again.");
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="page weekly-page">
      <header className="page-header">
        <div>
          <h1>This Week&apos;s Meals</h1>
          <p className="subtitle">
            {weekLabel} · Plan once and lighten the mental load for the week.
          </p>
        </div>

        <div className="page-actions compact">
          <ActionTooltip
            label="Share"
            description="Share your weekly meal plan with family or roommates as an image or PDF."
            hidden={shareMenuOpen}
          >
            <div className="share-menu-wrap" ref={shareMenuRef}>
              <IconActionButton
                label="Share weekly meal plan"
                onClick={() => setShareMenuOpen((open) => !open)}
                disabled={sharing || loading}
              >
                <ShareIcon />
              </IconActionButton>

              {shareMenuOpen && (
                <div className="share-menu" role="menu">
                  <button
                    type="button"
                    className="share-menu-item"
                    onClick={() => handleShare("image")}
                  >
                    Save as image
                  </button>
                  <button
                    type="button"
                    className="share-menu-item"
                    onClick={() => handleShare("pdf")}
                  >
                    Save as PDF
                  </button>
                </div>
              )}
            </div>
          </ActionTooltip>

          <ActionTooltip
            label="Reset week"
            description="Clear all meals added for this week."
          >
            <IconActionButton label="Reset week" onClick={handleReset}>
              <ResetIcon />
            </IconActionButton>
          </ActionTooltip>

          <ActionTooltip
            label="Curate my meals"
            description="We'll build your week from your dishes using smart Indian meal rules and AI."
          >
            <button
              type="button"
              className="btn btn-primary btn-compact"
              onClick={handleCurate}
              disabled={curating}
            >
              {curating ? "Curating..." : "Curate my meals"}
            </button>
          </ActionTooltip>
        </div>
      </header>

      {curating && (
        <div className="empty-banner card">
          <p>Building a balanced Indian week from your dishes...</p>
        </div>
      )}

      {loading && <p className="muted">Loading your meal plan...</p>}

      {!loading && dishes.length === 0 && (
        <div className="empty-banner card">
          <p>
            Start in <strong>My Dishes</strong> from the menu — add a few meals you
            know, then come back here to plan or curate your week.
          </p>
        </div>
      )}

      {!loading && (
        <div className="weekly-cards grid-two">
          {WEEKDAYS.map((day, index) => (
            <article key={day} className="day-card compact">
              <header className="day-card-header compact">
                <h2>{day}</h2>
                <span className="day-date">{formatDayDate(weekStart, index)}</span>
              </header>

              <div className="day-meals compact">
                {MEAL_TIMES.map((mealTime) => (
                  <MealSlot
                    key={mealTime}
                    day={day}
                    mealTime={mealTime}
                    options={dishesForMealTime(mealTime)}
                    selectedIds={plan.meals?.[day]?.[mealTime] || []}
                    dishMap={dishMap}
                    onAdd={addDishToSlot}
                    onRemove={removeDishFromSlot}
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="share-capture-root" aria-hidden="true">
        <div ref={shareRef}>
          <ShareMealPlan
            weekStart={weekStart}
            plan={plan}
            dishMap={dishMap}
            plannerName={user.displayName}
          />
        </div>
      </div>
    </div>
  );
}
