import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import {
  DISH_ROLE_ICONS,
  DISH_ROLES,
  DISH_TABS,
  MEAL_TIME_ICONS,
} from "../constants.js";
import { useDishes } from "../hooks/useDishes.js";
import DishFormFields from "../components/DishFormFields.jsx";
import { DeleteIcon, EditIcon } from "../components/ActionButtons.jsx";

const EMPTY_FORM = {
  name: "",
  mealTimes: [],
  role: "",
};

function formatMealTimes(mealTimes) {
  return mealTimes
    .map((mealTime) => `${MEAL_TIME_ICONS[mealTime]} ${mealTime}`)
    .join(" · ");
}

export default function MyDishes() {
  const { user } = useAuth();
  const { dishes, loading, addDish, updateDish, deleteDish } = useDishes(user.uid);
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [addError, setAddError] = useState("");
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editError, setEditError] = useState("");
  const [editingDish, setEditingDish] = useState(null);
  const [activeTab, setActiveTab] = useState("All Dishes");
  const [searchQuery, setSearchQuery] = useState("");

  const sortedDishes = useMemo(
    () => [...dishes].sort((a, b) => a.name.localeCompare(b.name)),
    [dishes]
  );

  const filteredDishes = useMemo(() => {
    let results = sortedDishes;

    if (activeTab !== "All Dishes") {
      results = results.filter((dish) => (dish.mealTimes || []).includes(activeTab));
    }

    const query = searchQuery.trim().toLowerCase();
    if (query) {
      results = results.filter((dish) => dish.name.toLowerCase().includes(query));
    }

    return results;
  }, [activeTab, searchQuery, sortedDishes]);

  async function handleAddSubmit(event) {
    event.preventDefault();

    if (!addForm.name.trim()) {
      setAddError("Please enter a dish name.");
      return;
    }

    if (addForm.mealTimes.length === 0) {
      setAddError("Pick at least one meal time for this dish.");
      return;
    }

    await addDish(addForm);
    setAddForm(EMPTY_FORM);
    setAddError("");
  }

  function openEditModal(dish) {
    setEditingDish(dish);
    setEditForm({
      name: dish.name,
      mealTimes: dish.mealTimes || [],
      role: dish.role || "",
    });
    setEditError("");
  }

  function closeEditModal() {
    setEditingDish(null);
    setEditForm(EMPTY_FORM);
    setEditError("");
  }

  async function handleEditSubmit(event) {
    event.preventDefault();

    if (!editForm.name.trim()) {
      setEditError("Please enter a dish name.");
      return;
    }

    if (editForm.mealTimes.length === 0) {
      setEditError("Pick at least one meal time for this dish.");
      return;
    }

    await updateDish(editingDish.id, editForm);
    closeEditModal();
  }

  async function handleDelete(dishId) {
    const confirmed = window.confirm("Delete this dish?");
    if (!confirmed) return;

    if (editingDish?.id === dishId) {
      closeEditModal();
    }

    await deleteDish(dishId);
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>My Dishes</h1>
          <p className="subtitle">
            Build your personal menu once — so you never have to remember what you
            can cook.
          </p>
        </div>
      </header>

      <section className="card">
        <h2>Add a dish</h2>

        <form className="dish-form" onSubmit={handleAddSubmit}>
          <DishFormFields form={addForm} setForm={setAddForm} error={addError} />
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Add dish
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="dish-list-header">
          <h2>Your dishes</h2>
          <label className="dish-search">
            <span className="sr-only">Search dishes</span>
            <input
              type="search"
              value={searchQuery}
              placeholder="Search dishes..."
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>
        </div>

        <div className="dish-tabs" role="tablist" aria-label="Filter dishes">
          {DISH_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`dish-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "All Dishes" ? tab : `${MEAL_TIME_ICONS[tab]} ${tab}`}
            </button>
          ))}
        </div>

        {loading && <p className="muted">Loading dishes...</p>}

        {!loading && filteredDishes.length === 0 && (
          <p className="muted empty-dishes">
            {searchQuery.trim()
              ? `No dishes match "${searchQuery.trim()}".`
              : activeTab === "All Dishes"
                ? "No dishes yet. Add your first one above."
                : `No dishes tagged for ${activeTab} yet.`}
          </p>
        )}

        <ul className="dish-list compact">
          {filteredDishes.map((dish) => {
            const roleMeta = dish.role
              ? DISH_ROLES.find((item) => item.value === dish.role)
              : null;

            return (
              <li key={dish.id} className="dish-row-compact">
                <div className="dish-name-actions">
                  <strong className="dish-row-name">{dish.name}</strong>
                  <button
                    type="button"
                    className="dish-action-btn"
                    onClick={() => openEditModal(dish)}
                    aria-label={`Edit ${dish.name}`}
                    title="Edit"
                  >
                    <EditIcon />
                  </button>
                  <button
                    type="button"
                    className="dish-action-btn"
                    onClick={() => handleDelete(dish.id)}
                    aria-label={`Delete ${dish.name}`}
                    title="Delete"
                  >
                    <DeleteIcon />
                  </button>
                </div>

                <div className="dish-row-meta">
                  <span className="dish-meal-times-text">
                    {formatMealTimes(dish.mealTimes || [])}
                  </span>
                  <span className={`dish-type-pill ${dish.role ? "" : "missing"}`}>
                    {roleMeta
                      ? `${DISH_ROLE_ICONS[dish.role]} ${roleMeta.label}`
                      : "Dish type missing"}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {editingDish && (
        <div className="modal-overlay" onClick={closeEditModal}>
          <div
            className="modal-card"
            role="dialog"
            aria-labelledby="edit-dish-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h2 id="edit-dish-title">Edit dish</h2>
              <button
                type="button"
                className="modal-close"
                onClick={closeEditModal}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form className="dish-form" onSubmit={handleEditSubmit}>
              <DishFormFields
                form={editForm}
                setForm={setEditForm}
                error={editError}
              />
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Save changes
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeEditModal}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
