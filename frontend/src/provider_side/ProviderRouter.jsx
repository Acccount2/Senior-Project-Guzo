// Route table for the provider portal. Every provider page is wrapped by the
// route guard and the shared layout so only authenticated providers and admins
// can reach the screens. Unknown paths fall back to the dashboard.

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Shared layout and route protection
import ProviderLayout from './layout/ProviderLayout.jsx';
import ProtectedProviderRoute from './components/ProtectedProviderRoute.jsx';

// Page components
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import AnalyticsDashboard from './pages/Analytics/AnalyticsDashboard.jsx';
import DestinationManagement from './pages/Destinations/DestinationManagement.jsx';
import DestinationForm from './pages/Destinations/components/DestinationForm.jsx';
import CategoryManagement from './pages/Categories/CategoryManagement.jsx';
import LocationManagement from './pages/Locations/LocationManagement.jsx';
import TourManagement from './pages/Tours/TourManagement.jsx';
import ProviderTourForm from './pages/Tours/components/ProviderTourForm.jsx';
import PackageManagement from './pages/Packages/PackageManagement.jsx';
import PackageForm from './pages/Packages/components/PackageForm.jsx';
import BookingManagement from './pages/Bookings/BookingManagement.jsx';

// Declares every provider URL path and maps it to its page component.
const ProviderRouter = () => {
  return (
    <Routes>
      <Route path="/" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <Navigate to="/provider/dashboard" replace />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/dashboard" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <Dashboard />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/analytics" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <AnalyticsDashboard />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/destinations" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <DestinationManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/destinations/create" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <DestinationForm />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/destinations/:id/edit" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <DestinationForm />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/categories" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <CategoryManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/locations" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <LocationManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/tours" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <TourManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/tours/create" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <ProviderTourForm />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/tours/:id/edit" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <ProviderTourForm />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/packages" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <PackageManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/packages/create" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <PackageForm />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/packages/:id/edit" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <PackageForm />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="/bookings" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <BookingManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      <Route path="*" element={<Navigate to="/provider/dashboard" replace />} />
    </Routes>
  );
};

export default ProviderRouter;
