import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { createEmptyWeeklyPlan } from "../constants.js";
import { db } from "../firebase.js";

export function useWeeklyPlan(userId, weekKey) {
  const [plan, setPlan] = useState(createEmptyWeeklyPlan());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !weekKey) {
      setPlan(createEmptyWeeklyPlan());
      setLoading(false);
      return undefined;
    }

    const planRef = doc(db, "users", userId, "weeklyPlans", weekKey);

    const unsubscribe = onSnapshot(planRef, (snapshot) => {
      if (snapshot.exists()) {
        setPlan(snapshot.data());
      } else {
        setPlan(createEmptyWeeklyPlan());
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [userId, weekKey]);

  async function savePlan(nextPlan) {
    const planRef = doc(db, "users", userId, "weeklyPlans", weekKey);
    await setDoc(
      planRef,
      {
        ...nextPlan,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  }

  async function resetPlan() {
    await savePlan(createEmptyWeeklyPlan());
  }

  return {
    plan,
    loading,
    savePlan,
    resetPlan,
  };
}
