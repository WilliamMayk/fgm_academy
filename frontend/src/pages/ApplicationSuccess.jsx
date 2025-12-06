import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Mail, Home } from 'lucide-react';

export default function ApplicationSuccess() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const applicantName = urlParams.get('name') || 'Applicant';

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <Card className="max-w-2xl w-full shadow-2xl border-2 border-green-100">
        <CardContent className="pt-12 pb-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            
            <h1 className="text-3xl font-bold text-blue-900 mb-6">Application Received!</h1>
            
            <div className="bg-gradient-to-br from-blue-50 to-white p-8 rounded-lg mb-6 text-left border border-blue-100">
              <div className="mb-4">
                <Mail className="w-8 h-8 text-blue-600 mb-3" />
              </div>
              <p className="text-lg text-slate-700 mb-4">
                Dear <span className="font-bold text-blue-900">{applicantName}</span>,
              </p>
              <p className="text-slate-700 leading-relaxed mb-4">
                Thank you for submitting your application to <span className="font-semibold">FGM Academy</span>. We are thrilled about your desire to grow in Christ and advance His kingdom!
              </p>
              <p className="text-slate-700 leading-relaxed mb-4">
                We have successfully received your application and our admissions team will carefully review it. You will receive a response via email within the next few days.
              </p>
              <p className="text-slate-700 leading-relaxed">
                Please check your email regularly (including spam folder) for updates regarding your application status.
              </p>
              <div className="mt-6 pt-6 border-t border-blue-200">
                <p className="text-slate-600 italic">
                  "As He is, so are you in this world" - 1 John 4:17
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-slate-600">
                May God bless you abundantly!
              </p>
              <p className="font-semibold text-blue-900">
                The FGM Academy Team
              </p>
            </div>

            <div className="mt-8">
              <Button
                onClick={() => navigate(createPageUrl('Home'))}
                className="bg-blue-900 hover:bg-blue-800 px-8 py-6 text-lg"
              >
                <Home className="w-5 h-5 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}