import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, Users, Mail, Phone, MapPin } from 'lucide-react';
import MobileFooterNav from '../components/student-dashboard/MobileFooterNav';

export default function CourseMates() {
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);

    // Get all users from the same school and batch
    const allUsers = await base44.entities.User.list();
    const coursemates = allUsers.filter(u => 
      u.role === 'user' && 
      u.school === currentUser.school &&
      u.batch_id === currentUser.batch_id &&
      u.id !== currentUser.id &&
      u.approval_status === 'approved'
    );

    // Get applications for profile pictures
    const apps = await base44.entities.Application.list();
    const coursematesWithPics = coursemates.map(student => {
      const app = apps.find(a => a.user_id === student.id || a.email === student.email);
      return {
        ...student,
        picture_url: app?.picture_url,
        phone: app?.phone,
        city: app?.city,
        church_name: app?.church_name,
        title: app?.title,
        surname: app?.surname,
        other_names: app?.other_names
      };
    });

    setStudents(coursematesWithPics);
    setLoading(false);
  };

  const filteredStudents = students.filter(student =>
    student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24 md:pb-12">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">Course Mates</h1>
          <p className="text-slate-600">Connect with your fellow students in {user?.batch_name}</p>
        </div>

        {/* Stats Card */}
        <Card className="mb-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Users className="w-10 h-10" />
              <div>
                <p className="text-3xl font-bold">{students.length}</p>
                <p className="text-blue-100">Course Mates</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-12 border-2"
          />
        </div>

        {/* Students Grid */}
        <div className="space-y-4">
          {filteredStudents.map((student) => (
            <Card key={student.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  {/* Profile Picture */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-slate-200 overflow-hidden border-4 border-blue-100">
                      {student.picture_url ? (
                        <img 
                          src={student.picture_url} 
                          alt={student.full_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-slate-500">
                          {student.full_name?.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Student Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg text-slate-800 mb-1 truncate">
                      {student.title ? `${student.title} ${student.surname} ${student.other_names}` : student.full_name}
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{student.email}</span>
                      </div>
                      {student.phone && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Phone className="w-4 h-4 flex-shrink-0" />
                          <span>{student.phone}</span>
                        </div>
                      )}
                      {student.city && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span>{student.city}</span>
                        </div>
                      )}
                      {student.church_name && (
                        <div className="text-sm text-slate-600">
                          <span className="font-medium">Church:</span> {student.church_name}
                        </div>
                      )}
                    </div>
                    <div className="mt-3">
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200 border">
                        {student.school}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredStudents.length === 0 && (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-slate-700 mb-2">No course mates found</p>
                <p className="text-slate-500">Try adjusting your search</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Mobile Footer Navigation */}
      <MobileFooterNav />
    </div>
  );
}