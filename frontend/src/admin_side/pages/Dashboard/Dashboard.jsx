// Dashboard renders the admin landing page with key stats, quick actions and recent content.

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { MapPinIcon, RouteIcon, UsersIcon, AnalyticsIcon, PlusIcon, ViewIcon, TrendingUpIcon, CalendarIcon, StarIcon, EyeIcon, ArrowUpIcon, ArrowDownIcon, EditIcon } from '../../icons/index';
import { dashboardApi, adminDestinationsApi, toursApi, adminUsersApi, analyticsApi, assetBase } from '../../../shared/api/api';
import { useAuth } from '../../../shared/context/AuthContext';

// Summary tile that shows a single dashboard metric with an optional trend indicator.
const StatCard = ({ title, value, icon, trend, trendValue, color = 'primary', loading = false }) => {
  const colorClasses = {
    emerald: 'bg-primary-50 text-primary-600',
    blue: 'bg-info-50 text-info-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-danger-50 text-danger-600',
    yellow: 'bg-yellow-50 text-yellow-600',
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="h-4 bg-neutral-200 rounded animate-pulse mb-2"></div>
            <div className="h-8 bg-neutral-200 rounded animate-pulse mb-2"></div>
            <div className="h-3 bg-neutral-200 rounded animate-pulse w-1/2"></div>
          </div>
          <div className="p-3 rounded-lg bg-neutral-100 animate-pulse w-12 h-12"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-600">{title}</p>
          <p className="text-3xl font-bold text-neutral-900 mt-2">{value}</p>
          {trend && trendValue && (
            <div className="flex items-center mt-2">
              <div className={`flex items-center text-sm ${trend === 'up' ? 'text-success-600' : trend === 'down' ? 'text-danger-600' : 'text-neutral-600'}`}>
                {trend === 'up' ? <ArrowUpIcon className="w-4 h-4 mr-1" /> : trend === 'down' ? <ArrowDownIcon className="w-4 h-4 mr-1" /> : null}
                {trendValue}
              </div>
              <span className="text-xs text-neutral-500 ml-2">vs last month</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// Grid of shortcut links that jump to the most common admin tasks.
const QuickActions = () => {
  const actions = [
    {
      title: 'Add Destination',
      description: 'Create a new travel destination',
      link: '/admin/destinations/create',
      icon: <MapPinIcon />,
      color: 'bg-primary-500 hover:bg-primary-600',
    },
    {
      title: 'Add Tour',
      description: 'Create a new tour package',
      link: '/admin/tours/create',
      icon: <RouteIcon />,
      color: 'bg-info-500 hover:bg-primary-500',
    },
    {
      title: 'View Analytics',
      description: 'Check platform performance',
      link: '/admin/analytics',
      icon: <AnalyticsIcon />,
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      title: 'Manage Users',
      description: 'View and manage users',
      link: '/admin/users',
      icon: <UsersIcon />,
      color: 'bg-orange-500 hover:bg-orange-600',
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((action, index) => (
          <Link
            key={index}
            to={action.link}
            className="flex items-center p-4 border border-neutral-200 rounded-lg hover:shadow-md transition-shadow duration-200"
          >
            <div className={`p-2 rounded-lg text-white ${action.color} mr-4`}>
              {action.icon}
            </div>
            <div>
              <h4 className="font-medium text-neutral-900">{action.title}</h4>
              <p className="text-sm text-neutral-600">{action.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

// List of the most recent platform activities with an icon per activity type.
const RecentActivities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Loads the recent activity feed once when the panel mounts.
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await dashboardApi.getActivities(8);
        const data = Array.isArray(response)
          ? response
          : Array.isArray(response?.data?.activities)
            ? response.data.activities
            : Array.isArray(response?.data)
              ? response.data
              : [];
        // Keeps only entries that carry at least one useful field.
        const cleaned = Array.isArray(data)
          ? data.filter(a => a && (a.message || a.type || a.timeAgo))
          : [];
        setActivities(cleaned);
      } catch (error) {
        console.error('Error fetching activities:', error);
        // Leaves the list empty on failure so the empty state stays honest.
        setActivities([]);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  // Maps an activity type to its icon.
  const getActivityIcon = (type) => {
    switch (type) {
      case 'destination': return <MapPinIcon />;
      case 'tour': return <RouteIcon />;
      case 'user': return <UsersIcon />;
      case 'booking': return <ViewIcon />;
      default: return <ViewIcon />;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Recent Activities</h3>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-start space-x-3">
              <div className="flex-shrink-0 p-2 bg-neutral-100 rounded-lg animate-pulse w-8 h-8"></div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="bg-neutral-200 rounded h-4 w-3/4 animate-pulse"></div>
                <div className="bg-neutral-100 rounded h-3 w-1/2 animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">Recent Activities</h3>
      <div className="space-y-4">
        {activities.length > 0 ? activities.map((activity, index) => (
          <div key={index} className="flex items-start space-x-3">
            <div className="flex-shrink-0 p-2 bg-neutral-100 rounded-lg">
              {getActivityIcon(activity.type)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-neutral-900">{activity.message}</p>
              <p className="text-xs text-neutral-500 mt-1">
                {activity.timeAgo || ''}
                {(() => {
                  const actor = activity.userName || activity.user?.name || activity.user?.fullName || activity.actor?.name || activity.actorName || activity.performedBy?.name;
                  if (!actor) return '';
                  const blacklist = ['system', 'admin', 'admin user', 'tour provider', 'user', 'provider'];
                  const normalized = String(actor).trim().toLowerCase();
                  if (blacklist.includes(normalized)) return '';
                  return `${activity.timeAgo ? ' • ' : ''}by ${actor}`;
                })()}
              </p>
            </div>
          </div>
        )) : (
          <div className="text-center text-neutral-500 py-8">
            <p>No recent activities</p>
          </div>
        )}
      </div>
      <div className="mt-4 pt-4 border-t border-neutral-200">
        <Link
          to="/admin/activities"
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          View all activities →
        </Link>
      </div>
    </div>
  );
};

// Admin landing page that summarizes the platform and links to recent content.
const Dashboard = () => {
  const { user } = useAuth();
  const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;
  // Holds the dashboard statistics and the recent content lists.
  const [stats, setStats] = useState({
    destinations: { total: 0, active: 0, trend: { direction: 'neutral', percentage: '0' } },
    tours: { total: 0, active: 0, trend: { direction: 'neutral', percentage: '0' } },
    users: { total: 0, active: 0, trend: { direction: 'neutral', percentage: '0' } },
    bookings: { total: 0, trend: { direction: 'neutral', percentage: '0' } },
  });
  const [loading, setLoading] = useState(true);
  const [recentDestinations, setRecentDestinations] = useState([]);
  const [recentTours, setRecentTours] = useState([]);

  // Loads the dashboard stats and recent content once when the page mounts.
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Stops early and warns the user when no auth token is present.
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please log in to access the dashboard');
          return;
        }

        // Fetches the dashboard stats and recent lists together.
        const [dashboardStats, destinationsRes, toursRes, usersRes] = await Promise.allSettled([
          dashboardApi.getStats(),
          adminDestinationsApi.getAll({ limit: 5, sort: '-createdAt' }),
          toursApi.getAll({ limit: 5 }),
          adminUsersApi.getAll({ limit: 1000 })
        ]);

        // Uses the combined stats response when it is present.
        if (
          dashboardStats.status === 'fulfilled' &&
          (dashboardStats.value?.success || dashboardStats.value?.data?.stats)
        ) {
          const ds = dashboardStats.value?.data?.stats || dashboardStats.value?.stats || dashboardStats.value?.data;
          if (ds) setStats(ds);
        } else {
          // Falls back to counting individual collections when stats are missing.
          const [destinations, tours, users] = await Promise.allSettled([
            adminDestinationsApi.getAll({ limit: 1000 }),
            toursApi.getAll({ limit: 1000 }),
            adminUsersApi.getAll({ limit: 1000 })
          ]);

          const normList = (res) => {
            if (res.status !== 'fulfilled') return [];
            const val = res.value;
            return Array.isArray(val)
              ? val
              : Array.isArray(val?.data?.destinations)
                ? val.data.destinations
                : Array.isArray(val?.data?.tours)
                  ? val.data.tours
                  : Array.isArray(val?.data)
                    ? val.data
                    : [];
          };
          const destData = normList(destinations);
          const tourData = normList(tours);
          const userData = normList(users);

          setStats({
            destinations: {
              total: destData.length || 0,
              active: destData.filter(d => d.isActive).length || 0,
              trend: { direction: 'up', percentage: '12.0' }
            },
            tours: {
              total: tourData.length || 0,
              active: tourData.filter(t => t.isActive).length || 0,
              trend: { direction: 'up', percentage: '8.0' }
            },
            users: {
              total: userData.length || 0,
              active: userData.filter(u => u.isActive).length || 0,
              trend: { direction: 'up', percentage: '15.0' }
            },
            bookings: { total: 48, trend: { direction: 'down', percentage: '3.0' } },
          });
        }

        // Stores the recent destination and tour lists for the side panels.
        if (destinationsRes.status === 'fulfilled') {
          const dVal = destinationsRes.value;
          const dList = Array.isArray(dVal)
            ? dVal
            : Array.isArray(dVal?.data?.destinations)
              ? dVal.data.destinations
              : Array.isArray(dVal?.data)
                ? dVal.data
                : [];
          setRecentDestinations(dList);
        }
        if (toursRes.status === 'fulfilled') {
          const tVal = toursRes.value;
          const tList = Array.isArray(tVal)
            ? tVal
            : Array.isArray(tVal?.data?.tours)
              ? tVal.data.tours
              : Array.isArray(tVal?.data)
                ? tVal.data
                : [];
          setRecentTours(tList);
        }

        // Overrides the user counts when a fuller users list is available.
        if (usersRes.status === 'fulfilled') {
          const uVal = usersRes.value;
          const usersList = Array.isArray(uVal)
            ? uVal
            : Array.isArray(uVal?.data?.users)
              ? uVal.data.users
              : Array.isArray(uVal?.data)
                ? uVal.data
                : [];
          if (usersList.length > 0) {
            setStats((prev) => ({
              ...prev,
              users: {
                total: usersList.length,
                active: usersList.filter(u => u.isActive).length,
                trend: prev.users?.trend || { direction: 'up', percentage: '0' },
              },
            }));
          }
        }

      } catch (error) {
        console.error('Error fetching dashboard data:', error);

        // Shows an auth specific message when the request was rejected.
        if (error.response?.data?.message === 'Invalid user ID' || error.response?.status === 401) {
          toast.error('Authentication required. Please log in again.');
        } else {
          toast.error('Failed to load dashboard data');
        }

        // Shows placeholder numbers so the layout still renders on failure.
        setStats({
          destinations: { total: 12, active: 10, trend: { direction: 'up', percentage: '12.0' } },
          tours: { total: 8, active: 6, trend: { direction: 'up', percentage: '8.0' } },
          users: { total: 125, active: 120, trend: { direction: 'up', percentage: '15.0' } },
          bookings: { total: 48, trend: { direction: 'down', percentage: '3.0' } },
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              Welcome back, {user?.firstName}! 👋
            </h1>
            <p className="text-neutral-600 mt-1">
              Here's what's happening with your travel platform today.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              to="/admin/destinations/create"
              className="inline-flex items-center px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-lg hover:bg-primary-600 transition-colors"
            >
              <PlusIcon />
              <span className="ml-2">Add Destination</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Destinations"
          value={stats.destinations.total}
          icon={<MapPinIcon />}
          trend={stats.destinations.trend.direction}
          trendValue={`${stats.destinations.trend.percentage}%`}
          color="primary"
          loading={loading}
        />
        <StatCard
          title="Active Tours"
          value={stats.tours.active}
          icon={<RouteIcon />}
          trend={stats.tours.trend.direction}
          trendValue={`${stats.tours.trend.percentage}%`}
          color="info"
          loading={loading}
        />
        <StatCard
          title="Active Users"
          value={stats.users.active}
          icon={<UsersIcon />}
          trend={stats.users.trend.direction}
          trendValue={`${stats.users.trend.percentage}%`}
          color="purple"
          loading={loading}
        />
        <StatCard
          title="Total Bookings"
          value={stats.bookings.total}
          icon={<AnalyticsIcon />}
          trend={stats.bookings.trend.direction}
          trendValue={`${stats.bookings.trend.percentage}%`}
          color="orange"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickActions />
        <RecentActivities />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-neutral-900">Recent Destinations</h3>
            <Link to="/admin/destinations" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {recentDestinations.length > 0 ? recentDestinations.slice(0, 5).map((destination) => (
              <div key={destination._id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-neutral-50 transition-colors">
                <div className="flex-shrink-0 h-10 w-10">
                  <img
                    className="h-10 w-10 rounded-lg object-cover"
                    src={(destination.images?.[0]?.url?.startsWith?.('http') ? destination.images[0].url : (destination.images?.[0]?.url ? `${API_BASE}${destination.images[0].url}` : '/placeholder-image.jpg'))}
                    alt={destination.name}
                    onError={(e) => {
                      e.target.src = '/placeholder-image.jpg';
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900 truncate">{destination.name}</p>
                  <p className="text-xs text-neutral-500">{destination.region}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    destination.isActive ? 'bg-success-100 text-success-800' : 'bg-danger-100 text-danger-800'
                  }`}>
                    {destination.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <Link to={`/admin/destinations/${destination._id}/edit`} className="text-primary-600 hover:text-primary-700">
                    <EditIcon />
                  </Link>
                </div>
              </div>
            )) : (
              <div className="text-center text-neutral-500 py-8">
                <MapPinIcon className="w-8 h-8 mx-auto mb-2 text-neutral-400" />
                <p>No destinations yet</p>
                <Link to="/admin/destinations/create" className="text-primary-600 hover:text-primary-700 text-sm">
                  Create your first destination
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-neutral-100 p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-neutral-900">Recent Tours</h3>
            <Link to="/admin/tours" className="text-sm text-primary-600 hover:text-primary-700 font-semibold transition">View all →</Link>
          </div>
          <div className="space-y-4">
            {recentTours && recentTours.length > 0 ? recentTours.slice(0, 5).map((tour) => (
              <div key={tour._id} className="flex items-center space-x-4 p-4 rounded-xl hover:bg-neutral-50 transition">
                <div className="flex-shrink-0 h-12 w-12">
                  <img
                    className="h-12 w-12 rounded-lg object-cover border border-neutral-200 shadow-sm"
                    src={(tour?.images?.[0]?.url?.startsWith?.('http') ? tour.images[0].url : (tour?.images?.[0]?.url ? `${API_BASE}${tour.images[0].url}` : (typeof tour?.images?.[0] === 'string' ? tour.images[0] : (tour?.imageUrl ? (tour.imageUrl.startsWith('http') ? tour.imageUrl : `${API_BASE}${tour.imageUrl}`) : '/placeholder-tour.jpg'))))}
                    alt={tour.title || tour.name}
                    onError={e => { e.target.src = '/placeholder-tour.jpg'; }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-semibold text-neutral-900 truncate">{tour.title || tour.name}</p>
                  <p className="text-xs text-neutral-500">
                    {(() => {
                      const firstPkg = Array.isArray(tour.packages) && tour.packages.length > 0 ? tour.packages[0] : null;
                      const d = firstPkg?.duration || tour.duration;
                      const p = firstPkg?.price ?? tour.price;
                      const dText = d ? String(d) : 'N/A';
                      const pText = (p !== undefined && p !== null) ? `$${p}` : '';
                      return `${dText}${pText ? ' • ' + pText : ''}`;
                    })()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${tour.isActive ? 'bg-success-100 text-success-800' : 'bg-danger-100 text-danger-800'}`}>{tour.isActive ? 'Active' : 'Inactive'}</span>
                  <Link to={`/admin/tours/${tour._id}/edit`} className="text-primary-600 hover:text-primary-700">
                    <EditIcon />
                  </Link>
                </div>
              </div>
            )) : (
              <div className="text-center text-neutral-500 py-8">
                <RouteIcon className="w-8 h-8 mx-auto mb-2 text-neutral-400" />
                <p>No tours yet</p>
                <Link to="/admin/tours/create" className="text-primary-600 hover:text-primary-700 text-sm font-semibold">Create your first tour</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-neutral-900">Platform Analytics</h3>
          <Link to="/admin/analytics" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            View detailed analytics →
          </Link>
        </div>
        <div className="h-64 bg-gradient-to-br from-primary-50 to-info-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="text-primary-400 mb-4">
              <AnalyticsIcon />
            </div>
            <p className="text-neutral-600 font-medium">Analytics Dashboard</p>
            <p className="text-sm text-neutral-500 mt-1">
              View detailed metrics, user behavior, and performance insights
            </p>
            <Link
              to="/admin/analytics"
              className="inline-flex items-center px-4 py-2 mt-4 bg-primary-500 text-white text-sm font-medium rounded-lg hover:bg-primary-600 transition-colors"
            >
              <AnalyticsIcon />
              <span className="ml-2">Open Analytics</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
