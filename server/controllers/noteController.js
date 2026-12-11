const mongoose = require('mongoose');
const { Note, ALLOWED_COLOURS } = require('../models/Note');
const { isDBConnected, getDBError } = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

/**
 * Ensures MongoDB is connected before executing database operations.
 */
const ensureDatabaseConnected = () => {
  if (!isDBConnected()) {
    throw new ApiError(503, getDBError());
  }
};

/**
 * Validates and normalizes an array of tags.
 */
const normalizeTags = (tags) => {
  if (tags === undefined) return undefined;
  if (!Array.isArray(tags)) {
    throw new ApiError(400, 'Tags must be an array of strings');
  }
  const cleaned = tags
    .map((tag) => (typeof tag === 'string' ? tag.trim() : ''))
    .filter((tag) => tag.length > 0 && tag.length <= 30);

  return [...new Set(cleaned)].slice(0, 20);
};

/**
 * Validates note colour against hex format.
 */
const normalizeColour = (colour) => {
  if (colour === undefined) return undefined;
  if (typeof colour !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(colour.trim())) {
    throw new ApiError(
      400,
      `Invalid colour format. Allowed palette: ${ALLOWED_COLOURS.join(', ')}`
    );
  }
  return colour.trim().toUpperCase();
};

/**
 * @desc    Create a new note
 * @route   POST /api/notes
 */
const createNote = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
      throw new ApiError(400, 'Request body cannot be empty');
    }

    const { title, content, tags, colour, pinned } = req.body;

    if (typeof title !== 'string' || title.trim().length === 0) {
      throw new ApiError(400, 'Note title is required and cannot be empty');
    }

    if (content !== undefined && typeof content !== 'string') {
      throw new ApiError(400, 'Note content must be a string');
    }

    if (pinned !== undefined && typeof pinned !== 'boolean') {
      throw new ApiError(400, 'Pinned status must be a boolean');
    }

    const noteData = {
      title: title.trim(),
      content: content !== undefined ? content : '',
      tags: normalizeTags(tags) ?? [],
      colour: normalizeColour(colour) ?? '#FFFFFF',
      pinned: pinned ?? false,
    };

    const note = await Note.create(noteData);

    const io = req.app.get('io');
    if (io) {
      io.emit('noteCreated', note);
    }

    res.status(201).json({
      success: true,
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all notes (sorted by pinned first, then updatedAt descending)
 * @route   GET /api/notes
 */
const getNotes = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    const { search, tag, pinned } = req.query;
    const filter = {};

    if (pinned === 'true') {
      filter.pinned = true;
    } else if (pinned === 'false') {
      filter.pinned = false;
    }

    if (tag && typeof tag === 'string' && tag.trim().length > 0) {
      filter.tags = tag.trim();
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
    }

    const notes = await Note.find(filter).sort({ pinned: -1, updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single note by ID
 * @route   GET /api/notes/:id
 */
const getNoteById = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid note ID format');
    }

    const note = await Note.findById(id);
    if (!note) {
      throw new ApiError(404, 'Note not found');
    }

    res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing note
 * @route   PUT /api/notes/:id
 */
const updateNote = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid note ID format');
    }

    if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
      throw new ApiError(400, 'Request body cannot be empty');
    }

    const { title, content, tags, colour, pinned } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        throw new ApiError(400, 'Note title cannot be empty');
      }
      updates.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== 'string') {
        throw new ApiError(400, 'Note content must be a string');
      }
      updates.content = content;
    }

    if (tags !== undefined) {
      updates.tags = normalizeTags(tags);
    }

    if (colour !== undefined) {
      updates.colour = normalizeColour(colour);
    }

    if (pinned !== undefined) {
      if (typeof pinned !== 'boolean') {
        throw new ApiError(400, 'Pinned status must be a boolean');
      }
      updates.pinned = pinned;
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, 'No valid fields provided for update');
    }

    const note = await Note.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!note) {
      throw new ApiError(404, 'Note not found');
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('noteUpdated', note);
    }

    res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a note
 * @route   DELETE /api/notes/:id
 */
const deleteNote = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid note ID format');
    }

    const note = await Note.findByIdAndDelete(id);
    if (!note) {
      throw new ApiError(404, 'Note not found');
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('noteDeleted', { _id: note._id.toString() });
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      data: { _id: note._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
