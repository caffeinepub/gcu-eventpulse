import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Link } from '@tanstack/react-router';
import { Plus, Search, Calendar, MapPin, Users } from 'lucide-react';

export default function MyEventsPage() {
  const [searchQuery, setSearchQuery] = useState('');

  // Mock events data (would come from backend)
  const mockEvents = [
    {
      id: 'evt_001',
      title: 'GCU Hackathon 2026',
      category: 'Tech',
      status: 'Approved',
      date: '2026-02-15',
      venue: 'Main Auditorium',
      registrations: 450,
      banner: '/assets/generated/default-event-banner.dim_1600x600.png',
    },
    {
      id: 'evt_002',
      title: 'Cultural Fest',
      category: 'Cultural',
      status: 'Published',
      date: '2026-02-20',
      venue: 'Open Ground',
      registrations: 320,
      banner: '/assets/generated/default-event-banner.dim_1600x600.png',
    },
    {
      id: 'evt_003',
      title: 'Annual Sports Day',
      category: 'Sports',
      status: 'Live',
      date: '2026-02-25',
      venue: 'Sports Complex',
      registrations: 280,
      banner: '/assets/generated/default-event-banner.dim_1600x600.png',
    },
    {
      id: 'evt_004',
      title: 'Tech Talk Series',
      category: 'Tech',
      status: 'Draft',
      date: '2026-03-01',
      venue: 'Seminar Hall',
      registrations: 0,
      banner: '/assets/generated/default-event-banner.dim_1600x600.png',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Live': return 'bg-chart-2 text-white';
      case 'Published': return 'bg-chart-1 text-white';
      case 'Approved': return 'bg-chart-4 text-white';
      case 'Draft': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, string> = {
      'Sports': '/assets/generated/icon-sports.dim_128x128.png',
      'Cultural': '/assets/generated/icon-cultural.dim_128x128.png',
      'Tech': '/assets/generated/icon-tech.dim_128x128.png',
    };
    return iconMap[category] || iconMap['Tech'];
  };

  const filteredEvents = mockEvents.filter(event =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const eventsByStatus = {
    all: filteredEvents,
    draft: filteredEvents.filter(e => e.status === 'Draft'),
    pending: filteredEvents.filter(e => e.status === 'Pending Approval'),
    approved: filteredEvents.filter(e => e.status === 'Approved' || e.status === 'Published'),
    live: filteredEvents.filter(e => e.status === 'Live'),
    completed: filteredEvents.filter(e => e.status === 'Completed'),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Events</h1>
          <p className="text-muted-foreground">Manage and track your events</p>
        </div>
        <Link to="/events/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All ({eventsByStatus.all.length})</TabsTrigger>
          <TabsTrigger value="draft">Draft ({eventsByStatus.draft.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({eventsByStatus.approved.length})</TabsTrigger>
          <TabsTrigger value="live">Live ({eventsByStatus.live.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({eventsByStatus.completed.length})</TabsTrigger>
        </TabsList>

        {Object.entries(eventsByStatus).map(([key, events]) => (
          <TabsContent key={key} value={key} className="space-y-4">
            {events.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No events found</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <Link key={event.id} to={`/events/${event.id}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={event.banner}
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 right-2">
                          <Badge className={getStatusColor(event.status)}>
                            {event.status}
                          </Badge>
                        </div>
                        <div className="absolute top-2 left-2">
                          <img
                            src={getCategoryIcon(event.category)}
                            alt={event.category}
                            className="h-8 w-8 bg-white/90 rounded-full p-1"
                          />
                        </div>
                      </div>
                      <CardContent className="p-4 space-y-2">
                        <h3 className="font-semibold text-lg line-clamp-1">{event.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {new Date(event.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          {event.venue}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          {event.registrations} registered
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
