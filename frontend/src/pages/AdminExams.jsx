import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Award, Loader2, Plus, Users, TrendingUp, ClipboardCheck, AlertCircle } from 'lucide-react';
import ExamForm from '../components/admin-exams/ExamForm';
import ExamCard from '../components/admin-exams/ExamCard';
import { format } from 'date-fns';

export default function AdminExams() {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [viewResults, setViewResults] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const examsData = await base44.entities.Examination.list('-created_date');
    const resultsData = await base44.entities.ExamResult.list('-completed_date');
    const batchesData = await base44.entities.Batch.list();
    
    setExams(examsData);
    setResults(resultsData);
    setBatches(batchesData);
    setLoading(false);
  };

  const handleSubmit = async (formData) => {
    if (selectedExam) {
      await base44.entities.Examination.update(selectedExam.id, formData);
    } else {
      await base44.entities.Examination.create(formData);
    }
    setShowDialog(false);
    setSelectedExam(null);
    fetchData();
  };

  const deleteExam = async (id) => {
    if (!confirm('Are you sure you want to delete this exam? This will also delete all associated results.')) return;
    await base44.entities.Examination.delete(id);
    fetchData();
  };

  const getExamStats = (examId) => {
    const examResults = results.filter(r => r.exam_id === examId);
    const totalStudents = examResults.length;
    const avgScore = totalStudents > 0 
      ? (examResults.reduce((sum, r) => sum + r.percentage, 0) / totalStudents).toFixed(1)
      : 0;
    const passedCount = examResults.filter(r => r.status === 'passed').length;
    const pendingReview = examResults.filter(r => r.status === 'pending_review').length;
    
    return { totalStudents, avgScore, passedCount, pendingReview };
  };

  const viewExamResults = (exam) => {
    const examResults = results.filter(r => r.exam_id === exam.id);
    setViewResults({ exam, results: examResults });
  };

  const totalPendingReview = results.filter(r => r.status === 'pending_review').length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">Examinations</h1>
            <p className="text-slate-600">Create and manage student assessments</p>
          </div>
          <Button
            onClick={() => {
              setSelectedExam(null);
              setShowDialog(true);
            }}
            className="bg-blue-900 hover:bg-blue-800"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Exam
          </Button>
        </div>

        {/* Overview Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Total Exams</p>
                  <p className="text-3xl font-bold text-blue-900">{exams.length}</p>
                </div>
                <Award className="w-12 h-12 text-blue-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Total Submissions</p>
                  <p className="text-3xl font-bold text-green-600">{results.length}</p>
                </div>
                <ClipboardCheck className="w-12 h-12 text-green-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Average Performance</p>
                  <p className="text-3xl font-bold text-amber-600">
                    {results.length > 0 
                      ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(1)
                      : 0}%
                  </p>
                </div>
                <TrendingUp className="w-12 h-12 text-amber-500 opacity-70" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Pending Review</p>
                  <p className="text-3xl font-bold text-red-600">{totalPendingReview}</p>
                </div>
                <AlertCircle className="w-12 h-12 text-red-500 opacity-70" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Exams List */}
        {exams.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Award className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-700 mb-2">No exams yet</h3>
              <p className="text-slate-500 mb-6">Create your first exam to get started</p>
              <Button
                onClick={() => {
                  setSelectedExam(null);
                  setShowDialog(true);
                }}
                className="bg-blue-900 hover:bg-blue-800"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create First Exam
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {exams.map((exam) => (
              <ExamCard
                key={exam.id}
                exam={exam}
                stats={getExamStats(exam.id)}
                onEdit={() => {
                  setSelectedExam(exam);
                  setShowDialog(true);
                }}
                onDelete={() => deleteExam(exam.id)}
                onViewResults={() => viewExamResults(exam)}
              />
            ))}
          </div>
        )}

        {/* Exam Form Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedExam ? 'Edit Exam' : 'Create New Exam'}</DialogTitle>
            </DialogHeader>
            <ExamForm
              exam={selectedExam}
              batches={batches}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowDialog(false);
                setSelectedExam(null);
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Results Dialog */}
        {viewResults && (
          <Dialog open={!!viewResults} onOpenChange={() => setViewResults(null)}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{viewResults.exam.title} - Results</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {viewResults.results.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">No submissions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {viewResults.results.map((result) => (
                      <div key={result.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-slate-800">{result.student_name}</p>
                              <Badge className={
                                result.status === 'passed' ? 'bg-green-500' :
                                result.status === 'failed' ? 'bg-red-500' :
                                'bg-amber-500'
                              }>
                                {result.status === 'pending_review' ? 'Pending Review' : result.status.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-600">{result.student_email}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              Completed: {format(new Date(result.completed_date), 'PPpp')}
                            </p>
                            {result.time_taken_minutes && (
                              <p className="text-xs text-slate-500">
                                Time taken: {result.time_taken_minutes} minutes
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-bold text-blue-900">{result.percentage}%</p>
                            <p className="text-sm text-slate-600">{result.score}/{result.total_marks} marks</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}