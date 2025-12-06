import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Shield, Loader2, Eye, UserPlus, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function Administrators() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdmin, setSelectedAdmin] = useState(null);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    const users = await base44.entities.User.list('-created_date');
    const adminUsers = users.filter(u => u.role === 'admin');
    setAdmins(adminUsers);
    setLoading(false);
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
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Administrators</h1>
          <p className="text-slate-600">View and manage admin users</p>
        </div>

        {/* Info Alert */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-blue-900 font-medium">Administrator Management</p>
            <p className="text-sm text-blue-700 mt-1">
              To add new administrators, go to Dashboard → Settings and use the "Invite User" feature with admin role selected.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-900" />
              All Administrators ({admins.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Added On</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins.map((admin) => (
                    <TableRow key={admin.id}>
                      <TableCell className="font-medium">{admin.full_name}</TableCell>
                      <TableCell>{admin.email}</TableCell>
                      <TableCell>
                        <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200">
                          <Shield className="w-3 h-3 mr-1" />
                          ADMIN
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(admin.created_date), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        {admin.is_active !== false ? (
                          <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-800 border-red-200">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedAdmin(admin)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {admins.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-slate-500 py-8">
                        No administrators found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Detail Dialog */}
      {selectedAdmin && (
        <Dialog open={!!selectedAdmin} onOpenChange={() => setSelectedAdmin(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Administrator Details</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Full Name</p>
                  <p className="font-semibold">{selectedAdmin.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="font-semibold">{selectedAdmin.email}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Role</p>
                  <Badge className="bg-indigo-100 text-indigo-800">
                    <Shield className="w-3 h-3 mr-1" />
                    ADMIN
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Status</p>
                  <div className="flex items-center gap-2">
                    {selectedAdmin.is_active !== false ? (
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-800">Inactive</Badge>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Added Date</p>
                  <p className="font-semibold">
                    {format(new Date(selectedAdmin.created_date), 'MMMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">User ID</p>
                  <p className="font-mono text-xs text-slate-600">{selectedAdmin.id}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-slate-600">
                  <strong>Note:</strong> Administrators have full access to all management features including applications, students, attendance, exams, and system settings.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}