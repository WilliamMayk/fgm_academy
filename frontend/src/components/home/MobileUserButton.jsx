import React from 'react';
import { createPageUrl } from '../../utils';
import { User } from 'lucide-react';

export default function MobileUserButton({ user, onClick }) {
  if (user) {
    return (
      <button
        onClick={onClick}
        className="relative flex items-center justify-center"
      >
        <div className="relative">
          <div className="w-11 h-11 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center font-bold text-white shadow-lg ring-2 ring-white/50">
            {user.full_name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-blue-900"></div>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="relative flex items-center justify-center"
    >
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
        <div className="relative w-11 h-11 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <User className="w-5 h-5 text-white" />
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
      </div>
    </button>
  );
}