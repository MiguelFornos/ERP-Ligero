
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Product";
import Customers from "./pages/Customers";
import PrivateRoute from "./routes/PrivateRoute";
import Sales from "./pages/Sales";

function App() {
  const token = localStorage.getItem("token");

  return (
    <BrowserRouter>

      {/* Sistema global de notificaciones */}
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        duration={4000}
      />

      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/products"
          element={
            <PrivateRoute>
              <Products />
            </PrivateRoute>
          }
        />

        <Route
          path="/customers"
          element={
            <PrivateRoute>
              <Customers />
            </PrivateRoute>
          }
        />

        <Route
          path="/"
          element={
            token
              ? <Navigate to="/dashboard" />
              : <Navigate to="/login" />
          }
        />

        <Route
          path="/sales"
          element={
            <PrivateRoute>
              <Sales />
            </PrivateRoute>
          }
        />

        <Route
          path="*"
          element={<h2>404 - Página no encontrada</h2>}
        />
      </Routes>

    </BrowserRouter>
  );
}

export default App;

