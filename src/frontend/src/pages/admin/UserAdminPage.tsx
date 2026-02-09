import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useGetAllUsers, useAssignAppRole } from '../../hooks/useQueries';
import { Search, Users, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { AppRole } from '../../backend';

export default function UserAdminPage() {
  const { data: users = [], isLoading } = useGetAllUsers();
  const assignRole = useAssignAppRole();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<{ principal: string; name: string; currentRole: AppRole } | null>(null);
  const [newRole, setNewRole] = useState<AppRole>(AppRole.attendee);

  const filteredUsers = users.filter(([principal, profile]) =>
    profile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    principal.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAssignRole = async () => {
    if (!selectedUser) return;

    try {
      await assignRole.mutateAsync({
        userPrincipal: selectedUser.principal,
        role: newRole,
      });
      toast.success(`Role updated to ${newRole} for ${selectedUser.name}`);
      setSelectedUser(null);
    } catch (error) {
      toast.error('Failed to assign role');
      console.error(error);
    }
  };

  const getRoleBadgeVariant = (role: AppRole) => {
    switch (role) {
      case AppRole.superAdmin: return 'destructive';
      case AppRole.eventManager: return 'default';
      case AppRole.approver: return 'secondary';
      default: return 'outline';
    }
  };

  const getRoleLabel = (role: AppRole) => {
    return role.replace(/([A-Z])/g, ' $1').trim();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground">Manage user roles and permissions</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              All Users ({users.length})
            </CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No users found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredUsers.map(([principal, profile]) => (
                <div
                  key={principal}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{profile.name || 'Unnamed User'}</p>
                        <p className="text-sm text-muted-foreground truncate">{principal}</p>
                        {profile.usn && (
                          <p className="text-xs text-muted-foreground">USN: {profile.usn}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={getRoleBadgeVariant(profile.appRole)}>
                      {getRoleLabel(profile.appRole)}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedUser({
                          principal,
                          name: profile.name,
                          currentRole: profile.appRole,
                        });
                        setNewRole(profile.appRole);
                      }}
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Change Role
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
            <DialogDescription>
              Change the role for {selectedUser?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Current Role</Label>
              <p className="text-sm font-medium">
                {selectedUser && getRoleLabel(selectedUser.currentRole)}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-role">New Role</Label>
              <Select value={newRole} onValueChange={(v) => setNewRole(v as AppRole)}>
                <SelectTrigger id="new-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AppRole.attendee}>Attendee</SelectItem>
                  <SelectItem value={AppRole.eventManager}>Event Manager</SelectItem>
                  <SelectItem value={AppRole.approver}>Approver</SelectItem>
                  <SelectItem value={AppRole.superAdmin}>Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setSelectedUser(null)}>
                Cancel
              </Button>
              <Button onClick={handleAssignRole} disabled={assignRole.isPending}>
                {assignRole.isPending ? 'Assigning...' : 'Assign Role'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
