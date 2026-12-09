import express from 'express';
import Board from '../models/Board.js';
import Task from '../models/Task.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/boards (fetch all boards where userId === req.user)
router.get('/', async (req, res) => {
  try {
    const boards = await Board.find({ userId: req.user }).sort({ createdAt: -1 });
    res.json(boards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/boards (create a new board)
router.post('/', async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const board = await Board.create({ title, userId: req.user });
    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/boards/:id
router.delete('/:id', async (req, res) => {
  try {
    await Board.findOneAndDelete({ _id: req.params.id, userId: req.user });
    await Task.deleteMany({ boardId: req.params.id });
    res.json({ message: 'Board deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
