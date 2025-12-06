import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, BookOpen, Award, Clock, CheckCircle2, Loader2, Users, Bell, Mail, ClipboardCheck } from 'lucide-react';
import { format } from 'date-fns';
import MobileFooterNav from '../components/student-dashboard/MobileFooterNav';

export default function StudentDashboard() {
  const [user, setUser] = useState(null);
  const [application, setApplication] = useState(null);
  const [stats, setStats] = useState({
    totalAttendance: 0,
    thisWeekAttendance: 0,
    examsTaken: 0,
    averageScore: 0
  });
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState([]);
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [courseMatesPreview, setCourseMatesPreview] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only fetch if user is authenticated
    if (base44.auth.isAuthenticated()) {
      fetchData();
    } else {
      // Redirect to home/login if not authenticated
      window.location.href = createPageUrl('Home');
    }
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const currentUser = await base44.auth.me();

      // Check if user is approved (skip check for admins)
      if (currentUser.role !== 'admin' && (!currentUser.approval_status || currentUser.approval_status !== 'approved')) {
        window.location.href = createPageUrl('ApplicationStatus');
        return;
      }
      setUser(currentUser);

    // Fetch application for titled name
    const applications = await base44.entities.Application.filter({ email: currentUser.email });
    if (applications.length > 0) {
      setApplication(applications[0]);
    }

    const attendance = await base44.entities.Attendance.filter(
      { student_email: currentUser.email },
      '-created_date',
      10
    );
    setRecentAttendance(attendance);

    const examResults = await base44.entities.ExamResult.filter(
      { student_email: currentUser.email }
    );

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const thisWeekAttendance = attendance.filter(
      a => new Date(a.session_date) >= oneWeekAgo
    );

    const avgScore = examResults.length > 0
      ? examResults.reduce((sum, r) => sum + r.percentage, 0) / examResults.length
      : 0;

    setStats({
      totalAttendance: attendance.length,
      thisWeekAttendance: thisWeekAttendance.length,
      examsTaken: examResults.length,
      averageScore: avgScore.toFixed(1)
    });

    // Fetch recent announcements
    const allAnnouncements = await base44.entities.Announcement.list('-created_date');
    const relevantAnnouncements = allAnnouncements.filter(a => {
      if (!a.is_active) return false;
      const schoolMatch = a.school === currentUser.school || a.school === 'both';
      if (a.batch_ids && a.batch_ids.length > 0) {
        return schoolMatch && currentUser.batch_id && a.batch_ids.includes(currentUser.batch_id);
      }
      return schoolMatch;
    }).slice(0, 5);
    setRecentAnnouncements(relevantAnnouncements);

    // Fetch unread messages
    const unreadMsgs = await base44.entities.Message.filter(
      { recipient_email: currentUser.email, is_read: false },
      '-created_date',
      3
    );
    setUnreadMessages(unreadMsgs);

    // Fetch upcoming examinations
    const allExams = await base44.entities.Examination.filter(
      { school: currentUser.school, is_active: true }
    );
    const takenExamIds = new Set(examResults.map(res => res.exam_id));
    const upcoming = allExams.filter(exam => {
      const isAssignedToUser = exam.assigned_to && exam.assigned_to.includes(currentUser.email);
      const isNotTaken = !takenExamIds.has(exam.id);
      return isAssignedToUser && isNotTaken;
    }).slice(0, 3);
    setUpcomingExams(upcoming);

    // Fetch course mates preview
    if (currentUser.school && currentUser.batch_id) {
      const allUsers = await base44.entities.User.list();
      const courseMates = allUsers.filter(student => 
        student.id !== currentUser.id && 
        student.school === currentUser.school && 
        student.batch_id === currentUser.batch_id &&
        student.approval_status === 'approved'
      );
      const apps = await base44.entities.Application.list();
      const courseMatesWithDetails = courseMates.map(student => {
        const app = apps.find(a => a.user_id === student.id || a.email === student.email);
        return {
          ...student,
          picture_url: app?.picture_url,
          title: app?.title,
          surname: app?.surname,
          other_names: app?.other_names
        };
      }).slice(0, 3);
      setCourseMatesPreview(courseMatesWithDetails);
    }

    setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // If there's an auth error, redirect to login
      if (error.message?.includes('Authentication')) {
        window.location.href = createPageUrl('Home');
      }
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">
            Welcome back, {application ? `${application.title} ${application.surname} ${application.other_names}` : user?.full_name}!
          </h1>
          <p className="text-slate-600">
            {user?.school ? `${user.school} Student` : 'FGM Academy Student'}
          </p>
        </div>

        {/* Stats - Mobile Horizontal Scroll */}
        <div className="mb-8 md:hidden">
          <div className="flex gap-4 overflow-x-auto pb-3 -mx-4 px-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <div className="flex-shrink-0 w-40 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 text-white shadow-lg">
              <Calendar className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold mb-1">{stats.totalAttendance}</p>
              <p className="text-xs text-blue-100">Total Attendance</p>
            </div>

            <div className="flex-shrink-0 w-40 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-4 text-white shadow-lg">
              <CheckCircle2 className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold mb-1">{stats.thisWeekAttendance}</p>
              <p className="text-xs text-green-100">This Week</p>
            </div>

            <div className="flex-shrink-0 w-40 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg">
              <BookOpen className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold mb-1">{stats.examsTaken}</p>
              <p className="text-xs text-purple-100">Exams Taken</p>
            </div>

            <div className="flex-shrink-0 w-40 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-4 text-white shadow-lg">
              <Award className="w-8 h-8 mb-2 opacity-80" />
              <p className="text-3xl font-bold mb-1">{stats.averageScore}%</p>
              <p className="text-xs text-amber-100">Average Score</p>
            </div>
          </div>
        </div>

        {/* Stats - Desktop Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total Attendance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-blue-900">{stats.totalAttendance}</p>
                <Calendar className="w-8 h-8 text-blue-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-green-600">{stats.thisWeekAttendance}</p>
                <CheckCircle2 className="w-8 h-8 text-green-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Exams Taken</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-purple-600">{stats.examsTaken}</p>
                <BookOpen className="w-8 h-8 text-purple-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Average Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-amber-600">{stats.averageScore}%</p>
                <Award className="w-8 h-8 text-amber-500 opacity-70" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Next Class Day - Mobile Only */}
        <Card className="mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0 shadow-xl md:hidden">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm mb-1">Next Class Day</p>
                <p className="text-2xl font-bold">Coming Soon</p>
                <p className="text-sm text-indigo-100 mt-1">Schedule feature in development</p>
              </div>
              <Calendar className="w-16 h-16 text-indigo-200 opacity-50" />
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions - Horizontal Scroll on Mobile */}
        <div className="mb-12 md:hidden">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Quick Access</h2>
          <div className="flex gap-3 overflow-x-auto pb-3 -mx-4 px-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <style>{`
              .flex.overflow-x-auto::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            <Link to={createPageUrl('CheckInOut')}>
              <div className="flex-shrink-0 w-28 bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl p-4 text-center">
                <Clock className="w-10 h-10 mx-auto mb-2 text-blue-600" />
                <p className="font-semibold text-slate-800 text-sm">Clock</p>
              </div>
            </Link>

            <Link to={createPageUrl('Examinations')}>
              <div className="flex-shrink-0 w-28 bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 rounded-xl p-4 text-center">
                <BookOpen className="w-10 h-10 mx-auto mb-2 text-purple-600" />
                <p className="font-semibold text-slate-800 text-sm">Exams</p>
              </div>
            </Link>

            <Link to={createPageUrl('Announcements')}>
              <div className="flex-shrink-0 w-28 bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-200 rounded-xl p-4 text-center relative">
                {recentAnnouncements.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {recentAnnouncements.length}
                  </span>
                )}
                <Bell className="w-10 h-10 mx-auto mb-2 text-amber-600" />
                <p className="font-semibold text-slate-800 text-sm">Notice</p>
              </div>
            </Link>

            <Link to={createPageUrl('Inbox')}>
              <div className="flex-shrink-0 w-28 bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-xl p-4 text-center relative">
                {unreadMessages.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {unreadMessages.length}
                  </span>
                )}
                <Mail className="w-10 h-10 mx-auto mb-2 text-green-600" />
                <p className="font-semibold text-slate-800 text-sm">Inbox</p>
              </div>
            </Link>

            <Link to={createPageUrl('CourseMates')}>
              <div className="flex-shrink-0 w-28 bg-gradient-to-br from-pink-50 to-pink-100 border-2 border-pink-200 rounded-xl p-4 text-center">
                <Users className="w-10 h-10 mx-auto mb-2 text-pink-600" />
                <p className="font-semibold text-slate-800 text-sm">Mates</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Quick Actions - Desktop Grid */}
        <div className="mb-12 hidden md:block">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Quick Access</h2>
          <div className="grid grid-cols-5 gap-6">
            <Link to={createPageUrl('CheckInOut')}>
              <Card className="hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200 h-full group">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Clock className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-1">Clock In/Out</h3>
                      <p className="text-sm text-slate-600">Mark your attendance</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to={createPageUrl('Examinations')}>
              <Card className="hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-purple-200 h-full group">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <BookOpen className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-1">Examinations</h3>
                      <p className="text-sm text-slate-600">Take tests and quizzes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to={createPageUrl('CourseMates')}>
              <Card className="hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-green-200 h-full group">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Users className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-1">Course Mates</h3>
                      <p className="text-sm text-slate-600">Connect with students</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to={createPageUrl('Announcements')}>
              <Card className="hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-amber-200 h-full group">
                <CardContent className="pt-6 relative">
                  {recentAnnouncements.length > 0 && (
                    <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                      {recentAnnouncements.length}
                    </span>
                  )}
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Bell className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-1">Notice Board</h3>
                      <p className="text-sm text-slate-600">Latest updates and news</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to={createPageUrl('Inbox')}>
              <Card className="hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-red-200 h-full group">
                <CardContent className="pt-6 relative">
                  {unreadMessages.length > 0 && (
                    <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                      {unreadMessages.length}
                    </span>
                  )}
                  <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Mail className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-1">Inbox</h3>
                      <p className="text-sm text-slate-600">Messages and mail</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Recent Announcements and New Messages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <Card className="hidden md:block border-0 shadow-sm md:border md:shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 md:pb-3 px-3 md:px-6 pt-3 md:pt-6">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base md:text-xl font-semibold">Notice Board</CardTitle>
                {recentAnnouncements.length > 0 && (
                  <span className="bg-blue-500 text-white text-xs font-bold rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
                    {recentAnnouncements.length}
                  </span>
                )}
              </div>
              <Link to={createPageUrl('Announcements')}>
                <Button variant="ghost" size="sm" className="text-xs md:text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  See all
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2 px-3 md:px-6">
              {recentAnnouncements.length > 0 ? (
                recentAnnouncements.map(announcement => (
                  <div key={announcement.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <Bell className="w-4 h-4 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">{announcement.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{announcement.content}</p>
                      <p className="text-xs text-slate-400 mt-1">{format(new Date(announcement.created_date), 'MMM d')}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-400 py-6 text-sm">No announcements</p>
              )}
            </CardContent>
          </Card>

          <Card className="md:border-0 md:shadow-sm border shadow md:border md:shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 md:pb-3 px-3 md:px-6 pt-3 md:pt-6">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base md:text-xl font-semibold">Messages</CardTitle>
                {unreadMessages.length > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
                    {unreadMessages.length}
                  </span>
                )}
              </div>
              <Link to={createPageUrl('Inbox')}>
                <Button variant="ghost" size="sm" className="text-xs md:text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  See all
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2 px-3 md:px-6">
              {unreadMessages.length > 0 ? (
                unreadMessages.map(message => (
                  <div key={message.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">{message.sender_name}</p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{message.subject}</p>
                      <p className="text-xs text-slate-400 mt-1">{format(new Date(message.created_date), 'MMM d')}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-400 py-6 text-sm">No new messages</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Exams and Course Mates */}
        <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mt-4 md:mt-6">
          <Card className="border-0 shadow-sm md:border md:shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 md:pb-3 px-3 md:px-6 pt-3 md:pt-6">
              <CardTitle className="text-base md:text-xl font-semibold">Upcoming Exams</CardTitle>
              <Link to={createPageUrl('Examinations')}>
                <Button variant="ghost" size="sm" className="text-xs md:text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  See all
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2 px-3 md:px-6">
              {upcomingExams.length > 0 ? (
                upcomingExams.map(exam => (
                  <div key={exam.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <ClipboardCheck className="w-4 h-4 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">{exam.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{exam.total_marks} marks • {exam.duration_minutes} mins</p>
                      <p className="text-xs text-slate-400 mt-1">{format(new Date(exam.created_date), 'MMM d')}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-400 py-6 text-sm">No upcoming exams</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm md:border md:shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 md:pb-3 px-3 md:px-6 pt-3 md:pt-6">
              <CardTitle className="text-base md:text-xl font-semibold">Course Mates</CardTitle>
              <Link to={createPageUrl('CourseMates')}>
                <Button variant="ghost" size="sm" className="text-xs md:text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  See all
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2 px-3 md:px-6">
              {courseMatesPreview.length > 0 ? (
                courseMatesPreview.map(mate => (
                  <div key={mate.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                    <img
                      src={mate.picture_url || `https://api.dicebear.com/7.x/initials/svg?seed=${mate.full_name}`}
                      alt={mate.full_name}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0 border-2 border-white shadow-sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">{mate.title ? `${mate.title} ${mate.surname} ${mate.other_names}` : mate.full_name}</p>
                      <p className="text-xs text-slate-500 truncate">{mate.email}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-slate-400 py-6 text-sm">No course mates yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Attendance */}
        <Card className="hidden md:block mt-4 md:mt-6 border-0 shadow-sm md:border md:shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 md:pb-3 px-3 md:px-6 pt-3 md:pt-6">
            <CardTitle className="text-base md:text-xl font-semibold">Recent Attendance</CardTitle>
            <Link to={createPageUrl('CheckInOut')}>
              <Button variant="ghost" size="sm" className="text-xs md:text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                See all
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-2 px-3 md:px-6">
            {recentAttendance.length > 0 ? (
              recentAttendance.slice(0, 5).map((record) => (
                <div key={record.id} className="flex items-center justify-between gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">
                        {format(new Date(record.session_date), 'EEEE, MMM d')}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {format(new Date(record.check_in_time), 'h:mm a')}
                        {record.check_out_time && ` - ${format(new Date(record.check_out_time), 'h:mm a')}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-medium text-slate-700">{record.school}</p>
                    {!record.check_out_time && (
                      <p className="text-xs text-amber-600">Active</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-slate-400 py-6 text-sm">No attendance yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Mobile Footer Navigation */}
      <MobileFooterNav />
    </div>
  );
}