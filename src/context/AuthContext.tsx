import { router } from 'expo-router';
import React, { createContext, ReactNode, useContext, useState } from 'react';

/* ================= TYPES ================= */
export type UserRole = 'admin' | 'recruteur' | 'candidat';

export interface User {
  id: number;
  nom: string;
  email: string;
  telephone: string;
  role?: UserRole;
}

interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  setUser: (user: User | null) => void;
  login: (userData: User) => void;
  logout: () => void;
}

/* ================= CONTEXT ================= */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/* ================= PROVIDER ================= */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const isLoggedIn = !!user;

  // 🔐 LOGIN
  const login = (userData: User) => {
    setUser(userData);
       // router.replace('/');

     //🔁 Redirection selon rôle
    switch (userData.role) {
      case 'admin':
        router.replace('/admin/dashboard');
        break;
      case 'recruteur':
        router.replace('/recruteur/candidatures');
        break;
      case 'candidat':
        router.replace('/candidat/home');
        break;
      default:
        router.replace('/');
    }
  };

  // 🔓 LOGOUT
  const logout = () => {
    setUser(null);
    // plus tard : supprimer token AsyncStorage si utilisé
    router.replace('/(auth)/login');
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, user,setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/* ================= HOOK ================= */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return context;
};
