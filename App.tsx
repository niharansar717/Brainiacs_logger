import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import Layout from './components/Layout';
import { UserRole } from './types';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect based on role if trying to access unauthorized area
    return <Navigate to={user.role === UserRole.ADMIN ? "/admin" : "/dashboard"} />;
  }

  return <Layout>{children}</Layout>;
};

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={
        isAuthenticated 
          ? <Navigate to={user?.role === UserRole.ADMIN ? "/admin" : "/dashboard"} /> 
          : <SignIn />
      } />
      <Route path="/signup" element={<SignUp />} />
      
      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/members" element={
        <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
          <AdminDashboard view="members" />
        </ProtectedRoute>
      } />
       <Route path="/admin/tasks" element={
        <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
          <AdminDashboard view="tasks" />
        </ProtectedRoute>
      } />

      {/* User Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={[UserRole.MEMBER]}>
          <UserDashboard />
        </ProtectedRoute>
      } />
      <Route path="/tasks" element={
        <ProtectedRoute allowedRoles={[UserRole.MEMBER]}>
          <UserDashboard view="tasks" />
        </ProtectedRoute>
      } />
       <Route path="/team" element={
        <ProtectedRoute allowedRoles={[UserRole.MEMBER]}>
          <UserDashboard view="team" />
        </ProtectedRoute>
      } />
       <Route path="/announcements" element={
        <ProtectedRoute>
          <div className="text-center py-20 text-gray-500 italic">Global Announcements Feed (Integrated in Dashboard)</div>
        </ProtectedRoute>
      } />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <DataProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </DataProvider>
    </HashRouter>
  );
};

export default App;