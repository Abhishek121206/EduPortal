import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Trash2,
  Edit,
  Calendar,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { studentService } from '../services/studentService';
import { StudentModal } from '../components/StudentModal';
import { AttendanceModal, GradeModal } from '../components/AcademicModals';

export const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & Search
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [year, setYear] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  // Modals state
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);

  const [selectedStudentForAttendance, setSelectedStudentForAttendance] = useState(null);
  const [selectedStudentForGrade, setSelectedStudentForGrade] = useState(null);

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentService.getStudents({
        search,
        department,
        year,
        page,
        limit: 8
      });

      if (data.success) {
        setStudents(data.students || []);
        setTotalPages(data.pages || 1);
        setTotalStudents(data.total || 0);
      }
    } catch (err) {
      console.error('Fetch students error:', err);
      setError(err.response?.data?.message || 'Failed to fetch student records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, department, year, page]);

  const handleSaveStudent = async (formData, editId) => {
    if (editId) {
      await studentService.updateStudent(editId, formData);
    } else {
      await studentService.createStudent(formData);
    }
    fetchStudents();
  };

  const handleDeleteStudent = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete student "${name}"? This action cannot be undone.`)) {
      try {
        await studentService.deleteStudent(id);
        fetchStudents();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete student');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Top Banner & Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-800 via-slate-800/90 to-slate-900 p-6 rounded-3xl border border-slate-700/60 shadow-xl">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            Admin Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">Student Management Portal</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">Manage student records, log attendance, and assign academic grades.</p>
        </div>

        <button
          onClick={() => {
            setStudentToEdit(null);
            setIsStudentModalOpen(true);
          }}
          className="flex items-center space-x-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
        >
          <UserPlus className="w-5 h-5" />
          <span>Add New Student</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/60 border border-slate-700/60 p-5 rounded-2xl flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Registered Students</p>
            <p className="text-2xl font-bold text-white">{totalStudents}</p>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/60 p-5 rounded-2xl flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Active Departments</p>
            <p className="text-2xl font-bold text-white">5 Engineering / Arts</p>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/60 p-5 rounded-2xl flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">System Status</p>
            <p className="text-sm font-semibold text-emerald-400">All Services Operational</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between text-xs sm:text-sm">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or roll number..."
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-slate-400 text-xs">Filter by:</span>
          </div>

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Business Administration">Business Administration</option>
          </select>

          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setPage(1);
            }}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Academic Years</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
          </select>
        </div>
      </div>

      {/* Student Records Table */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Loading student database...</span>
          </div>
        ) : error ? (
          <div className="py-12 text-center text-rose-400 flex items-center justify-center space-x-2">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        ) : students.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <Users className="w-10 h-10 mx-auto text-slate-600" />
            <p className="text-base font-semibold text-slate-300">No student records found</p>
            <p className="text-xs text-slate-500">Try adjusting your search query or department filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-700/60 text-slate-400 uppercase text-[11px] font-semibold tracking-wider">
                  <th className="px-6 py-4">Roll No</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Year</th>
                  <th className="px-6 py-4 text-center">Quick Actions</th>
                  <th className="px-6 py-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-200">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-indigo-400">{student.rollNo}</td>
                    <td className="px-6 py-4 font-semibold text-white">
                      {student.user?.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-slate-400">{student.user?.email || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-700 text-slate-300 text-xs">
                        {student.department}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{student.year}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => setSelectedStudentForAttendance(student)}
                          title="Log Attendance"
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium flex items-center space-x-1 transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Attendance</span>
                        </button>
                        <button
                          onClick={() => setSelectedStudentForGrade(student)}
                          title="Add Subject Grade"
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-medium flex items-center space-x-1 transition-colors"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Grade</span>
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => {
                            setStudentToEdit(student);
                            setIsStudentModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-colors"
                          title="Edit Student"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student._id, student.user?.name)}
                          className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="bg-slate-900/60 px-6 py-4 border-t border-slate-700/60 flex items-center justify-between text-xs sm:text-sm text-slate-400">
          <div>
            Showing Page <span className="font-bold text-white">{page}</span> of{' '}
            <span className="font-bold text-white">{totalPages}</span> ({totalStudents} students)
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 disabled:opacity-40 transition-colors text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 disabled:opacity-40 transition-colors text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <StudentModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        onSave={handleSaveStudent}
        studentToEdit={studentToEdit}
      />

      <AttendanceModal
        isOpen={!!selectedStudentForAttendance}
        onClose={() => setSelectedStudentForAttendance(null)}
        student={selectedStudentForAttendance}
        onAdded={fetchStudents}
      />

      <GradeModal
        isOpen={!!selectedStudentForGrade}
        onClose={() => setSelectedStudentForGrade(null)}
        student={selectedStudentForGrade}
        onAdded={fetchStudents}
      />
    </div>
  );
};
