import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layout and Route Protection
import ProviderLayout from './layout/ProviderLayout.jsx';
import ProtectedProviderRoute from './components/ProtectedProviderRoute.jsx';

// Page Components
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import DestinationManagement from './pages/Destinations/DestinationManagement.jsx';
import DestinationForm from './pages/Destinations/components/DestinationForm.jsx';
import CategoryManagement from './pages/Categories/CategoryManagement.jsx';
import LocationManagement from './pages/Locations/LocationManagement.jsx';
import TourManagement from './pages/Tours/TourManagement.jsx';
import ProviderTourForm from './pages/Tours/components/ProviderTourForm.jsx';
import PackageManagement from './pages/Packages/PackageManagement.jsx';
import PackageForm from './pages/Packages/components/PackageForm.jsx';
import TestimonialManagement from './pages/Testimonials/TestimonialManagement.jsx';

const ProviderRouter = () => {
  return (
    <Routes>
      {/* Provider Dashboard Layout */}
      <Route path="/" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <Navigate to="/provider/dashboard" replace />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      {/* Dashboard */}
      <Route path="/dashboard" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <Dashboard />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      {/* Destination Management */}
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

      {/* Category Management */}
      <Route path="/categories" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <CategoryManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      {/* Location Management */}
      <Route path="/locations" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <LocationManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      {/* Tour Management */}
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

      {/* Package Management */}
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

      {/* Testimonial Management */}
      <Route path="/testimonials" element={
        <ProtectedProviderRoute>
          <ProviderLayout>
            <TestimonialManagement />
          </ProviderLayout>
        </ProtectedProviderRoute>
      } />

      {/* Catch-all route */}
      <Route path="*" element={<Navigate to="/provider/dashboard" replace />} />
    </Routes>
  );
};

export default ProviderRouter;
