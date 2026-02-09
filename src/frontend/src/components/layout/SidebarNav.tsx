import { Link, useRouterState } from '@tanstack/react-router';
import {
  LayoutDashboard,
  Calendar,
  MapPin,
  CheckSquare,
  BarChart3,
  Settings,
  CalendarDays,
  Users,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuBadge,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Badge } from '@/components/ui/badge';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import AppBrand from '../assets/AppBrand';
import { AppRole } from '../../backend';

export default function SidebarNav() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const { data: userProfile } = useGetCallerUserProfile();

  const isActive = (path: string) => currentPath === path;

  const canAccessApprovals = userProfile?.appRole === AppRole.approver || userProfile?.appRole === AppRole.superAdmin;
  const canAccessReports = userProfile?.appRole === AppRole.superAdmin;
  const canAccessAdmin = userProfile?.appRole === AppRole.superAdmin;
  const canManageEvents = userProfile?.appRole === AppRole.eventManager || userProfile?.appRole === AppRole.superAdmin;

  // Mock pending approvals count (would come from backend)
  const pendingApprovalsCount = canAccessApprovals ? 3 : 0;

  const dashboardItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { path: '/my-events', label: 'My Events', icon: CalendarDays, show: canManageEvents },
    { path: '/calendar', label: 'Calendar', icon: Calendar, show: true },
    { path: '/venue-booking', label: 'Venue Booking', icon: MapPin, show: canManageEvents },
    { 
      path: '/approvals', 
      label: 'Approvals', 
      icon: CheckSquare, 
      show: canAccessApprovals,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
    },
    { path: '/reports', label: 'Reports', icon: BarChart3, show: canAccessReports },
  ];

  const systemItems = [
    { path: '/admin/users', label: 'User Management', icon: Users, show: canAccessAdmin },
    { path: '/settings', label: 'Settings', icon: Settings, show: true },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <Link to="/" className="flex items-center gap-2">
          <AppBrand size="sm" />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {dashboardItems.filter(item => item.show).map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={isActive(item.path)}>
                    <Link to={item.path}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <SidebarMenuBadge>
                          <Badge variant="destructive" className="h-5 min-w-5 px-1 text-xs">
                            {item.badge}
                          </Badge>
                        </SidebarMenuBadge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemItems.filter(item => item.show).map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={isActive(item.path)}>
                    <Link to={item.path}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <p className="text-xs text-muted-foreground text-center">
          © 2026 Built with ❤️ using{' '}
          <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="hover:underline">
            caffeine.ai
          </a>
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
