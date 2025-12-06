import React, { useState, useEffect, useRef } from 'react';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MapPin, Clock, LogIn, LogOut, Loader2, CheckCircle2, AlertCircle, Camera } from 'lucide-react';
import { format } from 'date-fns';
import MobileFooterNav from '../components/student-dashboard/MobileFooterNav';

export default function CheckInOut() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    // Only fetch if user is authenticated
    if (base44.auth.isAuthenticated()) {
      fetchData();
      getLocation();
    } else {
      // Redirect to home/login if not authenticated
      window.location.href = createPageUrl('Home');
    }
  }, []);

  const fetchData = async () => {
    try {
      const currentUser = await base44.auth.me();
      
      // Check if user is approved
      if (!currentUser.approval_status || currentUser.approval_status !== 'approved') {
        window.location.href = createPageUrl('ApplicationStatus');
        return;
      }
      setUser(currentUser);

      const today = new Date().toISOString().split('T')[0];
      const attendance = await base44.entities.Attendance.filter({
        student_email: currentUser.email,
        session_date: today
      });

      if (attendance.length > 0) {
        setTodayAttendance(attendance[0]);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          setError('Please enable location access to clock in/out');
        }
      );
    } else {
      setError('Geolocation is not supported by your browser');
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
      setShowCamera(true);
      setError('');
    } catch (err) {
      setError('Please allow camera access to clock in');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      
      canvas.toBlob(async (blob) => {
        const file = new File([blob], 'attendance.jpg', { type: 'image/jpeg' });
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setPhotoUrl(file_url);
        stopCamera();
      }, 'image/jpeg', 0.8);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const handleCheckIn = async () => {
    if (!location) {
      setError('Location not available. Please enable GPS.');
      return;
    }

    if (!photoUrl) {
      setError('Please take a photo using your camera before clocking in.');
      return;
    }

    setProcessing(true);
    setError('');

    const today = new Date().toISOString().split('T')[0];
    
    const attendance = await base44.entities.Attendance.create({
      student_name: user.full_name,
      student_email: user.email,
      school: user.school,
      check_in_time: new Date().toISOString(),
      latitude: location.latitude,
      longitude: location.longitude,
      session_date: today,
      location_address: `Lat: ${location.latitude.toFixed(4)}, Long: ${location.longitude.toFixed(4)}`,
      photo_url: photoUrl
    });

    setTodayAttendance(attendance);
    setPhotoUrl('');
    setProcessing(false);
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) return;

    setProcessing(true);
    setError('');

    await base44.entities.Attendance.update(todayAttendance.id, {
      check_out_time: new Date().toISOString()
    });

    await fetchData();
    setProcessing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 pb-24 md:pb-12">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Attendance</h1>
          <p className="text-slate-600">Clock in and out for today's class</p>
        </div>

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Current Status Card */}
        <Card className="mb-6 shadow-xl border-2 border-blue-100">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-white">
            <CardTitle className="flex items-center justify-between">
              <span>Today's Status</span>
              <span className="text-lg font-normal text-slate-600">
                {format(new Date(), 'EEEE, MMM d, yyyy')}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {todayAttendance ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-900">Clocked In</p>
                    <p className="text-sm text-green-700">
                      {format(new Date(todayAttendance.check_in_time), 'h:mm a')}
                    </p>
                  </div>
                </div>

                {todayAttendance.check_out_time ? (
                  <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <CheckCircle2 className="w-8 h-8 text-blue-600" />
                    <div>
                      <p className="font-semibold text-blue-900">Clocked Out</p>
                      <p className="text-sm text-blue-700">
                        {format(new Date(todayAttendance.check_out_time), 'h:mm a')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <Clock className="w-8 h-8 text-amber-600" />
                    <div>
                      <p className="font-semibold text-amber-900">In Session</p>
                      <p className="text-sm text-amber-700">Don't forget to clock out!</p>
                    </div>
                  </div>
                )}

                {location && (
                  <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg">
                    <MapPin className="w-5 h-5 text-slate-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-700">Location</p>
                      <p className="text-xs text-slate-600">
                        Latitude: {location.latitude.toFixed(6)}<br />
                        Longitude: {location.longitude.toFixed(6)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-slate-700 mb-2">
                  You haven't clocked in yet today
                </p>
                <p className="text-slate-500">
                  Take a photo and clock in to mark your attendance
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Camera Section */}
        {!todayAttendance && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Camera className="w-5 h-5 text-blue-600" />
                Take Your Photo (Camera Only)
              </h3>
              
              {showCamera ? (
                <div className="space-y-4">
                  <div className="relative bg-black rounded-lg overflow-hidden">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full"
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={capturePhoto}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Capture Photo
                    </Button>
                    <Button
                      onClick={stopCamera}
                      variant="outline"
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : photoUrl ? (
                <div className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden border-2 border-green-500">
                    <img src={photoUrl} alt="Attendance" className="w-full" />
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      ✓ Photo Captured
                    </div>
                  </div>
                  <Button
                    onClick={() => setPhotoUrl('')}
                    variant="outline"
                    className="w-full"
                  >
                    Retake Photo
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-300 rounded-lg">
                  <Camera className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                  <p className="text-slate-600 mb-4">Use your camera to take a photo</p>
                  <Button
                    onClick={startCamera}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Open Camera
                  </Button>
                  <p className="text-xs text-amber-600 mt-3">⚠️ Photos from gallery are not allowed</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          {!todayAttendance && (
            <Button
              onClick={handleCheckIn}
              disabled={processing || !location || !photoUrl}
              className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white py-6 text-lg shadow-lg disabled:opacity-50"
            >
              {processing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Clocking In...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  Clock In Now
                </>
              )}
            </Button>
          )}

          {todayAttendance && !todayAttendance.check_out_time && (
            <Button
              onClick={handleCheckOut}
              disabled={processing}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white py-6 text-lg shadow-lg"
            >
              {processing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Clocking Out...
                </>
              ) : (
                <>
                  <LogOut className="w-5 h-5 mr-2" />
                  Clock Out Now
                </>
              )}
            </Button>
          )}

          {todayAttendance?.check_out_time && (
            <Alert className="border-blue-200 bg-blue-50">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                You've completed your attendance for today. See you next time!
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Info Card */}
        <Card className="mt-6">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-slate-800 mb-3">Important Notes:</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Make sure your GPS/location is enabled before clocking in</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>You must take a photo using your camera (not from gallery) to clock in</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Clock in once when class begins for the day</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Clock out once when class ends for the day</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Your location and photo are recorded for attendance verification</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Hidden canvas for photo capture */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>

      {/* Mobile Footer Navigation */}
      <MobileFooterNav />
    </div>
  );
}