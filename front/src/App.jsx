import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import './styles/globals.css';
import { IndexPage } from './pages/IndexPage';
import SejourListPage from './pages/SejourListPage';
import SejourDetailPage from './pages/SejourDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLayout from './pages/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminVoyages from './pages/AdminVoyages';
import AdminReservations from './pages/AdminReservations';
import AdminClients from './pages/AdminClients';
import AdminSettings from './pages/AdminSettings';
import ClientLayout from './pages/ClientLayout';
import ClientDashboard from './pages/ClientDashboard';
import ProfilePage from './pages/ProfilePage';
import FavoritesPage from './pages/FavoritesPage';
import MyReservations from './pages/MyReservations';
import MyAvisPage from './pages/MyAvisPage';
import MainLayout from './pages/MainLayout';
import ChatBot from './components/ChatBot';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user || user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

function ConditionalChatBot() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  if (location.pathname.startsWith('/admin')) return null;
  if (!isAuthenticated) return null;
  return <ChatBot />;
}

const App = () => {
  return (
    <LanguageProvider>
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Public pages with shared Navbar + Footer */}
          <Route element={<MainLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<RequireAuth><IndexPage /></RequireAuth>} />
            <Route path="/sejours" element={<RequireAuth><SejourListPage /></RequireAuth>} />
            <Route path="/sejours/:id" element={<RequireAuth><SejourDetailPage /></RequireAuth>} />
          </Route>

          {/* Client space */}
          <Route path="/account" element={<RequireAuth><ClientLayout /></RequireAuth>}>
            <Route index element={<ClientDashboard />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="favoris" element={<FavoritesPage />} />
            <Route path="reservations" element={<MyReservations />} />
            <Route path="avis" element={<MyAvisPage />} />
          </Route>

          {/* Admin space */}
          <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<AdminDashboard />} />
            <Route path="voyages" element={<AdminVoyages />} />
            <Route path="reservations" element={<AdminReservations />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
        <ConditionalChatBot />
      </Router>
    </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
