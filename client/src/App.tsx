import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthPage } from "./pages/auth-page";
import { DashboardPage } from "./pages/dashboard-page";
import { EventEditorPage } from "./pages/event-editor-page";
import { EventsPage } from "./pages/events-page";
import { HomePage } from "./pages/home-page";
import { PlaceholderPage } from "./pages/placeholder-page";
import { EventPageBuilder } from "./features/event-page/event-page-builder";
import { FormBuilder } from "./features/registration-form/form-builder";
import { TicketsPage } from "./pages/tickets-page";
import { PublicEventPage } from "./pages/public-event-page";
import { ParticipantsPage } from "./pages/participants-page";
import { AuthGuard } from "./components/auth-guard";
import { CompleteProfilePage } from "./pages/complete-profile-page";
import { AccountSettingsPage } from "./pages/account-settings-page";
import { HelpCenterPage } from "./pages/help-center-page";
import { AdminAuthGuard } from "./components/admin-auth-guard";
import { AdminDashboardPage } from "./pages/admin-dashboard-page";
import { AdminLoginPage } from "./pages/admin-login-page";
import { EmailVerificationPage } from "./pages/email-verification-page";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/verify-email" element={<EmailVerificationPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminAuthGuard>
              <AdminDashboardPage />
            </AdminAuthGuard>
          }
        />
        <Route path="/event/:slug" element={<PublicEventPage />} />
        <Route
          path="/complete-profile"
          element={
            <AuthGuard>
              <CompleteProfilePage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard"
          element={
            <AuthGuard>
              <DashboardPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/events"
          element={
            <AuthGuard>
              <EventsPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/events/new"
          element={
            <AuthGuard>
              <EventEditorPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/events/:eventId/edit"
          element={
            <AuthGuard>
              <EventEditorPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/events/:eventId/page"
          element={
            <AuthGuard>
              <EventPageBuilder />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/events/:eventId/form"
          element={
            <AuthGuard>
              <FormBuilder />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/events/:eventId/tickets"
          element={
            <AuthGuard>
              <TicketsPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/events/:eventId/participants"
          element={
            <AuthGuard>
              <ParticipantsPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/participants"
          element={
            <AuthGuard>
              <PlaceholderPage title="Participants" />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/insights"
          element={
            <AuthGuard>
              <PlaceholderPage title="Insights" />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/settings"
          element={
            <AuthGuard>
              <AccountSettingsPage />
            </AuthGuard>
          }
        />
        <Route
          path="/dashboard/help"
          element={
            <AuthGuard>
              <HelpCenterPage />
            </AuthGuard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
