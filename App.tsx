import React, { useState, useEffect, useMemo } from 'react';
import { authService, taskService } from './services/mockApi';
import { User, Task, Priority, SortOption, FilterOption } from './types';
import { Icons } from './constants';
import Button from './components/Button';
import Input from './components/Input';
import Modal from './components/Modal';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';

// --- Modern Split Auth Screen ---
const AuthScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = isLogin 
        ? await authService.login(email, password)
        : await authService.register(email, password);
      onLogin(response.user);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Side - Hero / Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary to-indigo-900 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="relative z-10 max-w-lg text-white">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-lg rounded-2xl flex items-center justify-center mb-8 border border-white/20">
             <div className="text-white scale-150"><Icons.Check /></div>
          </div>
          <h1 className="text-5xl font-bold mb-6 leading-tight">Focus on what matters most.</h1>
          <p className="text-lg text-indigo-100 leading-relaxed">
            TaskMaster Pro helps you organize your daily life with ease. 
            Track priorities, manage deadlines, and boost your productivity efficiently.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="mt-2 text-gray-500">
              {isLogin ? 'Please enter your details to sign in.' : 'Start your 14-day free trial today.'}
            </p>
          </div>

          <form className="space-y-6 mt-8" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <Input
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-danger text-sm flex items-center gap-2">
                <Icons.Flag /> {error}
              </div>
            )}

            <Button type="submit" className="w-full shadow-xl shadow-primary/20" isLoading={loading}>
              {isLogin ? 'Sign in' : 'Create account'}
            </Button>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  {isLogin ? "New to TaskMaster?" : "Already have an account?"}
                </span>
              </div>
            </div>

            <Button 
              type="button" 
              variant="ghost" 
              className="w-full"
              onClick={() => { setIsLogin(!isLogin); setError(''); }} 
            >
              {isLogin ? 'Create an account' : 'Sign in to existing account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---
function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sort, setSort] = useState<SortOption>('dueDate');

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setAuthChecking(false);
  }, []);

  useEffect(() => {
    if (user) {
      loadTasks();
    } else {
      setTasks([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadTasks = async () => {
    if (!user) return;
    setLoadingTasks(true);
    try {
      const data = await taskService.getAll(user.id);
      setTasks(data);
    } catch (error) {
      console.error("Failed to load tasks", error);
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
  };

  const handleCreateTask = async (data: any) => {
    if (!user) return;
    try {
      const newTask = await taskService.create({ ...data, userId: user.id, completed: false });
      setTasks([...tasks, newTask]);
      setIsModalOpen(false);
    } catch (e) {
      alert("Failed to create task");
    }
  };

  const handleUpdateTask = async (data: any) => {
    if (!editingTask) return;
    try {
      const updated = await taskService.update(editingTask.id, data);
      setTasks(tasks.map(t => t.id === updated.id ? updated : t));
      setIsModalOpen(false);
      setEditingTask(undefined);
    } catch (e) {
      alert("Failed to update task");
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await taskService.delete(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (e) {
      alert("Failed to delete task");
    }
  };

  const handleToggleTask = async (id: string, completed: boolean) => {
    try {
      const updated = await taskService.update(id, { completed });
      setTasks(tasks.map(t => t.id === id ? updated : t));
    } catch (e) {
      console.error("Failed to toggle task", e);
    }
  };

  const processedTasks = useMemo(() => {
    let result = [...tasks];
    if (filter === 'completed') result = result.filter(t => t.completed);
    if (filter === 'pending') result = result.filter(t => !t.completed);

    result.sort((a, b) => {
      if (sort === 'dueDate') return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (sort === 'priority') {
        const pMap = { [Priority.HIGH]: 3, [Priority.MEDIUM]: 2, [Priority.LOW]: 1 };
        return pMap[b.priority] - pMap[a.priority];
      }
      if (sort === 'createdAt') return b.createdAt - a.createdAt;
      return 0;
    });
    return result;
  }, [tasks, filter, sort]);

  const activeTaskCount = tasks.filter(t => !t.completed).length;

  if (authChecking) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-primary"><div className="animate-bounce">Loading TaskMaster...</div></div>;
  }

  if (!user) {
    return <AuthScreen onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-18 items-center py-3">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-primary to-indigo-600 text-white p-2 rounded-xl shadow-lg shadow-primary/30">
                <Icons.Check />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-gray-900">TaskMaster <span className="text-primary">Pro</span></span>
            </div>
            <div className="flex items-center gap-6">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-semibold text-gray-900">{user.name}</span>
                <span className="text-xs text-gray-500">{user.email}</span>
              </div>
              <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
              <Button variant="ghost" onClick={handleLogout} className="text-gray-500 hover:text-danger hover:bg-red-50">
                <Icons.LogOut />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Workspace</h1>
            <p className="mt-2 text-gray-500">
              You have <span className="font-semibold text-primary">{activeTaskCount} active tasks</span> remaining this week.
            </p>
          </div>
          <Button onClick={() => { setEditingTask(undefined); setIsModalOpen(true); }} className="shadow-xl shadow-primary/20">
            <Icons.Plus />
            <span className="ml-2">Create New Task</span>
          </Button>
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Filter Pills */}
          <div className="flex p-1 bg-gray-100 rounded-xl w-full sm:w-auto">
            {(['all', 'pending', 'completed'] as FilterOption[]).map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-semibold capitalize transition-all duration-200 ${
                  filter === opt 
                    ? 'bg-white text-primary shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          
          {/* Sort Dropdown */}
          <div className="flex items-center gap-3 w-full sm:w-auto px-2">
            <span className="text-sm font-medium text-gray-500">Sort by:</span>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="appearance-none bg-transparent pl-0 pr-8 py-2 text-sm font-semibold text-gray-900 cursor-pointer focus:outline-none"
              >
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority</option>
                <option value="createdAt">Date Created</option>
              </select>
            </div>
          </div>
        </div>

        {/* Task Grid */}
        {loadingTasks ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4"></div>
            <p className="text-gray-500 font-medium">Syncing your tasks...</p>
          </div>
        ) : processedTasks.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-gray-400"><Icons.Calendar /></div>
            </div>
            <h3 className="text-lg font-bold text-gray-900">No tasks found</h3>
            <p className="mt-1 text-gray-500">You're all caught up! or try adjusting your filters.</p>
            <div className="mt-6">
              <Button onClick={() => setIsModalOpen(true)} variant="secondary">
                Add your first task
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {processedTasks.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggleTask}
                onDelete={handleDeleteTask}
                onEdit={(t) => {
                  setEditingTask(t);
                  setIsModalOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? 'Edit Task Details' : 'Create New Task'}
      >
        <TaskForm
          initialData={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

export default App;