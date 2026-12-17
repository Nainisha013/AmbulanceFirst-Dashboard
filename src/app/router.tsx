import React from 'react';
import { createBrowserRouter, Navigate, useParams } from 'react-router-dom';
import { CustomerCareLayout } from '../components/layout/CustomerCareLayout';
import { RequireAuth } from './auth/RequireAuth';

// Core operations pages
import { RequestsPage } from '../features/customer-care/pages/RequestsPage';
import { IntakeQueuePage } from '../features/customer-care/pages/IntakeQueuePage';
import { ContactPendingPage } from '../features/customer-care/pages/ContactPendingPage';
import { VerificationPendingPage } from '../features/customer-care/pages/VerificationPendingPage';
import { VerifiedBookingsPage } from '../features/customer-care/pages/VerifiedBookingsPage';
import { ReportsPage } from '../features/customer-care/pages/ReportsPage';
import { DashboardPage } from '../features/customer-care/pages/DashboardPage';
import { AffectedBookingsPage } from '../features/customer-care/pages/AffectedBookingsPage';
import { ActiveTripsPage } from '../features/customer-care/pages/ActiveTripsPage';
import { ResolvedBookingsPage } from '../features/customer-care/pages/ResolvedBookingsPage';
import { NotificationsPage } from '../features/customer-care/pages/NotificationsPage';
import { BookingDetailsPage } from '../features/customer-care/pages/BookingDetailsPage';
import { VerificationPage } from '../features/customer-care/pages/VerificationPage';
import { QuoteBuilderPage } from '../features/customer-care/pages/QuoteBuilderPage';
import { ProfilePage } from '../features/customer-care/pages/ProfilePage';
import { SignInPage } from '../features/customer-care/pages/SignInPage';
import { AccessDeniedPage } from '../features/customer-care/pages/AccessDeniedPage';
import { NotFoundPage } from '../features/customer-care/pages/NotFoundPage';

// Specialized Operations Module surfaces (OPS-S01 to OPS-S52)
import { TelephoneIntakePage } from '../features/customer-care/pages/TelephoneIntakePage';
import { DraftsPage } from '../features/customer-care/pages/DraftsPage';
import { ReadyForQuotePage } from '../features/customer-care/pages/ReadyForQuotePage';
import { ReviewChecklistPage } from '../features/customer-care/pages/ReviewChecklistPage';
import { QuoteQueuesPage } from '../features/customer-care/pages/QuoteQueuesPage';
import { AllocationPage } from '../features/customer-care/pages/AllocationPage';
import { AllocationWorkspacePage } from '../features/customer-care/pages/AllocationWorkspacePage';
import { OperationalReadinessPage } from '../features/customer-care/pages/OperationalReadinessPage';
import { TelemetryPage } from '../features/customer-care/pages/TelemetryPage';
import { CareRequestsPage } from '../features/customer-care/pages/CareRequestsPage';
import { CareBookingDetailsPage } from '../features/customer-care/pages/CareBookingDetailsPage';
import { ExceptionsPage } from '../features/customer-care/pages/ExceptionsPage';
import { HelpPage } from '../features/customer-care/pages/HelpPage';
import { ThemePreviewPage } from '../features/customer-care/pages/ThemePreviewPage';
import AdminPublicRoutes from '../admin/AdminPublicRoutes';
import { useAuth } from './auth/AuthContext';

const AdminDashboard = React.lazy(() => import('../admin/App'));

