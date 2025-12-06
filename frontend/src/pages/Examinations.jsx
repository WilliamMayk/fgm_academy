import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { BookOpen, Clock, Award, Loader2, CheckCircle2, XCircle, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { createPageUrl } from '../utils';
import MobileFooterNav from '../components/student-dashboard/MobileFooterNav';

export default function Examinations() {
  const [user, setUser] = useState(null);
  const [examinations, setExaminations] = useState([]);
  const [examResults, setExamResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [examStartTime, setExamStartTime] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(null);

  useEffect(() => {
    // Only fetch if user is authenticated
    if (base44.auth.isAuthenticated()) {
      fetchData();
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

      const exams = await base44.entities.Examination.filter({ is_active: true });
      const availableExams = exams.filter(exam => 
        exam.school === currentUser.school || exam.school === 'both'
      );
      setExaminations(availableExams);

    const results = await base44.entities.ExamResult.filter({ student_email: currentUser.email });
    setExamResults(results);

    setLoading(false);
    } catch (error) {
      console.error('Error fetching examinations:', error);
      setLoading(false);
    }
  };

  const startExam = (exam) => {
    setSelectedExam(exam);
    setCurrentQuestion(0);
    setAnswers({});
    setExamStartTime(new Date());
  };

  const handleAnswer = (questionIndex, answer) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: answer }));
  };

  const submitExam = async () => {
    setSubmitting(true);

    const timeTaken = Math.floor((new Date() - examStartTime) / 1000 / 60);
    let score = 0;

    selectedExam.questions?.forEach((question, index) => {
      if (answers[index] === question.correct_answer) {
        score += question.marks || 1;
      }
    });

    const totalMarks = selectedExam.total_marks || selectedExam.questions?.reduce((sum, q) => sum + (q.marks || 1), 0) || 0;
    const percentage = (score / totalMarks) * 100;
    const passingPercentage = (selectedExam.passing_marks / totalMarks) * 100;
    const status = percentage >= passingPercentage ? 'passed' : 'failed';

    const result = await base44.entities.ExamResult.create({
      exam_id: selectedExam.id,
      exam_title: selectedExam.title,
      student_name: user.full_name,
      student_email: user.email,
      score: score,
      total_marks: totalMarks,
      percentage: percentage,
      status: status,
      answers: Object.entries(answers).map(([index, answer]) => ({
        question_index: parseInt(index),
        answer: answer,
        correct: answer === selectedExam.questions[index].correct_answer
      })),
      time_taken_minutes: timeTaken,
      completed_date: new Date().toISOString()
    });

    setShowResult(result);
    setSelectedExam(null);
    setSubmitting(false);
    await fetchData();
  };

  const hasAttempted = (examId) => {
    return examResults.some(r => r.exam_id === examId);
  };

  const getExamResult = (examId) => {
    return examResults.find(r => r.exam_id === examId);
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
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Examinations</h1>
          <p className="text-slate-600">Available tests and quizzes for {user?.school}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Available Exams</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-900">{examinations.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">{examResults.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Average Score</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">
                {examResults.length > 0
                  ? (examResults.reduce((sum, r) => sum + r.percentage, 0) / examResults.length).toFixed(1)
                  : 0}%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Available Exams */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-blue-900 mb-6">Available Exams</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {examinations.map((exam) => {
              const attempted = hasAttempted(exam.id);
              const result = getExamResult(exam.id);

              return (
                <Card key={exam.id} className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl">{exam.title}</CardTitle>
                      <Badge variant="outline">{exam.school}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-slate-600">{exam.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock className="w-4 h-4" />
                        <span>{exam.duration_minutes} mins</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Award className="w-4 h-4" />
                        <span>{exam.total_marks} marks</span>
                      </div>
                    </div>

                    {attempted && result && (
                      <div className="pt-3 border-t">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">Your Score:</span>
                          <Badge className={result.status === 'passed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {result.percentage.toFixed(1)}%
                          </Badge>
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={() => startExam(exam)}
                      className="w-full bg-blue-900 hover:bg-blue-800"
                      disabled={!exam.questions || exam.questions.length === 0}
                    >
                      <BookOpen className="w-4 h-4 mr-2" />
                      {attempted ? 'Retake Exam' : 'Start Exam'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
            {examinations.length === 0 && (
              <div className="col-span-2 text-center py-12">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-lg text-slate-500">No exams available at the moment</p>
              </div>
            )}
          </div>
        </div>

        {/* Exam Results History */}
        {examResults.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-blue-900 mb-6">Your Results</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {examResults.map((result) => (
                    <div key={result.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        {result.status === 'passed' ? (
                          <CheckCircle2 className="w-8 h-8 text-green-600" />
                        ) : (
                          <XCircle className="w-8 h-8 text-red-600" />
                        )}
                        <div>
                          <p className="font-semibold text-slate-800">{result.exam_title}</p>
                          <p className="text-sm text-slate-600">
                            {format(new Date(result.completed_date), 'MMM d, yyyy')} • {result.time_taken_minutes} mins
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-900">{result.percentage.toFixed(1)}%</p>
                        <p className="text-sm text-slate-600">{result.score}/{result.total_marks} marks</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Exam Taking Dialog */}
      {selectedExam && (
        <Dialog open={!!selectedExam} onOpenChange={() => setSelectedExam(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">{selectedExam.title}</DialogTitle>
              <div className="flex items-center gap-4 text-sm text-slate-600 mt-2">
                <span>Question {currentQuestion + 1} of {selectedExam.questions?.length || 0}</span>
                <span>•</span>
                <span>{selectedExam.duration_minutes} minutes total</span>
              </div>
            </DialogHeader>

            {selectedExam.questions && selectedExam.questions[currentQuestion] && (
              <div className="space-y-6">
                <div className="bg-blue-50 p-6 rounded-lg">
                  <p className="text-lg font-semibold text-slate-800 mb-4">
                    {selectedExam.questions[currentQuestion].question}
                  </p>
                  
                  <RadioGroup
                    value={answers[currentQuestion]}
                    onValueChange={(value) => handleAnswer(currentQuestion, value)}
                  >
                    {selectedExam.questions[currentQuestion].options?.map((option, idx) => (
                      <div key={idx} className="flex items-center space-x-3 p-3 bg-white rounded-lg mb-2">
                        <RadioGroupItem value={option} id={`option-${idx}`} />
                        <Label htmlFor={`option-${idx}`} className="cursor-pointer flex-1">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                    disabled={currentQuestion === 0}
                  >
                    Previous
                  </Button>

                  {currentQuestion < (selectedExam.questions?.length || 0) - 1 ? (
                    <Button
                      onClick={() => setCurrentQuestion(currentQuestion + 1)}
                      className="bg-blue-900 hover:bg-blue-800"
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      onClick={submitExam}
                      disabled={submitting || Object.keys(answers).length < (selectedExam.questions?.length || 0)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        'Submit Exam'
                      )}
                    </Button>
                  )}
                </div>

                {Object.keys(answers).length < (selectedExam.questions?.length || 0) && (
                  <p className="text-sm text-amber-600 text-center">
                    Please answer all questions before submitting
                  </p>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Result Dialog */}
      {showResult && (
        <Dialog open={!!showResult} onOpenChange={() => setShowResult(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">Exam Result</DialogTitle>
            </DialogHeader>
            
            <div className="text-center space-y-6 py-6">
              {showResult.status === 'passed' ? (
                <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto" />
              ) : (
                <XCircle className="w-20 h-20 text-red-600 mx-auto" />
              )}
              
              <div>
                <p className="text-5xl font-bold text-blue-900 mb-2">
                  {showResult.percentage.toFixed(1)}%
                </p>
                <p className="text-lg text-slate-600">
                  {showResult.score} out of {showResult.total_marks} marks
                </p>
              </div>

              <Badge className={`text-lg px-6 py-2 ${showResult.status === 'passed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {showResult.status === 'passed' ? 'PASSED ✓' : 'FAILED ✗'}
              </Badge>

              <p className="text-sm text-slate-600">
                Time taken: {showResult.time_taken_minutes} minutes
              </p>

              <Button
                onClick={() => setShowResult(null)}
                className="w-full bg-blue-900 hover:bg-blue-800"
              >
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Mobile Footer Navigation */}
      <MobileFooterNav />
    </div>
  );
}