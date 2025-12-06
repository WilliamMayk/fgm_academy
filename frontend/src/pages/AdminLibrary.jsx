import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { BookOpen, Loader2, Plus, Edit, Trash2, Upload, FileText, Video, Headphones, File } from 'lucide-react';

export default function AdminLibrary() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Documents',
    school: 'both',
    file_url: '',
    is_active: true
  });

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    const data = await base44.entities.Resource.list('-created_date');
    setResources(data);
    setLoading(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData(prev => ({ ...prev, file_url }));
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedResource) {
      await base44.entities.Resource.update(selectedResource.id, formData);
    } else {
      await base44.entities.Resource.create(formData);
    }
    
    setShowDialog(false);
    setSelectedResource(null);
    setFormData({
      title: '',
      description: '',
      category: 'Documents',
      school: 'both',
      file_url: '',
      is_active: true
    });
    fetchResources();
  };

  const deleteResource = async (id) => {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    await base44.entities.Resource.delete(id);
    fetchResources();
  };

  const openEditDialog = (resource) => {
    setSelectedResource(resource);
    setFormData({
      title: resource.title,
      description: resource.description || '',
      category: resource.category,
      school: resource.school,
      file_url: resource.file_url || '',
      is_active: resource.is_active
    });
    setShowDialog(true);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Books: BookOpen,
      Videos: Video,
      Audios: Headphones,
      Articles: FileText,
      Documents: File,
      Other: File
    };
    return icons[category] || File;
  };

  const filteredResources = filterCategory === 'all' 
    ? resources 
    : resources.filter(r => r.category === filterCategory);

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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">Library & Resources</h1>
            <p className="text-slate-600">Manage learning materials for students</p>
          </div>
          <Button
            onClick={() => {
              setSelectedResource(null);
              setFormData({
                title: '',
                description: '',
                category: 'Documents',
                school: 'both',
                file_url: '',
                is_active: true
              });
              setShowDialog(true);
            }}
            className="bg-teal-600 hover:bg-teal-700"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Resource
          </Button>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Books">Books</SelectItem>
              <SelectItem value="Videos">Videos</SelectItem>
              <SelectItem value="Articles">Articles</SelectItem>
              <SelectItem value="Audios">Audios</SelectItem>
              <SelectItem value="Documents">Documents</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Resources Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource) => {
            const Icon = getCategoryIcon(resource.category);
            return (
              <Card key={resource.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-teal-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{resource.title}</CardTitle>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {resource.description && (
                    <p className="text-sm text-slate-600 line-clamp-2">{resource.description}</p>
                  )}
                  
                  <div className="flex gap-2 flex-wrap">
                    <Badge className="bg-teal-100 text-teal-800">{resource.category}</Badge>
                    <Badge className="bg-blue-100 text-blue-800">{resource.school}</Badge>
                    <Badge className={resource.is_active ? 'bg-green-500' : 'bg-slate-400'}>
                      {resource.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  {resource.file_url && (
                    <a
                      href={resource.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-sm text-blue-600 hover:text-blue-800 underline"
                    >
                      View File
                    </a>
                  )}

                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      onClick={() => openEditDialog(resource)}
                      variant="outline"
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => deleteResource(resource.id)}
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredResources.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No resources found</p>
          </div>
        )}

        {/* Add/Edit Resource Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedResource ? 'Edit Resource' : 'Add New Resource'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category *</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Books">Books</SelectItem>
                      <SelectItem value="Videos">Videos</SelectItem>
                      <SelectItem value="Articles">Articles</SelectItem>
                      <SelectItem value="Audios">Audios</SelectItem>
                      <SelectItem value="Documents">Documents</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>School *</Label>
                  <Select 
                    value={formData.school} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, school: value }))}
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
              </div>

              <div>
                <Label>Upload File</Label>
                <Input
                  type="file"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="mt-1"
                />
                {uploading && <p className="text-sm text-slate-500 mt-1">Uploading...</p>}
                {formData.file_url && (
                  <a
                    href={formData.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline mt-1 block"
                  >
                    Current file
                  </a>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                />
                <Label>Active (visible to students)</Label>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-teal-600 hover:bg-teal-700" disabled={uploading}>
                  {selectedResource ? 'Update' : 'Create'} Resource
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}