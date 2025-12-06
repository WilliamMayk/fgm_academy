import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Calendar, BarChart3, Clock, CheckCircle2, Settings, BookOpen, Award, Bell, Mail } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    totalStudents: 0,
    todayAttendance: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const applications = await base44.entities.Application.list();
    const users = await base44.entities.User.list();
    const students = users.filter(u => u.role === 'user');
    
    const today = new Date().toISOString().split('T')[0];
    const attendance = await base44.entities.Attendance.list();
    const todayAttendance = attendance.filter(a => a.session_date === today);

    setStats({
      totalApplications: applications.length,
      pendingApplications: applications.filter(a => a.status === 'pending').length,
      totalStudents: students.length,
      todayAttendance: todayAttendance.length
    });
    setLoading(false);
  };

  const dashboardLinks = [
    {
      title: 'Manage Students',
      description: 'Review applications & manage students',
      icon: Users,
      link: 'ManageStudents',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Administrators',
      description: 'View and manage admin users',
      icon: Settings,
      link: 'Administrators',
      color: 'from-indigo-500 to-indigo-600'
    },
    {
      title: 'Attendance Management',
      description: 'Track student attendance',
      icon: Calendar,
      link: 'AttendanceManagement',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Settings',
      description: 'Manage admission, content & branding',
      icon: Settings,
      link: 'AdminSettings',
      color: 'from-slate-500 to-slate-600'
    },
    {
      title: 'Grading & Exams',
      description: 'Manage exams and student performance',
      icon: Award,
      link: 'AdminExams',
      color: 'from-amber-500 to-amber-600'
    },
    {
      title: 'Library & Resources',
      description: 'Manage learning materials',
      icon: BookOpen,
      link: 'AdminLibrary',
      color: 'from-teal-500 to-teal-600'
    },
    {
      title: 'Announcements',
      description: 'Create and manage announcements',
      icon: Bell,
      link: 'AdminAnnouncements',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Send Messages',
      description: 'Send messages to students',
      icon: Mail,
      link: 'AdminMessages',
      color: 'from-rose-500 to-rose-600'
    }
  ];

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">Admin Dashboard</h1>
          <p className="text-slate-600">Manage FGM Academy operations</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total Applications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-blue-900">{stats.totalApplications}</p>
                <FileText className="w-8 h-8 text-blue-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Pending Review</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-amber-600">{stats.pendingApplications}</p>
                <Clock className="w-8 h-8 text-amber-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-green-600">{stats.totalStudents}</p>
                <Users className="w-8 h-8 text-green-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Today's Attendance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-purple-600">{stats.todayAttendance}</p>
                <CheckCircle2 className="w-8 h-8 text-purple-500 opacity-70" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-2xl font-bold text-blue-900 mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {dashboardLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.link}
                  to={createPageUrl(item.link)}
                  className="group"
                >
                  <Card className="hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200">
                    <CardContent className="pt-6">
                      <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">{item.title}</h3>
                      <p className="text-slate-600">{item.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}