import express from 'express';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
} from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Admin only routes for list & create
router.route('/')
  .get(protect, authorize('admin'), getStudents)
  .post(protect, authorize('admin'), createStudent);

// Get single profile (Admin/Student) and update/delete (Admin only)
router.route('/:id')
  .get(protect, getStudentById)
  .put(protect, authorize('admin'), updateStudent)
  .delete(protect, authorize('admin'), deleteStudent);

export default router;
