import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';
import Grade from './models/Grade.js';

dotenv.config();

const seedData = async () => {
  try {
    const connStr = process.env.MONGODB_URI;
    if (!connStr || connStr.includes('<username>')) {
      console.error('❌ MONGODB_URI is not set in backend/.env. Please update .env file first.');
      process.exit(1);
    }

    await mongoose.connect(connStr);
    console.log('🌱 Connected to MongoDB for seeding...');

    // Clear existing sample collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    await Grade.deleteMany({});

    // 1. Create Admin Account
    const adminUser = await User.create({
      name: 'Portal Administrator',
      email: 'admin@portal.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('✅ Created Admin Account: admin@portal.com / password123');

    // 2. Create Student 1 Account
    const student1User = await User.create({
      name: 'Alex Johnson',
      email: 'alex@student.com',
      password: 'password123',
      role: 'student'
    });

    const student1Profile = await Student.create({
      user: student1User._id,
      rollNo: 'CS2026-001',
      department: 'Computer Science',
      year: '3rd Year',
      phone: '+1 555-0147',
      address: 'Hostel Block A, Room 204'
    });
    console.log('✅ Created Student Account: alex@student.com / password123 (Roll: CS2026-001)');

    // 3. Add Sample Attendance Records for Alex
    await Attendance.create([
      { student: student1Profile._id, date: new Date('2026-08-01'), status: 'Present', subject: 'Data Structures' },
      { student: student1Profile._id, date: new Date('2026-08-02'), status: 'Present', subject: 'Database Systems' },
      { student: student1Profile._id, date: new Date('2026-08-03'), status: 'Absent', subject: 'Algorithms', remarks: 'Sick leave' },
      { student: student1Profile._id, date: new Date('2026-08-04'), status: 'Present', subject: 'Computer Networks' },
      { student: student1Profile._id, date: new Date('2026-08-05'), status: 'Present', subject: 'Operating Systems' }
    ]);
    console.log('✅ Created Attendance logs for Alex');

    // 4. Add Sample Grades for Alex
    await Grade.create([
      { student: student1Profile._id, subject: 'Data Structures', marksObtained: 92, maxMarks: 100, grade: 'A+', semester: 'Semester 1' },
      { student: student1Profile._id, subject: 'Database Management', marksObtained: 85, maxMarks: 100, grade: 'A', semester: 'Semester 1' },
      { student: student1Profile._id, subject: 'Computer Networks', marksObtained: 78, maxMarks: 100, grade: 'B+', semester: 'Semester 2' },
      { student: student1Profile._id, subject: 'Operating Systems', marksObtained: 88, maxMarks: 100, grade: 'A', semester: 'Semester 2' }
    ]);
    console.log('✅ Created Grades for Alex');

    console.log('\n🎉 Seed process complete! You can now log in with:');
    console.log('   Admin:   admin@portal.com / password123');
    console.log('   Student: alex@student.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
