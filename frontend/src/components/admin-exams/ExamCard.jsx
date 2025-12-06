import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, BarChart3, Clock, Award, FileText, Users } from 'lucide-react';

export default function ExamCard({ exam, stats, onEdit, onDelete, onViewResults }) {
  const getExamTypeLabel = (type) => {
    switch (type) {
      case 'objective': return 'Multiple Choice';
      case 'written': return 'Written/Essay';
      case 'mixed': return 'Mixed Type';
      default: return type;
    }
  };

  const getExamTypeColor = (type) => {
    switch (type) {
      case 'objective': return 'bg-blue-100 text-blue-800';
      case 'written': return 'bg-purple-100 text-purple-800';
      case 'mixed': return 'bg-green-100 text-green-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-xl text-blue-900 mb-2">{exam.title}</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-blue-100 text-blue-800">{exam.school}</Badge>
              <Badge className={getExamTypeColor(exam.exam_type)}>
                {getExamTypeLabel(exam.exam_type)}
              </Badge>
              <Badge className={exam.is_active ? 'bg-green-500' : 'bg-slate-400'}>
                {exam.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {exam.description && (
          <p className="text-slate-600 text-sm line-clamp-2">{exam.description}</p>
        )}
        
        <div className="grid grid-cols-2 gap-4 py-4 border-t border-b">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <div>
              <p className="text-xs text-slate-600">Duration</p>
              <p className="font-semibold">{exam.duration_minutes} mins</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-slate-500" />
            <div>
              <p className="text-xs text-slate-600">Total Marks</p>
              <p className="font-semibold">{exam.total_marks}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-500" />
            <div>
              <p className="text-xs text-slate-600">Questions</p>
              <p className="font-semibold">{exam.questions?.length || 0}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <div>
              <p className="text-xs text-slate-600">Batches</p>
              <p className="font-semibold">{exam.assigned_batches?.length || 0}</p>
            </div>
          </div>
        </div>

        {/* Performance Stats */}
        <div className="bg-slate-50 rounded-lg p-4">
          <h4 className="font-semibold text-sm text-slate-700 mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Performance Overview
          </h4>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-900">{stats.totalStudents}</p>
              <p className="text-xs text-slate-600">Attempts</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{stats.avgScore}%</p>
              <p className="text-xs text-slate-600">Avg Score</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{stats.passedCount}</p>
              <p className="text-xs text-slate-600">Passed</p>
            </div>
          </div>
          {stats.pendingReview > 0 && (
            <div className="mt-3 pt-3 border-t text-center">
              <p className="text-sm text-amber-600 font-medium">
                {stats.pendingReview} submission{stats.pendingReview !== 1 ? 's' : ''} pending review
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            onClick={onViewResults}
            variant="outline"
            className="flex-1"
          >
            View Results
          </Button>
          <Button
            onClick={onEdit}
            variant="outline"
            size="icon"
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            onClick={onDelete}
            variant="outline"
            size="icon"
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}