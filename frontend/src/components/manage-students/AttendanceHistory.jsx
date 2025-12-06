import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, Circle } from 'lucide-react';
import { format, eachDayOfInterval, isSameDay, parseISO, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSunday, addMonths, subMonths } from 'date-fns';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function AttendanceHistory({ attendanceData, student, batches }) {
  const attendance = attendanceData || [];
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  // Get student's batch to determine program dates
  const studentBatch = batches?.find(b => b.id === student?.batch_id);
  const programStart = studentBatch?.start_date ? parseISO(studentBatch.start_date) : null;
  const programEnd = studentBatch?.end_date ? parseISO(studentBatch.end_date) : null;

  // Get all program days (Monday to Saturday only)
  const programDays = programStart && programEnd 
    ? eachDayOfInterval({ start: programStart, end: programEnd }).filter(day => !isSunday(day))
    : [];

  // Calculate attendance stats
  const totalProgramDays = programDays.length;
  const attendedDays = attendance.filter(a => a.check_out_time).length;
  const missedDays = programDays.filter(day => {
    const isPast = day < new Date();
    const hasAttendance = attendance.some(a => isSameDay(parseISO(a.session_date), day));
    return isPast && !hasAttendance;
  }).length;

  // Calendar view helpers
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getDayStatus = (day) => {
    const isSchoolDay = programDays.some(pd => isSameDay(pd, day));
    if (!isSchoolDay) return null;

    const attendanceRecord = attendance.find(a => isSameDay(parseISO(a.session_date), day));
    const isPast = day < new Date();
    const isToday = isSameDay(day, new Date());

    if (attendanceRecord && attendanceRecord.check_out_time) return 'present';
    if (isPast && !attendanceRecord) return 'absent';
    if (isToday || !isPast) return 'upcoming';
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-blue-900">{totalProgramDays}</p>
            <p className="text-sm text-slate-600">Total Program Days</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-green-900">{attendedDays}</p>
            <p className="text-sm text-slate-600">Days Present</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-red-900">{missedDays}</p>
            <p className="text-sm text-slate-600">Days Missed</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar View */}
      {programStart && programEnd && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Attendance Calendar</CardTitle>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium min-w-32 text-center">
                  {format(currentMonth, 'MMMM yyyy')}
                </span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Legend */}
            <div className="flex flex-wrap gap-4 mb-4 text-xs">
              <div className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Present</span>
              </div>
              <div className="flex items-center gap-1">
                <XCircle className="w-4 h-4 text-red-600" />
                <span>Absent</span>
              </div>
              <div className="flex items-center gap-1">
                <Circle className="w-4 h-4 text-blue-600" />
                <span>Upcoming</span>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Day headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-xs font-semibold text-slate-600 py-2">
                  {day}
                </div>
              ))}

              {/* Calendar days */}
              {calendarDays.map((day, idx) => {
                const status = getDayStatus(day);
                const isCurrentMonth = day >= monthStart && day <= monthEnd;
                const attendanceRecord = attendance.find(a => isSameDay(parseISO(a.session_date), day));

                return (
                  <div
                    key={idx}
                    className={`
                      aspect-square p-1 text-center text-sm border rounded
                      ${!isCurrentMonth ? 'bg-slate-50 text-slate-300' : 'bg-white'}
                      ${status ? 'font-semibold' : ''}
                    `}
                  >
                    <div className="relative h-full flex flex-col items-center justify-center">
                      <span className={!isCurrentMonth ? 'text-slate-300' : 'text-slate-700'}>
                        {format(day, 'd')}
                      </span>
                      {status === 'present' && (
                        <CheckCircle className="w-4 h-4 text-green-600 absolute bottom-0" />
                      )}
                      {status === 'absent' && (
                        <XCircle className="w-4 h-4 text-red-600 absolute bottom-0" />
                      )}
                      {status === 'upcoming' && (
                        <Circle className="w-4 h-4 text-blue-600 absolute bottom-0" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {!programStart && (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Student not assigned to a batch with program dates</p>
          </CardContent>
        </Card>
      )}

      {/* Attendance List */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {attendance.map((record) => (
              <div 
                key={record.id} 
                className="bg-slate-50 p-4 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-lg flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      {format(new Date(record.session_date), 'EEEE, MMMM d, yyyy')}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        Check-in: {format(new Date(record.check_in_time), 'h:mm a')}
                      </span>
                      {record.check_out_time && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          Check-out: {format(new Date(record.check_out_time), 'h:mm a')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{record.school}</Badge>
                    {!record.check_out_time && (
                      <Badge className="bg-amber-100 text-amber-800 mt-2">In Session</Badge>
                    )}
                  </div>
                </div>
                {record.location_address && (
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-2">
                    <MapPin className="w-3 h-3" />
                    {record.location_address}
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}