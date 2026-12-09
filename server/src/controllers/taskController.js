import mongoose from 'mongoose';
import Task from '../models/Task.js';
import Board from '../models/Board.js';

// Helper to check if a board is owned by user
const verifyBoardOwner = async (boardId, userId) => {
  return await Board.findOne({ _id: boardId, owner: userId, isArchived: false });
};

// @desc    Create a new task card
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, columnId, boardId, dueDate } = req.body;

    if (!title || !boardId || !columnId) {
      return res.status(400).json({
        success: false,
        message: 'Title, boardId, and columnId are required',
      });
    }

    const board = await verifyBoardOwner(boardId, req.user._id);
    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'Board not found or unauthorized',
      });
    }

    // Determine the highest order index in the target column
    const highestTask = await Task.findOne({ boardId, columnId }).sort({ order: -1 });
    const order = highestTask ? highestTask.order + 1 : 0;

    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'Medium',
      columnId,
      boardId,
      order,
      dueDate: dueDate || null,
    });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task card payload (title, description, priority, dueDate)
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, priority, dueDate } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const board = await verifyBoardOwner(task.boardId, req.user._id);
    if (!board) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to task',
      });
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Move/reorder task card (Drag-and-drop column shift & sorting)
// @route   PATCH /api/tasks/:id/move
// @access  Private
export const moveTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { destinationColumnId, newOrder } = req.body;

    if (!destinationColumnId || newOrder === undefined) {
      return res.status(400).json({
        success: false,
        message: 'destinationColumnId and newOrder are required',
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const board = await verifyBoardOwner(task.boardId, req.user._id);
    if (!board) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to task',
      });
    }

    const sourceColumnId = task.columnId;
    const targetColumnId = destinationColumnId;
    const targetOrder = Number(newOrder);

    // If moving within the same column
    if (sourceColumnId === targetColumnId) {
      const oldOrder = task.order;
      if (oldOrder !== targetOrder) {
        if (targetOrder > oldOrder) {
          // Moving down: shift items between oldOrder+1 and targetOrder UP (order - 1)
          await Task.updateMany(
            {
              boardId: task.boardId,
              columnId: sourceColumnId,
              order: { $gt: oldOrder, $lte: targetOrder },
            },
            { $inc: { order: -1 } }
          );
        } else {
          // Moving up: shift items between targetOrder and oldOrder-1 DOWN (order + 1)
          await Task.updateMany(
            {
              boardId: task.boardId,
              columnId: sourceColumnId,
              order: { $gte: targetOrder, $lt: oldOrder },
            },
            { $inc: { order: 1 } }
          );
        }
      }
    } else {
      // Moving to a different column:
      // 1. Shift remaining tasks in source column down (order - 1)
      await Task.updateMany(
        {
          boardId: task.boardId,
          columnId: sourceColumnId,
          order: { $gt: task.order },
        },
        { $inc: { order: -1 } }
      );

      // 2. Make space in destination column (shift items >= targetOrder up)
      await Task.updateMany(
        {
          boardId: task.boardId,
          columnId: targetColumnId,
          order: { $gte: targetOrder },
        },
        { $inc: { order: 1 } }
      );
    }

    // Update the task itself
    task.columnId = targetColumnId;
    task.order = targetOrder;
    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task moved successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task card
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const board = await verifyBoardOwner(task.boardId, req.user._id);
    if (!board) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to task',
      });
    }

    // Reorder subsequent tasks in that column
    await Task.updateMany(
      {
        boardId: task.boardId,
        columnId: task.columnId,
        order: { $gt: task.order },
      },
      { $inc: { order: -1 } }
    );

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: { _id: id },
    });
  } catch (error) {
    next(error);
  }
};
