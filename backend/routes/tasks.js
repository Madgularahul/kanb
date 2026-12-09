import express from 'express';
import Task from '../models/Task.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/tasks/:boardId (run Task.find({ boardId }) — direct and simple)
router.get('/:boardId', async (req, res) => {
  try {
    const tasks = await Task.find({ boardId: req.params.boardId }).sort({ createdAt: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/tasks (create a new task card)
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, status, boardId } = req.body;
    if (!title || !boardId) {
      return res.status(400).json({ message: 'Title and boardId are required' });
    }
    const task = await Task.create({
      title,
      description: description || '',
      priority: priority || 'Medium',
      status: status || 'To Do',
      boardId,
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/tasks/:id (update status when moved to a new column or update fields)
router.patch('/:id', async (req, res) => {
  try {
    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Task not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/tasks/:id (delete a card)
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
