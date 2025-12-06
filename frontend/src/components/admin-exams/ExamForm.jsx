import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export default function ExamForm({ exam, onSubmit, onCancel, batches }) {
  const [formData, setFormData] = useState({
    title: '',
    school: 'both',
    description: '',
    exam_type: 'objective',
    duration_minutes: 60,
    total_marks: 0,
    passing_marks: 0,
    questions: [],
    is_active: true,
    assigned_batches: [],
    show_results_immediately: true,
    randomize_questions: false,
    randomize_options: false,
    ...exam
  });

  useEffect(() => {
    // Calculate total marks whenever questions change
    const total = formData.questions.reduce((sum, q) => sum + (parseFloat(q.marks) || 0), 0);
    setFormData(prev => ({ ...prev, total_marks: total }));
  }, [formData.questions]);

  const addQuestion = (type) => {
    const newQuestion = {
      question_type: type,
      question: '',
      marks: 0,
      ...(type === 'objective' ? {
        options: ['', '', '', ''],
        correct_answer: ''
      } : {
        answer_guidelines: ''
      })
    };
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...formData.questions];
    updated[index] = { ...updated[index], [field]: value };
    setFormData(prev => ({ ...prev, questions: updated }));
  };

  const updateOption = (qIndex, optIndex, value) => {
    const updated = [...formData.questions];
    updated[qIndex].options[optIndex] = value;
    setFormData(prev => ({ ...prev, questions: updated }));
  };

  const deleteQuestion = (index) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title || !formData.school || !formData.exam_type) {
      alert('Please fill in all required fields');
      return;
    }
    
    if (formData.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }

    // Validate questions
    for (let i = 0; i < formData.questions.length; i++) {
      const q = formData.questions[i];
      if (!q.question || !q.marks) {
        alert(`Question ${i + 1}: Please fill in question text and marks`);
        return;
      }
      if (q.question_type === 'objective') {
        if (!q.correct_answer || q.options.some(opt => !opt)) {
          alert(`Question ${i + 1}: Please fill in all options and select correct answer`);
          return;
        }
      }
    }

    onSubmit(formData);
  };

  const toggleBatchAssignment = (batchId) => {
    setFormData(prev => ({
      ...prev,
      assigned_batches: prev.assigned_batches.includes(batchId)
        ? prev.assigned_batches.filter(id => id !== batchId)
        : [...prev.assigned_batches, batchId]
    }));
  };

  // Filter batches by selected school
  const filteredBatches = batches.filter(batch => {
    if (formData.school === 'both') return true;
    return batch.school === formData.school;
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Basic Information</h3>
        
        <div>
          <Label>Exam Title *</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Mid-Term Examination"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>School *</Label>
            <Select value={formData.school} onValueChange={(val) => setFormData({ ...formData, school: val })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ICDS">ICDS</SelectItem>
                <SelectItem value="KAS">KAS</SelectItem>
                <SelectItem value="both">Both Schools</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Exam Type *</Label>
            <Select value={formData.exam_type} onValueChange={(val) => setFormData({ ...formData, exam_type: val })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="objective">Objective (Multiple Choice)</SelectItem>
                <SelectItem value="written">Written (Essay/Descriptive)</SelectItem>
                <SelectItem value="mixed">Mixed (Both Types)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Description</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the exam..."
            rows={3}
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <Label>Duration (minutes) *</Label>
            <Input
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
              min="1"
              required
            />
          </div>

          <div>
            <Label>Total Marks (Auto-calculated)</Label>
            <Input
              type="number"
              value={formData.total_marks}
              disabled
              className="bg-slate-100"
            />
          </div>

          <div>
            <Label>Passing Marks *</Label>
            <Input
              type="number"
              value={formData.passing_marks}
              onChange={(e) => setFormData({ ...formData, passing_marks: parseFloat(e.target.value) })}
              min="0"
              required
            />
          </div>
        </div>

        {/* Advanced Options */}
        <div className="space-y-3 p-4 bg-slate-50 rounded-lg">
          <h4 className="font-medium text-sm text-slate-700">Advanced Options</h4>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
            <label htmlFor="active" className="text-sm text-slate-700 cursor-pointer">
              Exam is active (students can take it)
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="show_results"
              checked={formData.show_results_immediately}
              onCheckedChange={(checked) => setFormData({ ...formData, show_results_immediately: checked })}
            />
            <label htmlFor="show_results" className="text-sm text-slate-700 cursor-pointer">
              Show results immediately after completion
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="randomize_q"
              checked={formData.randomize_questions}
              onCheckedChange={(checked) => setFormData({ ...formData, randomize_questions: checked })}
            />
            <label htmlFor="randomize_q" className="text-sm text-slate-700 cursor-pointer">
              Randomize question order for each student
            </label>
          </div>

          {formData.exam_type !== 'written' && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="randomize_o"
                checked={formData.randomize_options}
                onCheckedChange={(checked) => setFormData({ ...formData, randomize_options: checked })}
              />
              <label htmlFor="randomize_o" className="text-sm text-slate-700 cursor-pointer">
                Randomize answer options in objective questions
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Questions Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-800">Questions ({formData.questions.length})</h3>
          <div className="flex gap-2">
            {formData.exam_type !== 'written' && (
              <Button type="button" onClick={() => addQuestion('objective')} size="sm" variant="outline">
                <Plus className="w-4 h-4 mr-1" />
                Add Objective
              </Button>
            )}
            {formData.exam_type !== 'objective' && (
              <Button type="button" onClick={() => addQuestion('written')} size="sm" variant="outline">
                <Plus className="w-4 h-4 mr-1" />
                Add Written
              </Button>
            )}
          </div>
        </div>

        {formData.questions.map((q, qIndex) => (
          <Card key={qIndex} className="border-2">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-5 h-5 text-slate-400" />
                  <span className="font-semibold text-slate-700">Question {qIndex + 1}</span>
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    {q.question_type === 'objective' ? 'Multiple Choice' : 'Written Answer'}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteQuestion(qIndex)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div>
                <Label>Question Text *</Label>
                <Textarea
                  value={q.question}
                  onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                  placeholder="Enter your question here..."
                  rows={2}
                  required
                />
              </div>

              {q.question_type === 'objective' ? (
                <>
                  <div className="space-y-2">
                    <Label>Answer Options *</Label>
                    {q.options.map((opt, optIndex) => (
                      <Input
                        key={optIndex}
                        value={opt}
                        onChange={(e) => updateOption(qIndex, optIndex, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                        required
                      />
                    ))}
                  </div>

                  <div>
                    <Label>Correct Answer *</Label>
                    <Select
                      value={q.correct_answer}
                      onValueChange={(val) => updateQuestion(qIndex, 'correct_answer', val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select correct answer" />
                      </SelectTrigger>
                      <SelectContent>
                        {q.options.map((opt, i) => (
                          <SelectItem key={i} value={opt} disabled={!opt}>
                            {opt || `Option ${String.fromCharCode(65 + i)}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <div>
                  <Label>Answer Guidelines (Optional)</Label>
                  <Textarea
                    value={q.answer_guidelines || ''}
                    onChange={(e) => updateQuestion(qIndex, 'answer_guidelines', e.target.value)}
                    placeholder="Provide guidelines for what constitutes a good answer..."
                    rows={3}
                  />
                </div>
              )}

              <div className="w-32">
                <Label>Marks *</Label>
                <Input
                  type="number"
                  value={q.marks}
                  onChange={(e) => updateQuestion(qIndex, 'marks', parseFloat(e.target.value))}
                  min="0"
                  step="0.5"
                  required
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Batch Assignment */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Assign to Batches</h3>
        <div className="max-h-60 overflow-y-auto border rounded-lg p-4 space-y-2">
          {filteredBatches.length === 0 ? (
            <p className="text-center text-slate-500 py-4">No batches available for selected school</p>
          ) : (
            filteredBatches.map(batch => (
              <div key={batch.id} className="flex items-center space-x-2">
                <Checkbox
                  id={batch.id}
                  checked={formData.assigned_batches.includes(batch.id)}
                  onCheckedChange={() => toggleBatchAssignment(batch.id)}
                />
                <label htmlFor={batch.id} className="text-sm text-slate-700 cursor-pointer flex-1">
                  {batch.batch_name} ({batch.school})
                </label>
              </div>
            ))
          )}
        </div>
        <p className="text-xs text-slate-500">
          {formData.assigned_batches.length} batch{formData.assigned_batches.length !== 1 ? 'es' : ''} selected
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t">
        <Button type="submit" className="flex-1 bg-blue-900 hover:bg-blue-800">
          {exam ? 'Update Exam' : 'Create Exam'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}