import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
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
import { Search, Eye, Loader2, ChevronLeft, ChevronRight, ArrowUpDown, Plus, Download, FileDown } from 'lucide-react';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Import new components
import NewBatchDialog from '../components/manage-students/NewBatchDialog';

export default function ManageStudents() {
  const [allStudents, setAllStudents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [programFilter, setProgramFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [showNewBatch, setShowNewBatch] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const users = await base44.entities.User.list('-created_date');
    const studentUsers = users.filter(u => u.role === 'user');
    const allBatches = await base44.entities.Batch.list('-created_date');
    const allApplications = await base44.entities.Application.list('-created_date');
    setAllStudents(studentUsers);
    setApplications(allApplications);
    setBatches(allBatches);
    setLoading(false);
  };

  const getApprovalBadge = (status) => {
    if (status === 'approved') {
      return <Badge className="bg-green-100 text-green-800 border-green-200 border">APPROVED</Badge>;
    } else if (status === 'suspended') {
      return <Badge className="bg-red-100 text-red-800 border-red-200 border">SUSPENDED</Badge>;
    }
    return <Badge className="bg-amber-100 text-amber-800 border-amber-200 border">PENDING</Badge>;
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

  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Program', 'Batch', 'Status', 'Approval', 'Completed Programs', 'Enrollment Date'];
    const rows = filteredStudents.map(s => [
      s.full_name,
      s.email,
      s.school || 'N/A',
      s.batch_name || 'N/A',
      s.program_status || 'active',
      s.approval_status || 'pending',
      (s.completed_programs || []).join(', ') || 'None',
      format(new Date(s.created_date), 'MMM d, yyyy')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_export_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filter students
  let filteredStudents = allStudents.filter(student => {
    const matchesSearch = 
      student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesProgram = programFilter === 'all' || student.school === programFilter;
    const matchesBatch = batchFilter === 'all' || student.batch_id === batchFilter;
    
    const approvalStatus = student.approval_status || 'pending';
    const matchesApproval = approvalFilter === 'all' || approvalStatus === approvalFilter;

    const programStatus = student.program_status || 'active';
    const matchesStatus = statusFilter === 'all' || programStatus === statusFilter;
    
    return matchesSearch && matchesProgram && matchesBatch && matchesApproval && matchesStatus;
  });

  const pendingCount = allStudents.filter(s => !s.approval_status || s.approval_status === 'pending').length;
  const approvedCount = allStudents.filter(s => s.approval_status === 'approved').length;
  const suspendedCount = allStudents.filter(s => s.approval_status === 'suspended').length;
  const activeCount = allStudents.filter(s => !s.program_status || s.program_status === 'active').length;
  const completedCount = allStudents.filter(s => s.program_status === 'completed').length;
  const droppedCount = allStudents.filter(s => s.program_status === 'dropped').length;

  // Sort students
  filteredStudents.sort((a, b) => {
    let aVal, bVal;
    
    switch(sortBy) {
      case 'name':
        aVal = a.full_name || '';
        bVal = b.full_name || '';
        break;
      case 'email':
        aVal = a.email || '';
        bVal = b.email || '';
        break;
      case 'school':
        aVal = a.school || '';
        bVal = b.school || '';
        break;
      case 'date':
        aVal = new Date(a.created_date);
        bVal = new Date(b.created_date);
        break;
      default:
        return 0;
    }
    
    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

  // Helper to get application data for a student
  const getStudentApplication = (student) => {
    return applications.find(app => app.user_id === student.id || app.email === student.email);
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
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-blue-900 mb-2">Manage Students</h1>
            <p className="text-slate-600">Review and manage all students</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportToCSV} variant="outline" className="border-green-600 text-green-600 hover:bg-green-50">
              <FileDown className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={() => setShowNewBatch(true)} className="bg-blue-900 hover:bg-blue-800">
              <Plus className="w-4 h-4 mr-2" />
              New Batch
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="pt-4">
              <p className="text-2xl font-bold text-blue-900">{allStudents.length}</p>
              <p className="text-sm text-slate-600">Total Students</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="pt-4">
              <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
              <p className="text-sm text-slate-600">Pending</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-4">
              <p className="text-2xl font-bold text-green-600">{batches.length}</p>
              <p className="text-sm text-slate-600">Total Batches</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-blue-600">
            <CardContent className="pt-4">
              <p className="text-2xl font-bold text-blue-700">2</p>
              <p className="text-sm text-slate-600">Total Programs</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="pt-4">
              <p className="text-2xl font-bold text-purple-600">{completedCount}</p>
              <p className="text-sm text-slate-600">Completed</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <Button
            variant={approvalFilter === 'all' && statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => { setApprovalFilter('all'); setStatusFilter('all'); }}
            className={approvalFilter === 'all' && statusFilter === 'all' ? 'bg-blue-900' : ''}
          >
            All Students ({allStudents.length})
          </Button>
          <Button
            variant={approvalFilter === 'pending' && statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => { setApprovalFilter('pending'); setStatusFilter('all'); }}
            className={approvalFilter === 'pending' && statusFilter === 'all' ? 'bg-amber-600 hover:bg-amber-700' : ''}
          >
            Pending ({pendingCount})
          </Button>
          <Button
            variant={statusFilter === 'dropped' && approvalFilter === 'all' ? 'default' : 'outline'}
            onClick={() => { setStatusFilter('dropped'); setApprovalFilter('all'); }}
            className={statusFilter === 'dropped' && approvalFilter === 'all' ? 'bg-orange-600 hover:bg-orange-700' : ''}
          >
            Dropped ({droppedCount})
          </Button>
          <Button
            variant={statusFilter === 'completed' && approvalFilter === 'all' ? 'default' : 'outline'}
            onClick={() => { setStatusFilter('completed'); setApprovalFilter('all'); }}
            className={statusFilter === 'completed' && approvalFilter === 'all' ? 'bg-purple-600 hover:bg-purple-700' : ''}
          >
            Completed ({completedCount})
          </Button>
          <Button
            variant={approvalFilter === 'suspended' && statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => { setApprovalFilter('suspended'); setStatusFilter('all'); }}
            className={approvalFilter === 'suspended' && statusFilter === 'all' ? 'bg-red-600 hover:bg-red-700' : ''}
          >
            Suspended ({suspendedCount})
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle>All Students ({filteredStudents.length})</CardTitle>
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-4 flex-wrap">
                <Select value={programFilter} onValueChange={setProgramFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by Program" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Programs</SelectItem>
                    <SelectItem value="ICDS">ICDS</SelectItem>
                    <SelectItem value="KAS">KAS</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={batchFilter} onValueChange={setBatchFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by Batch" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Batches</SelectItem>
                    {batches.map((batch) => (
                      <SelectItem key={batch.id} value={batch.id}>
                        {batch.batch_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Program Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="dropped">Dropped</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="school">Program</SelectItem>
                    <SelectItem value="date">Enrollment Date</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="w-full md:w-auto"
                >
                  <ArrowUpDown className="w-4 h-4 mr-2" />
                  {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>Photo</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Church/Ministry</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Approval</TableHead>
                    <TableHead>Program Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedStudents.map((student) => {
                    const application = getStudentApplication(student);
                    const fullName = application 
                      ? `${application.title} ${application.surname} ${application.other_names}`.trim()
                      : student.full_name;
                    
                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                            {application?.picture_url ? (
                              <img 
                                src={application.picture_url} 
                                alt={fullName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm font-semibold">
                                {fullName?.charAt(0) || 'U'}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{fullName}</TableCell>
                        <TableCell>
                          <span className="text-sm text-slate-600">
                            {application?.church_name || 'N/A'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{student.school || 'N/A'}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-blue-100 text-blue-800">
                            {student.batch_name || 'Not Assigned'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {getApprovalBadge(student.approval_status)}
                        </TableCell>
                        <TableCell>
                          {getProgramStatusBadge(student.program_status)}
                        </TableCell>
                        <TableCell>
                          <Link to={createPageUrl('StudentDetails') + `?id=${student.id}`}>
                            <Button
                              variant="outline"
                              size="sm"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {paginatedStudents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-slate-500 py-8">
                        No students found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-slate-600">
                  Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredStudents.length)} of {filteredStudents.length} students
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let page;
                      if (totalPages <= 5) {
                        page = i + 1;
                      } else if (currentPage <= 3) {
                        page = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        page = totalPages - 4 + i;
                      } else {
                        page = currentPage - 2 + i;
                      }
                      return (
                        <Button
                          key={page}
                          variant={currentPage === page ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className={currentPage === page ? 'bg-blue-900' : ''}
                        >
                          {page}
                        </Button>
                      );
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* New Batch Dialog */}
      <NewBatchDialog
        open={showNewBatch}
        onOpenChange={setShowNewBatch}
        onSuccess={fetchData}
      />
    </div>
  );
}