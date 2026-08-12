import API from './api';

export const studentService = {
  // Fetch paginated student list with optional search and filters
  getStudents: async (params = {}) => {
    const response = await API.get('/students', { params });
    return response.data;
  },

  // Fetch single student profile
  getStudentById: async (id) => {
    const response = await API.get(`/students/${id}`);
    return response.data;
  },

  // Create new student
  createStudent: async (studentData) => {
    const response = await API.post('/students', studentData);
    return response.data;
  },

  // Update existing student profile
  updateStudent: async (id, studentData) => {
    const response = await API.put(`/students/${id}`, studentData);
    return response.data;
  },

  // Delete student profile
  deleteStudent: async (id) => {
    const response = await API.delete(`/students/${id}`);
    return response.data;
  }
};
