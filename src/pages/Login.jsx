import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { user, loading, signInWithGoogle } = useAuth();
  const [error, setError] = useState("");

  if (!loading && user) {
    return <Navigate to="/weekly-meals" replace />;
  }

  async function handleSignIn() {
    setError("");

    try {
      await signInWithGoogle();
    } catch (signInError) {
      setError("Could not sign in with Google. Please try again.");
      console.error(signInError);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <p className="eyebrow">For busy adults</p>
        <h1>Weekly Meal Planner</h1>
        <p className="subtitle">
          Plan your week, save your favorite dishes, and pick meals in seconds.
        </p>

        <button type="button" className="btn btn-primary" onClick={handleSignIn}>
          Continue with Google
        </button>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
