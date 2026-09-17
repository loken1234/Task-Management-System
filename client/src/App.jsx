import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import useAuthStore from './store/authStore';
import useNotificationStore from './store/notificationStore';
import socket from './socket';

import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import ProjectBoard from './pages/ProjectBoard';
import ProfilePage from './pages/ProfilePage';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children }) => {
  const { user, initialized } = useAuthStore();
  if (!initialized) return (
    <div className="flex-center" style={{ height: '100vh' }}>
      <div className="spinner spinner-lg" />
    </div>
  );
  return user ? children : <Navigate to="/" />;
};

export default function App() {
  const { fetchMe, user } = useAuthStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => { fetchMe(); }, []);

  useEffect(() => {
    if (!user) return;
    socket.on('notification', (notif) => {
      addNotification(notif);
    });
    return () => socket.off('notification');
  }, [user]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1c1c27',
            color: '#eeeef5',
            border: '1px solid #2a2a3d',
            borderRadius: '10px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#eeeef5' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#eeeef5' } },
        }}
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Navbar /><Dashboard /></ProtectedRoute>}
        />
        <Route
          path="/projects/:id"
          element={<ProtectedRoute><Navbar /><ProjectBoard /></ProtectedRoute>}
        />
        <Route
          path="/profile"
          element={<ProtectedRoute><Navbar /><ProfilePage /></ProtectedRoute>}
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
