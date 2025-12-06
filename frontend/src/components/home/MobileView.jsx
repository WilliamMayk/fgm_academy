import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Award, Home as HomeIcon, Info, GraduationCap, MessageCircle,
  ArrowRight, CheckCircle2, Clock, Calendar, Target, Zap, Users,
  Phone, Mail, MapPin, ChevronRight, Lightbulb, Shield, User, LogOut
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import MobileAuthSheet from './MobileAuthSheet';
import MobileUserButton from './MobileUserButton';

export default function MobileView({ icdsStatus, kasStatus, user, settings = {} }) {
  const [activeTab, setActiveTab] = useState('home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [countdown, setCountdown] = useState({ icds: '', kas: '' });

  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      
      const getTimeRemaining = (status) => {
        if (!status.openingDate && !status.closingDate) return '';
        
        const isOpen = status.status === 'open';
        const targetDate = isOpen ? new Date(status.closingDate) : new Date(status.openingDate);
        
        const diff = targetDate - now;
        if (diff <= 0) return '';
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        const daysStr = days === 1 ? `${days}day` : `${days}days`;
        
        return isOpen 
          ? `Closes in ${daysStr} ${timeStr}`
          : `Opening in ${daysStr} ${timeStr}`;
      };
      
      setCountdown({
        icds: getTimeRemaining(icdsStatus),
        kas: getTimeRemaining(kasStatus)
      });
    };
    
    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [icdsStatus, kasStatus]);

  const handleAuth = () => {
    if (user) {
      window.location.href = createPageUrl(user.role === 'admin' ? 'AdminDashboard' : 'StudentDashboard');
    } else {
      setShowAuthModal(true);
    }
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'about', label: 'About', icon: Info },
    { id: 'programs', label: 'Programs', icon: GraduationCap },
    { id: 'contact', label: 'Contact', icon: MessageCircle }
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Mobile App Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white sticky top-0 z-50 shadow-xl">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={settings.logo_url || "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/691d8d97cd7cf8874cd0dfb9/a98115fcf_logo.png"}
                  alt={settings.site_name || 'FGM Academy'}
                  className="w-12 h-12 object-contain"
                />
                <div>
                  <h1 className="text-xl font-bold">{settings.site_name || 'FGM Academy'}</h1>
                  <p className="text-xs text-blue-200">{settings.site_tagline || 'Christian Leadership Training'}</p>
                </div>
              </div>
            <MobileUserButton user={user} onClick={handleAuth} />
          </div>
        </div>
      </div>

      {/* Content Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="p-4"
        >
          {activeTab === 'home' && <HomeContent icdsStatus={icdsStatus} kasStatus={kasStatus} setActiveTab={setActiveTab} settings={settings} />}
          {activeTab === 'about' && <AboutContent settings={settings} />}
          {activeTab === 'programs' && <ProgramsContent icdsStatus={icdsStatus} kasStatus={kasStatus} settings={settings} />}
          {activeTab === 'contact' && <ContactContent settings={settings} />}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-2xl z-50">
        <div className="grid grid-cols-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center py-3 transition-colors ${
                  isActive ? 'text-blue-900' : 'text-slate-400'
                }`}
              >
                <Icon className={`w-6 h-6 mb-1 ${isActive ? 'scale-110' : ''} transition-transform`} />
                <span className="text-xs font-medium">{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-blue-900"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <MobileAuthSheet isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}

function HomeContent({ icdsStatus, kasStatus, setActiveTab, settings = {} }) {
  const [countdown, setCountdown] = useState({ icds: '', kas: '' });

  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      
      const getTimeRemaining = (status) => {
        if (!status.openingDate && !status.closingDate) return '';
        
        const isOpen = status.status === 'open';
        const targetDate = isOpen ? new Date(status.closingDate) : new Date(status.openingDate);
        
        const diff = targetDate - now;
        if (diff <= 0) return '';
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        const daysStr = days === 1 ? `${days}day` : `${days}days`;
        
        return isOpen 
          ? `Closes in ${daysStr} ${timeStr}`
          : `Opening in ${daysStr} ${timeStr}`;
      };
      
      setCountdown({
        icds: getTimeRemaining(icdsStatus),
        kas: getTimeRemaining(kasStatus)
      });
    };
    
    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, [icdsStatus, kasStatus]);

  return (
    <div className="space-y-4">
      {/* Hero Card */}
      <Card className="bg-gradient-to-br from-blue-900 to-blue-800 border-0 overflow-hidden">
        <CardContent className="p-6 text-white relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full -mr-16 -mt-16" />
          <Badge className="bg-amber-500 text-blue-900 mb-3">Welcome</Badge>
          <h2 className="text-2xl font-bold mb-2">{settings.hero_title || 'Discover Your Identity In Christ, Live As A Manifesting Son Of God'}</h2>
          <p className="text-blue-100 mb-4 text-sm">{settings.hero_subtitle || 'See and live the life in Christ differently, through this kingdom discipleship and leadership training'}</p>
          <Link to={createPageUrl('Apply')}>
            <Button className="bg-amber-500 text-blue-900 hover:bg-amber-600 w-full">
              Apply Now <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Users, value: 'Onsite Training', label: '' },
          { icon: BookOpen, value: '2', label: 'Programs' },
          { icon: Clock, value: '6', label: 'Weeks' }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="shadow-md">
              <CardContent className="p-4 text-center">
                <Icon className="w-8 h-8 text-blue-900 mx-auto mb-2" />
                <p className="text-xl font-bold text-blue-900">{stat.value}</p>
                <p className="text-xs text-slate-600">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Programs Preview */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-3">Our Programs</h3>
        <div className="space-y-3">
          <Card className="shadow-md hover:shadow-lg transition-shadow" onClick={() => setActiveTab('programs')}>
            <CardContent className="p-4 cursor-pointer">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-blue-900" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">ICDS</h4>
                    <p className="text-xs text-slate-600">Discipleship School</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={icdsStatus.status === 'open' ? 'bg-green-500' : 'bg-red-500'}>
                    {icdsStatus.status === 'open' ? 'OPEN' : 'CLOSED'}
                  </Badge>
                  {countdown.icds && (
                    <p className="text-xs text-slate-500 mt-1">{countdown.icds}</p>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-3">Foundational course to awaken your identity in Christ</p>
              <ChevronRight className="w-5 h-5 text-blue-900 ml-auto" />
            </CardContent>
          </Card>

          <Card className="shadow-md hover:shadow-lg transition-shadow" onClick={() => setActiveTab('programs')}>
            <CardContent className="p-4 cursor-pointer">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Award className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">KAS</h4>
                    <p className="text-xs text-slate-600">Kingdom Ambassadors</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={kasStatus.status === 'open' ? 'bg-green-500' : 'bg-red-500'}>
                    {kasStatus.status === 'open' ? 'OPEN' : 'CLOSED'}
                  </Badge>
                  {countdown.kas && (
                    <p className="text-xs text-slate-500 mt-1">{countdown.kas}</p>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-3">Advanced training for kingdom leaders and influencers in family, ministry, government, business and education</p>
              <ChevronRight className="w-5 h-5 text-blue-900 ml-auto" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function AboutContent({ settings = {} }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-blue-900 mb-4">Our Mission</h2>
        <p className="text-slate-600 leading-relaxed mb-6">
          {settings.mission_text || 'FGM Academy exists to awaken sons of God to their true identity in Christ and equip them to live as the manifestation of His Kingdom in every sphere of life on earth.'}
        </p>
      </div>

      {[
        {
          icon: Lightbulb,
          title: 'Our Vision',
          description: settings.vision_text || 'The formation of the glorious Church on earth without spot or wrinkle; comprising sons of God in living as the manifestation of the fullness of Christ and liberating creation into our glorious liberty.',
          color: 'bg-amber-100 text-amber-900'
        },
        {
          icon: Target,
          title: 'Our Goals',
          goals: [settings.goal_1 || 'Impart Christ consciousness to sons of God', settings.goal_2 || 'Awaken sons of God to living on earth as ambassadors of our heavenly kingdom'],
          color: 'bg-purple-100 text-purple-900'
        }
      ].map((item, idx) => {
        const Icon = item.icon;
        return (
          <Card key={idx} className="shadow-lg">
            <CardContent className="p-4">
              <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 mb-2">{item.title}</h3>
              {item.goals ? (
                <div className="text-sm text-slate-600 space-y-1">
                  <p>a. {item.goals[0]}</p>
                  <p>b. {item.goals[1]}</p>
                </div>
              ) : (
                <p className="text-sm text-slate-600">{item.description}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ProgramsContent({ icdsStatus, kasStatus, settings = {} }) {
  const [countdown, setCountdown] = useState({ icds: '', kas: '' });

  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      
      const getTimeRemaining = (status) => {
        if (!status.openingDate && !status.closingDate) return '';
        
        const targetDate = status.status === 'open' 
          ? new Date(status.closingDate)
          : new Date(status.openingDate);
        
        const diff = targetDate - now;
        if (diff <= 0) return '';
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (days > 0) return `${days}d ${hours}h remaining`;
        return `${hours}h remaining`;
      };
      
      setCountdown({
        icds: getTimeRemaining(icdsStatus),
        kas: getTimeRemaining(kasStatus)
      });
    };
    
    calculateCountdown();
    const interval = setInterval(calculateCountdown, 60000);
    return () => clearInterval(interval);
  }, [icdsStatus, kasStatus]);

  return (
    <div className="space-y-6">
      {/* ICDS */}
      <div>
        <Card className="shadow-lg border-2 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-blue-900 rounded-2xl flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-blue-900">ICDS</h3>
                <p className="text-sm text-slate-600">Icon of Christ Discipleship School</p>
              </div>
            </div>

            <div className="mb-4">
              <Badge className={icdsStatus.status === 'open' ? 'bg-green-500' : 'bg-red-500'}>
                {icdsStatus.status === 'open' ? 'OPEN' : 'CLOSED'}
              </Badge>
              {countdown.icds && (
                <p className="text-sm text-slate-500 mt-2">{countdown.icds}</p>
              )}
            </div>

            <p className="text-slate-600 mb-4 text-sm">
              {settings.icds_description || 'A foundational course to awaken you to your identity and manner of life in Christ'}
            </p>

            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-2">
                <Target className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Goal</p>
                  <p className="text-xs text-slate-600">{settings.icds_goal || "To impart Christ consciousness (a complete self-realization that you're really new and as He is, so are you in this world)"}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Users className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Eligibility</p>
                  <p className="text-xs text-slate-600">{settings.icds_eligibility || 'All sons and daughters of God on the Earth'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-blue-900" />
                <span className="font-semibold">{settings.icds_duration || '6 Weeks Onsite Discipleship Training'} <span className="text-blue-700">(Monday - Sunday)</span></span>
              </div>
            </div>

            <div className="bg-green-50 rounded-xl p-3 mb-4 border border-green-200">
              <p className="text-xs font-semibold text-green-900 mb-1">Kindly Note:</p>
              <p className="text-xs text-slate-700">The program is <strong className="text-green-800">FREE</strong>, but does not include <strong className="text-red-600">ACCOMMODATION AND FEEDING</strong>.</p>
            </div>

            {icdsStatus.status === 'open' && (
              <Link to={createPageUrl('Apply')}>
                <Button className="w-full bg-blue-900 hover:bg-blue-800">
                  Apply to ICDS <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      {/* KAS */}
      <div>
        <Card className="shadow-lg border-2 border-amber-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-amber-600 rounded-2xl flex items-center justify-center">
                <Award className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-blue-900">KAS</h3>
                <p className="text-sm text-slate-600">Kingdom Ambassadors School</p>
              </div>
            </div>

            <div className="mb-4">
              <Badge className={kasStatus.status === 'open' ? 'bg-green-500' : 'bg-red-500'}>
                {kasStatus.status === 'open' ? 'OPEN' : 'CLOSED'}
              </Badge>
              {countdown.kas && (
                <p className="text-sm text-slate-500 mt-2">{countdown.kas}</p>
              )}
            </div>

            <p className="text-slate-600 mb-4 text-sm">
              {settings.kas_description || 'Advanced course to acquire the skill of physically infiltrating the earth with the kingdom of Christ'}
            </p>

            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-2">
                <Zap className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Goal</p>
                  <p className="text-xs text-slate-600">{settings.kas_goal || 'Impart the culture of heavenly life - living for kingdom advancement'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Users className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800 text-sm">Eligibility</p>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {(settings.kas_eligibility || 'ICDS Graduates, Kingdom-minded Leaders').split(',').map((item, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3 h-3 text-green-600" />
                        {item.trim()}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-xl p-3 mb-4 border border-green-200">
              <p className="text-xs font-semibold text-green-900 mb-1">Kindly Note:</p>
              <p className="text-xs text-slate-700">The program is <strong className="text-green-800">FREE</strong>, but does not include <strong className="text-red-600">ACCOMMODATION AND FEEDING</strong>.</p>
            </div>

            {kasStatus.status === 'open' && (
              <Link to={createPageUrl('Apply')}>
                <Button className="w-full bg-amber-600 hover:bg-amber-700">
                  Apply to KAS <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ContactContent({ settings = {} }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-blue-900 mb-2">Get in Touch</h2>
        <p className="text-slate-600 text-sm mb-6">We'd love to hear from you</p>
      </div>

      <Card className="shadow-md">
        <CardContent className="p-4 space-y-4">
          <a href={`mailto:${settings.contact_email || 'academy@finalglobalmovement.org'}`} className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Mail className="w-6 h-6 text-blue-900" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="font-semibold text-blue-900 group-hover:text-blue-700 text-sm">
                {settings.contact_email || 'academy@finalglobalmovement.org'}
              </p>
            </div>
          </a>

          <div className="border-t border-slate-100" />

          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Phone className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Phone</p>
              <a href={`tel:${settings.contact_phone1 || '+233557927744'}`} className="block font-semibold text-blue-900 hover:text-blue-700 text-sm">
                {settings.contact_phone1 || '+233 557 927 744'}
              </a>
              <a href={`tel:${settings.contact_phone2 || '+233271224472'}`} className="block font-semibold text-blue-900 hover:text-blue-700 text-sm">
                {settings.contact_phone2 || '+233 271 224 472'}
              </a>
            </div>
          </div>

          <div className="border-t border-slate-100" />

          <a 
            href={settings.contact_maps_link || 'https://maps.app.goo.gl/tNkEGWdF6NcfNMR28'} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-start gap-3 group"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Address</p>
              <p className="font-semibold text-blue-900 group-hover:text-blue-700 text-sm">
                {settings.contact_address || 'Good Life Center 2, Korle Gonno, Accra - Ghana'}
              </p>
            </div>
          </a>
        </CardContent>
      </Card>

      <Card className="shadow-md bg-gradient-to-br from-blue-900 to-blue-800">
        <CardContent className="p-6 text-center text-white">
          <p className="text-sm mb-4">Ready to begin your journey?</p>
          <Link to={createPageUrl('Apply')}>
            <Button className="w-full bg-amber-500 text-blue-900 hover:bg-amber-600">
              Apply Now <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}