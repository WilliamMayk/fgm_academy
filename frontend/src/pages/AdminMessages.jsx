import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Send, Users } from 'lucide-react';

export default function AdminMessages() {
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({
    recipientType: 'individual',
    recipientEmail: '',
    batchId: '',
    school: '',
    subject: '',
    content: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);

    const allUsers = await base44.entities.User.list();
    const studentList = allUsers.filter(u => u.role === 'user' && u.approval_status === 'approved');
    setStudents(studentList);

    const allBatches = await base44.entities.Batch.list();
    setBatches(allBatches);

    setLoading(false);
  };

  const replaceVariables = (template, userData, appData) => {
    let result = template;
    result = result.replace(/{{title}}/g, appData?.title || '');
    result = result.replace(/{{surname}}/g, appData?.surname || userData.full_name?.split(' ')[0] || '');
    result = result.replace(/{{other_names}}/g, appData?.other_names || userData.full_name?.split(' ').slice(1).join(' ') || '');
    result = result.replace(/{{full_name}}/g, userData.full_name || '');
    result = result.replace(/{{email}}/g, userData.email || '');
    result = result.replace(/{{school}}/g, userData.school || '');
    result = result.replace(/{{batch_name}}/g, userData.batch_name || '');
    return result;
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);

    try {
      let recipients = [];

      if (formData.recipientType === 'individual') {
        const student = students.find(s => s.email === formData.recipientEmail);
        if (student) recipients = [student];
      } else if (formData.recipientType === 'batch') {
        recipients = students.filter(s => s.batch_id === formData.batchId);
      } else if (formData.recipientType === 'school') {
        recipients = students.filter(s => s.school === formData.school);
      } else if (formData.recipientType === 'all') {
        recipients = students;
      }

      // Fetch applications for variable replacement
      const applications = await base44.entities.Application.list();

      for (const recipient of recipients) {
        const app = applications.find(a => a.email === recipient.email || a.user_id === recipient.id);
        
        const personalizedSubject = replaceVariables(formData.subject, recipient, app);
        const personalizedContent = replaceVariables(formData.content, recipient, app);

        // Create inbox message for recipient
        await base44.entities.Message.create({
          subject: personalizedSubject,
          content: personalizedContent,
          sender_email: user.email,
          sender_name: user.full_name,
          recipient_email: recipient.email,
          recipient_name: recipient.full_name,
          message_type: 'inbox'
        });

        // Create sent message for admin
        await base44.entities.Message.create({
          subject: personalizedSubject,
          content: personalizedContent,
          sender_email: user.email,
          sender_name: user.full_name,
          recipient_email: recipient.email,
          recipient_name: recipient.full_name,
          message_type: 'sent'
        });
      }

      alert(`Message sent to ${recipients.length} recipient(s)`);
      setFormData({
        recipientType: 'individual',
        recipientEmail: '',
        batchId: '',
        school: '',
        subject: '',
        content: ''
      });
    } catch (error) {
      alert('Failed to send message');
    }

    setSending(false);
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
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Send Message</h1>
          <p className="text-slate-600">Send messages to students with personalized content</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSend} className="space-y-6">
              {/* Recipient Type */}
              <div>
                <Label htmlFor="recipientType">Send To</Label>
                <Select
                  value={formData.recipientType}
                  onValueChange={(value) => setFormData({ ...formData, recipientType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual Student</SelectItem>
                    <SelectItem value="batch">Specific Batch</SelectItem>
                    <SelectItem value="school">Specific Program</SelectItem>
                    <SelectItem value="all">All Students</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Individual Recipient */}
              {formData.recipientType === 'individual' && (
                <div>
                  <Label htmlFor="recipientEmail">Student Email</Label>
                  <Select
                    value={formData.recipientEmail}
                    onValueChange={(value) => setFormData({ ...formData, recipientEmail: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map(student => (
                        <SelectItem key={student.id} value={student.email}>
                          {student.full_name} ({student.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Batch Selection */}
              {formData.recipientType === 'batch' && (
                <div>
                  <Label htmlFor="batchId">Select Batch</Label>
                  <Select
                    value={formData.batchId}
                    onValueChange={(value) => setFormData({ ...formData, batchId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map(batch => (
                        <SelectItem key={batch.id} value={batch.id}>
                          {batch.batch_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* School Selection */}
              {formData.recipientType === 'school' && (
                <div>
                  <Label htmlFor="school">Select Program</Label>
                  <Select
                    value={formData.school}
                    onValueChange={(value) => setFormData({ ...formData, school: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ICDS">ICDS</SelectItem>
                      <SelectItem value="KAS">KAS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Subject */}
              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Message subject"
                  required
                />
              </div>

              {/* Content */}
              <div>
                <Label htmlFor="content">Message Content *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Dear {{title}} {{surname}} {{other_names}},&#10;&#10;Your message here..."
                  rows={10}
                  required
                />
                <p className="text-xs text-slate-500 mt-2">
                  Available variables: {'{{title}}'}, {'{{surname}}'}, {'{{other_names}}'}, {'{{full_name}}'}, 
                  {'{{email}}'}, {'{{school}}'}, {'{{batch_name}}'}
                </p>
              </div>

              {/* Preview Count */}
              {formData.recipientType === 'batch' && formData.batchId && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <Users className="w-4 h-4 inline mr-2" />
                    This message will be sent to {students.filter(s => s.batch_id === formData.batchId).length} student(s)
                  </p>
                </div>
              )}

              {formData.recipientType === 'school' && formData.school && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <Users className="w-4 h-4 inline mr-2" />
                    This message will be sent to {students.filter(s => s.school === formData.school).length} student(s)
                  </p>
                </div>
              )}

              {formData.recipientType === 'all' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <Users className="w-4 h-4 inline mr-2" />
                    This message will be sent to {students.length} student(s)
                  </p>
                </div>
              )}

              {/* Submit */}
              <Button
                type="submit"
                disabled={sending}
                className="w-full bg-blue-900 hover:bg-blue-800"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}