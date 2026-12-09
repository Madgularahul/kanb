import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { boardApi } from '../api/boardApi';
import { taskApi } from '../api/taskApi';
import { useAuth } from './AuthContext';

const BoardContext = createContext(null);

export const BoardProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [boards, setBoards] = useState([]);
  const [activeBoard, setActiveBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loadingBoards, setLoadingBoards] = useState(false);
  const [loadingActiveBoard, setLoadingActiveBoard] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Fetch all boards
  const fetchBoards = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoadingBoards(true);
      const res = await boardApi.getBoards();
      if (res.success) {
        setBoards(res.data);
        // If no active board yet, select the first board or create default
        if (res.data.length > 0 && !activeBoard) {
          selectBoard(res.data[0]._id);
        } else if (res.data.length === 0) {
          // Auto create initial default board if none exist
          const newBoardRes = await boardApi.createBoard({
            title: 'My First Workspace',
            description: 'Welcome to TaskFlow! Organize and track your sprint items here.',
          });
          if (newBoardRes.success) {
            setBoards([newBoardRes.data]);
            selectBoard(newBoardRes.data._id);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch boards:', err);
      showNotification(err.message, 'error');
    } finally {
      setLoadingBoards(false);
    }
  }, [isAuthenticated, activeBoard]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchBoards();
    } else {
      setBoards([]);
      setActiveBoard(null);
      setTasks([]);
    }
  }, [isAuthenticated]);

  // Select board and fetch tasks using MongoDB aggregation pipeline
  const selectBoard = async (boardId) => {
    try {
      setLoadingActiveBoard(true);
      const res = await boardApi.getBoardById(boardId);
      if (res.success) {
        setActiveBoard(res.data);
        setTasks(res.data.tasks || []);
      }
    } catch (err) {
      console.error('Failed to load board:', err);
      showNotification(err.message, 'error');
    } finally {
      setLoadingActiveBoard(false);
    }
  };

  // Create new board
  const createNewBoard = async (title, description) => {
    try {
      const res = await boardApi.createBoard({ title, description });
      if (res.success) {
        setBoards((prev) => [res.data, ...prev]);
        await selectBoard(res.data._id);
        showNotification(`Board "${title}" created successfully!`, 'success');
        return res.data;
      }
    } catch (err) {
      showNotification(err.message, 'error');
      throw err;
    }
  };

  // Update board
  const updateBoard = async (id, data) => {
    try {
      const res = await boardApi.updateBoard(id, data);
      if (res.success) {
        setBoards((prev) => prev.map((b) => (b._id === id ? res.data : b)));
        if (activeBoard && activeBoard._id === id) {
          setActiveBoard((prev) => ({ ...prev, ...res.data }));
        }
        showNotification('Board updated successfully', 'success');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      throw err;
    }
  };

  // Delete/Archive board
  const deleteBoard = async (id) => {
    try {
      const res = await boardApi.deleteBoard(id);
      if (res.success) {
        const remaining = boards.filter((b) => b._id !== id);
        setBoards(remaining);
        if (activeBoard && activeBoard._id === id) {
          if (remaining.length > 0) {
            selectBoard(remaining[0]._id);
          } else {
            setActiveBoard(null);
            setTasks([]);
          }
        }
        showNotification('Board archived successfully', 'success');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      throw err;
    }
  };

  // Create task
  const createTask = async ({ title, description, priority, columnId, dueDate }) => {
    if (!activeBoard) return;
    try {
      const res = await taskApi.createTask({
        title,
        description,
        priority,
        columnId,
        boardId: activeBoard._id,
        dueDate,
      });
      if (res.success) {
        setTasks((prev) => [...prev, res.data]);
        showNotification('Task created successfully', 'success');
        return res.data;
      }
    } catch (err) {
      showNotification(err.message, 'error');
      throw err;
    }
  };

  // Update task
  const updateTask = async (id, data) => {
    try {
      const res = await taskApi.updateTask(id, data);
      if (res.success) {
        setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
        showNotification('Task updated successfully', 'success');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      throw err;
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      const res = await taskApi.deleteTask(id);
      if (res.success) {
        setTasks((prev) => prev.filter((t) => t._id !== id));
        showNotification('Task deleted', 'info');
      }
    } catch (err) {
      showNotification(err.message, 'error');
      throw err;
    }
  };

  // Optimistic UI Drag-and-Drop Handler
  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // 1. Snapshot previous state for rollback on error
    const previousTasksSnapshot = [...tasks];

    // Find the task being moved
    const movedTask = tasks.find((t) => t._id === draggableId);
    if (!movedTask) return;

    const sourceColId = source.droppableId;
    const destColId = destination.droppableId;

    let updatedTasks = [];

    if (sourceColId === destColId) {
      // Reordering within the same column
      const colTasks = tasks
        .filter((t) => t.columnId === sourceColId)
        .sort((a, b) => a.order - b.order);

      const [removed] = colTasks.splice(source.index, 1);
      colTasks.splice(destination.index, 0, removed);

      const reindexedColTasks = colTasks.map((task, idx) => ({
        ...task,
        order: idx,
      }));

      const otherTasks = tasks.filter((t) => t.columnId !== sourceColId);
      updatedTasks = [...otherTasks, ...reindexedColTasks];
    } else {
      // Moving to a different column
      const sourceColTasks = tasks
        .filter((t) => t.columnId === sourceColId && t._id !== draggableId)
        .sort((a, b) => a.order - b.order)
        .map((task, idx) => ({ ...task, order: idx }));

      const destColTasks = tasks
        .filter((t) => t.columnId === destColId)
        .sort((a, b) => a.order - b.order);

      const updatedMovedTask = {
        ...movedTask,
        columnId: destColId,
      };

      destColTasks.splice(destination.index, 0, updatedMovedTask);

      const reindexedDestColTasks = destColTasks.map((task, idx) => ({
        ...task,
        order: idx,
      }));

      const otherTasks = tasks.filter(
        (t) => t.columnId !== sourceColId && t.columnId !== destColId
      );

      updatedTasks = [...otherTasks, ...sourceColTasks, ...reindexedDestColTasks];
    }

    // 2. Perform Optimistic Update immediately in UI
    setTasks(updatedTasks);

    // 3. Asynchronously persist state to backend API
    try {
      await taskApi.moveTask(draggableId, {
        destinationColumnId: destColId,
        newOrder: destination.index,
      });
    } catch (err) {
      console.error('Failed to persist task move:', err);
      // Rollback to previous state snapshot
      setTasks(previousTasksSnapshot);
      showNotification('Failed to sync card movement with server. Changes reverted.', 'error');
    }
  };

  // Filter tasks based on search query & priority filter
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority =
      priorityFilter === 'All' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  return (
    <BoardContext.Provider
      value={{
        boards,
        activeBoard,
        tasks: filteredTasks,
        allTasks: tasks,
        loadingBoards,
        loadingActiveBoard,
        searchQuery,
        setSearchQuery,
        priorityFilter,
        setPriorityFilter,
        notification,
        showNotification,
        fetchBoards,
        selectBoard,
        createNewBoard,
        updateBoard,
        deleteBoard,
        createTask,
        updateTask,
        deleteTask,
        handleDragEnd,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error('useBoard must be used within a BoardProvider');
  }
  return context;
};
