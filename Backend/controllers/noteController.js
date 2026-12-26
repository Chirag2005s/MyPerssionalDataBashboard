const Note = require('../models/Note');

// @desc Get all notes with search and category filtering
// @route GET /api/notes
exports.getNotes = async (req, res, next) => {
  try {
    const { search, category, isPinned } = req.query;
    const query = { userId: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (category) query.category = category;
    if (isPinned !== undefined) query.isPinned = isPinned === 'true';

    const notes = await Note.find(query).sort({ isPinned: -1, updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create note
// @route POST /api/notes
exports.createNote = async (req, res, next) => {
  try {
    const note = await Note.create({
      ...req.body,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      note,
      message: 'Note created successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update note
// @route PATCH /api/notes/:id
exports.updateNote = async (req, res, next) => {
  try {
    let note = await Note.findOne({ _id: req.params.id, userId: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    const updates = { ...req.body };
    delete updates.userId;

    note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      note,
      message: 'Note updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete note
// @route DELETE /api/notes/:id
exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
