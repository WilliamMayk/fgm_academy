import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Home, Clock, BookOpen, Users, Bell, Mail } from 'lucide-react';

export default function MobileFooterNav() {
  const location = useLocation();
  
  const navItems = [
    { 
      label: 'Home', 
      icon: Home, 
      path: createPageUrl('StudentDashboard'),
      pageName: 'StudentDashboard'
    },
    { 
      label: 'Clock', 
      icon: Clock, 
      path: createPageUrl('CheckInOut'),
      pageName: 'CheckInOut'
    },
    { 
      label: 'Exams', 
      icon: BookOpen, 
      path: createPageUrl('Examinations'),
      pageName: 'Examinations'
    },
    { 
      label: 'Mates', 
      icon: Users, 
      path: createPageUrl('CourseMates'),
      pageName: 'CourseMates'
    },
    { 
      label: 'Notice', 
      icon: Bell, 
      path: createPageUrl('Announcements'),
      pageName: 'Announcements'
    },
    { 
      label: 'Inbox', 
      icon: Mail, 
      path: createPageUrl('Inbox'),
      pageName: 'Inbox'
    }
  ];

  const isActive = (pageName) => {
    return location.pathname.includes(pageName.toLowerCase());
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-slate-200 shadow-2xl z-50 md:hidden">
      <div className="grid grid-cols-6 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.pageName);
          
          return (
            <Link
              key={item.pageName}
              to={item.path}
              className={`flex flex-col items-center justify-center transition-all ${
                active 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-slate-500 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-6 h-6 mb-0.5 ${active ? 'scale-110' : ''}`} />
              <span className={`text-xs font-medium ${active ? 'font-bold' : ''}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}