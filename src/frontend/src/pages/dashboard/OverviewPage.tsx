import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, CheckCircle, DollarSign, TrendingUp, Clock } from 'lucide-react';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';

export default function OverviewPage() {
  const { data: userProfile } = useGetCallerUserProfile();

  // Mock KPI data (would come from backend)
  const kpis = [
    { label: 'Active Events', value: '12', icon: Calendar, trend: '+3 this week', color: 'text-chart-1' },
    { label: "Today's Check-ins", value: '247', icon: CheckCircle, trend: '3 events ongoing', color: 'text-chart-2' },
    { label: 'Pending Approvals', value: '3', icon: Clock, trend: 'Requires action', color: 'text-chart-3' },
    { label: 'Budget Used', value: '₹2.4L', icon: DollarSign, trend: '68% of allocated', color: 'text-chart-4' },
  ];

  // Mock recent activity (would come from backend)
  const recentActivity = [
    { id: 1, type: 'registration', message: 'New registration for GCU Hackathon 2026', time: '5 minutes ago' },
    { id: 2, type: 'approval', message: 'Cultural Fest approved by Dean', time: '1 hour ago' },
    { id: 3, type: 'venue', message: 'Main Auditorium booked for Tech Talk', time: '2 hours ago' },
    { id: 4, type: 'checkin', message: '45 attendees checked in to Sports Day', time: '3 hours ago' },
    { id: 5, type: 'registration', message: 'New registration for Annual Day', time: '4 hours ago' },
  ];

  // Mock upcoming events for calendar widget (would come from backend)
  const upcomingEvents = [
    { id: 1, title: 'GCU Hackathon 2026', date: '2026-02-15', status: 'Approved' },
    { id: 2, title: 'Cultural Fest', date: '2026-02-20', status: 'Approved' },
    { id: 3, title: 'Tech Talk Series', date: '2026-02-22', status: 'Published' },
    { id: 4, title: 'Sports Day', date: '2026-02-25', status: 'Live' },
  ];

  const canManageEvents = userProfile?.appRole === 'eventManager' || userProfile?.appRole === 'superAdmin';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {userProfile?.name || 'User'}! Here's what's happening today.
          </p>
        </div>
        {canManageEvents && (
          <Link to="/events/create">
            <Button>Create Event</Button>
          </Link>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.label}</CardTitle>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{kpi.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Calendar Widget */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{event.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(event.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    event.status === 'Live' ? 'bg-chart-2 text-white' :
                    event.status === 'Published' ? 'bg-chart-1 text-white' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {event.status}
                  </span>
                </div>
              ))}
            </div>
            <Link to="/calendar">
              <Button variant="outline" className="w-full mt-4">View Full Calendar</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Activity Feed */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex gap-3 p-3 rounded-lg bg-accent/50">
                  <div className="shrink-0 mt-0.5">
                    {activity.type === 'registration' && <Users className="h-4 w-4 text-chart-1" />}
                    {activity.type === 'approval' && <CheckCircle className="h-4 w-4 text-chart-2" />}
                    {activity.type === 'venue' && <Calendar className="h-4 w-4 text-chart-3" />}
                    {activity.type === 'checkin' && <CheckCircle className="h-4 w-4 text-chart-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{activity.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
