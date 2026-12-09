import mongoose from 'mongoose';
import Board from '../models/Board.js';
import Task from '../models/Task.js';

// @desc    Get all active boards for authenticated user
// @route   GET /api/boards
// @access  Private
export const getBoards = async (req, res, next) => {
  try {
    const boards = await Board.find({
      owner: req.user._id,
      isArchived: false,
    }).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: boards.length,
      data: boards,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single board with tasks via MongoDB $lookup aggregation
// @route   GET /api/boards/:id
// @access  Private
export const getBoardById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Board ID format',
      });
    }

    const boardObjectId = new mongoose.Types.ObjectId(id);
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    // MongoDB Aggregation Pipeline using $lookup to fetch board + tasks sorted by column and order
    const aggregated = await Board.aggregate([
      {
        $match: {
          _id: boardObjectId,
          owner: userObjectId,
          isArchived: false,
        },
      },
      {
        $lookup: {
          from: 'tasks',
          let: { bId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$boardId', '$$bId'] },
              },
            },
            {
              $sort: { columnId: 1, order: 1 },
            },
          ],
          as: 'tasks',
        },
      },
    ]);

    if (!aggregated || aggregated.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Board not found or unauthorized',
      });
    }

    const boardData = aggregated[0];

    res.status(200).json({
      success: true,
      data: boardData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new board
// @route   POST /api/boards
// @access  Private
export const createBoard = async (req, res, next) => {
  try {
    const { title, description, columns } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Board title is required',
      });
    }

    const board = await Board.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      owner: req.user._id,
      ...(columns && Array.isArray(columns) && columns.length > 0 ? { columns } : {}),
    });

    res.status(201).json({
      success: true,
      data: board,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a board (title, columns)
// @route   PUT /api/boards/:id
// @access  Private
export const updateBoard = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, columns } = req.body;

    const board = await Board.findOne({ _id: id, owner: req.user._id, isArchived: false });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'Board not found or unauthorized',
      });
    }

    if (title !== undefined) board.title = title.trim();
    if (description !== undefined) board.description = description.trim();
    if (columns !== undefined && Array.isArray(columns)) board.columns = columns;

    const updatedBoard = await board.save();

    res.status(200).json({
      success: true,
      data: updatedBoard,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Soft-delete a board (set isArchived: true)
// @route   DELETE /api/boards/:id
// @access  Private
export const deleteBoard = async (req, res, next) => {
  try {
    const { id } = req.params;

    const board = await Board.findOne({ _id: id, owner: req.user._id, isArchived: false });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'Board not found or unauthorized',
      });
    }

    // Soft delete
    board.isArchived = true;
    await board.save();

    res.status(200).json({
      success: true,
      message: 'Board archived successfully',
      data: { _id: id },
    });
  } catch (error) {
    next(error);
  }
};
