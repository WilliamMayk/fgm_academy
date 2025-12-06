import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';

export default function TopHeader() {
  return (
    <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white py-3 border-b border-blue-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-sm">
          {/* Address */}
          <a 
            href="https://maps.app.goo.gl/tNkEGWdF6NcfNMR28" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-amber-400 transition-colors"
          >
            <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="text-blue-100">Good Life Center 2, Korle Gonno, Accra - Ghana</span>
          </a>

          {/* Contact Info */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-4">
              <a href="tel:+233557927744" className="flex items-center gap-2 hover:text-amber-400 transition-colors">
                <Phone className="w-4 h-4 text-amber-400" />
                <span>+233 557 927 744</span>
              </a>
              <a href="tel:+233271224472" className="flex items-center gap-2 hover:text-amber-400 transition-colors">
                <Phone className="w-4 h-4 text-amber-400" />
                <span>+233 271 224 472</span>
              </a>
            </div>
            <a href="mailto:academy@finalglobalmovement.org" className="flex items-center gap-2 hover:text-amber-400 transition-colors">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>academy@finalglobalmovement.org</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}