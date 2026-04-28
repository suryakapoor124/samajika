import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Login } from "./components/Login";
import { Signup } from "./components/Signup";
import { Feed } from "./components/Feed";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./AuthContext";

function App() {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/feed" /> : <Login />}
        />
        <Route
          path="/signup"
          element={user ? <Navigate to="/feed" /> : <Signup />}
        />
        <Route
          path="/feed"
          element={
            <ProtectedRoute>
              <Feed />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to={user ? "/feed" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
