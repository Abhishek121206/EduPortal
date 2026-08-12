import express from 'express';
import {
  getAttendance,
  addAttendance,
  deleteAttendance,
  getGrades,
  addGrade,
  deleteGrade
} from '../controllers/academicController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Attendance routes
router.get('/attendance', protect, getAttendance);
router.post('/attendance', protect, authorize('admin'), addAttendance);
router.delete('/attendance/:id', protect, authorize('admin'), deleteAttendance);

// Grades routes
router.get('/grades', protect, getGrades);
router.post('/grades', protect, authorize('admin'), addGrade);
router.delete('/grades/:id', protect, authorize('admin'), deleteGrade);

export default router;
