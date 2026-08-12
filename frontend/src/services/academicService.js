import API from './api';

export const academicService = {
  // Attendance API calls
  getAttendance: async (studentId) => {
    const params = studentId ? { studentId } : {};
    const response = await API.get('/academic/attendance', { params });
    return response.data;
  },

  addAttendance: async (attendanceData) => {
    const response = await API.post('/academic/attendance', attendanceData);
    return response.data;
  },

  deleteAttendance: async (id) => {
    const response = await API.delete(`/academic/attendance/${id}`);
    return response.data;
  },

  // Grades API calls
  getGrades: async (studentId) => {
    const params = studentId ? { studentId } : {};
    const response = await API.get('/academic/grades', { params });
    return response.data;
  },

  addGrade: async (gradeData) => {
    const response = await API.post('/academic/grades', gradeData);
    return response.data;
  },

  deleteGrade: async (id) => {
    const response = await API.delete(`/academic/grades/${id}`);
    return response.data;
  }
};
