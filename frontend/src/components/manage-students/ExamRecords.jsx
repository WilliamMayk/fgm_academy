import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Award, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

export default function ExamRecords({ results }) {
  if (!results || results.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No exam records yet</p>
        </CardContent>
      </Card>
    );
  }

  const totalExams = results.length;
  const passedExams = results.filter(r => r.status === 'passed').length;
  const avgScore = results.reduce((sum, r) => sum + r.percentage, 0) / results.length;

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-blue-900">{totalExams}</p>
            <p className="text-sm text-slate-600">Exams Taken</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-green-900">{passedExams}</p>
            <p className="text-sm text-slate-600">Passed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-purple-900">{avgScore.toFixed(1)}%</p>
            <p className="text-sm text-slate-600">Average Score</p>
          </CardContent>
        </Card>
      </div>

      {/* Exam Results List */}
      <Card>
        <CardHeader>
          <CardTitle>Exam History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {results.map((result) => (
              <div 
                key={result.id} 
                className="bg-slate-50 p-4 rounded-lg border border-slate-200"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-lg flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      {result.exam_title}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Completed: {format(new Date(result.completed_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge 
                      className={
                        result.status === 'passed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }
                    >
                      {result.status?.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600" />
                    <span className="text-sm">
                      <span className="font-bold">{result.score}</span>/{result.total_marks} marks
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-bold">{result.percentage}%</span>
                  </div>
                  {result.time_taken_minutes && (
                    <div className="text-sm text-slate-600">
                      Time: {result.time_taken_minutes} mins
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}