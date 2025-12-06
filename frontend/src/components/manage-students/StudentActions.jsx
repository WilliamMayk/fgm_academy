import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, Ban, Trash2, AlertTriangle, Loader2 } from 'lucide-react';

export default function StudentActions({ student, batches, onUpdate }) {
  const [processing, setProcessing] = useState(false);
  const [adminNotes, setAdminNotes] = useState(student.admin_notes || '');
  const [selectedBatch, setSelectedBatch] = useState(student.batch_id || '');

  const handleApprove = async () => {
    if (!selectedBatch) {
      alert('Please select a batch for this student');
      return;
    }

    setProcessing(true);
    const batch = batches.find(b => b.id === selectedBatch);
    
    await base44.entities.User.update(student.id, {
      approval_status: 'approved',
      admin_notes: adminNotes,
      batch_id: batch.id,
      batch_name: batch.batch_name
    });

    alert('✅ Student approved! They can now access the dashboard.');
    await onUpdate();
    setProcessing(false);
  };

  const handleSuspend = async () => {
    if (!confirm(`Are you sure you want to suspend ${student.full_name}? They will lose access to the dashboard.`)) {
      return;
    }

    setProcessing(true);
    await base44.entities.User.update(student.id, {
      approval_status: 'suspended'
    });

    alert('Student has been suspended.');
    await onUpdate();
    setProcessing(false);
  };

  const handleReactivate = async () => {
    if (!confirm(`Reactivate ${student.full_name}? They will regain access to the dashboard.`)) {
      return;
    }

    setProcessing(true);
    await base44.entities.User.update(student.id, {
      approval_status: 'approved'
    });

    alert('Student has been reactivated.');
    await onUpdate();
    setProcessing(false);
  };

  const handleDelete = async () => {
    const confirmation = prompt(
      `⚠️ WARNING: This will permanently delete ${student.full_name}'s account.\n\nType "DELETE" to confirm:`
    );
    
    if (confirmation !== 'DELETE') {
      return;
    }

    setProcessing(true);
    await base44.entities.User.delete(student.id);
    alert('Student has been deleted.');
    await onUpdate();
    setProcessing(false);
  };

  const isPending = !student.approval_status || student.approval_status === 'pending';
  const isApproved = student.approval_status === 'approved';
  const isSuspended = student.approval_status === 'suspended';

  return (
    <div className="space-y-6">
      <Alert>
        <AlertTriangle className="w-4 h-4" />
        <AlertDescription>
          Actions performed here will immediately affect the student's access and status.
        </AlertDescription>
      </Alert>

      {/* Approval Actions */}
      {isPending && (
        <Card>
          <CardHeader>
            <CardTitle className="text-green-700">Approve Student</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="mb-2 block">Assign to Batch *</Label>
              <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a batch" />
                </SelectTrigger>
                <SelectContent>
                  {batches
                    .filter(b => b.school === student.school)
                    .map((batch) => (
                      <SelectItem key={batch.id} value={batch.id}>
                        {batch.batch_name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="block mb-2">Admin Notes</Label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add notes about this student..."
                rows={3}
              />
            </div>

            <Button
              onClick={handleApprove}
              disabled={processing}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {processing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Approve Student
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Suspend/Reactivate Actions */}
      {isApproved && (
        <Card>
          <CardHeader>
            <CardTitle className="text-amber-700">Suspend Student</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">
              Suspending this student will revoke their access to the dashboard and all academy resources.
            </p>
            <Button
              onClick={handleSuspend}
              disabled={processing}
              variant="outline"
              className="w-full border-red-300 text-red-700 hover:bg-red-50"
            >
              {processing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Ban className="w-4 h-4 mr-2" />
              )}
              Suspend Student
            </Button>
          </CardContent>
        </Card>
      )}

      {isSuspended && (
        <Card>
          <CardHeader>
            <CardTitle className="text-green-700">Reactivate Student</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">
              Reactivating this student will restore their access to the dashboard.
            </p>
            <Button
              onClick={handleReactivate}
              disabled={processing}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {processing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Reactivate Student
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Delete Action */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-700">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-600 mb-4">
            ⚠️ Permanently delete this student's account. This action cannot be undone.
          </p>
          <Button
            onClick={handleDelete}
            disabled={processing}
            variant="destructive"
            className="w-full"
          >
            {processing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4 mr-2" />
            )}
            Delete Student Permanently
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}