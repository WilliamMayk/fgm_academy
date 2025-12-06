import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { User, Mail, Calendar, GraduationCap, Award, CheckCircle, FileText, Edit2, Save, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function StudentInfo({ student, applicationData = [], batches, onUpdate }) {
  const primaryApplication = applicationData[0];
  const [editingBasic, setEditingBasic] = useState(false);
  const [editingProgram, setEditingProgram] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const [basicData, setBasicData] = useState({
    full_name: student.full_name || '',
    email: student.email || '',
    phone: primaryApplication?.phone || '',
    city: primaryApplication?.city || '',
    country: primaryApplication?.country || '',
    occupation_type: primaryApplication?.occupation_type || '',
    profession: primaryApplication?.profession || ''
  });
  
  const [programData, setProgramData] = useState({
    school: student.school || '',
    batch_id: student.batch_id || '',
    batch_name: student.batch_name || '',
    program_status: student.program_status || 'active'
  });

  const handleSaveBasic = async () => {
    setSaving(true);
    
    // Construct full name from application data if available
    let fullNameToSave = basicData.full_name;
    if (primaryApplication && primaryApplication.title && primaryApplication.surname && primaryApplication.other_names) {
      fullNameToSave = `${primaryApplication.title} ${primaryApplication.surname} ${primaryApplication.other_names}`.trim();
    }
    
    await base44.entities.User.update(student.id, {
      full_name: fullNameToSave,
      email: basicData.email
    });
    if (primaryApplication) {
      await base44.entities.Application.update(primaryApplication.id, {
        phone: basicData.phone,
        city: basicData.city,
        country: basicData.country,
        occupation_type: basicData.occupation_type,
        profession: basicData.profession
      });
    }
    setEditingBasic(false);
    setSaving(false);
    setSuccessMessage('Basic information updated successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
    if (onUpdate) onUpdate();
  };

  const handleSaveProgram = async () => {
    setSaving(true);
    const selectedBatch = batches?.find(b => b.id === programData.batch_id);
    await base44.entities.User.update(student.id, {
      school: programData.school,
      batch_id: programData.batch_id,
      batch_name: selectedBatch?.batch_name || programData.batch_name,
      program_status: programData.program_status
    });
    setEditingProgram(false);
    setSaving(false);
    setSuccessMessage('Program information updated successfully!');
    setTimeout(() => setSuccessMessage(''), 3000);
    if (onUpdate) onUpdate();
  };
  const getApprovalBadge = (status) => {
    if (status === 'approved') {
      return <Badge className="bg-green-100 text-green-800">APPROVED</Badge>;
    } else if (status === 'suspended') {
      return <Badge className="bg-red-100 text-red-800">SUSPENDED</Badge>;
    }
    return <Badge className="bg-amber-100 text-amber-800">PENDING</Badge>;
  };

  const getProgramStatusBadge = (status) => {
    if (status === 'completed') {
      return <Badge className="bg-blue-500 text-white">COMPLETED</Badge>;
    } else if (status === 'dropped') {
      return <Badge className="bg-orange-500 text-white">DROPPED OFF</Badge>;
    } else if (status === 'suspended') {
      return <Badge className="bg-red-500 text-white">SUSPENDED</Badge>;
    }
    return <Badge className="bg-green-500 text-white">ACTIVE</Badge>;
  };

  return (
    <div className="space-y-6">
      {successMessage && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Basic Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Basic Information
            </div>
            {!editingBasic ? (
              <Button variant="outline" size="sm" onClick={() => setEditingBasic(true)}>
                <Edit2 className="w-4 h-4 mr-1" />
                Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingBasic(false)} disabled={saving}>
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSaveBasic} disabled={saving}>
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {editingBasic ? (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500 mb-2">Full Name</p>
                <Input
                  value={basicData.full_name}
                  onChange={(e) => setBasicData({ ...basicData, full_name: e.target.value })}
                />
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Email Address</p>
                <Input
                  value={basicData.email}
                  onChange={(e) => setBasicData({ ...basicData, email: e.target.value })}
                  type="email"
                />
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Phone Number</p>
                <Input
                  value={basicData.phone}
                  onChange={(e) => setBasicData({ ...basicData, phone: e.target.value })}
                />
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">City</p>
                <Input
                  value={basicData.city}
                  onChange={(e) => setBasicData({ ...basicData, city: e.target.value })}
                />
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Country</p>
                <Input
                  value={basicData.country}
                  onChange={(e) => setBasicData({ ...basicData, country: e.target.value })}
                />
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Occupation</p>
                <Select value={basicData.occupation_type} onValueChange={(value) => setBasicData({ ...basicData, occupation_type: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select occupation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Student">Student</SelectItem>
                    <SelectItem value="Worker">Worker</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Profession</p>
                <Input
                  value={basicData.profession}
                  onChange={(e) => setBasicData({ ...basicData, profession: e.target.value })}
                  placeholder="e.g., Engineer, Teacher"
                />
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-500 mb-1">Full Name</p>
              <p className="font-semibold text-lg">
                {primaryApplication ? `${primaryApplication.title} ${primaryApplication.surname} ${primaryApplication.other_names}` : student.full_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-1">Email Address</p>
              <p className="font-semibold flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                {student.email}
              </p>
            </div>
            {primaryApplication?.phone && (
              <div>
                <p className="text-sm text-slate-500 mb-1">Phone Number</p>
                <p className="font-semibold">{primaryApplication.phone}</p>
              </div>
            )}
            {primaryApplication && (
              <div>
                <p className="text-sm text-slate-500 mb-1">Location</p>
                <p className="font-semibold">{primaryApplication.city}, {primaryApplication.country}</p>
              </div>
            )}
            {primaryApplication?.occupation_type && (
              <div>
                <p className="text-sm text-slate-500 mb-1">Occupation</p>
                <p className="font-semibold">{primaryApplication.occupation_type}</p>
              </div>
            )}
            {primaryApplication?.profession && (
              <div>
                <p className="text-sm text-slate-500 mb-1">Profession</p>
                <p className="font-semibold">{primaryApplication.profession}</p>
              </div>
            )}
          </div>
          )}
        </CardContent>
      </Card>

      {/* Program Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5" />
              Program Information
            </div>
            {!editingProgram ? (
              <Button variant="outline" size="sm" onClick={() => setEditingProgram(true)}>
                <Edit2 className="w-4 h-4 mr-1" />
                Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingProgram(false)} disabled={saving}>
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSaveProgram} disabled={saving}>
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {editingProgram ? (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500 mb-2">Current Program</p>
                <Select value={programData.school} onValueChange={(value) => setProgramData({ ...programData, school: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select program" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ICDS">ICDS</SelectItem>
                    <SelectItem value="KAS">KAS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Assigned Batch</p>
                <Select value={programData.batch_id} onValueChange={(value) => setProgramData({ ...programData, batch_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches?.filter(b => b.school === programData.school).map((batch) => (
                      <SelectItem key={batch.id} value={batch.id}>
                        {batch.batch_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-2">Program Status</p>
                <Select value={programData.program_status} onValueChange={(value) => setProgramData({ ...programData, program_status: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="dropped">Dropped Off</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-500 mb-1">Current Program</p>
              <Badge className="text-base">{student.school || 'Not Assigned'}</Badge>
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-1">Assigned Batch</p>
              <Badge className="text-base bg-blue-100 text-blue-800">
                {student.batch_name || 'Not Assigned'}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-1">Program Status</p>
              {getProgramStatusBadge(student.program_status)}
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-1">Enrollment Date</p>
              <p className="font-semibold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                {format(new Date(student.created_date), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>
          )}
        </CardContent>
      </Card>

      {/* Other Details */}
      {primaryApplication && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Other Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500 mb-1">Born Again Status</p>
                <p className="font-semibold">{primaryApplication.born_again_status}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Church Status</p>
                <p className="font-semibold">{primaryApplication.church_established_status}</p>
              </div>
              {primaryApplication.church_name && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Church/Ministry</p>
                  <p className="font-semibold">{primaryApplication.church_name}</p>
                </div>
              )}
            </div>
            {primaryApplication.why_applying && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-slate-500 mb-2">Why Applying</p>
                <p className="text-slate-700">{primaryApplication.why_applying}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Completed Programs Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Completed Programs
          </CardTitle>
        </CardHeader>
        <CardContent>
          {student.completed_programs && student.completed_programs.length > 0 ? (
            <div className="space-y-3">
              {student.completed_programs.map((program, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-900">{program}</p>
                    <p className="text-sm text-green-700">Successfully Completed</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-6">No completed programs yet</p>
          )}
        </CardContent>
      </Card>

      {/* Admin Notes */}
      {student.admin_notes && (
        <Card>
          <CardHeader>
            <CardTitle>Admin Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700 whitespace-pre-wrap">{student.admin_notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}