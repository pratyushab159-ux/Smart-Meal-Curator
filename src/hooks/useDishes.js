import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase.js";

export function useDishes(userId) {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setDishes([]);
      setLoading(false);
      return undefined;
    }

    const dishesRef = collection(db, "users", userId, "dishes");
    const dishesQuery = query(dishesRef, orderBy("name"));

    const unsubscribe = onSnapshot(dishesQuery, (snapshot) => {
      const nextDishes = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
      setDishes(nextDishes);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  async function addDish({ name, mealTimes, role }) {
    const dishesRef = collection(db, "users", userId, "dishes");
    const payload = {
      name: name.trim(),
      mealTimes,
      createdAt: serverTimestamp(),
    };

    if (role) {
      payload.role = role;
    }

    await addDoc(dishesRef, payload);
  }

  async function updateDish(dishId, { name, mealTimes, role }) {
    const dishRef = doc(db, "users", userId, "dishes", dishId);
    const payload = {
      name: name.trim(),
      mealTimes,
    };

    if (role) {
      payload.role = role;
    } else {
      payload.role = deleteField();
    }

    await updateDoc(dishRef, payload);
  }

  async function deleteDish(dishId) {
    const dishRef = doc(db, "users", userId, "dishes", dishId);
    await deleteDoc(dishRef);
  }

  return {
    dishes,
    loading,
    addDish,
    updateDish,
    deleteDish,
  };
}
