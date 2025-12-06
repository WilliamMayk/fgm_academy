import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Calendar, Download, Loader2, MapPin } from 'lucide-react';
import { format } from 'date-fns';

export default function AttendanceManagement() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterSchool, setFilterSchool] = useState('all');

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    const records = await base44.entities.Attendance.list('-created_date');
    setAttendance(records);
    setLoading(false);
  };

  const filteredAttendance = attendance.filter(record => {
    const dateMatch = !filterDate || record.session_date === filterDate;
    const schoolMatch = filterSchool === 'all' || record.school === filterSchool;
    return dateMatch && schoolMatch;
  });

  const downloadCSV = () => {
    const headers = ['Student Name', 'Email', 'School', 'Date', 'Check-In Time', 'Check-Out Time', 'Location'];
    const rows = filteredAttendance.map(record => [
      record.student_name,
      record.student_email,
      record.school,
      record.session_date,
      format(new Date(record.check_in_time), 'h:mm a'),
      record.check_out_time ? format(new Date(record.check_out_time), 'h:mm a') : 'N/A',
      record.location_address || `${record.latitude}, ${record.longitude}`
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${filterDate || 'all'}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getUniqueAttendanceDates = () => {
    const dates = [...new Set(attendance.map(r => r.session_date))];
    return dates.sort().reverse();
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
          <h1 className="text-3xl font-bold text-blue-900 mb-2">Attendance Management</h1>
          <p className="text-slate-600">Track and manage student attendance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total Records</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-900">{attendance.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Filtered Results</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">{filteredAttendance.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Unique Students</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">
                {new Set(filteredAttendance.map(r => r.student_email)).size}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <CardTitle>Attendance Records</CardTitle>
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <Select value={filterSchool} onValueChange={setFilterSchool}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="School" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Schools</SelectItem>
                    <SelectItem value="ICDS">ICDS</SelectItem>
                    <SelectItem value="KAS">KAS</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={filterDate} onValueChange={setFilterDate}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Select Date" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>All Dates</SelectItem>
                    {getUniqueAttendanceDates().map(date => (
                      <SelectItem key={date} value={date}>
                        {format(new Date(date), 'MMM d, yyyy')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  onClick={downloadCSV}
                  disabled={filteredAttendance.length === 0}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>Student Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Check-In</TableHead>
                    <TableHead>Check-Out</TableHead>
                    <TableHead>Location</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAttendance.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.student_name}</TableCell>
                      <TableCell>{record.student_email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.school}</Badge>
                      </TableCell>
                      <TableCell>{format(new Date(record.session_date), 'MMM d, yyyy')}</TableCell>
                      <TableCell>{format(new Date(record.check_in_time), 'h:mm a')}</TableCell>
                      <TableCell>
                        {record.check_out_time 
                          ? format(new Date(record.check_out_time), 'h:mm a')
                          : <Badge className="bg-amber-100 text-amber-800">In Session</Badge>}
                      </TableCell>
                      <TableCell>
                        {record.location_address ? (
                          <div className="flex items-center gap-1 text-sm">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span className="truncate max-w-xs" title={record.location_address}>
                              {record.location_address}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-sm">
                            {record.latitude?.toFixed(4)}, {record.longitude?.toFixed(4)}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredAttendance.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-slate-500 py-8">
                        No attendance records found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}