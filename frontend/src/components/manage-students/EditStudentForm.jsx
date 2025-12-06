import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Save, X } from 'lucide-react';

export default function EditStudentForm({ student, batches, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    school: student.school || '',
    batch_id: student.batch_id || '',
    program_status: student.program_status || 'active',
    completed_programs: student.completed_programs || [],
    admin_notes: student.admin_notes || ''
  });
  const [saving, setSaving] = useState(false);

  const handleCompletedProgramToggle = (program) => {
    const updated = formData.completed_programs.includes(program)
      ? formData.completed_programs.filter(p => p !== program)
      : [...formData.completed_programs, program];
    setFormData({ ...formData, completed_programs: updated });
  };

  const handleSave = async () => {
    setSaving(true);
    const batch = batches.find(b => b.id === formData.batch_id);
    
    await base44.entities.User.update(student.id, {
      school: formData.school,
      batch_id: formData.batch_id,
      batch_name: batch?.batch_name || student.batch_name,
      program_status: formData.program_status,
      completed_programs: formData.completed_programs,
      admin_notes: formData.admin_notes
    });

    await onSave(formData);
    setSaving(false);
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Current Program *</Label>
            <Select value={formData.school} onValueChange={(value) => setFormData({ ...formData, school: value, batch_id: '' })}>
              <SelectTrigger>
                <SelectValue placeholder="Select program" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ICDS">ICDS - Icon of Christ Discipleship School</SelectItem>
                <SelectItem value="KAS">KAS - Kingdom Ambassadors School</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Assigned Batch *</Label>
            <Select value={formData.batch_id} onValueChange={(value) => setFormData({ ...formData, batch_id: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select batch" />
              </SelectTrigger>
              <SelectContent>
                {batches
                  .filter(b => b.school === formData.school)
                  .map((batch) => (
                    <SelectItem key={batch.id} value={batch.id}>
                      {batch.batch_name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Program Status</Label>
            <Select value={formData.program_status} onValueChange={(value) => setFormData({ ...formData, program_status: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="dropped">Dropped</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="mb-3 block">Completed Programs</Label>
          <div className="space-y-2 bg-slate-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="completed-icds"
                checked={formData.completed_programs.includes('ICDS')}
                onCheckedChange={() => handleCompletedProgramToggle('ICDS')}
              />
              <label htmlFor="completed-icds" className="text-sm cursor-pointer">
                ICDS - Icon of Christ Discipleship School
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="completed-kas"
                checked={formData.completed_programs.includes('KAS')}
                onCheckedChange={() => handleCompletedProgramToggle('KAS')}
              />
              <label htmlFor="completed-kas" className="text-sm cursor-pointer">
                KAS - Kingdom Ambassadors School
              </label>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Mark programs the student has successfully completed
          </p>
        </div>

        <div>
          <Label>Admin Notes</Label>
          <Textarea
            value={formData.admin_notes}
            onChange={(e) => setFormData({ ...formData, admin_notes: e.target.value })}
            placeholder="Add any notes about this student..."
            rows={4}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onCancel} className="flex-1">
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving} className="flex-1 bg-blue-900">
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}