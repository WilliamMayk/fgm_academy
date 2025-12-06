import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Megaphone, Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    school: 'both',
    batch_ids: [],
    priority: 'normal',
    is_active: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const allAnnouncements = await base44.entities.Announcement.list('-created_date');
    setAnnouncements(allAnnouncements);

    const allBatches = await base44.entities.Batch.list();
    setBatches(allBatches);

    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingAnnouncement) {
      await base44.entities.Announcement.update(editingAnnouncement.id, formData);
    } else {
      await base44.entities.Announcement.create(formData);
    }

    setShowForm(false);
    setEditingAnnouncement(null);
    setFormData({
      title: '',
      content: '',
      school: 'both',
      batch_ids: [],
      priority: 'normal',
      is_active: true
    });
    fetchData();
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      school: announcement.school,
      batch_ids: announcement.batch_ids || [],
      priority: announcement.priority,
      is_active: announcement.is_active
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this announcement?')) {
      await base44.entities.Announcement.delete(id);
      fetchData();
    }
  };

  const toggleActive = async (announcement) => {
    await base44.entities.Announcement.update(announcement.id, {
      is_active: !announcement.is_active
    });
    fetchData();
  };

  const handleBatchToggle = (batchId) => {
    setFormData(prev => {
      const batch_ids = prev.batch_ids.includes(batchId)
        ? prev.batch_ids.filter(id => id !== batchId)
        : [...prev.batch_ids, batchId];
      return { ...prev, batch_ids };
    });
  };

  const filteredBatches = batches.filter(b => 
    formData.school === 'both' || b.school === formData.school
  );

  const getBatchName = (batchId) => {
    const batch = batches.find(b => b.id === batchId);
    return batch?.batch_name || 'Unknown Batch';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-blue-900 mb-2">Manage Announcements</h1>
            <p className="text-slate-600">Create and manage announcements for students</p>
          </div>
          <Button
            onClick={() => {
              setShowForm(true);
              setEditingAnnouncement(null);
              setFormData({
                title: '',
                content: '',
                school: 'both',
                batch_ids: [],
                priority: 'normal',
                is_active: true
              });
            }}
            className="bg-blue-900 hover:bg-blue-800"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Announcement
          </Button>
        </div>

        {/* Announcements List */}
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Card key={announcement.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-slate-800">{announcement.title}</h3>
                      <Badge className={
                        announcement.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                        announcement.priority === 'important' ? 'bg-amber-100 text-amber-800' :
                        'bg-blue-100 text-blue-800'
                      }>
                        {announcement.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">{announcement.school}</Badge>
                      {!announcement.is_active && (
                        <Badge className="bg-slate-100 text-slate-600">Inactive</Badge>
                      )}
                    </div>
                    <p className="text-slate-600 mb-3">{announcement.content}</p>
                    {announcement.batch_ids && announcement.batch_ids.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="text-sm text-slate-500">Batches:</span>
                        {announcement.batch_ids.map(batchId => (
                          <Badge key={batchId} variant="outline" className="text-xs">
                            {getBatchName(batchId)}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <p className="text-sm text-slate-500">
                      Created: {format(new Date(announcement.created_date), 'MMM d, yyyy • h:mm a')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => toggleActive(announcement)}
                      title={announcement.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {announcement.is_active ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(announcement)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(announcement.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {announcements.length === 0 && (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <Megaphone className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-slate-700 mb-2">No announcements yet</p>
                <p className="text-slate-500">Create your first announcement</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Create/Edit Dialog */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingAnnouncement ? 'Edit Announcement' : 'New Announcement'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Announcement title"
                  required
                />
              </div>

              <div>
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Announcement content"
                  rows={6}
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="school">School/Program</Label>
                  <Select
                    value={formData.school}
                    onValueChange={(value) => setFormData({ ...formData, school: value, batch_ids: [] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="both">Both Schools</SelectItem>
                      <SelectItem value="ICDS">ICDS Only</SelectItem>
                      <SelectItem value="KAS">KAS Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="important">Important</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {filteredBatches.length > 0 && (
                <div>
                  <Label>Target Batches (Leave empty for all batches)</Label>
                  <div className="mt-2 space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                    {filteredBatches.map(batch => (
                      <label key={batch.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.batch_ids.includes(batch.id)}
                          onChange={() => handleBatchToggle(batch.id)}
                          className="rounded"
                        />
                        <span className="text-sm">{batch.batch_name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="is_active" className="cursor-pointer">Active (visible to students)</Label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1 bg-blue-900 hover:bg-blue-800">
                  {editingAnnouncement ? 'Update' : 'Create'} Announcement
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}