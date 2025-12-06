
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Menu, X, BookOpen, Users, BarChart3, LogOut, Home as HomeIcon } from 'lucide-react';

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Only fetch user if we have a token (authenticated)
        if (base44.auth.isAuthenticated()) {
          const currentUser = await base44.auth.me();
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
        setUser(null);
      }
    };
    
    const fetchSettings = async () => {
      try {
        // Settings are public, safe to fetch
        const siteSettings = await base44.entities.SiteSettings.list();
        const settingsObj = {};
        // Ensure siteSettings is an array
        if (Array.isArray(siteSettings)) {
          siteSettings.forEach(s => {
            settingsObj[s.setting_key] = s.setting_value;
          });
        }
        setSettings(settingsObj);
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };
    
    fetchSettings(); // Always fetch settings (they're public)
    fetchUser();     // Only fetch user if authenticated
  }, []);

  // Hide layout navigation on Home page (parallax navigation handles it)
  const isHomePage = currentPageName === 'Home';

  if (isHomePage) {
    return <>{children}</>;
  }

  const handleLogout = () => {
    base44.auth.logout();
  };

  const isAdmin = user?.role === 'admin';
  const isStudent = user?.role === 'user';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <style>{`
        :root {
          --primary-blue: #1e3a8a;
          --primary-gold: #f59e0b;
          --accent-blue: #3b82f6;
          --text-dark: #1e293b;
          --text-light: #64748b;
        }
      `}</style>

      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center space-x-3">
              <img 
                src={settings.logo_url || "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/691d8d97cd7cf8874cd0dfb9/a98115fcf_logo.png"}
                alt={`${settings.site_name || 'FGM Academy'} Logo`}
                className="w-14 h-14 object-contain"
              />
              <div>
                <h1 className="text-2xl font-bold text-blue-900">{settings.site_name || 'FGM Academy'}</h1>
                <p className="text-xs text-blue-600">{settings.site_tagline || 'Christian Leadership Training'}</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to={createPageUrl('Home')} className="text-slate-700 hover:text-blue-900 font-medium transition-colors">
                Home
              </Link>

              {currentPageName === 'Apply' && (
                <>
                  <Link to={createPageUrl('Home') + '#about'} className="text-slate-700 hover:text-blue-900 font-medium transition-colors">
                    About
                  </Link>
                  <Link to={createPageUrl('Home') + '#programs'} className="text-slate-700 hover:text-blue-900 font-medium transition-colors">
                    Programs
                  </Link>
                  <Link to={createPageUrl('Home') + '#admission'} className="text-slate-700 hover:text-blue-900 font-medium transition-colors">
                    Admission
                  </Link>
                  <Link to={createPageUrl('Home') + '#contact'} className="text-slate-700 hover:text-blue-900 font-medium transition-colors">
                    Contact
                  </Link>
                </>
              )}

              {currentPageName !== 'Apply' && (
                <Link to={createPageUrl('Apply')} className="px-6 py-2.5 bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-full hover:shadow-xl transition-all duration-300 font-medium">
                  Apply Now
                </Link>
              )}

              {user && (
                <>
                  {isAdmin && (
                    <Link to={createPageUrl('AdminDashboard')} className="text-slate-700 hover:text-blue-900 font-medium transition-colors">
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 px-4 py-2 text-slate-700 hover:text-red-600 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="font-medium">Logout</span>
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-blue-50"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-blue-100 shadow-lg">
            <div className="px-4 py-4 space-y-3">
              <Link
                to={createPageUrl('Home')}
                className="block px-4 py-2 text-slate-700 hover:bg-blue-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>

              <Link
                to={createPageUrl('Apply')}
                className="block px-4 py-2 bg-gradient-to-r from-blue-900 to-blue-700 text-white rounded-lg text-center"
                onClick={() => setIsMenuOpen(false)}
              >
                Apply Now
              </Link>

              {user && (
                <>
                  {isAdmin && (
                    <Link to={createPageUrl('AdminDashboard')} className="block px-4 py-2 text-slate-700 hover:bg-blue-50 rounded-lg" onClick={() => setIsMenuOpen(false)}>
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                    className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 text-amber-400">FGM Academy</h3>
              <p className="text-blue-200 leading-relaxed">
                Empowering believers to walk in their identity in Christ and advance His kingdom on earth.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4 text-amber-400">Our Schools</h3>
              <ul className="space-y-2 text-blue-200">
                <li>• ICDS - Icon of Christ Discipleship School</li>
                <li>• KAS - Kingdom Ambassadors School</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4 text-amber-400">Contact</h3>
              <p className="text-blue-200">
                Email: info@fgmacademy.org<br />
                Phone: +234 XXX XXX XXXX
              </p>
            </div>
          </div>
          <div className="border-t border-blue-700 mt-8 pt-8 text-center text-blue-300">
            <p>&copy; 2024 FGM Academy. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
