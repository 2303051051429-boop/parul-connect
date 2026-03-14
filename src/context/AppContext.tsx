import React, { createContext, useContext, useState, useCallback } from 'react';
import type { User, Item, Role } from '../types';
import { ITEMS } from '../data/mockData';
import { useNotifications } from './NotificationContext';
import { authLogin, authRegister, authUpdateProfile } from '../utils/authStore';

type Page = 'login' | 'student' | 'admin' | 'antigravity';

interface AppContextType {
  currentUser: User | null;
  page: Page;
  items: Item[];
  login: (email: string, password: string) => boolean;
  register: (
    name: string,
    email: string,
    password: string,
    role: Role,
    enrollmentId: string,
    department: string
  ) => { success: boolean; message: string };
  updateProfile: (updates: Partial<Pick<User, 'name' | 'email' | 'enrollmentId' | 'department' | 'avatar'>>) => void;
  logout: () => void;
  addItem: (item: Item) => void;
  resolveItem: (id: string) => void;
  editItem: (id: string, updates: Partial<Item>) => void;
  setPage: (p: Page) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('login');
  const [items, setItems] = useState<Item[]>(ITEMS);
  const { addNotification } = useNotifications();

  const login = useCallback(
    (email: string, password: string): boolean => {
      const user = authLogin(email, password);
      if (user) {
        setCurrentUser(user);
        setPage(user.role === 'Admin' ? 'admin' : 'student');
        addNotification(
          'success',
          `Welcome back, ${user.name.split(' ')[0]}!`,
          `Signed in as ${user.role}.`
        );
        return true;
      }
      return false;
    },
    [addNotification]
  );

  const register = useCallback(
    (
      name: string,
      email: string,
      password: string,
      role: Role,
      enrollmentId: string,
      department: string
    ): { success: boolean; message: string } => {
      const result = authRegister(name, email, password, role, enrollmentId, department);
      if (result.success && result.user) {
        setCurrentUser(result.user);
        setPage(result.user.role === 'Admin' ? 'admin' : 'student');
        addNotification(
          'success',
          `Welcome, ${result.user.name.split(' ')[0]}! 🎉`,
          `Account created as ${result.user.role}.`
        );
      }
      return { success: result.success, message: result.message };
    },
    [addNotification]
  );

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'name' | 'email' | 'enrollmentId' | 'department' | 'avatar'>>) => {
      setCurrentUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, ...updates };
        authUpdateProfile(prev.id, updates);
        return updated;
      });
    },
    []
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setPage('login');
  }, []);

  const addItem = useCallback(
    (item: Item) => {
      setItems((prev) => [item, ...prev]);
      addNotification(
        item.status === 'Lost' ? 'warning' : 'info',
        `New ${item.status} Item Posted`,
        `"${item.title}" has been added to the Live Feed.`
      );
    },
    [addNotification]
  );

  const resolveItem = useCallback(
    (id: string) => {
      setItems((prev) => {
        const updated = prev.map((i) =>
          i.id === id ? { ...i, status: 'Resolved' as const } : i
        );
        const resolved = updated.find((i) => i.id === id);
        if (resolved) {
          addNotification(
            'success',
            'Item Resolved! ✅',
            `"${resolved.title}" has been successfully resolved.`
          );
        }
        return updated;
      });
    },
    [addNotification]
  );

  const editItem = useCallback(
    (id: string, updates: Partial<Item>) => {
      setItems((prev) => {
        const updated = prev.map((i) => (i.id === id ? { ...i, ...updates } : i));
        const item = updated.find((i) => i.id === id);
        if (item) {
          addNotification('info', 'Item Updated ✏️', `"${item.title}" details have been updated.`);
        }
        return updated;
      });
    },
    [addNotification]
  );

  return (
    <AppContext.Provider
      value={{
        currentUser,
        page,
        items,
        login,
        register,
        updateProfile,
        logout,
        addItem,
        resolveItem,
        editItem,
        setPage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
