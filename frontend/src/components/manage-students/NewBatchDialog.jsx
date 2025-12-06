import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function NewBatchDialog({ open, onOpenChange, onSuccess }) {
  const [newBatch, setNewBatch] = useState({
    batch_name: '',
    school: '',
    start_date: '',
    end_date: ''
  });

  const createBatch = async () => {
    if (!newBatch.batch_name || !newBatch.school) {
      alert('Please fill in batch name and school');
      return;
    }
    
    await base44.entities.Batch.create(newBatch);
    await onSuccess();
    onOpenChange(false);
    setNewBatch({ batch_name: '', school: '', start_date: '', end_date: '' });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Batch</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Batch Name *</Label>
            <Input
              value={newBatch.batch_name}
              onChange={(e) => setNewBatch({...newBatch, batch_name: e.target.value})}
              placeholder="e.g., ICDS 2024 Batch A"
            />
          </div>
          <div>
            <Label>School *</Label>
            <Select value={newBatch.school} onValueChange={(value) => setNewBatch({...newBatch, school: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Select school" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ICDS">ICDS</SelectItem>
                <SelectItem value="KAS">KAS</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Start Date</Label>
            <Input
              type="date"
              value={newBatch.start_date}
              onChange={(e) => setNewBatch({...newBatch, start_date: e.target.value})}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="date"
              value={newBatch.end_date}
              onChange={(e) => setNewBatch({...newBatch, end_date: e.target.value})}
            />
          </div>
          <Button onClick={createBatch} className="w-full bg-blue-900 hover:bg-blue-800">
            Create Batch
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}