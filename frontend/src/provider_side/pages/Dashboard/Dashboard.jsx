// Provider dashboard page. It loads the provider profile and the resource counts
// and shows them as a grid of statistic cards.

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import StatCard from '../../components/ui/StatCard';
import {
  MapPinIcon,
  RouteIcon,
  LayersIcon,
  TagIcon,
  GlobeIcon,
  CalendarIcon,
} from '../../icons/index';
import { providerSideApi } from '../../../shared/api/api';

// Fetches the dashboard summary and renders the provider welcome header.
const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [counts, setCounts] = useState({
    destinations: 0,
    tours: 0,
    packages: 0,
    categories: 0,
    locations: 0,
    bookings: 0,
  });

  // Load the profile and the resource counts once when the page mounts.
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);

        const [statsRes, profileRes] = await Promise.all([
          providerSideApi.dashboard.getStats(),
          providerSideApi.dashboard.profile(),
        ]);

        // The business name is exposed on the profile as companyName.
        const profile = profileRes?.data ?? profileRes ?? {};
        setCompanyName(profile.companyName || '');

        const data = statsRes?.data ?? statsRes ?? {};

        setCounts({
          destinations: data.destinations ?? 0,
          tours: data.tours ?? 0,
          packages: data.packages ?? 0,
          categories: data.categories ?? 0,
          locations: data.locations ?? 0,
          bookings: data.bookings ?? 0,
        });
      } catch (error) {
        console.error('Error fetching provider dashboard:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <h1 className="text-2xl font-bold text-neutral-900">Provider Dashboard</h1>
        <p className="text-neutral-600 mt-1">
          {companyName ? `Welcome back, ${companyName}` : 'Overview of your provider account'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Destinations"
          value={loading ? '...' : counts.destinations}
          icon={MapPinIcon}
          color="primary"
          trend={0}
        />
        <StatCard
          title="Tours"
          value={loading ? '...' : counts.tours}
          icon={RouteIcon}
          color="info"
          trend={0}
        />
        <StatCard
          title="Packages"
          value={loading ? '...' : counts.packages}
          icon={LayersIcon}
          color="purple"
          trend={0}
        />
        <StatCard
          title="Categories"
          value={loading ? '...' : counts.categories}
          icon={TagIcon}
          color="orange"
          trend={0}
        />
        <StatCard
          title="Locations"
          value={loading ? '...' : counts.locations}
          icon={GlobeIcon}
          color="neutral"
          trend={0}
        />
        <StatCard
          title="Bookings"
          value={loading ? '...' : counts.bookings}
          icon={CalendarIcon}
          color="info"
          trend={0}
        />
      </div>
    </div>
  );
};

export default Dashboard;
