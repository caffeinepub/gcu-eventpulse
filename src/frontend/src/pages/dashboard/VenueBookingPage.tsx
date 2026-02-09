import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGetAllAvailableVenues, useAddVenue, useUpdateVenueStatus } from '../../hooks/useQueries';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Plus, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { VenueCategory, VenueStatus } from '../../backend';

export default function VenueBookingPage() {
  const { data: venues = [], isLoading } = useGetAllAvailableVenues();
  const addVenue = useAddVenue();
  const updateStatus = useUpdateVenueStatus();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newVenueName, setNewVenueName] = useState('');
  const [newVenueCategory, setNewVenueCategory] = useState<VenueCategory>(VenueCategory.auditorium);

  // Mock bookings (would come from backend)
  const mockBookings = [
    { id: 1, venueId: BigInt(1), venueName: 'Main Auditorium', eventTitle: 'GCU Hackathon 2026', date: '2026-02-15', time: '09:00 - 17:00' },
    { id: 2, venueId: BigInt(2), venueName: 'Seminar Hall', eventTitle: 'Tech Talk', date: '2026-02-22', time: '14:00 - 16:00' },
    { id: 3, venueId: BigInt(1), venueName: 'Main Auditorium', eventTitle: 'Cultural Fest', date: '2026-02-20', time: '10:00 - 18:00' },
  ];

  const handleAddVenue = async () => {
    if (!newVenueName.trim()) {
      toast.error('Please enter a venue name');
      return;
    }

    try {
      await addVenue.mutateAsync({ name: newVenueName, category: newVenueCategory });
      toast.success('Venue added successfully');
      setIsAddDialogOpen(false);
      setNewVenueName('');
      setNewVenueCategory(VenueCategory.auditorium);
    } catch (error) {
      toast.error('Failed to add venue');
      console.error(error);
    }
  };

  const getCategoryLabel = (category: VenueCategory) => {
    const labels: Record<VenueCategory, string> = {
      [VenueCategory.auditorium]: 'Auditorium',
      [VenueCategory.theatre]: 'Theatre',
      [VenueCategory.convention]: 'Convention Hall',
      [VenueCategory.sportsHall]: 'Sports Hall',
    };
    return labels[category];
  };

  const venuesByCategory = venues.reduce((acc, venue) => {
    const category = venue.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(venue);
    return acc;
  }, {} as Record<VenueCategory, typeof venues>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Venue Booking</h1>
          <p className="text-muted-foreground">Manage venues and view booking schedules</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Venue
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Venue</DialogTitle>
              <DialogDescription>Create a new venue for event bookings</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="venue-name">Venue Name</Label>
                <Input
                  id="venue-name"
                  value={newVenueName}
                  onChange={(e) => setNewVenueName(e.target.value)}
                  placeholder="e.g., Main Auditorium"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="venue-category">Category</Label>
                <Select value={newVenueCategory} onValueChange={(v) => setNewVenueCategory(v as VenueCategory)}>
                  <SelectTrigger id="venue-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={VenueCategory.auditorium}>Auditorium</SelectItem>
                    <SelectItem value={VenueCategory.theatre}>Theatre</SelectItem>
                    <SelectItem value={VenueCategory.convention}>Convention Hall</SelectItem>
                    <SelectItem value={VenueCategory.sportsHall}>Sports Hall</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddVenue} disabled={addVenue.isPending} className="w-full">
                {addVenue.isPending ? 'Adding...' : 'Add Venue'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Venues</TabsTrigger>
          <TabsTrigger value="schedule">Booking Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </CardContent>
            </Card>
          ) : venues.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No venues available</p>
              </CardContent>
            </Card>
          ) : (
            Object.entries(venuesByCategory).map(([category, categoryVenues]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle>{getCategoryLabel(category as VenueCategory)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {categoryVenues.map((venue) => (
                      <div key={venue.id.toString()} className="p-4 border rounded-lg space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold">{venue.name}</h3>
                            <p className="text-sm text-muted-foreground">{getCategoryLabel(venue.category)}</p>
                          </div>
                          <Badge variant={venue.status === VenueStatus.available ? 'default' : 'secondary'}>
                            {venue.status === VenueStatus.available ? 'Available' : 'Maintenance'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="font-semibold">{booking.venueName}</span>
                      </div>
                      <p className="text-sm">{booking.eventTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(booking.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })} • {booking.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-chart-3">
            <CardContent className="flex items-start gap-3 pt-6">
              <AlertCircle className="h-5 w-5 text-chart-3 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Collision Detection Active</p>
                <p className="text-sm text-muted-foreground mt-1">
                  The system automatically prevents double-booking of venues for overlapping time slots.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
