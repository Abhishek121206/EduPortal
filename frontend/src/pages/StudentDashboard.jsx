import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { academicService } from '../services/academicService';
import { ChatbotWidget } from '../components/ChatbotWidget';
import {
  UserCheck,
  Calendar,
  Award,
  BookOpen,
  Mail,
  Phone,
  MapPin,
  Hash,
  Building,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('grades'); // 'grades' | 'attendance'

  const [attendanceData, setAttendanceData] = useState({ stats: null, records: [] });
  const [gradesData, setGradesData] = useState({ stats: null, grades: [] });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAcademicData = async () => {
      setLoading(true);
      try {
        const [attRes, grRes] = await Promise.all([
          academicService.getAttendance(),
          academicService.getGrades()
        ]);

        if (attRes.success) setAttendanceData(attRes);
        if (grRes.success) setGradesData(grRes);
      } catch (err) {
        console.error('Error loading student academic records:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAcademicData();
  }, []);

  const studentProfile = user?.studentProfile;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Student Profile Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 via-indigo-950/70 to-slate-900 border border-slate-700/70 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-white font-extrabold text-2xl sm:text-3xl shadow-xl shadow-indigo-600/30 border border-indigo-400/30 flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{user?.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Active Student
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-300">
                <span className="flex items-center space-x-1.5 font-mono text-indigo-300 font-bold">
                  <Hash className="w-4 h-4 text-indigo-400" />
                  <span>{studentProfile?.rollNo || 'N/A'}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Building className="w-4 h-4 text-slate-400" />
                  <span>{studentProfile?.department || 'General'}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <BookOpen className="w-4 h-4 text-slate-400" />
                  <span>{studentProfile?.year || '1st Year'}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
                <span className="flex items-center space-x-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span>{user?.email}</span>
                </span>
                {studentProfile?.phone && (
                  <span className="flex items-center space-x-1">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>{studentProfile.phone}</span>
                  </span>
                )}
                {studentProfile?.address && (
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{studentProfile.address}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* AI Companion Callout */}
          <div className="bg-indigo-900/40 border border-indigo-500/30 p-4 rounded-2xl max-w-xs flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-300 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-indigo-300 animate-pulse" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-white">Need Quick Answers?</p>
              <p className="text-slate-300 text-[11px] mt-0.5">Use the floating Gemini AI Assistant below to query your attendance & grades!</p>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/80 border border-slate-700/60 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Overall Attendance</p>
            <p className="text-3xl font-extrabold text-white mt-1">
              {attendanceData.stats ? `${attendanceData.stats.percentage}%` : '0%'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {attendanceData.stats?.present || 0} Present / {attendanceData.stats?.total || 0} Days
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Calendar className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Average Academic Performance</p>
            <p className="text-3xl font-extrabold text-white mt-1">
              {gradesData.stats ? `${gradesData.stats.averagePercentage}%` : 'N/A'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {gradesData.stats?.totalSubjects || 0} Graded Subjects
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Award className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700/60 p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Academic Status</p>
            <p className="text-lg font-bold text-emerald-400 mt-1">Good Standing</p>
            <p className="text-xs text-slate-400 mt-1">Eligible for Semester Exams</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <UserCheck className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Main Tabs Container */}
      <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 shadow-xl space-y-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-700/60 space-x-6 text-sm">
          <button
            onClick={() => setActiveTab('grades')}
            className={`pb-3 font-semibold flex items-center space-x-2 border-b-2 transition-all ${
              activeTab === 'grades'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Grades & Marks Report</span>
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`pb-3 font-semibold flex items-center space-x-2 border-b-2 transition-all ${
              activeTab === 'attendance'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Attendance Log</span>
          </button>
        </div>

        {/* Tab 1: Grades */}
        {activeTab === 'grades' && (
          <div className="space-y-4">
            {loading ? (
              <div className="py-12 text-center text-slate-400">Loading grade records...</div>
            ) : gradesData.grades.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Award className="w-10 h-10 mx-auto text-slate-600" />
                <p className="text-base font-semibold text-slate-300">No grade entries available</p>
                <p className="text-xs text-slate-500">Your course instructor or admin has not entered grades yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-900/80 border-b border-slate-700/60 text-slate-400 uppercase text-[11px] font-semibold tracking-wider">
                      <th className="px-6 py-4">Subject Name</th>
                      <th className="px-6 py-4">Semester</th>
                      <th className="px-6 py-4">Marks Obtained</th>
                      <th className="px-6 py-4">Max Marks</th>
                      <th className="px-6 py-4">Percentage</th>
                      <th className="px-6 py-4 text-right">Letter Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/40 text-slate-200">
                    {gradesData.grades.map((grade) => {
                      const pct = Math.round((grade.marksObtained / grade.maxMarks) * 100);
                      return (
                        <tr key={grade._id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-6 py-4 font-semibold text-white">{grade.subject}</td>
                          <td className="px-6 py-4 text-slate-400">{grade.semester}</td>
                          <td className="px-6 py-4 font-mono font-bold text-indigo-300">{grade.marksObtained}</td>
                          <td className="px-6 py-4 text-slate-400">{grade.maxMarks}</td>
                          <td className="px-6 py-4 font-semibold">{pct}%</td>
                          <td className="px-6 py-4 text-right">
                            <span className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-extrabold text-xs">
                              {grade.grade}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Attendance */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            {loading ? (
              <div className="py-12 text-center text-slate-400">Loading attendance records...</div>
            ) : attendanceData.records.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Calendar className="w-10 h-10 mx-auto text-slate-600" />
                <p className="text-base font-semibold text-slate-300">No attendance entries recorded</p>
                <p className="text-xs text-slate-500">Your admin hasn't logged attendance records for your profile yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-900/80 border-b border-slate-700/60 text-slate-400 uppercase text-[11px] font-semibold tracking-wider">
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Subject / Course</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/40 text-slate-200">
                    {attendanceData.records.map((rec) => (
                      <tr key={rec._id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="px-6 py-4 font-mono text-slate-300">
                          {new Date(rec.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 font-medium text-white">{rec.subject || 'General'}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center space-x-1 px-3 py-1 rounded-xl text-xs font-bold border ${
                              rec.status === 'Present'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : rec.status === 'Absent'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            }`}
                          >
                            {rec.status === 'Present' && <CheckCircle className="w-3.5 h-3.5" />}
                            {rec.status === 'Absent' && <XCircle className="w-3.5 h-3.5" />}
                            {rec.status === 'Late' && <Clock className="w-3.5 h-3.5" />}
                            <span>{rec.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-slate-400">{rec.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Gemini Chatbot Widget */}
      <ChatbotWidget />
    </div>
  );
};
