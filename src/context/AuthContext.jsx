
import {
  createContext,
  useContext,
  useState,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(
    () => localStorage.getItem("authenticated") === "true"
  );

  function login() {
    localStorage.setItem("authenticated", "true");
    setAuthenticated(true);
  }

  function logout() {
    localStorage.removeItem("authenticated");
    setAuthenticated(false);
  }

  return (
    <AuthContext.Provider
      value={{ authenticated, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth requiere AuthProvider");
  }

  return context;
}
