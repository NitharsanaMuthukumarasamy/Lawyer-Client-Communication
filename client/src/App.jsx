import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import BrowseLawyersPage from './pages/public/BrowseLawyersPage';
import LoginPage from './pages/public/LoginPage';
import ClientRegisterPage from './pages/public/ClientRegisterPage';
import LawyerRegisterPage from './pages/public/LawyerRegisterPage';
import ContactPage from './pages/public/ContactPage';
import PrivacyPage from './pages/public/PrivacyPage';
import TermsPage from './pages/public/TermsPage';
import NotFoundPage from './pages/public/NotFoundPage';

// Client Pages
import ClientDashboard from './pages/client/ClientDashboard';
import SubmitComplaintPage from './pages/client/SubmitComplaintPage';
import MyComplaintsPage from './pages/client/MyComplaintsPage';
import ComplaintDetailsPage from './pages/client/ComplaintDetailsPage';
import LawyerCompareSelectPage from './pages/client/LawyerCompareSelectPage';
import ClientAppointmentsPage from './pages/client/ClientAppointmentsPage';
import AIChatbotPage from './pages/client/AIChatbotPage';
import ClientNotificationsPage from './pages/client/ClientNotificationsPage';
import ClientProfilePage from './pages/client/ClientProfilePage';

// Lawyer Pages
import LawyerDashboard from './pages/lawyer/LawyerDashboard';
import IncomingComplaintsPage from './pages/lawyer/IncomingComplaintsPage';
import AcceptedCasesPage from './pages/lawyer/AcceptedCasesPage';
import AvailabilityManagerPage from './pages/lawyer/AvailabilityManagerPage';
import LawyerAppointmentsPage from './pages/lawyer/LawyerAppointmentsPage';
import LawyerProfilePage from './pages/lawyer/LawyerProfilePage';
import LawyerNotificationsPage from './pages/lawyer/LawyerNotificationsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import LawyerVerificationPage from './pages/admin/LawyerVerificationPage';
import ComplaintsManagerPage from './pages/admin/ComplaintsManagerPage';
import AppointmentsManagerPage from './pages/admin/AppointmentsManagerPage';
import UsersManagerPage from './pages/admin/UsersManagerPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <NotificationProvider>
            <Routes>
              {/* Public Website Routes */}
              <Route path="/" element={<PublicLayout />}>
                <Route index element={<HomePage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="how-it-works" element={<HowItWorksPage />} />
                <Route path="lawyers" element={<BrowseLawyersPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register/client" element={<ClientRegisterPage />} />
                <Route path="register/lawyer" element={<LawyerRegisterPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="privacy" element={<PrivacyPage />} />
                <Route path="terms" element={<TermsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Client Dashboard Routes */}
              <Route
                path="/client"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/client/dashboard" replace />} />
                <Route path="dashboard" element={<ClientDashboard />} />
                <Route path="complaints/new" element={<SubmitComplaintPage />} />
                <Route path="complaints" element={<MyComplaintsPage />} />
                <Route path="complaints/:id" element={<ComplaintDetailsPage />} />
                <Route path="complaints/:id/lawyers" element={<LawyerCompareSelectPage />} />
                <Route path="appointments" element={<ClientAppointmentsPage />} />
                <Route path="ai-assistant" element={<AIChatbotPage />} />
                <Route path="notifications" element={<ClientNotificationsPage />} />
                <Route path="profile" element={<ClientProfilePage />} />
              </Route>

              {/* Lawyer Dashboard Routes */}
              <Route
                path="/lawyer"
                element={
                  <ProtectedRoute allowedRoles={['lawyer']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/lawyer/dashboard" replace />} />
                <Route path="dashboard" element={<LawyerDashboard />} />
                <Route path="incoming" element={<IncomingComplaintsPage />} />
                <Route path="cases" element={<AcceptedCasesPage />} />
                <Route path="availability" element={<AvailabilityManagerPage />} />
                <Route path="appointments" element={<LawyerAppointmentsPage />} />
                <Route path="profile" element={<LawyerProfilePage />} />
                <Route path="notifications" element={<LawyerNotificationsPage />} />
              </Route>

              {/* Administrator Dashboard Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="lawyers" element={<LawyerVerificationPage />} />
                <Route path="complaints" element={<ComplaintsManagerPage />} />
                <Route path="appointments" element={<AppointmentsManagerPage />} />
                <Route path="users" element={<UsersManagerPage />} />
                <Route path="audit-logs" element={<AuditLogsPage />} />
              </Route>
            </Routes>
          </NotificationProvider>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
