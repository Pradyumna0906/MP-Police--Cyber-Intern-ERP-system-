const DailyNote = require('../models/DailyNote');
const Student = require('../models/Student');
const ApiResponse = require('../utils/apiResponse');

exports.saveNote = async (req, res, next) => {
  try {
    const { content, date } = req.body;
    const student = await Student.findById(req.user._id);

    if (!student || !student.batch) {
      return ApiResponse.error(res, 'Not assigned to a batch.', 400);
    }

    const noteDate = date ? new Date(date) : new Date();
    noteDate.setHours(0, 0, 0, 0);

    const note = await DailyNote.findOneAndUpdate(
      { student: req.user._id, date: noteDate },
      {
        student: req.user._id,
        batch: student.batch,
        date: noteDate,
        content,
        lastAutoSave: new Date(),
        $push: {
          versions: {
            content,
            savedAt: new Date(),
          },
        },
      },
      { upsert: true, new: true }
    );

    ApiResponse.success(res, note, 'Note saved successfully');
  } catch (error) {
    next(error);
  }
};

exports.getMyNotes = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const query = { student: req.user._id };

    if (month && year) {
      const startDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
      const endDate = new Date(parseInt(year, 10), parseInt(month, 10), 0);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const notes = await DailyNote.find(query).sort({ date: -1 });
    ApiResponse.success(res, notes);
  } catch (error) {
    next(error);
  }
};

exports.getNoteByDate = async (req, res, next) => {
  try {
    const { date } = req.params;
    const noteDate = new Date(date);
    noteDate.setHours(0, 0, 0, 0);

    const note = await DailyNote.findOne({
      student: req.user._id,
      date: noteDate,
    });

    ApiResponse.success(res, note);
  } catch (error) {
    next(error);
  }
};

exports.getStudentNotes = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { month, year } = req.query;
    const query = { student: studentId };

    if (month && year) {
      const startDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
      const endDate = new Date(parseInt(year, 10), parseInt(month, 10), 0);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const notes = await DailyNote.find(query).sort({ date: -1 });
    ApiResponse.success(res, notes);
  } catch (error) {
    next(error);
  }
};

exports.getNoteVersions = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const note = await DailyNote.findById(noteId);

    if (!note) {
      return ApiResponse.error(res, 'Note not found.', 404);
    }

    if (
      req.userRole === 'student' &&
      note.student.toString() !== req.user._id.toString()
    ) {
      return ApiResponse.error(res, 'Access denied.', 403);
    }

    ApiResponse.success(res, note.versions);
  } catch (error) {
    next(error);
  }
};
