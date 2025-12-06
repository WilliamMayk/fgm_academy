import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  BookOpen, Users, Award, Calendar, ArrowRight, 
  Phone, Mail, MapPin, Target, Lightbulb, Shield, Zap,
  CheckCircle2, Clock, Home as HomeIcon, Info, GraduationCap, MessageCircle,
  Menu, X, ChevronRight
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

// Import components
import MobileView from '../components/home/MobileView';
import DesktopView from '../components/home/DesktopView';

export default function Home() {
  const [batches, setBatches] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchBatches();
    fetchSettings();
    fetchUser();
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchUser = async () => {
    try {
      // Only fetch user if authenticated - me() returns null if not authenticated
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      // Silently handle errors - user is just not logged in
      setUser(null);
    }
  };

  const checkMobile = () => {
    setIsMobile(window.innerWidth < 768);
  };

  const fetchBatches = async () => {
    try {
      // Use public route to get active batches
      // This doesn't require authentication
      const allBatches = await base44.entities.Batch.getActive();
      setBatches(allBatches);
    } catch (error) {
      console.error('Failed to fetch batches:', error);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      // SiteSettings.list() is now public and doesn't require auth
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
      setSettings({});
    }
  };

  const getAdmissionStatus = (school) => {
    const schoolBatches = batches.filter(b => b.school === school && b.is_active);
    if (schoolBatches.length === 0) return { status: 'closed', message: 'No admission period scheduled' };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check if any batch has open admission
    for (const batch of schoolBatches) {
      if (!batch.admission_open_date || !batch.admission_close_date) continue;
      
      const opening = new Date(batch.admission_open_date);
      const closing = new Date(batch.admission_close_date);
      
      if (today >= opening && today <= closing) {
        return { 
          status: 'open', 
          message: `Open until ${closing.toLocaleDateString()}`,
          closingDate: batch.admission_close_date
        };
      } else if (today < opening) {
        return { 
          status: 'upcoming', 
          message: `Opens ${opening.toLocaleDateString()}`,
          openingDate: batch.admission_open_date
        };
      }
    }
    
    return { status: 'closed', message: 'Currently closed' };
  };

  const icdsStatus = getAdmissionStatus('ICDS');
  const kasStatus = getAdmissionStatus('KAS');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 to-blue-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return isMobile ? (
    <MobileView icdsStatus={icdsStatus} kasStatus={kasStatus} user={user} settings={settings} />
  ) : (
    <DesktopView icdsStatus={icdsStatus} kasStatus={kasStatus} user={user} settings={settings} />
  );
}