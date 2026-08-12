import mongoose from 'mongoose';

// Grade Schema stores student marks, grades, and subject details
const gradeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true
    },
    marksObtained: {
      type: Number,
      required: [true, 'Marks obtained is required'],
      min: 0
    },
    maxMarks: {
      type: Number,
      required: [true, 'Max marks is required'],
      default: 100
    },
    grade: {
      type: String,
      trim: true,
      default: 'A'
    },
    semester: {
      type: String,
      trim: true,
      default: 'Semester 1'
    }
  },
  {
    timestamps: true
  }
);

const Grade = mongoose.model('Grade', gradeSchema);
export default Grade;
