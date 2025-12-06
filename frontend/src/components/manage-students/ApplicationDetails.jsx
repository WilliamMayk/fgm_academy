import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function ApplicationDetails({ applicationData = [], student, batches, onUpdate }) {
  const [processing, setProcessing] = useState({});
  const [adminNotes, setAdminNotes] = useState({});
  const [selectedBatch, setSelectedBatch] = useState({});
  const [editingApp, setEditingApp] = useState({});

  const handleApprove = async (application) => {
    setProcessing({...processing, [application.id]: true});
    
    const batch = batches.find(b => b.id === selectedBatch[application.id]);
    const notes = adminNotes[application.id] || '';
    
    // Update application status
    await base44.entities.Application.update(application.id, {
      status: 'approved',
      admin_notes: notes,
      batch_id: batch?.id || '',
      batch_name: batch?.batch_name || '',
      processed: true
    });

    // Update user record only if this is the first approved application
    const otherApprovedApps = applicationData.filter(app => 
      app.id !== application.id && app.status === 'approved'
    );
    
    if (otherApprovedApps.length === 0) {
      await base44.entities.User.update(student.id, {
        approval_status: 'approved',
        school: application.school,
        batch_id: batch?.id || '',
        batch_name: batch?.batch_name || '',
        program_status: 'active'
      });
    }
    
    setProcessing({...processing, [application.id]: false});
    setEditingApp({...editingApp, [application.id]: false});
    onUpdate();
  };

  const handleReject = async (application) => {
    if (!confirm('Are you sure you want to reject this application?')) return;
    
    setProcessing({...processing, [application.id]: true});
    
    const notes = adminNotes[application.id] || '';
    
    await base44.entities.Application.update(application.id, {
      status: 'rejected',
      admin_notes: notes,
      processed: true
    });
    
    setProcessing({...processing, [application.id]: false});
    setEditingApp({...editingApp, [application.id]: false});
    onUpdate();
  };

  if (!applicationData || applicationData.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No application data found for this student</p>
        </CardContent>
      </Card>
    );
  }

  const handlePrintApplication = (application) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Application Form - ${application.surname} ${application.other_names}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
            .header { text-align: center; border-bottom: 3px solid #1e3a8a; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { color: #1e3a8a; margin: 0; }
            .section { margin-bottom: 30px; }
            .section-title { background: #1e3a8a; color: white; padding: 10px; font-weight: bold; margin-bottom: 15px; }
            .field { margin-bottom: 10px; }
            .field-label { font-weight: bold; color: #64748b; font-size: 12px; }
            .field-value { color: #1e293b; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
            .photo { text-align: center; margin-bottom: 20px; }
            .photo img { max-width: 150px; border: 3px solid #1e3a8a; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>FGM ACADEMY</h1>
            <p>APPLICATION FORM</p>
          </div>
          
          ${application.picture_url ? `
            <div class="photo">
              <img src="${application.picture_url}" alt="Applicant Photo" />
            </div>
          ` : ''}

          <div class="section">
            <div class="section-title">PERSONAL INFORMATION</div>
            <div class="grid">
              <div class="field"><div class="field-label">Title</div><div class="field-value">${application.title || 'N/A'}</div></div>
              <div class="field"><div class="field-label">Surname</div><div class="field-value">${application.surname || 'N/A'}</div></div>
              <div class="field"><div class="field-label">Other Names</div><div class="field-value">${application.other_names || 'N/A'}</div></div>
              <div class="field"><div class="field-label">Email</div><div class="field-value">${application.email || 'N/A'}</div></div>
              <div class="field"><div class="field-label">Phone</div><div class="field-value">${application.phone || 'N/A'}</div></div>
              <div class="field"><div class="field-label">Program</div><div class="field-value">${application.school || 'N/A'}</div></div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">ADDRESS</div>
            <div class="grid">
              <div class="field"><div class="field-label">Address Line</div><div class="field-value">${application.address_line || 'N/A'}</div></div>
              <div class="field"><div class="field-label">City</div><div class="field-value">${application.city || 'N/A'}</div></div>
              <div class="field"><div class="field-label">Region</div><div class="field-value">${application.region || 'N/A'}</div></div>
              <div class="field"><div class="field-label">Country</div><div class="field-value">${application.country || 'N/A'}</div></div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">SPIRITUAL INFORMATION</div>
            <div class="field"><div class="field-label">Born Again Status</div><div class="field-value">${application.born_again_status || 'N/A'}</div></div>
            <div class="field"><div class="field-label">Church Establishment Status</div><div class="field-value">${application.church_established_status || 'N/A'}</div></div>
            ${application.church_name ? `<div class="field"><div class="field-label">Church/Ministry Name</div><div class="field-value">${application.church_name}</div></div>` : ''}
          </div>

          <div class="section">
            <div class="section-title">OCCUPATION</div>
            <div class="field"><div class="field-label">Occupation Type</div><div class="field-value">${application.occupation_type || 'N/A'}</div></div>
            ${application.profession ? `<div class="field"><div class="field-label">Profession</div><div class="field-value">${application.profession}</div></div>` : ''}
          </div>

          <div class="section">
            <div class="section-title">MOTIVATION</div>
            <div class="field"><div class="field-value">${application.why_applying || 'N/A'}</div></div>
          </div>

          <div class="section">
            <div class="section-title">APPLICATION DETAILS</div>
            <div class="grid">
              <div class="field"><div class="field-label">Application Date</div><div class="field-value">${format(new Date(application.created_date), 'MMMM d, yyyy')}</div></div>
              <div class="field"><div class="field-label">Status</div><div class="field-value">${application.status?.toUpperCase() || 'PENDING'}</div></div>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 250);
  };

  return (
    <div className="space-y-6">
      <div className="text-sm text-slate-600 mb-4">
        Total Applications: {applicationData.length}
      </div>

      {/* Each Application Block */}
      {applicationData.map((application) => {
        const relevantBatches = batches.filter(b => b.school === application.school);
        const isEditing = editingApp[application.id];
        const isProcessing = processing[application.id];
        
        return (
          <Card key={application.id} className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Application for {application.school}
                </CardTitle>
                {application.status === 'approved' && (
                  <Badge className="bg-green-100 text-green-800 border-green-200 border">APPROVED</Badge>
                )}
                {application.status === 'rejected' && (
                  <Badge className="bg-red-100 text-red-800 border-red-200 border">REJECTED</Badge>
                )}
                {application.status === 'pending' && (
                  <Badge className="bg-amber-100 text-amber-800 border-amber-200 border">PENDING</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Program</p>
                  <Badge className="bg-blue-100 text-blue-800">{application.school}</Badge>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Application Date</p>
                  <p className="font-semibold text-sm">{format(new Date(application.created_date), 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Assigned Batch</p>
                  <Badge className="bg-purple-100 text-purple-800">
                    {application.batch_name || 'Not Assigned'}
                  </Badge>
                </div>
              </div>

              {/* Approval Actions */}
              {(application.status === 'pending' || isEditing) && (
                <div className="mt-4 p-4 border-t space-y-4 bg-amber-50 rounded-lg">
                  <div>
                    <Label>Assign to Batch *</Label>
                    <Select 
                      value={selectedBatch[application.id] || ''} 
                      onValueChange={(value) => setSelectedBatch({...selectedBatch, [application.id]: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a batch" />
                      </SelectTrigger>
                      <SelectContent>
                        {relevantBatches.map((batch) => (
                          <SelectItem key={batch.id} value={batch.id}>
                            {batch.batch_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Admin Notes (Optional)</Label>
                    <Textarea
                      value={adminNotes[application.id] || ''}
                      onChange={(e) => setAdminNotes({...adminNotes, [application.id]: e.target.value})}
                      placeholder="Add any notes about this application..."
                      rows={2}
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleApprove(application)}
                      disabled={isProcessing || !selectedBatch[application.id]}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      size="sm"
                    >
                      {isProcessing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleReject(application)}
                      disabled={isProcessing}
                      variant="destructive"
                      className="flex-1"
                      size="sm"
                    >
                      {isProcessing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-2" />
                      )}
                      Refuse
                    </Button>
                  </div>
                </div>
              )}

              {application.status === 'approved' && !isEditing && (
                <div className="mt-4 flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm text-green-800 font-medium">This application has been approved</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setEditingApp({...editingApp, [application.id]: true})}
                  >
                    Edit
                  </Button>
                </div>
              )}

              {application.status === 'rejected' && !isEditing && (
                <div className="mt-4 flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-sm text-red-800 font-medium">This application was refused</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setEditingApp({...editingApp, [application.id]: true})}
                  >
                    Edit
                  </Button>
                </div>
              )}

              {application.admin_notes && (
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Admin Notes:</p>
                  <p className="text-sm text-slate-700">{application.admin_notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}