import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  BookOpen, Award, ArrowRight, CheckCircle2, Clock, Calendar, Target, Zap,
  Phone, Mail, MapPin, Lightbulb, Shield, Users, GraduationCap, Quote, User
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AuthModal from './AuthModal';

export default function DesktopView({ icdsStatus, kasStatus, user, settings = {} }) {
  const [scrolled, setScrolled] = useState(false);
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

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative bg-slate-50">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-lg shadow-lg' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={settings.logo_url || "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/691d8d97cd7cf8874cd0dfb9/a98115fcf_logo.png"}
                alt={settings.site_name || 'FGM Academy'}
                className="w-14 h-14 object-contain"
              />
              <div>
                <h1 className={`text-2xl font-bold ${scrolled ? 'text-blue-900' : 'text-white'}`}>
                  {settings.site_name || 'FGM Academy'}
                </h1>
                <p className={`text-sm ${scrolled ? 'text-blue-600' : 'text-blue-200'}`}>
                  {settings.site_tagline || 'Christian Leadership Training'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-8">
              {['About', 'Programs', 'Admission', 'Contact'].map((item) => (
                <button
                  key={item}
                  onClick={() => document.getElementById(item.toLowerCase()).scrollIntoView({ behavior: 'smooth' })}
                  className={`font-medium transition-colors ${
                    scrolled ? 'text-slate-700 hover:text-blue-900' : 'text-white hover:text-amber-400'
                  }`}
                >
                  {item}
                </button>
              ))}
              <Link to={createPageUrl('Apply')}>
                <Button className="bg-amber-500 text-blue-900 hover:bg-amber-600 font-bold">
                  Apply Now
                </Button>
              </Link>
              <button
                onClick={handleAuth}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all shadow-lg ${
                  scrolled ? 'bg-blue-900 hover:bg-blue-800 text-white' : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
                }`}
              >
                {user ? (
                  <>
                    <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center font-bold text-blue-900">
                      {user.full_name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span className="font-medium">{user.full_name?.split(' ')[0]}</span>
                  </>
                ) : (
                  <>
                    <User className="w-5 h-5" />
                    <span className="font-medium">Login</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800" />
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="bg-amber-500 text-blue-900 px-6 py-2 text-base mb-6">
              <GraduationCap className="w-4 h-4 mr-2 inline" />
              Transform Your Life
            </Badge>
            
            <h1 className="text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              {settings.hero_title || 'Discover Your Identity In Christ, Live As A Manifesting Son Of God'}
            </h1>

            <p className="text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              {settings.hero_subtitle || 'See and live the life in Christ differently, through this kingdom discipleship and leadership training'}
            </p>
            
            <div className="flex gap-4 justify-center mb-12">
              <Link to={createPageUrl('Apply')}>
                <Button className="px-8 py-6 bg-amber-500 hover:bg-amber-600 text-blue-900 text-lg font-bold rounded-xl">
                  Apply Now
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button 
                onClick={() => document.getElementById('about').scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-6 bg-white/10 hover:bg-white/20 text-white border-2 border-white/50 text-lg font-bold rounded-xl backdrop-blur-sm"
              >
                Learn More
              </Button>
            </div>

            {/* Stats */}
            <div className="flex gap-12 justify-center">
              {[
                { icon: Users, value: 'Onsite Training', label: '' },
                { icon: BookOpen, value: '2', label: 'Programs' },
                { icon: Award, value: '6 Weeks', label: 'Duration' }
              ].map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-6 py-4 rounded-2xl">
                    <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6 text-amber-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                      <p className="text-sm text-blue-200">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-blue-900 mb-4">
              Our <span className="text-amber-500">Calling</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              {settings.mission_text || 'FGM Academy exists to awaken sons of God to their true identity in Christ and equip them to live as the manifestation of His Kingdom in every sphere of life on earth'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                icon: Lightbulb,
                title: 'Our Vision',
                description: settings.vision_text || 'The formation of the glorious Church on earth without spot or wrinkle; comprising sons of God in living as the manifestation of the fullness of Christ and liberating creation into our glorious liberty.',
                color: 'from-amber-500 to-amber-600'
              },
              {
                icon: Target,
                title: 'Our Goals',
                goals: [settings.goal_1 || 'Impart Christ consciousness to sons of God', settings.goal_2 || 'Awaken sons of God to living on earth as ambassadors of our heavenly kingdom'],
                color: 'from-purple-500 to-purple-600'
              }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.2 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full shadow-xl hover:shadow-2xl transition-all border-2 border-transparent hover:border-amber-400">
                    <CardContent className="p-8 text-center">
                      <div className={`w-20 h-20 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                        <Icon className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-blue-900 mb-4">{item.title}</h3>
                      {item.goals ? (
                        <div className="text-slate-600 leading-relaxed text-left space-y-2">
                          <p>a. {item.goals[0]}</p>
                          <p>b. {item.goals[1]}</p>
                        </div>
                      ) : (
                        <p className="text-slate-600 leading-relaxed">{item.description}</p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Bible Verse */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 bg-gradient-to-r from-blue-900 to-blue-800 rounded-3xl p-12 text-center"
          >
            <Quote className="w-12 h-12 text-amber-400 mb-6 mx-auto" />
            <p className="text-3xl font-serif italic text-white mb-4 leading-relaxed">
              "Therefore, if anyone is in Christ, the new creation has come: 
              The old has gone, the new is here!"
            </p>
            <p className="text-xl text-amber-400 font-semibold">2 Corinthians 5:17</p>
          </motion.div>
        </div>
      </section>

      {/* Programs Section */}
      <section id="programs" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-blue-900 mb-4">
              Our <span className="text-amber-500">Programs</span>
            </h2>
            <p className="text-xl text-slate-600">Choose your path to kingdom leadership</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* ICDS */}
            <Card className="shadow-2xl border-2 border-blue-200 hover:border-blue-400 transition-all">
              <CardContent className="p-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 bg-blue-900 rounded-2xl flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <Badge className="bg-blue-600 text-white mb-2">Foundational</Badge>
                    <h3 className="text-3xl font-bold text-blue-900">ICDS</h3>
                    <p className="text-slate-600">Icon of Christ Discipleship School</p>
                  </div>
                </div>

                <p className="text-slate-600 mb-6 text-lg">
                  {settings.icds_description || 'A foundational course to awaken you to your identity and manner of life in Christ'}
                </p>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <Target className="w-6 h-6 text-blue-900 flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-bold text-slate-800">Goal</p>
                      <p className="text-slate-600 text-sm">{settings.icds_goal || "To impart Christ consciousness (a complete self-realization that you're really new and as He is, so are you in this world)"}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="w-6 h-6 text-blue-900 flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-bold text-slate-800">Eligibility</p>
                      <p className="text-slate-600 text-sm">{settings.icds_eligibility || 'All sons and daughters of God on the Earth'}</p>
                    </div>
                  </div>
                  <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-900" />
                      <span className="font-semibold">{settings.icds_duration || '6 Weeks Onsite Discipleship Training'} <span className="text-blue-700">(Monday - Sunday)</span></span>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-xl p-4 mb-6 border-2 border-green-200">
                  <p className="text-sm font-semibold text-green-900 mb-2">Kindly Note:</p>
                  <p className="text-sm text-slate-700">The program is <strong className="text-green-800">FREE</strong>, but does not include <strong className="text-red-600">ACCOMMODATION AND FEEDING</strong>.</p>
                </div>

                <div className="mb-4">
                  <Badge className={`${icdsStatus.status === 'open' ? 'bg-green-500' : 'bg-red-500'} text-white`}>
                    {icdsStatus.status === 'open' ? '✓ ADMISSION OPEN' : 'ADMISSION CLOSED'}
                  </Badge>
                  {countdown.icds && (
                    <p className="text-sm text-slate-500 mt-2">{countdown.icds}</p>
                  )}
                </div>

                {icdsStatus.status === 'open' && (
                  <Link to={createPageUrl('Apply')}>
                    <Button className="w-full bg-blue-900 hover:bg-blue-800 py-6 text-lg">
                      Apply to ICDS <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>

            {/* KAS */}
            <Card className="shadow-2xl border-2 border-amber-200 hover:border-amber-400 transition-all">
              <CardContent className="p-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 bg-amber-600 rounded-2xl flex items-center justify-center">
                    <Award className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <Badge className="bg-amber-600 text-white mb-2">Advanced</Badge>
                    <h3 className="text-3xl font-bold text-blue-900">KAS</h3>
                    <p className="text-slate-600">Kingdom Ambassadors School</p>
                  </div>
                </div>

                <p className="text-slate-600 mb-6 text-lg">
                  {settings.kas_description || 'Advanced course to acquire the skill of physically infiltrating the earth with the kingdom of Christ'}
                </p>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <Zap className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-bold text-slate-800">Goal</p>
                      <p className="text-slate-600 text-sm">{settings.kas_goal || 'Impart the culture of heavenly life - living for kingdom advancement'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-bold text-slate-800">Eligibility</p>
                      <ul className="space-y-1 text-sm text-slate-700">
                        {(settings.kas_eligibility || 'ICDS Graduates, Kingdom-minded Leaders').split(',').map((item, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            {item.trim()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-xl p-4 mb-6 border-2 border-green-200">
                  <p className="text-sm font-semibold text-green-900 mb-2">Kindly Note:</p>
                  <p className="text-sm text-slate-700">The program is <strong className="text-green-800">FREE</strong>, but does not include <strong className="text-red-600">ACCOMMODATION AND FEEDING</strong>.</p>
                </div>

                <div className="mb-4">
                  <Badge className={`${kasStatus.status === 'open' ? 'bg-green-500' : 'bg-red-500'} text-white`}>
                    {kasStatus.status === 'open' ? '✓ ADMISSION OPEN' : 'ADMISSION CLOSED'}
                  </Badge>
                  {countdown.kas && (
                    <p className="text-sm text-slate-500 mt-2">{countdown.kas}</p>
                  )}
                </div>

                {kasStatus.status === 'open' && (
                  <Link to={createPageUrl('Apply')}>
                    <Button className="w-full bg-amber-600 hover:bg-amber-700 py-6 text-lg">
                      Apply to KAS <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Admission CTA */}
      <section id="admission" className="py-24 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-bold mb-6">
            Begin Your <span className="text-amber-400">Journey</span>
          </h2>
          <p className="text-2xl text-blue-100 mb-12">
            Take the first step toward discovering your identity in Christ and advancing His kingdom
          </p>
          <Link to={createPageUrl('Apply')}>
            <Button className="px-12 py-6 bg-amber-500 hover:bg-amber-600 text-blue-900 text-xl font-bold rounded-xl">
              Apply Now
              <ArrowRight className="ml-3 w-6 h-6" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-5xl font-bold text-blue-900 mb-6">
                Get in <span className="text-amber-500">Touch</span>
              </h2>
              <p className="text-xl text-slate-600 mb-8">
                Have questions? We'd love to hear from you. Reach out to us today.
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                      <Mail className="w-7 h-7 text-blue-900" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Email</p>
                      <a href={`mailto:${settings.contact_email || 'academy@finalglobalmovement.org'}`} className="text-lg font-semibold text-blue-900 hover:text-amber-600">
                        {settings.contact_email || 'academy@finalglobalmovement.org'}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <Phone className="w-7 h-7 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Phone</p>
                      <a href={`tel:${settings.contact_phone1 || '+233557927744'}`} className="block text-lg font-semibold text-blue-900 hover:text-amber-600">
                        {settings.contact_phone1 || '+233 557 927 744'}
                      </a>
                      <a href={`tel:${settings.contact_phone2 || '+233271224472'}`} className="block text-lg font-semibold text-blue-900 hover:text-amber-600">
                        {settings.contact_phone2 || '+233 271 224 472'}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-7 h-7 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Address</p>
                      <a 
                        href={settings.contact_maps_link || 'https://maps.app.goo.gl/tNkEGWdF6NcfNMR28'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-lg font-semibold text-blue-900 hover:text-amber-600"
                      >
                        {settings.contact_address || 'Good Life Center 2, Korle Gonno, Accra - Ghana'}
                      </a>
                    </div>
                  </div>
              </div>
            </div>

            <Card className="shadow-2xl">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-blue-900 mb-6">Send us a message</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Your Name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-900 focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Your Email"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-900 focus:outline-none"
                  />
                  <textarea
                    rows="4"
                    placeholder="Your Message"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-900 focus:outline-none resize-none"
                  ></textarea>
                  <Button className="w-full bg-blue-900 hover:bg-blue-800 py-6 text-lg">
                    Send Message
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold mb-4 text-amber-400">FGM Academy</h3>
              <p className="text-slate-300">
                Empowering believers to walk in their identity in Christ and advance His kingdom on earth.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4 text-amber-400">Our Schools</h3>
              <ul className="space-y-2 text-slate-300">
                <li>ICDS - Icon of Christ Discipleship School</li>
                <li>KAS - Kingdom Ambassadors School</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4 text-amber-400">Quick Links</h3>
              <ul className="space-y-2 text-slate-300">
                <li><button onClick={() => document.getElementById('about').scrollIntoView({ behavior: 'smooth' })} className="hover:text-amber-400">About</button></li>
                <li><button onClick={() => document.getElementById('programs').scrollIntoView({ behavior: 'smooth' })} className="hover:text-amber-400">Programs</button></li>
                <li><Link to={createPageUrl('Apply')} className="hover:text-amber-400">Apply</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-700 pt-8 text-center text-slate-400">
            <p>&copy; 2024 FGM Academy. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}