// AdminRouter maps every admin URL to its page and guards each route with the admin role check.

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import AdminLayout from './layout/AdminLayout.jsx';
import ProtectedAdminRoute from './components/ProtectedAdminRoute.jsx';
import DestinationForm from './pages/Destinations/components/DestinationForm.jsx';

import Dashboard from './pages/Dashboard/Dashboard.jsx';
import AnalyticsDashboard from './pages/Analytics/AnalyticsDashboard.jsx';
import UserManagement from './pages/Users/UserManagement.jsx';
import TourManagement from './pages/Tours/TourManagement.jsx';
import AdminTourForm from './pages/Tours/components/AdminTourForm.jsx';
import LocationManagement from './pages/Locations/LocationManagement.jsx';
import CategoryManagement from './pages/Categories/CategoryManagement.jsx';
import DestinationManagement from './pages/Destinations/DestinationManagement.jsx';
import TourProviderManagement from './pages/TourProviders/TourProviderManagement.jsx';
import TourProviderForm from './pages/TourProviders/components/TourProviderForm.jsx';
import ProviderTours from './pages/TourProviders/components/ProviderTours.jsx';
import CulturalHeritageList from './pages/CulturalHeritage/CulturalHeritageList.jsx';
import CulturalHeritageForm from './pages/CulturalHeritage/components/CulturalHeritageForm.jsx';
import PackageManagement from './pages/Packages/PackageManagement.jsx';
import PackageForm from './pages/Packages/components/PackageForm.jsx';
import TestimonialManagement from './pages/Testimonials/TestimonialManagement.jsx';
import BookingHistory from './pages/Bookings/BookingHistory.jsx';
import MyPackages from './pages/MyPackages/MyPackages.jsx';

// Renders a friendly stand in block for routes that are not implemented yet.
const PlaceholderPage = ({ title, description }) => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="text-center">
      <h1 className="text-2xl font-bold text-neutral-900 mb-4">{title}</h1>
      <p className="text-neutral-600 mb-6">{description}</p>
      <div className="inline-flex items-center px-4 py-2 bg-primary-100 text-primary-800 rounded-lg">
        <span className="mr-2">🚧</span>
        Coming Soon
      </div>
    </div>
  </div>
);

// Placeholder page shown for the create or edit tour form route.
const TourForm = () => (
  <PlaceholderPage
    title="Add/Edit Tour"
    description="Create or edit tour packages with detailed information and pricing"
  />
);

// Placeholder page shown for the analytics section.
const Analytics = () => (
  <PlaceholderPage
    title="Analytics Dashboard"
    description="Platform performance metrics, user statistics, and business intelligence"
  />
);

// Placeholder page shown for the settings section.
const Settings = () => (
  <PlaceholderPage
    title="Admin Settings"
    description="System configuration, email templates, and administrative preferences"
  />
);

// Placeholder page shown for the booking management section.
const BookingManagement = () => (
  <PlaceholderPage
    title="Booking Management"
    description="View and manage tour bookings, payments, and customer inquiries"
  />
);

// Registers every admin route and wraps each page with the auth guard and the layout.
const AdminRouter = () => {
  return (
    <Routes>
      <Route path="/" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <Navigate to="/admin/dashboard" replace />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/dashboard" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <Dashboard />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/destinations" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <DestinationManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/destinations/create" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <DestinationForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/destinations/:id/edit" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <DestinationForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/categories" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <CategoryManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/locations" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <LocationManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/tours" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <TourManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/tours/create" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <AdminTourForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/tours/:id/edit" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <AdminTourForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/packages" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <PackageManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/packages/create" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <PackageForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/packages/:id/edit" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <PackageForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/users" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <UserManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/analytics" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <AnalyticsDashboard />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/bookings" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <BookingManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/bookings/history" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <BookingHistory />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/settings" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <Settings />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/settings/*" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <Settings />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/tour-providers" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <TourProviderManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/tour-providers/create" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <TourProviderForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/tour-providers/:id/edit" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <TourProviderForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/tour-providers/:id/tours" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <ProviderTours />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/provider/my-packages" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <MyPackages />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/cultural-heritage" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <CulturalHeritageList />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/cultural-heritage/create" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <CulturalHeritageForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/cultural-heritage/:id/edit" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <CulturalHeritageForm />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="/testimonials" element={
        <ProtectedAdminRoute requiredRole="admin">
          <AdminLayout>
            <TestimonialManagement />
          </AdminLayout>
        </ProtectedAdminRoute>
      } />

      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
};

export default AdminRouter;
