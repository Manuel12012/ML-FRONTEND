
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Prediction from "./pages/Prediction";
import Evaluations from "./pages/Evaluations";
import PredictionComparison from "./pages/PredictionComparison";

import Layout from "./components/Layout";
import { useAuth } from "./context/AuthContext";

// ============================================================
// PROTEGER RUTAS
// ============================================================

function ProtectedRoute() {
  const { authenticated } = useAuth();

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Layout />;
}

// ============================================================
// PROTEGER LOGIN
// ============================================================

function PublicRoute() {
  const { authenticated } = useAuth();

  if (authenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Login />;
}

// ============================================================
// APP
// ============================================================

function App() {
  const { authenticated } = useAuth();

  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={<PublicRoute />}
        />

        {/* RUTAS PROTEGIDAS */}
        <Route element={<ProtectedRoute />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/proyectos"
            element={<Projects />}
          />

          <Route
            path="/prediccion"
            element={<Prediction />}
          />

          <Route
            path="/evaluaciones"
            element={<Evaluations />}
          />

          <Route
            path="/prediction-comparison"
            element={<PredictionComparison />}
          />

        </Route>

        {/* RUTAS NO ENCONTRADAS */}
        <Route
          path="*"
          element={
            <Navigate
              to={authenticated ? "/dashboard" : "/login"}
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
