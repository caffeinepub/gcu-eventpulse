import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Clock, Calendar, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function ApprovalsPage() {
  const [selectedApproval, setSelectedApproval] = useState<any>(null);
  const [comment, setComment] = useState('');

  // Mock approvals data (would come from backend)
  const mockApprovals = [
    {
      id: 'apr_001',
      eventTitle: 'Tech Symposium 2026',
      organizer: 'CS Department',
      requestedBudget: 75000,
      category: 'Tech',
      date: '2026-03-10',
      venue: 'Main Auditorium',
      status: 'Pending',
      submittedAt: '2026-02-08T10:30:00',
      description: 'A two-day technical symposium featuring workshops, competitions, and guest lectures.',
    },
    {
      id: 'apr_002',
      eventTitle: 'Annual Cultural Night',
      organizer: 'Cultural Committee',
      requestedBudget: 120000,
      category: 'Cultural',
      date: '2026-03-15',
      venue: 'Open Ground',
      status: 'Pending',
      submittedAt: '2026-02-09T14:20:00',
      description: 'Grand cultural event with performances, food stalls, and entertainment.',
    },
    {
      id: 'apr_003',
      eventTitle: 'Workshop on AI',
      organizer: 'Tech Club',
      requestedBudget: 8000,
      category: 'Tech',
      date: '2026-02-28',
      venue: 'Seminar Hall',
      status: 'Pending',
      submittedAt: '2026-02-09T16:45:00',
      description: 'Hands-on workshop on artificial intelligence and machine learning basics.',
    },
  ];

  const handleApprove = () => {
    toast.success(`Event "${selectedApproval?.eventTitle}" approved successfully`);
    setSelectedApproval(null);
    setComment('');
  };

  const handleReject = () => {
    if (!comment.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    toast.success(`Event "${selectedApproval?.eventTitle}" rejected`);
    setSelectedApproval(null);
    setComment('');
  };

  const pendingApprovals = mockApprovals.filter(a => a.status === 'Pending');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Approvals</h1>
        <p className="text-muted-foreground">Review and approve event proposals</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({pendingApprovals.length})
          </TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingApprovals.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No pending approvals</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingApprovals.map((approval) => (
                <Card key={approval.id} className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedApproval(approval)}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-xl">{approval.eventTitle}</CardTitle>
                        <p className="text-sm text-muted-foreground">by {approval.organizer}</p>
                      </div>
                      <Badge variant="secondary">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm">{approval.description}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span>₹{approval.requestedBudget.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(approval.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                      <div className="text-sm">
                        <Badge variant="outline">{approval.category}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {approval.venue}
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" onClick={(e) => { e.stopPropagation(); setSelectedApproval(approval); }}>
                        Review
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">No approval history yet</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedApproval} onOpenChange={() => setSelectedApproval(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedApproval?.eventTitle}</DialogTitle>
            <DialogDescription>Review event details and make a decision</DialogDescription>
          </DialogHeader>
          {selectedApproval && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Organizer</Label>
                  <p className="font-medium">{selectedApproval.organizer}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Category</Label>
                  <p className="font-medium">{selectedApproval.category}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Date</Label>
                  <p className="font-medium">
                    {new Date(selectedApproval.date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Venue</Label>
                  <p className="font-medium">{selectedApproval.venue}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Requested Budget</Label>
                  <p className="font-medium text-lg">₹{selectedApproval.requestedBudget.toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Submitted</Label>
                  <p className="font-medium">
                    {new Date(selectedApproval.submittedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p className="mt-1">{selectedApproval.description}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment">Comments (optional for approval, required for rejection)</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add your comments here..."
                  rows={3}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setSelectedApproval(null)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleReject}>
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button onClick={handleApprove}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
