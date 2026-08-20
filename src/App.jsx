import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import WeeklyMeals from "./pages/WeeklyMeals.jsx";
import MyDishes from "./pages/MyDishes.jsx";
import MyAccount from "./pages/MyAccount.jsx";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/weekly-meals" replace />} />
            <Route path="weekly-meals" element={<WeeklyMeals />} />
            <Route path="my-dishes" element={<MyDishes />} />
            <Route path="my-account" element={<MyAccount />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
