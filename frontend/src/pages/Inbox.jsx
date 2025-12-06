import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Mail, MailOpen, Send, Inbox as InboxIcon, X } from 'lucide-react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import MobileFooterNav from '../components/student-dashboard/MobileFooterNav';

export default function Inbox() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showCompose, setShowCompose] = useState(false);
  const [activeTab, setActiveTab] = useState('inbox');
  const [sending, setSending] = useState(false);
  const [newMessage, setNewMessage] = useState({
    recipient_email: '',
    recipient_type: 'admin_all',
    subject: '',
    content: ''
  });
  const [admins, setAdmins] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);

    // Fetch admins for dropdown
    const allUsers = await base44.entities.User.list();
    const adminUsers = allUsers.filter(u => u.role === 'admin');
    setAdmins(adminUsers);

    if (activeTab === 'inbox') {
      const inboxMessages = await base44.entities.Message.filter({
        recipient_email: currentUser.email
      }, '-created_date');
      setMessages(inboxMessages);
    } else {
      const sentMessages = await base44.entities.Message.filter({
        sender_email: currentUser.email
      }, '-created_date');
      setMessages(sentMessages);
    }

    setLoading(false);
  };

  const handleOpenMessage = async (message) => {
    setSelectedMessage(message);
    
    // Mark as read if it's an inbox message and unread
    if (activeTab === 'inbox' && !message.is_read) {
      await base44.entities.Message.update(message.id, { is_read: true });
      fetchData();
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.subject || !newMessage.content) {
      alert('Please fill in all fields');
      return;
    }

    setSending(true);
    
    try {
      let recipients = [];

      if (newMessage.recipient_type === 'admin_all') {
        recipients = admins;
      } else if (newMessage.recipient_type === 'admin_specific') {
        const admin = admins.find(a => a.email === newMessage.recipient_email);
        if (admin) recipients = [admin];
      } else {
        // Direct email
        recipients = [{ email: newMessage.recipient_email, full_name: newMessage.recipient_email }];
      }

      for (const recipient of recipients) {
        // Create inbox message for recipient
        await base44.entities.Message.create({
          subject: newMessage.subject,
          content: newMessage.content,
          sender_email: user.email,
          sender_name: user.full_name,
          recipient_email: recipient.email,
          recipient_name: recipient.full_name || recipient.email,
          message_type: 'inbox',
          parent_message_id: replyingTo?.id
        });

        // Create sent message for sender
        await base44.entities.Message.create({
          subject: newMessage.subject,
          content: newMessage.content,
          sender_email: user.email,
          sender_name: user.full_name,
          recipient_email: recipient.email,
          recipient_name: recipient.full_name || recipient.email,
          message_type: 'sent',
          parent_message_id: replyingTo?.id
        });
      }

      setNewMessage({ recipient_email: '', recipient_type: 'admin_all', subject: '', content: '' });
      setShowCompose(false);
      setReplyingTo(null);
      setSending(false);
      fetchData();
    } catch (error) {
      alert('Failed to send message');
      setSending(false);
    }
  };

  const handleReply = (message) => {
    setReplyingTo(message);
    setNewMessage({
      recipient_email: message.sender_email,
      recipient_type: 'direct',
      subject: message.subject.startsWith('Re: ') ? message.subject : `Re: ${message.subject}`,
      content: `\n\n--- Original Message ---\nFrom: ${message.sender_name}\nDate: ${format(new Date(message.created_date), 'PPpp')}\n\n${message.content}`
    });
    setShowCompose(true);
  };

  const unreadCount = messages.filter(m => !m.is_read && activeTab === 'inbox').length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24 md:pb-12">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-blue-900 mb-2">Inbox</h1>
          <p className="text-slate-600">Communicate with administrators and course mates</p>
        </div>

        {/* Stats & Compose Button */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Card className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <Mail className="w-8 h-8" />
                <div>
                  <p className="text-2xl font-bold">{unreadCount}</p>
                  <p className="text-blue-100 text-sm">Unread Messages</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Button
            onClick={() => setShowCompose(true)}
            className="bg-green-600 hover:bg-green-700 h-full px-6"
          >
            <Send className="w-5 h-5 mr-2" />
            Compose
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'inbox' ? 'default' : 'outline'}
            onClick={() => setActiveTab('inbox')}
            className={activeTab === 'inbox' ? 'bg-blue-900' : ''}
          >
            <InboxIcon className="w-4 h-4 mr-2" />
            Inbox ({messages.filter(m => activeTab === 'inbox' && !m.is_read).length})
          </Button>
          <Button
            variant={activeTab === 'sent' ? 'default' : 'outline'}
            onClick={() => setActiveTab('sent')}
            className={activeTab === 'sent' ? 'bg-blue-900' : ''}
          >
            <Send className="w-4 h-4 mr-2" />
            Sent
          </Button>
        </div>

        {/* Messages List */}
        <div className="space-y-3">
          {messages.map((message) => (
            <Card 
              key={message.id} 
              className={`hover:shadow-lg transition-shadow cursor-pointer ${
                !message.is_read && activeTab === 'inbox' ? 'border-l-4 border-l-blue-600 bg-blue-50/50' : ''
              }`}
              onClick={() => handleOpenMessage(message)}
            >
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {!message.is_read && activeTab === 'inbox' ? (
                      <Mail className="w-5 h-5 text-blue-600" />
                    ) : (
                      <MailOpen className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className={`font-semibold text-slate-800 truncate ${
                        !message.is_read && activeTab === 'inbox' ? 'font-bold' : ''
                      }`}>
                        {activeTab === 'inbox' ? message.sender_name : `To: ${message.recipient_email}`}
                      </p>
                      <p className="text-xs text-slate-500 flex-shrink-0">
                        {format(new Date(message.created_date), 'MMM d')}
                      </p>
                    </div>
                    <p className={`text-sm mb-1 truncate ${
                      !message.is_read && activeTab === 'inbox' ? 'font-semibold text-slate-800' : 'text-slate-700'
                    }`}>
                      {message.subject}
                    </p>
                    <p className="text-sm text-slate-500 truncate">
                      {message.content}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {messages.length === 0 && (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <Mail className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-slate-700 mb-2">
                  {activeTab === 'inbox' ? 'No messages in inbox' : 'No sent messages'}
                </p>
                <p className="text-slate-500">
                  {activeTab === 'inbox' ? 'Your inbox is empty' : "You haven't sent any messages yet"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Message Detail Dialog */}
      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedMessage?.subject}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedMessage(null)}
              >
                <X className="w-5 h-5" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-slate-700">
                    {activeTab === 'inbox' ? 'From' : 'To'}: {activeTab === 'inbox' ? selectedMessage.sender_name : selectedMessage.recipient_email}
                  </p>
                  <p className="text-slate-500">
                    {format(new Date(selectedMessage.created_date), 'MMMM d, yyyy • h:mm a')}
                  </p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {selectedMessage.content}
                </p>
              </div>
              {activeTab === 'inbox' && (
                <Button
                  onClick={() => {
                    handleReply(selectedMessage);
                    setSelectedMessage(null);
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Reply
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Compose Message Dialog */}
      <Dialog open={showCompose} onOpenChange={() => {
        setShowCompose(false);
        setReplyingTo(null);
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{replyingTo ? 'Reply to Message' : 'Compose New Message'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {!replyingTo && (
              <>
                <div>
                  <Label htmlFor="recipientType">Send To</Label>
                  <Select
                    value={newMessage.recipient_type}
                    onValueChange={(value) => setNewMessage({ ...newMessage, recipient_type: value, recipient_email: '' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin_all">All Administrators</SelectItem>
                      <SelectItem value="admin_specific">Specific Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {newMessage.recipient_type === 'admin_specific' && (
                  <div>
                    <Label htmlFor="admin">Select Administrator</Label>
                    <Select
                      value={newMessage.recipient_email}
                      onValueChange={(value) => setNewMessage({ ...newMessage, recipient_email: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose admin" />
                      </SelectTrigger>
                      <SelectContent>
                        {admins.map(admin => (
                          <SelectItem key={admin.id} value={admin.email}>
                            {admin.full_name} ({admin.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </>
            )}

            {replyingTo && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  <strong>Replying to:</strong> {replyingTo.sender_name} ({replyingTo.sender_email})
                </p>
              </div>
            )}
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Message subject"
                value={newMessage.subject}
                onChange={(e) => setNewMessage({ ...newMessage, subject: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="content">Message</Label>
              <Textarea
                id="content"
                placeholder="Write your message..."
                rows={8}
                value={newMessage.content}
                onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
              />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleSendMessage}
                disabled={sending}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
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
              <Button
                variant="outline"
                onClick={() => {
                  setShowCompose(false);
                  setReplyingTo(null);
                  setNewMessage({ recipient_email: '', recipient_type: 'admin_all', subject: '', content: '' });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Mobile Footer Navigation */}
      <MobileFooterNav />
    </div>
  );
}