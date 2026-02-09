import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Download } from 'lucide-react';
import { format } from 'date-fns';

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: new Date(2026, 1, 1),
    to: new Date(2026, 1, 28),
  });

  // Mock report data (would come from backend)
  const eventsSummary = [
    { status: 'Completed', count: 8, percentage: 40 },
    { status: 'Live', count: 3, percentage: 15 },
    { status: 'Approved', count: 5, percentage: 25 },
    { status: 'Draft', count: 4, percentage: 20 },
  ];

  const attendanceSummary = {
    totalEvents: 8,
    totalRegistrations: 2450,
    totalCheckIns: 1876,
    attendanceRate: 76.6,
  };

  const financialSummary = {
    totalBudgetRequested: 580000,
    totalBudgetApproved: 520000,
    totalExpenses: 387000,
    remainingBudget: 133000,
  };

  const handleExport = (reportType: string) => {
    // Mock CSV export
    console.log(`Exporting ${reportType} report...`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">View analytics and export data</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Date Range</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <div className="space-y-2">
              <Label>From Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[200px] justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.from ? format(dateRange.from, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateRange.from}
                    onSelect={(date) => setDateRange({ ...dateRange, from: date })}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>To Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[200px] justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.to ? format(dateRange.to, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateRange.to}
                    onSelect={(date) => setDateRange({ ...dateRange, to: date })}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Events Summary</CardTitle>
            <Button variant="outline" size="sm" onClick={() => handleExport('events')}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {eventsSummary.map((item) => (
                <div key={item.status} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{item.status}</span>
                    <span className="font-medium">{item.count} events</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Attendance Summary</CardTitle>
            <Button variant="outline" size="sm" onClick={() => handleExport('attendance')}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Events</span>
                <span className="text-2xl font-bold">{attendanceSummary.totalEvents}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Registrations</span>
                <span className="text-2xl font-bold">{attendanceSummary.totalRegistrations}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Check-ins</span>
                <span className="text-2xl font-bold">{attendanceSummary.totalCheckIns}</span>
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Attendance Rate</span>
                  <span className="text-3xl font-bold text-chart-2">{attendanceSummary.attendanceRate}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Financial Summary</CardTitle>
            <Button variant="outline" size="sm" onClick={() => handleExport('financial')}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Budget Requested</p>
                <p className="text-2xl font-bold">₹{(financialSummary.totalBudgetRequested / 100000).toFixed(1)}L</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Budget Approved</p>
                <p className="text-2xl font-bold text-chart-1">₹{(financialSummary.totalBudgetApproved / 100000).toFixed(1)}L</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold text-chart-3">₹{(financialSummary.totalExpenses / 100000).toFixed(1)}L</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Remaining Budget</p>
                <p className="text-2xl font-bold text-chart-2">₹{(financialSummary.remainingBudget / 100000).toFixed(1)}L</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
