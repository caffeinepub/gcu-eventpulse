import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import AppShell from './components/layout/AppShell';
import LoginPage from './pages/auth/LoginPage';
import ProfileSetupDialog from './components/auth/ProfileSetupDialog';
import OverviewPage from './pages/dashboard/OverviewPage';
import MyEventsPage from './pages/dashboard/MyEventsPage';
import CalendarPage from './pages/dashboard/CalendarPage';
import VenueBookingPage from './pages/dashboard/VenueBookingPage';
import ApprovalsPage from './pages/dashboard/ApprovalsPage';
import ReportsPage from './pages/dashboard/ReportsPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import UserAdminPage from './pages/admin/UserAdminPage';

function RootComponent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  if (isInitializing || (identity && profileLoading)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return <LoginPage />;
  }

  const showProfileSetup = !!identity && !profileLoading && isFetched && userProfile === null;

  return (
    <>
      <ProfileSetupDialog open={showProfileSetup} />
      {!showProfileSetup && <Outlet />}
    </>
  );
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});

const overviewRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/',
  component: OverviewPage,
});

const myEventsRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/my-events',
  component: MyEventsPage,
});

const calendarRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/calendar',
  component: CalendarPage,
});

const venueBookingRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/venue-booking',
  component: VenueBookingPage,
});

const approvalsRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/approvals',
  component: ApprovalsPage,
});

const reportsRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/reports',
  component: ReportsPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/settings',
  component: SettingsPage,
});

const userAdminRoute = createRoute({
  getParentRoute: () => dashboardRoute,
  path: '/admin/users',
  component: UserAdminPage,
});

const routeTree = rootRoute.addChildren([
  dashboardRoute.addChildren([
    overviewRoute,
    myEventsRoute,
    calendarRoute,
    venueBookingRoute,
    approvalsRoute,
    reportsRoute,
    settingsRoute,
    userAdminRoute,
  ]),
]);

const router = createRouter({ routeTree });

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
