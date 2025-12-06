import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Clock, CheckCircle2, XCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';

export default function ApplicationStatus() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only fetch if user is authenticated
    if (base44.auth.isAuthenticated()) {
      fetchData();
    } else {
      // Redirect to home/login if not authenticated
      base44.auth.redirectToLogin(window.location.pathname);
    }
  }, []);

  const fetchData = async () => {
    try {
      const currentUser = await base44.auth.me();
      
      // If user is approved and has already viewed approval, redirect to dashboard
      if (currentUser.approval_status === 'approved' && currentUser.viewed_approval) {
        navigate(createPageUrl('StudentDashboard'));
        return;
      }
      
      setUser(currentUser);

      // Use approval_status from user entity
      const approvalStatus = currentUser.approval_status || 'pending';
      setApplication({
        status: approvalStatus,
        school: currentUser.school,
        batch_name: currentUser.batch_name,
        admin_notes: currentUser.admin_notes,
        created_date: currentUser.created_date,
        email: currentUser.email,
        full_name: currentUser.full_name
      });
      
      // If user is approved and viewing for the first time, mark as viewed
      if (currentUser.approval_status === 'approved' && !currentUser.viewed_approval) {
        await base44.entities.User.update(currentUser.id, { viewed_approval: true });
      }
    } catch (error) {
      console.error('Error fetching application status:', error);
      // User not logged in, redirect to login
      base44.auth.redirectToLogin(window.location.pathname);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <FileText className="w-16 h-16 text-blue-900 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-800 mb-4">No Application Found</h2>
              <p className="text-slate-600 mb-6">
                You haven't submitted an application yet. Click below to apply.
              </p>
              <Link to={createPageUrl('Apply')}>
                <Button className="bg-blue-900 hover:bg-blue-800">
                  Apply Now
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-4xl mx-auto">
        {/* Formal Letter Design */}
        <div className="bg-white shadow-2xl" style={{
          backgroundImage: 'linear-gradient(to bottom, #ffffff 0%, #fefefe 100%)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)'
        }}>
          {/* Letter Header */}
          <div className="bg-gradient-to-r from-blue-900 to-blue-700 px-8 md:px-12 py-8 text-white">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">FGM ACADEMY</h1>
                <p className="text-blue-100 text-sm">Christian Leadership Training Center</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-blue-100">Application Reference</p>
                <p className="font-mono font-bold">#{user?.id?.slice(0, 8).toUpperCase()}</p>
              </div>
            </div>
          </div>

          {/* Letter Body */}
          <div className="px-8 md:px-12 py-10">
            {/* Date */}
            <div className="mb-8 text-right text-slate-600">
              <p>{format(new Date(), 'MMMM d, yyyy')}</p>
            </div>

            {/* Recipient */}
            <div className="mb-8">
              <p className="font-semibold text-slate-800">{application.full_name}</p>
              <p className="text-slate-600">{application.email}</p>
            </div>

            {/* Status-specific Letter Content */}
            {application.status === 'pending' && (
              <>
                <h2 className="text-2xl font-bold text-blue-900 mb-6 border-b-2 border-blue-900 pb-2">
                  APPLICATION ACKNOWLEDGMENT
                </h2>
                
                <div className="space-y-4 text-slate-700 leading-relaxed">
                  <p>Dear {application.full_name},</p>
                  
                  <p>
                    Thank you for your application to <strong>FGM Academy</strong>. We have received your application 
                    for the <strong>{application.school}</strong> program, and we are honored by your interest in pursuing 
                    spiritual growth and leadership development with us.
                  </p>

                  <p>
                    Your application is currently <strong className="text-amber-600">under review</strong> by our admissions team. 
                    We carefully review each application to ensure that we can provide the best possible learning experience 
                    tailored to each student's spiritual journey.
                  </p>

                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 my-6">
                    <p className="font-semibold text-amber-900 mb-2">What Happens Next?</p>
                    <ul className="list-disc list-inside space-y-1 text-amber-800 text-sm">
                      <li>Our admissions team will review your application thoroughly</li>
                      <li>You will receive a notification via email once a decision is made</li>
                      <li>The review process typically takes 3-5 business days</li>
                    </ul>
                  </div>

                  <p>
                    We appreciate your patience during this process. Should you have any questions, please do not hesitate 
                    to contact our admissions office.
                  </p>

                  <p className="pt-4">
                    <span className="italic">"For I know the plans I have for you," declares the LORD, "plans to prosper you 
                    and not to harm you, plans to give you hope and a future."</span>
                    <br />
                    <span className="text-sm text-slate-600">- Jeremiah 29:11</span>
                  </p>
                </div>
              </>
            )}

            {application.status === 'approved' && (
              <>
                <h2 className="text-2xl font-bold text-green-700 mb-6 border-b-2 border-green-700 pb-2">
                  CONGRATULATIONS - APPLICATION APPROVED
                </h2>
                
                <div className="space-y-4 text-slate-700 leading-relaxed">
                  <p>Dear {application.full_name},</p>
                  
                  <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 my-6">
                    <p className="text-green-900 font-bold text-lg text-center">
                      🎉 We are delighted to inform you that your application has been APPROVED! 🎉
                    </p>
                  </div>

                  <p>
                    Welcome to <strong>FGM Academy</strong>! We are thrilled to have you join the <strong>{application.school}</strong> program.
                    {application.batch_name && (
                      <> You have been assigned to <strong className="text-blue-900">{application.batch_name}</strong>.</>
                    )}
                  </p>

                  <p>
                    Your journey of spiritual transformation and leadership development begins now. You now have full access 
                    to your student dashboard, course materials, and all academy resources.
                  </p>

                  <div className="bg-blue-50 border-l-4 border-blue-700 p-4 my-6">
                    <p className="font-semibold text-blue-900 mb-2">Next Steps:</p>
                    <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
                      <li>Access your student dashboard to view your schedule</li>
                      <li>Check your email for orientation details</li>
                      <li>Prepare for the 6-week onsite discipleship program</li>
                      <li>Arrange your accommodation and daily transportation</li>
                    </ul>
                  </div>

                  {application.admin_notes && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 my-4">
                      <p className="font-semibold text-slate-800 mb-2">Special Instructions:</p>
                      <p className="text-slate-700 text-sm">{application.admin_notes}</p>
                    </div>
                  )}

                  <p>
                    May the Lord bless you abundantly as you embark on this transformative journey. We look forward to 
                    seeing you grow in grace, knowledge, and the power of the Holy Spirit.
                  </p>

                  <p className="pt-4">
                    <span className="italic">"But those who hope in the LORD will renew their strength. They will soar on 
                    wings like eagles; they will run and not grow weary, they will walk and not be faint."</span>
                    <br />
                    <span className="text-sm text-slate-600">- Isaiah 40:31</span>
                  </p>
                </div>
              </>
            )}

            {application.status === 'suspended' && (
              <>
                <h2 className="text-2xl font-bold text-red-700 mb-6 border-b-2 border-red-700 pb-2">
                  ACCOUNT STATUS NOTIFICATION
                </h2>
                
                <div className="space-y-4 text-slate-700 leading-relaxed">
                  <p>Dear {application.full_name},</p>
                  
                  <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6 my-6">
                    <p className="text-red-900 font-bold text-center">
                      Your account has been suspended.
                    </p>
                  </div>

                  <p>
                    We regret to inform you that your student account at FGM Academy has been temporarily suspended.
                  </p>

                  {application.admin_notes && (
                    <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 my-4">
                      <p className="font-semibold text-slate-800 mb-2">Reason for Suspension:</p>
                      <p className="text-slate-700">{application.admin_notes}</p>
                    </div>
                  )}

                  <p>
                    If you believe this is an error or would like to discuss your account status, please contact 
                    the academy administration immediately.
                  </p>

                  <div className="bg-blue-50 border-l-4 border-blue-700 p-4 my-6">
                    <p className="font-semibold text-blue-900 mb-2">Contact Information:</p>
                    <p className="text-blue-800 text-sm">Email: info@fgmacademy.org</p>
                    <p className="text-blue-800 text-sm">Phone: +234 XXX XXX XXXX</p>
                  </div>

                  <p>
                    We are committed to working with you to resolve this matter.
                  </p>
                </div>
              </>
            )}

            {/* Signature */}
            <div className="mt-12 pt-8 border-t border-slate-200">
              <p className="text-slate-700 mb-6">Blessings and Peace,</p>
              <div className="mb-8">
                <p className="font-semibold text-slate-800">The Admissions Team</p>
                <p className="text-slate-600 text-sm">FGM Academy</p>
              </div>
            </div>

            {/* Application Details Section */}
            <div className="mt-8 pt-8 border-t-2 border-slate-300">
              <h3 className="font-bold text-slate-800 mb-4">Application Summary</h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between border-b border-slate-200 py-2">
                  <span className="text-slate-600">Applicant Name:</span>
                  <span className="font-semibold text-slate-800">{application.full_name}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 py-2">
                  <span className="text-slate-600">Email Address:</span>
                  <span className="font-semibold text-slate-800">{application.email}</span>
                </div>
                {application.school && (
                  <div className="flex justify-between border-b border-slate-200 py-2">
                    <span className="text-slate-600">Program:</span>
                    <span className="font-semibold text-slate-800">{application.school}</span>
                  </div>
                )}
                {application.batch_name && (
                  <div className="flex justify-between border-b border-slate-200 py-2">
                    <span className="text-slate-600">Assigned Batch:</span>
                    <span className="font-semibold text-blue-900">{application.batch_name}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-slate-200 py-2">
                  <span className="text-slate-600">Application Date:</span>
                  <span className="font-semibold text-slate-800">{format(new Date(application.created_date), 'MMMM d, yyyy')}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 py-2">
                  <span className="text-slate-600">Current Status:</span>
                  <Badge className={
                    application.status === 'approved' ? 'bg-green-100 text-green-800' :
                    application.status === 'suspended' ? 'bg-red-100 text-red-800' :
                    'bg-amber-100 text-amber-800'
                  }>
                    {application.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link to={createPageUrl('Home')} className="flex-1">
                <Button variant="outline" className="w-full border-2 border-slate-300 hover:bg-slate-50">
                  Return to Home
                </Button>
              </Link>
              {application.status === 'approved' && (
                <Link to={createPageUrl('StudentDashboard')} className="flex-1">
                  <Button className="w-full bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600">
                    Access Student Dashboard
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Letter Footer */}
          <div className="bg-slate-100 px-8 md:px-12 py-6 border-t-2 border-slate-300">
            <p className="text-center text-xs text-slate-600">
              FGM Academy | Christian Leadership Training Center<br />
              Email: info@fgmacademy.org | Phone: +234 XXX XXX XXXX
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}