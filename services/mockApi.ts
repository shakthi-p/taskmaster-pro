import { User, Task, AuthResponse, Priority } from '../types';

// Keys for local storage
const USERS_KEY = 'taskmaster_users';
const TASKS_KEY = 'taskmaster_tasks';
const CURRENT_USER_KEY = 'taskmaster_current_user';

// Helpers
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getStorage = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setStorage = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Auth Service
export const authService = {
  register: async (email: string, password: string): Promise<AuthResponse> => {
    await delay(600); // Simulate network
    const users = getStorage<User & { password: string }>(USERS_KEY);
    
    if (users.find(u => u.email === email)) {
      throw new Error('User already exists');
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      name: email.split('@')[0],
      password, // In real app, this would be hashed
      token: crypto.randomUUID(),
    };

    users.push(newUser);
    setStorage(USERS_KEY, users);

    const { password: _, ...userWithoutPass } = newUser;
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPass));
    
    return { user: userWithoutPass, token: newUser.token };
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    await delay(600);
    const users = getStorage<User & { password: string }>(USERS_KEY);
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const { password: _, ...userWithoutPass } = user;
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPass));

    return { user: userWithoutPass, token: user.token };
  },

  logout: async () => {
    await delay(200);
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  }
};

// Task Service
export const taskService = {
  getAll: async (userId: string): Promise<Task[]> => {
    await delay(400);
    const tasks = getStorage<Task>(TASKS_KEY);
    return tasks.filter(t => t.userId === userId);
  },

  create: async (task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> => {
    await delay(400);
    const tasks = getStorage<Task>(TASKS_KEY);
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    tasks.push(newTask);
    setStorage(TASKS_KEY, tasks);
    return newTask;
  },

  update: async (id: string, updates: Partial<Task>): Promise<Task> => {
    await delay(400);
    const tasks = getStorage<Task>(TASKS_KEY);
    const index = tasks.findIndex(t => t.id === id);
    
    if (index === -1) throw new Error('Task not found');
    
    const updatedTask = { ...tasks[index], ...updates };
    tasks[index] = updatedTask;
    setStorage(TASKS_KEY, tasks);
    return updatedTask;
  },

  delete: async (id: string): Promise<void> => {
    await delay(400);
    const tasks = getStorage<Task>(TASKS_KEY);
    const filtered = tasks.filter(t => t.id !== id);
    setStorage(TASKS_KEY, filtered);
  }
};
