// Provider analytics page. It visualizes revenue, bookings, customers and the
// top packages and destinations for the authenticated provider.

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  Calendar,
  Package,
  TrendingUp,
  MapPin,
  Activity,
  Download,
  RefreshCw,
  Crown,
  ArrowRight,
  Shield,
} from 'lucide-react';
import { providerSideApi } from '../../../shared/api/api';
import StatCard from '../../components/ui/StatCard';
import LineChart from '../../components/charts/LineChart';
import PieChart from '../../components/charts/PieChart';
import DateRangePicker from '../../components/ui/DateRangePicker';
import { primary, info, warning, danger, violet, cyan } from '../../../shared/theme/colors.js';

// Renders overview cards, trend charts, booking status, and ranked lists of the
// provider's own packages and destinations.
const AnalyticsDashboard = () => {
  // Loaded analytics payload plus loading and error flags for the request.
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Date range and grouping period that drive the analytics query.
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1),
    endDate: new Date(),
  });
  const [period, setPeriod] = useState('month');
  const navigate = useNavigate();

  // Refetch analytics whenever the date range or grouping period changes.
  useEffect(() => {
    fetchAnalytics();
  }, [dateRange, period]);

  // Request dashboard metrics for the active range and period, storing results in state.
  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await providerSideApi.analytics.getDashboard({
        startDate: dateRange.startDate.toISOString(),
        endDate: dateRange.endDate.toISOString(),
        period,
      });

      if (response.success) {
        setAnalytics(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  // Export the current analytics snapshot as a CSV file.
  const handleExport = () => {
    const csvContent = convertToCSV(analytics);
    downloadCSV(csvContent, `provider-analytics-${new Date().toISOString().split('T')[0]}.csv`);
  };

  // Flatten the overview metrics into a two column CSV string.
  const convertToCSV = (data) => {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Revenue', data.overview.totalRevenue],
      ['Total Bookings', data.overview.totalBookings],
      ['Total Packages', data.overview.totalPackages],
      ['Active Tours', data.overview.activeTours],
      ['Total Tours', data.overview.totalTours],
      ['Total Destinations', data.overview.totalDestinations],
    ];
    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  };

  // Trigger a browser download for the given text content and filename.
  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading analytics dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6 bg-white rounded-2xl shadow-lg">
          <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-danger-500" />
          </div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">Oops! Something went wrong</h3>
          <p className="text-neutral-600 mb-6">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="bg-primary-600 text-white px-6 py-3 rounded-xl hover:bg-primary-700 transition-all duration-200 font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const { overview, revenueTrend, bookingStatus, popularPackages, popularDestinations } = analytics;
  const bookingStatusData = Object.entries(bookingStatus).map(([name, value]) => ({ name, value }));

  // Compute the real revenue momentum from the trend series.
  const lastRevenue = revenueTrend?.length ? revenueTrend[revenueTrend.length - 1].revenue : 0;
  const prevRevenue = revenueTrend?.length > 1 ? revenueTrend[revenueTrend.length - 2].revenue : 0;
  const momentum = prevRevenue > 0 ? ((lastRevenue - prevRevenue) / prevRevenue) * 100 : lastRevenue > 0 ? 100 : 0;

  // Resolve a display color for a booking status label.
  const statusColor = (name) => {
    const key = String(name || '').toLowerCase();
    const map = {
      paid: primary[500],
      completed: primary[500],
      pending: warning[500],
      cancelled: danger[500],
      failed: danger[500],
      refunded: violet[500],
      refund_requested: violet[500],
    };
    return map[key] || cyan[500];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100">
      <div className="bg-white/80 backdrop-blur-sm border-b border-neutral-200/60 px-8 py-6 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Analytics Dashboard</h1>
            <p className="text-neutral-600 mt-1">Real-time insights for your travel business</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200/60 p-2">
              <DateRangePicker value={dateRange} onChange={setDateRange} />
            </div>
            <button
              onClick={fetchAnalytics}
              className="p-3 bg-white rounded-xl shadow-sm border border-neutral-200/60 hover:bg-neutral-50 transition-all duration-200"
            >
              <RefreshCw className="h-5 w-5 text-neutral-600" />
            </button>
            <button
              onClick={handleExport}
              className="bg-primary-600 text-white px-4 py-3 rounded-xl hover:bg-primary-700 transition-all duration-200 flex items-center space-x-2 font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Revenue"
            value={`$${overview.totalRevenue.toLocaleString()}`}
            icon={DollarSign}
            trend={Math.round(momentum)}
            color="primary"
          />
          <StatCard
            title="Total Bookings"
            value={overview.totalBookings.toLocaleString()}
            icon={Calendar}
            trend={0}
            color="info"
          />
          <StatCard
            title="Active Tours"
            value={overview.activeTours.toLocaleString()}
            icon={TrendingUp}
            trend={0}
            color="danger"
          />
          <StatCard
            title="Total Packages"
            value={overview.totalPackages.toLocaleString()}
            icon={Package}
            trend={0}
            color="neutral"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary-600 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">Revenue Trend</h3>
                  <p className="text-sm text-neutral-500">Revenue growth over time</p>
                </div>
              </div>
            </div>
            <LineChart
              data={revenueTrend}
              xKey="_id"
              yKey="revenue"
              color={primary[500]}
              height={340}
              period={period}
              showArea
              showAvg
              showBrush
              showLegend
              strokeWidth={3}
              secondary={{ key: 'bookings', color: info[500], dashed: true }}
            />
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-info-600 rounded-lg">
                    <Activity className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-900">Booking Status</h3>
                </div>
              </div>
              <PieChart data={bookingStatusData} height={200} showLegend={false} />
              <div className="grid grid-cols-2 gap-3 mt-4">
                {bookingStatusData.map((status, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-neutral-50 rounded-lg">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: statusColor(status.name) }} />
                    <span className="text-sm font-medium capitalize">{status.name.replace(/_/g, ' ')}</span>
                    <span className="text-sm text-neutral-600 ml-auto">{status.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Performance Metrics</h3>
              {(() => {
                const total = overview.totalBookings || 0;
                const paid = bookingStatus?.paid || 0;
                const pending = bookingStatus?.pending || 0;
                const refunded = (bookingStatus?.refunded || 0) + (bookingStatus?.refund_requested || 0);
                const avgBookingValue = total > 0 ? overview.totalRevenue / total : 0;
                const fmtPct = (n) => `${(isFinite(n) ? Math.max(Math.min(n, 9999), -9999) : 0).toFixed(1)}%`;
                const fmtMoney = (n) => `$${(n || 0).toFixed(2)}`;
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                      <span className="text-sm text-neutral-600">Paid Rate</span>
                      <span className="font-semibold text-primary-600">{fmtPct(total ? (paid / total) * 100 : 0)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                      <span className="text-sm text-neutral-600">Pending Rate</span>
                      <span className="font-semibold text-warning-600">{fmtPct(total ? (pending / total) * 100 : 0)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                      <span className="text-sm text-neutral-600">Refund Rate</span>
                      <span className="font-semibold text-danger-600">{fmtPct(total ? (refunded / total) * 100 : 0)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                      <span className="text-sm text-neutral-600">Avg. Booking Value</span>
                      <span className="font-semibold">{fmtMoney(avgBookingValue)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                      <span className="text-sm text-neutral-600">Revenue Momentum</span>
                      <span className={`font-semibold ${momentum >= 0 ? 'text-primary-600' : 'text-danger-600'}`}>{fmtPct(momentum)}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-info-600 rounded-lg">
                <Package className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neutral-900">Top Packages</h3>
                <p className="text-sm text-neutral-500">Most booked of your packages</p>
              </div>
            </div>
            <div className="bg-info-50 px-3 py-1 rounded-full">
              <span className="text-sm font-semibold text-info-600">{popularPackages.length} packages</span>
            </div>
          </div>

          <div className="space-y-4">
            {popularPackages.length === 0 && (
              <p className="text-sm text-neutral-500">No bookings in this period yet.</p>
            )}
            {popularPackages.slice(0, 5).map((item, index) => {
              const percentage = (item.bookings / (popularPackages[0]?.bookings || 1)) * 100;
              const name = item.package?.name || item.packageName || 'Unnamed package';
              return (
                <div key={index} className="p-4 bg-gradient-to-r from-white to-neutral-50 rounded-xl border border-neutral-200/60">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-neutral-900 truncate">{name}</h4>
                    <span className="text-sm font-bold text-primary-700 whitespace-nowrap ml-3">
                      ${item.revenue.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2">
                    <div
                      className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500 mt-2">
                    <span>{item.bookings} bookings</span>
                    <span>{Math.round(percentage)}% of top package</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-neutral-200/60">
            <button
              onClick={() => navigate('/provider/packages')}
              className="w-full text-center text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center justify-center space-x-2"
            >
              <span>Manage packages</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-danger-600 rounded-lg">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neutral-900">Top Destinations</h3>
                <p className="text-sm text-neutral-500">Most booked of your destinations</p>
              </div>
            </div>
            <div className="bg-danger-50 px-3 py-1 rounded-full">
              <span className="text-sm font-semibold text-danger-600">{popularDestinations.length} destinations</span>
            </div>
          </div>

          <div className="space-y-3">
            {popularDestinations.length === 0 && (
              <p className="text-sm text-neutral-500">No bookings in this period yet.</p>
            )}
            {popularDestinations.slice(0, 5).map((item, index) => {
              const percentage = (item.bookings / (popularDestinations[0]?.bookings || 1)) * 100;
              const name = item.destinationName || 'Archived destination';
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-white to-neutral-50 rounded-xl border border-neutral-200/60"
                >
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      index === 0 ? 'bg-primary-500' : 'bg-neutral-400'
                    }`}>
                      {index === 0 ? (
                        <Crown className="h-5 w-5 text-white" />
                      ) : (
                        <span className="text-sm font-bold text-white">{index + 1}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-neutral-900 truncate">{name}</h4>
                      <div className="flex items-center space-x-2 text-xs text-neutral-500">
                        <span>{item.bookings} bookings</span>
                        <span>•</span>
                        <span>{Math.round(percentage)}% of top destination</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-primary-700 whitespace-nowrap ml-4">
                    ${item.revenue.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-neutral-200/60">
            <button
              onClick={() => navigate('/provider/destinations')}
              className="w-full text-center text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center justify-center space-x-2"
            >
              <span>Manage destinations</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
