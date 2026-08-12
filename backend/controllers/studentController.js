import Student from '../models/Student.js';
import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import Grade from '../models/Grade.js';

// @desc    Get all students with search, filtering, and pagination
// @route   GET /api/students
// @access  Private/Admin
export const getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const { search, department, year } = req.query;

    // Construct filter query
    let filter = {};

    if (department && department !== 'All') {
      filter.department = department;
    }

    if (year && year !== 'All') {
      filter.year = year;
    }

    // Build populate options to search by user's name or student's rollNo
    let userSearchFilter = {};
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      userSearchFilter = {
        $or: [
          { rollNo: searchRegex }
        ]
      };
    }

    // Fetch students with populated user reference
    let query = Student.find({ ...filter, ...userSearchFilter }).populate('user', 'name email role');

    // Execute query with pagination
    const students = await query.skip(skip).limit(limit).sort({ createdAt: -1 });

    // Filter by user name if search query matches user name (post-populate match fallback if needed)
    let filteredStudents = students;
    if (search && search.trim() !== '') {
      const searchLower = search.trim().toLowerCase();
      filteredStudents = students.filter(
        (s) =>
          s.rollNo.toLowerCase().includes(searchLower) ||
          (s.user && s.user.name.toLowerCase().includes(searchLower)) ||
          (s.user && s.user.email.toLowerCase().includes(searchLower))
      );
    }

    const total = await Student.countDocuments(filter);

    res.json({
      success: true,
      count: filteredStudents.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      students: filteredStudents
    });
  } catch (error) {
    console.error('Get Students Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Get single student details
// @route   GET /api/students/:id
// @access  Private (Admin or matching Student)
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('user', 'name email role');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // If user is a student, ensure they can only view their own profile
    if (req.user.role === 'student' && student.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, student });
  } catch (error) {
    console.error('Get Student By ID Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Create student user and profile
// @route   POST /api/students
// @access  Private/Admin
export const createStudent = async (req, res) => {
  try {
    const { name, email, password, rollNo, department, year, phone, address } = req.body;

    if (!name || !email || !password || !rollNo || !department) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, roll number, and department are required'
      });
    }

    // Check existing email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Check existing rollNo
    const existingRoll = await Student.findOne({ rollNo: rollNo.toUpperCase() });
    if (existingRoll) {
      return res.status(400).json({ success: false, message: 'Roll number already exists' });
    }

    // Create User account
    const user = await User.create({
      name,
      email,
      password,
      role: 'student'
    });

    // Create Student record
    const student = await Student.create({
      user: user._id,
      rollNo: rollNo.toUpperCase(),
      department,
      year: year || '1st Year',
      phone: phone || '',
      address: address || ''
    });

    const populatedStudent = await Student.findById(student._id).populate('user', 'name email role');

    res.status(201).json({ success: true, student: populatedStudent });
  } catch (error) {
    console.error('Create Student Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Update student details
// @route   PUT /api/students/:id
// @access  Private/Admin
export const updateStudent = async (req, res) => {
  try {
    const { name, email, rollNo, department, year, phone, address } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found' });
    }

    const user = await User.findById(student.user);
    if (user) {
      if (name) user.name = name;
      if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
          return res.status(400).json({ success: false, message: 'Email is already in use by another account' });
        }
        user.email = email;
      }
      await user.save();
    }

    if (rollNo && rollNo.toUpperCase() !== student.rollNo) {
      const rollExists = await Student.findOne({ rollNo: rollNo.toUpperCase() });
      if (rollExists) {
        return res.status(400).json({ success: false, message: 'Roll number is already in use' });
      }
      student.rollNo = rollNo.toUpperCase();
    }

    if (department) student.department = department;
    if (year) student.year = year;
    if (phone !== undefined) student.phone = phone;
    if (address !== undefined) student.address = address;

    await student.save();

    const updatedStudent = await Student.findById(student._id).populate('user', 'name email role');

    res.json({ success: true, student: updatedStudent });
  } catch (error) {
    console.error('Update Student Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

// @desc    Delete student profile and associated user
// @route   DELETE /api/students/:id
// @access  Private/Admin
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found' });
    }

    // Delete user
    await User.findByIdAndDelete(student.user);
    // Delete attendance records
    await Attendance.deleteMany({ student: student._id });
    // Delete grade records
    await Grade.deleteMany({ student: student._id });
    // Delete student document
    await Student.findByIdAndDelete(student._id);

    res.json({ success: true, message: 'Student record and associated data removed successfully' });
  } catch (error) {
    console.error('Delete Student Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};
