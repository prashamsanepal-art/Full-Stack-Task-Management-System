
import { createContext, useState } from "react";

export const AuthContext = createContext();

const API_URL = "http://localhost:3000/api/auth";

export function AuthProvider({ children }) {

  const [token, setToken] = useState(
    () => sessionStorage.getItem("token")
  );

  // LOGIN
  const login = async (email, password) => {

    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    if (!data.token) {
      throw new Error("JWT token not received from server");
    }

    sessionStorage.setItem("token", data.token);
    setToken(data.token);

    return data;
  };

  // REGISTER
  const register = async (name, email, password) => {

    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Registration failed");
    }

    return data;
  };

  // LOGOUT
  const logout = () => {
    sessionStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        login,
        register,
        logout,
        isAuthenticated: Boolean(token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

