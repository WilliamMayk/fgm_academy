import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Megaphone, AlertCircle, Info, Bell } from 'lucide-react';
import { format } from 'date-fns';
import MobileFooterNav from '../components/student-dashboard/MobileFooterNav';

export default function Announcements() {
  const [user, setUser] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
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
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      // Get announcements for this school or "both"
      const allAnnouncements = await base44.entities.Announcement.list('-created_date');
      const relevantAnnouncements = allAnnouncements.filter(a => {
        if (!a.is_active) return false;
        
        const schoolMatch = a.school === currentUser.school || a.school === 'both';
        
        // If announcement has specific batch IDs, check if user's batch is included
        if (a.batch_ids && a.batch_ids.length > 0) {
          return schoolMatch && a.batch_ids.includes(currentUser.batch_id);
        }
        
        // If no batch IDs specified, show to all students in the school
        return schoolMatch;
      });

      setAnnouncements(relevantAnnouncements);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      setLoading(false);
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'important':
        return <Bell className="w-5 h-5 text-amber-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'urgent':
        return <Badge className="bg-red-100 text-red-800 border-red-200 border">URGENT</Badge>;
      case 'important':
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200 border">IMPORTANT</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200 border">INFO</Badge>;
    }
  };

  const getPriorityCardClass = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-4 border-l-red-500 bg-red-50/50';
      case 'important':
        return 'border-l-4 border-l-amber-500 bg-amber-50/50';
      default:
        return 'border-l-4 border-l-blue-500';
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24 md:pb-12">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">Announcements</h1>
          <p className="text-slate-600">Stay updated with the latest news</p>
        </div>

        {/* Stats Card */}
        <Card className="mb-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Megaphone className="w-10 h-10" />
              <div>
                <p className="text-3xl font-bold">{announcements.length}</p>
                <p className="text-blue-100">Active Announcements</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Announcements List */}
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Card key={announcement.id} className={`hover:shadow-lg transition-shadow ${getPriorityCardClass(announcement.priority)}`}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3 mb-3">
                  {getPriorityIcon(announcement.priority)}
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="font-bold text-lg text-slate-800">
                        {announcement.title}
                      </h3>
                      {getPriorityBadge(announcement.priority)}
                    </div>
                    <p className="text-sm text-slate-500 mb-3">
                      {format(new Date(announcement.created_date), 'MMM d, yyyy • h:mm a')}
                    </p>
                  </div>
                </div>
                <div className="bg-white/80 rounded-lg p-4 border border-slate-200">
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {announcement.content}
                  </p>
                </div>
                {announcement.school !== 'both' && (
                  <div className="mt-3">
                    <Badge variant="outline" className="text-xs">
                      {announcement.school} Only
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {announcements.length === 0 && (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <Megaphone className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-slate-700 mb-2">No announcements yet</p>
                <p className="text-slate-500">Check back later for updates</p>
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