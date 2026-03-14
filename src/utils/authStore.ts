import type { User, Role } from '../types';

const STORE_KEY = 'parulconnect_users';

export interface StoredUser extends User {
  password: string;
}

function loadUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(STORE_KEY, JSON.stringify(users));
}

export function authRegister(
  name: string,
  email: string,
  password: string,
  role: Role,
  enrollmentId: string,
  department: string
): { success: boolean; message: string; user?: User } {
  const users = loadUsers();
  const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return { success: false, message: 'An account with this email already exists.' };
  }

  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const newUser: StoredUser = {
    id: `u_${Date.now()}`,
    name,
    email,
    password,
    role,
    avatar: initials,
    enrollmentId,
    department,
  };

  users.push(newUser);
  saveUsers(users);

  // Return user without password
  const { password: _p, ...user } = newUser;
  void _p;
  return { success: true, message: 'Account created!', user };
}

export function authLogin(
  email: string,
  password: string
): User | null {
  // Hardcoded Admin account
  if (email === 'Admin@parul.ac.in' && password === 'Admin123') {
    return {
      id: 'admin_0',
      name: 'System Admin',
      email: 'Admin@parul.ac.in',
      role: 'Admin',
      avatar: 'AD',
      enrollmentId: 'SYS-ADMIN-001',
      department: 'Administration',
    };
  }


  const users = loadUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!found) return null;
  const { password: _p, ...user } = found;
  void _p;
  return user;
}

export function getAllUsers(): User[] {
  return loadUsers().map(({ password: _p, ...u }) => { void _p; return u; });
}

export function authUpdateProfile(
  userId: string,
  updates: Partial<Pick<User, 'name' | 'email' | 'enrollmentId' | 'department' | 'avatar'>>
): void {
  const users = loadUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  users[idx] = { ...users[idx], ...updates };
  saveUsers(users);
}

