import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, FileText, Printer } from 'lucide-react';

// Import sub-components
import StudentInfo from './StudentInfo.jsx';
import StudentActions from './StudentActions.jsx';
import ApplicationDetails from './ApplicationDetails.jsx';
import AttendanceHistory from './AttendanceHistory.jsx';
import ExamRecords from './ExamRecords.jsx';
import EditStudentForm from './EditStudentForm.jsx';

export default function StudentDetailsModal({ student, batches, onClose, onUpdate }) {
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(student);
  const [applicationData, setApplicationData] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [examResults, setExamResults] = useState([]);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, [student]);

  const fetchAllData = async () => {
    setLoading(true);
    
    // Fetch application data - try by user_id first, then by email
    let applications = await base44.entities.Application.filter({ user_id: student.id });
    if (applications.length === 0) {
      applications = await base44.entities.Application.filter({ email: student.email });
    }
    if (applications.length > 0) {
      setApplicationData(applications[0]);
    }

    // Fetch attendance
    const attendanceRecords = await base44.entities.Attendance.filter(
      { student_email: student.email },
      '-created_date'
    );
    setAttendance(attendanceRecords);

    // Fetch exam results
    const results = await base44.entities.ExamResult.filter(
      { student_email: student.email },
      '-completed_date'
    );
    setExamResults(results);

    setLoading(false);
  };

  const handlePrintForm = () => {
    window.print();
  };

  const handleUpdate = async (updatedData) => {
    setStudentData({ ...studentData, ...updatedData });
    await onUpdate();
    setEditing(false);
  };

  if (loading) {
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Student Profile - {studentData.full_name}</DialogTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handlePrintForm}>
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="application">Application</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="exams">Exams</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {editing ? (
              <EditStudentForm
                student={studentData}
                batches={batches}
                onSave={handleUpdate}
                onCancel={() => setEditing(false)}
              />
            ) : (
              <>
                <StudentInfo student={studentData} batches={batches} />
                <div className="flex justify-end pt-4">
                  <Button onClick={() => setEditing(true)} className="bg-blue-900">
                    Edit Student Details
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="application">
            <ApplicationDetails application={applicationData} />
          </TabsContent>

          <TabsContent value="attendance">
            <AttendanceHistory attendance={attendance} />
          </TabsContent>

          <TabsContent value="exams">
            <ExamRecords results={examResults} />
          </TabsContent>

          <TabsContent value="actions">
            <StudentActions
              student={studentData}
              batches={batches}
              onUpdate={async () => {
                await onUpdate();
                onClose();
              }}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}