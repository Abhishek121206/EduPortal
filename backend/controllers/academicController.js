import Attendance from '../models/Attendance.js';
import Grade from '../models/Grade.js';
import Student from '../models/Student.js';

// ==================== ATTENDANCE CONTROLLERS ====================

// @desc    Get attendance records for a student
// @route   GET /api/academic/attendance
// @access  Private (Admin can specify studentId, Student fetches own)
export const getAttendance = async (req, res) => {
  try {
    let studentId = req.query.studentId;

    // If logged in user is a student, automatically find their studentId
    if (req.user.role === 'student') {
      const studentProfile = await Student.findOne({ user: req.user._id });
      if (!studentProfile) {
        return res.status(404).json({ success: false, message: 'Student profile not found' });
      }
      studentId = studentProfile._id;
    }

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'studentId query parameter is required' });
    }

    const attendanceRecords = await Attendance.find({ student: studentId }).sort({ date: -1 });

    // Calculate attendance statistics
    const totalCount = attendanceRecords.length;
    const presentCount = attendanceRecords.filter((record) => record.status === 'Present').length;
    const absentCount = attendanceRecords.filter((record) => record.status === 'Absent').length;
    const lateCount = attendanceRecords.filter((record) => record.status === 'Late').length;
    const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

    res.json({
      success: true,
      stats: {
        total: totalCount,
        present: presentCount,
        absent: absentCount,
        late: lateCount,
        percentage
      },
      records: attendanceRecords
    });
  } catch (error) {
    console.error('Get Attendance Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Add attendance record for a student
// @route   POST /api/academic/attendance
// @access  Private/Admin
export const addAttendance = async (req, res) => {
  try {
    const { studentId, date, status, subject, remarks } = req.body;

    if (!studentId || !status) {
      return res.status(400).json({ success: false, message: 'Student ID and status are required' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const attendance = await Attendance.create({
      student: studentId,
      date: date ? new Date(date) : new Date(),
      status,
      subject: subject || 'General',
      remarks: remarks || ''
    });

    res.status(201).json({ success: true, attendance });
  } catch (error) {
    console.error('Add Attendance Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/academic/attendance/:id
// @access  Private/Admin
export const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);
    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (error) {
    console.error('Delete Attendance Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// ==================== GRADES CONTROLLERS ====================

// @desc    Get grades for a student
// @route   GET /api/academic/grades
// @access  Private (Admin can specify studentId, Student fetches own)
export const getGrades = async (req, res) => {
  try {
    let studentId = req.query.studentId;

    if (req.user.role === 'student') {
      const studentProfile = await Student.findOne({ user: req.user._id });
      if (!studentProfile) {
        return res.status(404).json({ success: false, message: 'Student profile not found' });
      }
      studentId = studentProfile._id;
    }

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'studentId query parameter is required' });
    }

    const grades = await Grade.find({ student: studentId }).sort({ semester: 1, subject: 1 });

    // Calculate GPA / Average Percentage
    let totalObtained = 0;
    let totalMax = 0;
    grades.forEach((g) => {
      totalObtained += g.marksObtained;
      totalMax += g.maxMarks;
    });

    const averagePercentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

    res.json({
      success: true,
      stats: {
        totalSubjects: grades.length,
        totalObtained,
        totalMax,
        averagePercentage
      },
      grades
    });
  } catch (error) {
    console.error('Get Grades Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Add or update grade for a student
// @route   POST /api/academic/grades
// @access  Private/Admin
export const addGrade = async (req, res) => {
  try {
    const { studentId, subject, marksObtained, maxMarks, grade, semester } = req.body;

    if (!studentId || !subject || marksObtained === undefined) {
      return res.status(400).json({
        success: false,
        message: 'studentId, subject, and marksObtained are required'
      });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Auto calculate letter grade if not provided explicitly
    let calculatedGrade = grade;
    if (!calculatedGrade) {
      const pct = (marksObtained / (maxMarks || 100)) * 100;
      if (pct >= 90) calculatedGrade = 'A+';
      else if (pct >= 80) calculatedGrade = 'A';
      else if (pct >= 70) calculatedGrade = 'B';
      else if (pct >= 60) calculatedGrade = 'C';
      else if (pct >= 50) calculatedGrade = 'D';
      else calculatedGrade = 'F';
    }

    const gradeEntry = await Grade.create({
      student: studentId,
      subject,
      marksObtained: Number(marksObtained),
      maxMarks: Number(maxMarks) || 100,
      grade: calculatedGrade,
      semester: semester || 'Semester 1'
    });

    res.status(201).json({ success: true, grade: gradeEntry });
  } catch (error) {
    console.error('Add Grade Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Delete grade record
// @route   DELETE /api/academic/grades/:id
// @access  Private/Admin
export const deleteGrade = async (req, res) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);
    if (!grade) {
      return res.status(404).json({ success: false, message: 'Grade record not found' });
    }
    res.json({ success: true, message: 'Grade record deleted' });
  } catch (error) {
    console.error('Delete Grade Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};
