import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // Auth form state
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Boards & Tasks state
  const [boards, setBoards] = useState([]);
  const [activeBoard, setActiveBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [showNewBoardModal, setShowNewBoardModal] = useState(false);

  // New task form state
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'To Do',
  });

  const authHeader = {
    headers: { Authorization: `Bearer ${token}` },
  };

  // Login / Register handler
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const res = await axios.post(`${API_URL}${endpoint}`, authForm);
      const { token: receivedToken, user: receivedUser } = res.data;

      localStorage.setItem('token', receivedToken);
      localStorage.setItem('user', JSON.stringify(receivedUser));
      setToken(receivedToken);
      setUser(receivedUser);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setBoards([]);
    setActiveBoard(null);
    setTasks([]);
  };

  // Fetch boards for user
  const fetchBoards = async () => {
    try {
      const res = await axios.get(`${API_URL}/boards`, authHeader);
      setBoards(res.data);
      if (res.data.length > 0 && !activeBoard) {
        setActiveBoard(res.data[0]);
      } else if (res.data.length === 0) {
        // Auto-create initial board if none exists
        const newB = await axios.post(
          `${API_URL}/boards`,
          { title: 'My First Board' },
          authHeader
        );
        setBoards([newB.data]);
        setActiveBoard(newB.data);
      }
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        handleLogout();
      }
    }
  };

  // Fetch tasks for active board
  const fetchTasks = async (boardId) => {
    try {
      const res = await axios.get(`${API_URL}/tasks/${boardId}`, authHeader);
      setTasks(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    if (token) {
      fetchBoards();
    }
  }, [token]);

  useEffect(() => {
    if (activeBoard) {
      fetchTasks(activeBoard._id);
    }
  }, [activeBoard]);

  // Create Board
  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    try {
      const res = await axios.post(
        `${API_URL}/boards`,
        { title: newBoardTitle },
        authHeader
      );
      setBoards([res.data, ...boards]);
      setActiveBoard(res.data);
      setNewBoardTitle('');
      setShowNewBoardModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating board');
    }
  };

  // Delete Board
  const handleDeleteBoard = async () => {
    if (!activeBoard) return;
    if (!window.confirm(`Delete board "${activeBoard.title}" and all its tasks?`)) return;
    try {
      await axios.delete(`${API_URL}/boards/${activeBoard._id}`, authHeader);
      const remaining = boards.filter((b) => b._id !== activeBoard._id);
      setBoards(remaining);
      if (remaining.length > 0) {
        setActiveBoard(remaining[0]);
      } else {
        setActiveBoard(null);
        setTasks([]);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting board');
    }
  };

  // Create Task
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || !activeBoard) return;
    try {
      const res = await axios.post(
        `${API_URL}/tasks`,
        { ...newTask, boardId: activeBoard._id },
        authHeader
      );
      setTasks([...tasks, res.data]);
      setNewTask({ title: '', description: '', priority: 'Medium', status: 'To Do' });
      setShowNewTaskModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating task');
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await axios.delete(`${API_URL}/tasks/${taskId}`, authHeader);
      setTasks(tasks.filter((t) => t._id !== taskId));
    } catch (err) {
      alert('Error deleting task');
    }
  };

  // Native HTML5 Drag and Drop Handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Required to allow drop
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    // Optimistic UI update
    const previousTasks = [...tasks];
    setTasks((prev) =>
      prev.map((task) =>
        task._id === taskId ? { ...task, status: targetStatus } : task
      )
    );

    // Sync status change with MongoDB backend
    try {
      await axios.patch(
        `${API_URL}/tasks/${taskId}`,
        { status: targetStatus },
        authHeader
      );
    } catch (err) {
      console.error('Failed to sync card status', err);
      // Revert if request fails
      setTasks(previousTasks);
      alert('Failed to update task status on server');
    }
  };

  // If not logged in, render simple Auth view
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm border border-slate-200">
          <h1 className="text-2xl font-bold text-center text-slate-800 mb-1">
            Task<span className="text-indigo-600">Flow</span>
          </h1>
          <p className="text-xs text-center text-slate-500 mb-6 font-medium">
            Minimal Kanban Workspace
          </p>

          {authError && (
            <div className="mb-4 p-2.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="user@example.com"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded shadow transition"
            >
              {isRegister ? 'Sign Up' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 mt-4">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              className="text-indigo-600 font-semibold hover:underline"
              onClick={() => {
                setIsRegister(!isRegister);
                setAuthError('');
              }}
            >
              {isRegister ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  const columns = ['To Do', 'In Progress', 'Done'];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-slate-800">
            Task<span className="text-indigo-600">Flow</span>
          </h1>

          {/* Board Selector */}
          <div className="flex items-center gap-2">
            <select
              value={activeBoard?._id || ''}
              onChange={(e) => {
                const b = boards.find((item) => item._id === e.target.value);
                if (b) setActiveBoard(b);
              }}
              className="px-3 py-1.5 text-sm bg-slate-100 border border-slate-300 rounded font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {boards.length === 0 ? (
                <option value="">No boards yet</option>
              ) : (
                boards.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.title}
                  </option>
                ))
              )}
            </select>
            <button
              onClick={() => setShowNewBoardModal(true)}
              className="px-2.5 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 font-medium"
            >
              + New Board
            </button>
            {activeBoard && (
              <button
                onClick={handleDeleteBoard}
                className="px-2.5 py-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 rounded border border-red-200 font-medium"
                title="Delete current board"
              >
                Delete Board
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowNewTaskModal(true)}
            disabled={!activeBoard}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            + Add Task
          </button>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Hello, <strong className="text-slate-700">{user?.name}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="text-xs text-red-600 hover:text-red-800 font-medium"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Kanban Workspace */}
      <main className="flex-1 p-6 overflow-x-auto flex flex-col">
        {!activeBoard ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-2">
                No Boards Available
              </h2>
              <p className="text-xs text-slate-500 mb-5">
                All boards were deleted. Create a new board to start organizing your tasks.
              </p>
              <button
                onClick={() => setShowNewBoardModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded shadow transition"
              >
                + Create New Board
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-6 max-w-6xl w-full mx-auto items-start">
            {columns.map((status) => {
              // Step 5: Filter cards into their respective columns in the UI
              const columnTasks = tasks.filter((task) => task.status === status);

              return (
                <div
                  key={status}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, status)}
                  className="flex-1 bg-slate-200/70 p-4 rounded-xl border border-slate-300/80 min-h-[500px] flex flex-col"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-300">
                    <h2 className="font-bold text-slate-700 text-sm">{status}</h2>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-white text-slate-600 rounded-full shadow-sm">
                      {columnTasks.length}
                    </span>
                  </div>

                  {/* Cards List */}
                  <div className="space-y-3 flex-1">
                    {columnTasks.map((task) => (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task._id)}
                        className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 cursor-grab active:cursor-grabbing hover:shadow transition"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              task.priority === 'High'
                                ? 'bg-red-100 text-red-700'
                                : task.priority === 'Medium'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {task.priority}
                          </span>
                          <button
                            onClick={() => handleDeleteTask(task._id)}
                            className="text-slate-400 hover:text-red-500 text-xs px-1"
                            title="Delete card"
                          >
                            ✕
                          </button>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-800">
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </div>
                    ))}

                    {columnTasks.length === 0 && (
                      <div className="h-24 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center text-xs text-slate-400">
                        Drag cards here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* New Task Modal */}
      {showNewTaskModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-base font-bold text-slate-800 mb-4">
              Add New Card
            </h3>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Build authentication endpoints"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Task details..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({ ...newTask, priority: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Column
                  </label>
                  <select
                    value={newTask.status}
                    onChange={(e) =>
                      setNewTask({ ...newTask, status: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewTaskModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white font-semibold text-xs rounded hover:bg-indigo-700"
                >
                  Save Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Board Modal */}
      {showNewBoardModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-4">
              Create New Board
            </h3>
            <form onSubmit={handleCreateBoard} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Board Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sprint 2"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewBoardModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white font-semibold text-xs rounded hover:bg-indigo-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
