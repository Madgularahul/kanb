import express from 'express';
import {
  createTask,
  updateTask,
  moveTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All task routes are protected by authMiddleware
router.use(protect);

router.post('/', createTask);
router.route('/:id')
  .put(updateTask)
  .delete(deleteTask);

router.patch('/:id/move', moveTask);

export default router;