// Shared routes for operations workspace
const opsChildren = [
  { index: true, element: <Navigate to="dashboard" replace /> },
  { path: 'dashboard', element: <DashboardPage /> },
  { path: 'affected-bookings', element: <AffectedBookingsPage /> },
  { path: 'affected-bookings/:caseId', element: <AffectedBookingsPage /> },
  { path: 'live-chat', element: <Navigate to="/ops/dashboard" replace /> },
  { path: 'requests', element: <RequestsPage /> },
  { path: 'reports', element: <ReportsPage /> },
  { path: 'intake', element: <IntakeQueuePage /> },
  { path: 'contact-pending', element: <ContactPendingPage /> },
  { path: 'verification-pending', element: <VerificationPendingPage /> },
  { path: 'verified', element: <VerifiedBookingsPage /> },

  // Specialized Intake & Verification
  { path: 'telephone-intake', element: <TelephoneIntakePage /> },
  { path: 'drafts', element: <DraftsPage /> },

  // Quotation Management
  { path: 'ready-for-quote', element: <ReadyForQuotePage /> },
  { path: 'quotes/preparing', element: <QuoteQueuesPage /> },
  { path: 'quotes/awaiting-customer', element: <QuoteQueuesPage /> },
  { path: 'quotes/accepted', element: <QuoteQueuesPage /> },
  { path: 'quotes/closed', element: <QuoteQueuesPage /> },
  { path: 'price-list', element: <Navigate to="/integration" replace /> },

  // Fleet Allocation & Active Trips (Operations owns allocation)
  { path: 'allocation', element: <AllocationPage /> },
  { path: 'active-trips', element: <ActiveTripsPage /> },

  // Home Care & Rehab (View Only for Customer Care)
  { path: 'care', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'care/bookings', element: <CareRequestsPage /> },
  { path: 'care/bookings/:bookingId', element: <CareBookingDetailsPage /> },
  { path: 'care/scheduled', element: <Navigate to="/ops/care/bookings" replace /> },

  // Redirect old care URLs to /ops/care/bookings so no link breaks
  { path: 'care/requests', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'care/intake-routing', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'care/offers', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'care/exceptions', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'care/settlements', element: <Navigate to="/ops/care/bookings" replace /> },

  // Operations Control & Resolution
  { path: 'exceptions', element: <ExceptionsPage /> },
  { path: 'resolved', element: <ResolvedBookingsPage /> },
  { path: 'notifications', element: <NotificationsPage /> },
  { path: 'profile', element: <ProfilePage /> },
  { path: 'help', element: <HelpPage /> },
  ...(import.meta.env.DEV
    ? [{ path: 'dev/theme-preview', element: <ThemePreviewPage /> }]
    : []),

  // Scoped Booking Surfaces
  { path: 'bookings', element: <RequestsPage /> },
  { path: 'bookings/:bookingId', element: <BookingDetailsPage /> },
  { path: 'bookings/:bookingId/verify', element: <VerificationPage /> },
  { path: 'bookings/:bookingId/review', element: <ReviewChecklistPage /> },
  { path: 'bookings/:bookingId/quote/new', element: <QuoteBuilderPage /> },
  { path: 'bookings/:bookingId/allocation', element: <AllocationWorkspacePage /> },
  { path: 'bookings/:bookingId/readiness', element: <OperationalReadinessPage /> },
  { path: 'bookings/:bookingId/telemetry', element: <TelemetryPage /> },
  { path: 'bookings/:bookingId/care/intake-routing', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'bookings/:bookingId/care/provider', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'bookings/:bookingId/care/fee', element: <Navigate to="/ops/care/bookings" replace /> },
  { path: 'quotes/:quoteId', element: <QuoteBuilderPage /> },
];

function LegacyQuoteRedirect() {
  const { bookingId } = useParams();
  return <Navigate to={`/ops/bookings/${bookingId}/quote/new`} replace />;
}

function RoleHomeRedirect() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/staff/sign-in" replace />;
  }

  if (user.role === 'UNASSIGNED') {
    return <Navigate to="/staff/access-denied" replace />;
  }

  return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/ops/dashboard'} replace />;
}

export const router = createBrowserRouter([
  // Legacy integration simulator removed: all Operations screens use the primary workspace.
  { path: '/integration', element: <Navigate to="/ops/dashboard" replace /> },
  {
    path: '/',
    element: <RoleHomeRedirect />,
  },
  {
    path: '/staff/sign-in',
    element: <SignInPage />,
  },
  {
    path: '/staff/access-denied',
    element: <AccessDeniedPage />,
  },
  {
    path: '/admin/*',
    element: (
      <RequireAuth allowedRoles={['ADMIN']}>
        <React.Suspense
          fallback={<div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading Admin dashboard…</div>}
        >
          <AdminDashboard />
        </React.Suspense>
      </RequireAuth>
    ),
  },
  { path: '/verify/*', element: <AdminPublicRoutes /> },
  { path: '/crew/*', element: <AdminPublicRoutes /> },

  // Canonical /ops route tree from specification sitemap
  {
    path: '/ops',
    element: (
      <RequireAuth allowedRoles={['OPERATOR', 'SUPERVISOR']}>
        <CustomerCareLayout />
      </RequireAuth>
    ),
    children: opsChildren,
  },

  // Backwards-compatible /staff/customer-care route tree
  {
    path: '/staff/customer-care',
    element: (
      <RequireAuth allowedRoles={['OPERATOR', 'SUPERVISOR']}>
        <CustomerCareLayout />
      </RequireAuth>
    ),
    children: opsChildren,
  },

  // Convenience direct aliases
  {
    path: '/bookings/:bookingId/quote/new',
    element: <LegacyQuoteRedirect />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
