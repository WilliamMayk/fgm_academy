import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ArrowLeft, Loader2, User, FileText, Calendar, Award, Settings } from 'lucide-react';

// Import sub-components
import StudentInfo from '../components/manage-students/StudentInfo.jsx';
import StudentActions from '../components/manage-students/StudentActions.jsx';
import ApplicationDetails from '../components/manage-students/ApplicationDetails.jsx';
import AttendanceHistory from '../components/manage-students/AttendanceHistory.jsx';
import ExamRecords from '../components/manage-students/ExamRecords.jsx';
import EditStudentForm from '../components/manage-students/EditStudentForm.jsx';

export default function StudentDetails() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [applicationData, setApplicationData] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [examData, setExamData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showImageLightbox, setShowImageLightbox] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const studentId = urlParams.get('id');
    
    if (!studentId) {
      navigate(createPageUrl('ManageStudents'));
      return;
    }
    
    fetchStudentData(studentId);
  }, []);

  const [batches, setBatches] = useState([]);

  const fetchStudentData = async (studentId) => {
    setLoading(true);
    
    try {
      // Fetch student
      const users = await base44.entities.User.list();
      const foundStudent = users.find(u => u.id === studentId);
      
      if (!foundStudent) {
        navigate(createPageUrl('ManageStudents'));
        return;
      }
      
      setStudent(foundStudent);
      
      // Fetch batches
      const allBatches = await base44.entities.Batch.list();
      setBatches(allBatches);
      
      // Fetch all application data - try by user_id first, then by email
      let applications = await base44.entities.Application.filter({ user_id: foundStudent.id });
      if (applications.length === 0) {
        applications = await base44.entities.Application.filter({ email: foundStudent.email });
      }
      setApplicationData(applications);
      
      // Fetch attendance
      const attendance = await base44.entities.Attendance.filter({ student_email: foundStudent.email });
      setAttendanceData(attendance);
      
      // Fetch exam results
      const exams = await base44.entities.ExamResult.filter({ student_email: foundStudent.email });
      setExamData(exams);
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
    
    setLoading(false);
  };

  const handleSave = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const studentId = urlParams.get('id');
    await fetchStudentData(studentId);
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-slate-600">Student not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const primaryApplication = applicationData[0];
  const fullName = primaryApplication 
    ? `${primaryApplication.title} ${primaryApplication.surname} ${primaryApplication.other_names}`.trim()
    : student.full_name;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl('ManageStudents'))}
            className="flex items-center gap-2 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Students
          </Button>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Profile Picture - Clickable */}
              <div 
                className="w-20 h-20 rounded-full bg-slate-200 overflow-hidden cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
                onClick={() => primaryApplication?.picture_url && setShowImageLightbox(true)}
              >
                {primaryApplication?.picture_url ? (
                  <img 
                    src={primaryApplication.picture_url} 
                    alt={fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500 text-2xl font-semibold">
                    {fullName?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
              
              {/* Name */}
              <h1 className="text-2xl font-bold text-blue-900">{fullName}</h1>
            </div>
            
            {/* Email on the right */}
            <p className="text-slate-600">{student.email}</p>
          </div>
        </div>

        {/* Image Lightbox */}
        <Dialog open={showImageLightbox} onOpenChange={setShowImageLightbox}>
          <DialogContent className="max-w-3xl">
            <img 
              src={primaryApplication?.picture_url} 
              alt={fullName}
              className="w-full h-auto rounded-lg"
            />
          </DialogContent>
        </Dialog>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="application" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Application
            </TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Attendance
            </TabsTrigger>
            <TabsTrigger value="exams" className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              Exams
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <StudentInfo student={student} applicationData={applicationData} batches={batches} onUpdate={handleSave} />
          </TabsContent>

          <TabsContent value="application">
            <ApplicationDetails 
              applicationData={applicationData} 
              student={student} 
              batches={batches}
              onUpdate={handleSave}
            />
          </TabsContent>

          <TabsContent value="attendance">
            <AttendanceHistory attendanceData={attendanceData} student={student} batches={batches} />
          </TabsContent>

          <TabsContent value="exams">
            <ExamRecords examData={examData} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}