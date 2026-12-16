import React, { createContext, useContext, useEffect, useState } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

interface StoredUser extends User {
  password: string;
}

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; message?: string };
  register: (name: string, email: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
}

const USERS_KEY = 'kps-users';
const SESSION_KEY = 'kps-session';
const ADMIN: StoredUser = {
  id: 'admin-kps',
  name: 'Kigali Protein Store Admin',
  email: 'admin@kigaliproteinstore.rw',
  password: 'admin123',
  role: 'admin',
};

const AuthContext = createContext<AuthContextValue | null>(null);

const getUsers = (): StoredUser[] => {
  const saved = localStorage.getItem(USERS_KEY);
  const users: StoredUser[] = saved ? JSON.parse(saved) : [];
  return users.some((user) => user.email === ADMIN.email) ? users : [ADMIN, ...users];
};

const saveUsers = (users: StoredUser[]) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    saveUsers(getUsers());
  }, []);

  const login = (email: string, password: string) => {
    const found = getUsers().find(
      (storedUser) => storedUser.email.toLowerCase() === email.trim().toLowerCase() && storedUser.password === password
    );
    if (!found) return { success: false, message: 'Incorrect email or password.' };

    const session: User = { id: found.id, name: found.name, email: found.email, role: found.role };
    setUser(session);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { success: true };
  };

  const register = (name: string, email: string, password: string) => {
    const users = getUsers();
    if (users.some((storedUser) => storedUser.email.toLowerCase() === email.trim().toLowerCase())) {
      return { success: false, message: 'An account already exists with that email.' };
    }

    const newUser: StoredUser = {
      id: `customer-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'customer',
    };
    saveUsers([...users, newUser]);
    const session: User = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
    setUser(session);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
