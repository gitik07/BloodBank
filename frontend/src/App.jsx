import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './components/Login';
import Register from './components/Register';

// Admin
import AdminDashboard from './portals/AdminPortal/pages/Dashboard';
import AdminInventory from './portals/AdminPortal/pages/Inventory';
import Staff from './portals/AdminPortal/pages/Staff';
import Hospitals from './portals/AdminPortal/pages/Hospitals';
import { AdminDonors, AdminDonations, AdminRequests } from './portals/AdminPortal/pages/AdminData';

// Staff
import { StaffDashboard, StaffDonors, StaffDonations, StaffRequests, StaffInventory } from './portals/StaffPortal/pages/StaffPages';

// Hospital
import { HospitalDashboard, NewRequest, HospitalRequests, HospitalNotifications, HospitalProfile } from './portals/HospitalPortal/pages/HospitalPages';

// Donor
import { DonorDashboard, DonorDonations, DonorProfile } from './portals/DonorPortal/pages/DonorPages';

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const redirects = { admin: '/admin', staff: '/staff', hospital: '/hospital', donor: '/donor' };
  return <Navigate to={redirects[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register/:type" element={<Register />} />

          {/* Admin */}
          <Route path="/admin"            element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/staff"      element={<PrivateRoute roles={['admin']}><Staff /></PrivateRoute>} />
          <Route path="/admin/hospitals"  element={<PrivateRoute roles={['admin']}><Hospitals /></PrivateRoute>} />
          <Route path="/admin/donors"     element={<PrivateRoute roles={['admin']}><AdminDonors /></PrivateRoute>} />
          <Route path="/admin/donations"  element={<PrivateRoute roles={['admin']}><AdminDonations /></PrivateRoute>} />
          <Route path="/admin/requests"   element={<PrivateRoute roles={['admin']}><AdminRequests /></PrivateRoute>} />
          <Route path="/admin/inventory"  element={<PrivateRoute roles={['admin']}><AdminInventory /></PrivateRoute>} />

          {/* Staff */}
          <Route path="/staff"            element={<PrivateRoute roles={['staff','admin']}><StaffDashboard /></PrivateRoute>} />
          <Route path="/staff/donors"     element={<PrivateRoute roles={['staff','admin']}><StaffDonors /></PrivateRoute>} />
          <Route path="/staff/donations"  element={<PrivateRoute roles={['staff','admin']}><StaffDonations /></PrivateRoute>} />
          <Route path="/staff/requests"   element={<PrivateRoute roles={['staff','admin']}><StaffRequests /></PrivateRoute>} />
          <Route path="/staff/inventory"  element={<PrivateRoute roles={['staff','admin']}><StaffInventory /></PrivateRoute>} />

          {/* Hospital */}
          <Route path="/hospital"               element={<PrivateRoute roles={['hospital']}><HospitalDashboard /></PrivateRoute>} />
          <Route path="/hospital/new-request"   element={<PrivateRoute roles={['hospital']}><NewRequest /></PrivateRoute>} />
          <Route path="/hospital/requests"      element={<PrivateRoute roles={['hospital']}><HospitalRequests /></PrivateRoute>} />
          <Route path="/hospital/notifications" element={<PrivateRoute roles={['hospital']}><HospitalNotifications /></PrivateRoute>} />
          <Route path="/hospital/profile"       element={<PrivateRoute roles={['hospital']}><HospitalProfile /></PrivateRoute>} />

          {/* Donor */}
          <Route path="/donor"           element={<PrivateRoute roles={['donor']}><DonorDashboard /></PrivateRoute>} />
          <Route path="/donor/donations" element={<PrivateRoute roles={['donor']}><DonorDonations /></PrivateRoute>} />
          <Route path="/donor/profile"   element={<PrivateRoute roles={['donor']}><DonorProfile /></PrivateRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
