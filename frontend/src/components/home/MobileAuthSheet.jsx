import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, GraduationCap, Users, ChevronRight } from 'lucide-react';

export default function MobileAuthSheet({ isOpen, onClose }) {
  const handleSignUp = () => {
    base44.auth.redirectToLogin(window.location.href + '?signup=true');
  };

  const handleSignIn = () => {
    base44.auth.redirectToLogin(window.location.href);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          
          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[75vh] overflow-hidden"
          >
            {/* Handle Bar */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>

            {/* Content */}
            <div className="px-6 pb-8 pt-4 overflow-y-auto max-h-[calc(75vh-60px)]">
              {/* Header */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome to FGM Academy</h2>
                <p className="text-slate-600 text-sm">Choose your journey with us</p>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {/* I'm New */}
                <Link to={createPageUrl('Apply')} onClick={onClose}>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    className="w-full p-5 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-2xl border-2 border-blue-200/50 transition-all text-left group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/5 rounded-full -mr-16 -mt-16" />
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                          <UserPlus className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-lg mb-0.5">I'm New</h3>
                          <p className="text-sm text-slate-600">Apply for admission</p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.button>
                </Link>

                {/* Offered Admission */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleSignUp();
                    onClose();
                  }}
                  className="w-full p-5 bg-gradient-to-br from-amber-50 to-amber-100 hover:from-amber-100 hover:to-amber-200 rounded-2xl border-2 border-amber-200/50 transition-all text-left group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/5 rounded-full -mr-16 -mt-16" />
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                        <GraduationCap className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg mb-0.5">Offered Admission</h3>
                        <p className="text-sm text-slate-600">Create student account</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-amber-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.button>

                {/* Existing Student */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleSignIn();
                    onClose();
                  }}
                  className="w-full p-5 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-2xl border-2 border-purple-200/50 transition-all text-left group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-400/5 rounded-full -mr-16 -mt-16" />
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                        <Users className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg mb-0.5">Existing Student</h3>
                        <p className="text-sm text-slate-600">Sign in to your account</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.button>
              </div>

              {/* Footer Note */}
              <div className="mt-6 pt-6 border-t border-slate-200">
                <p className="text-xs text-center text-slate-500">
                  Need help? Contact us at{' '}
                  <a href="mailto:academy@finalglobalmovement.org" className="text-blue-600 hover:underline">
                    academy@finalglobalmovement.org
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}