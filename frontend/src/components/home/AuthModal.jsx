import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { base44 } from '@/api/base44Client';
import { X, UserPlus, Users, GraduationCap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AuthModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const handleSignUp = () => {
    base44.auth.redirectToLogin(window.location.href + '?signup=true');
  };

  const handleSignIn = () => {
    base44.auth.redirectToLogin(window.location.href);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5 text-slate-600" />
        </button>

        <CardContent className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-blue-900 mb-2">Welcome to FGM Academy</h2>
            <p className="text-slate-600">Please select your status</p>
          </div>

          <div className="space-y-4">
            <Link to={createPageUrl('Apply')} onClick={onClose}>
              <button className="w-full p-6 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl border-2 border-blue-200 hover:border-blue-400 transition-all text-left group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                    <UserPlus className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-blue-900 text-lg mb-1">I'm New</h3>
                    <p className="text-sm text-slate-600">Apply for admission to FGM Academy</p>
                  </div>
                </div>
              </button>
            </Link>

            <button
              onClick={() => {
                handleSignUp();
                onClose();
              }}
              className="w-full p-6 bg-gradient-to-r from-amber-50 to-amber-100 hover:from-amber-100 hover:to-amber-200 rounded-xl border-2 border-amber-200 hover:border-amber-400 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-900 text-lg mb-1">Offered Admission</h3>
                  <p className="text-sm text-slate-600">Create your student account</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => {
                handleSignIn();
                onClose();
              }}
              className="w-full p-6 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl border-2 border-purple-200 hover:border-purple-400 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-900 text-lg mb-1">Existing Student</h3>
                  <p className="text-sm text-slate-600">Sign in to your account</p>
                </div>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}