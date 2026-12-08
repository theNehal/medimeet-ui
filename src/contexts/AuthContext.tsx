import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "@/lib/api";

interface AuthContextType {
  token: string | null;
  userRole: string | null;
  userId: number | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isReady: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedRole = localStorage.getItem("userRole");
    const savedUserId = localStorage.getItem("userId");
    if (savedToken && savedRole && savedUserId) {
      setToken(savedToken);
      setUserRole(savedRole);
      setUserId(Number(savedUserId));
    }
    setIsReady(true);
  }, []);

  const login = async (email: string, password: string) => {
    const data = await api.auth.login(email, password);
    const role = data.roles[0].replace("ROLE_", "");
    let id: number | null = null;
    if (role === "PATIENT") {
      const patients = await api.patients.getAll(data.token) as Array<{ id: number; email: string }>;
      id = patients.find((patient) => patient.email === data.email)?.id ?? null;
    } else if (role === "DOCTOR") {
      const doctors = await api.doctors.getAll(data.token) as Array<{ id: number; email: string }>;
      id = doctors.find((doctor) => doctor.email === data.email)?.id ?? null;
    } else if (role === "ADMIN") {
      const admins = await api.admins.getAll(data.token) as Array<{ id: number; email: string }>;
      id = admins.find((admin) => admin.email === data.email)?.id ?? null;
    }
    if (!id) throw new Error("Could not find the signed-in account record.");

    setToken(data.token);
    setUserRole(role);
    setUserId(id);
    localStorage.setItem("token", data.token);
    localStorage.setItem("userRole", role);
    localStorage.setItem("email", data.email);
    localStorage.setItem("userId", id.toString());
  };

  const logout = () => {
    setToken(null);
    setUserRole(null);
    setUserId(null);
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("email");
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        userRole,
        userId,
        login,
        logout,
        isAuthenticated: !!token,
        isReady,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
