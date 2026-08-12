import { GoogleGenerativeAI } from '@google/generative-ai';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import Grade from '../models/Grade.js';

// @desc    Process chatbot query with dynamic MongoDB context injection for student data
// @route   POST /api/chatbot/query
// @access  Private (Student or Admin)
export const handleChatQuery = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || prompt.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please provide a message or question' });
    }

    // Step 1: Context Building Logic
    // If the logged-in user is a student, we fetch their live record from MongoDB
    // (profile details, attendance summary, and subject grades) so Gemini can answer personalized questions.
    let studentContextPrompt = '';

    if (req.user && req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });

      if (student) {
        // Fetch student's attendance records from MongoDB
        const attendanceLogs = await Attendance.find({ student: student._id }).sort({ date: -1 });
        const totalClasses = attendanceLogs.length;
        const presentCount = attendanceLogs.filter((a) => a.status === 'Present').length;
        const absentCount = attendanceLogs.filter((a) => a.status === 'Absent').length;
        const attendancePct = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0;

        // Fetch student's grade records from MongoDB
        const gradesList = await Grade.find({ student: student._id });
        const gradesFormatted = gradesList.length > 0
          ? gradesList.map((g) => `${g.subject}: ${g.marksObtained}/${g.maxMarks} (Grade: ${g.grade}, ${g.semester})`).join(', ')
          : 'No grades recorded yet.';

        // Construct structured prompt context containing student data
        studentContextPrompt = `
[CONTEXT DATA FROM PORTAL DATABASE]
Student Name: ${req.user.name}
Email: ${req.user.email}
Roll Number: ${student.rollNo}
Department: ${student.department}
Academic Year: ${student.year}

Attendance Record:
- Total Classes: ${totalClasses}
- Present: ${presentCount}
- Absent: ${absentCount}
- Overall Attendance Percentage: ${attendancePct}%

Grades & Marks Record:
- ${gradesFormatted}

Portal Info:
- To contact administration: Email admin@portal.edu or visit the Admin Office (Building A, Room 102).
- Portal Operating Hours: Monday to Friday, 9:00 AM - 5:00 PM.
[END CONTEXT DATA]
`;
      }
    }

    // Step 2: Initialize Google Gemini AI SDK if API Key exists
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      // Fallback mode if the user hasn't provided a valid Gemini API key in .env yet
      let fallbackText = `I noticed your \`GEMINI_API_KEY\` is not configured in \`backend/.env\` yet. `;

      if (studentContextPrompt) {
        fallbackText += `However, here is your summary directly from the portal database:\n\n${studentContextPrompt.trim()}`;
      } else {
        fallbackText += `Please add your GEMINI_API_KEY to test real-time AI responses!`;
      }

      return res.json({
        success: true,
        reply: fallbackText,
        isFallback: true
      });
    }

    // Initialize GoogleGenerativeAI with key
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-1.5-flash model (standard, fast & free tier compatible)
    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });

    // Step 3: Combine System Instructions + MongoDB Student Context + User Question
    const fullPrompt = `
You are the official AI Academic Assistant for the Student Management Portal.
Provide clear, accurate, friendly, and concise answers.

${studentContextPrompt}

Student Query: "${prompt}"

Instruction: Use the context data above if the question relates to the student's personal records (attendance, grades, roll number, department) or portal procedures. If generic, answer directly.
`;

    // Step 4: Call Gemini API
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const replyText = response.text();

    res.json({
      success: true,
      reply: replyText
    });
  } catch (error) {
    console.error('Chatbot Controller Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process chat query with Gemini API',
      error: error.message
    });
  }
};
