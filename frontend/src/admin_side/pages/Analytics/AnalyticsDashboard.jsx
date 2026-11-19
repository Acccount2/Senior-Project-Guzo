import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, Users, MapPin, Calendar, DollarSign,
  TrendingUp, Package, Star, Eye, Download,
  Filter, RefreshCw, ChevronDown, Activity,
  Crown, Target, PieChart as PieChartIcon, LineChart as LineChartIcon,
  ArrowRight, BookOpen, Globe, Sparkles, BarChart2,
  Coffee, Rocket, Zap, Shield, Heart, ExternalLink, Search
} from 'lucide-react';
import { analyticsApi } from '../../../shared/api/api';
import StatCard from '../../components/ui/StatCard';
import LineChart from '../../components/charts/LineChart';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import DateRangePicker from '../../components/ui/DateRangePicker';
import { primary, info, warning, danger, violet, cyan } from '../../../shared/theme/colors.js';

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1),
    endDate: new Date()
  });
  const [period, setPeriod] = useState('month');
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange, period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await analyticsApi.getDashboard({
        startDate: dateRange.startDate.toISOString(),
        endDate: dateRange.endDate.toISOString(),
        period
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

  const handleExport = () => {
    const csvContent = convertToCSV(analytics);
    downloadCSV(csvContent, `analytics-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Revenue', data.overview.totalRevenue],
      ['Total Bookings', data.overview.totalBookings],
      ['Total Users', data.overview.totalUsers],
      ['Active Tours', data.overview.activeTours],
      ['Featured Destinations', data.overview.featuredDestinations],
      ['Total Destinations', data.overview.totalDestinations]
    ];
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDestinationClick = async (destinationName) => {
    try {
      // First try to find the destination by name from the backend
      const response = await analyticsApi.searchDestinationByName(destinationName);
      
      if (response.success && response.data && response.data._id) {
        // If found, navigate to the destination details
        navigate(`/admin/destinations/${response.data._id}`, {
          state: { destinationName }
        });
      } else {
        // If not found, navigate to destinations list with search term
        navigate('/admin/destinations', {
          state: { searchTerm: destinationName }
        });
      }
    } catch (error) {
      // Fallback: navigate to destinations list with search term
      navigate('/admin/destinations', {
        state: { searchTerm: destinationName }
      });
    }
  };

  const handleViewAllDestinations = () => {
    navigate('/admin/destinations');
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
            className="bg-gradient-to-r from-primary-500 to-teal-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200 font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const { overview, revenueTrend, bookingStatus, popularDestinations, userGrowth, categories } = analytics;
  const bookingStatusData = Object.entries(bookingStatus).map(([name, value]) => ({ name, value }));
  const statusColor = (name) => {
    const key = String(name || '').toLowerCase();
    const map = {
      completed: primary[500],
      paid: primary[500],
      confirmed: info[500],
      processing: info[500],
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
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-neutral-200/60 px-8 py-6 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 bg-gradient-to-r from-neutral-900 to-neutral-700 bg-clip-text text-transparent">
              Analytics Dashboard
            </h1>
            <p className="text-neutral-600 mt-1">Real-time insights for your travel business</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200/60 p-2">
              <DateRangePicker value={dateRange} onChange={setDateRange} />
            </div>
            {/* <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-4 py-2 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white shadow-sm"
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
              <option value="year">Yearly</option>
            </select> */}
            <button
              onClick={fetchAnalytics}
              className="p-3 bg-white rounded-xl shadow-sm border border-neutral-200/60 hover:bg-neutral-50 transition-all duration-200 hover:scale-105"
            >
              <RefreshCw className="h-5 w-5 text-neutral-600" />
            </button>
            <button
              onClick={handleExport}
              className="bg-gradient-to-r from-primary-500 to-teal-600 text-white px-4 py-3 rounded-xl hover:shadow-lg transition-all duration-200 flex items-center space-x-2 font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        {/* <div className="flex space-x-1 mt-6 bg-neutral-100 rounded-xl p-1 w-max">
          {['overview', 'revenue', 'bookings', 'users', 'destinations'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div> */}
      </div>

      <div className="p-8 space-y-8">
        {/* Overview Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Revenue"
            value={`$${overview.totalRevenue.toLocaleString()}`}
            icon={DollarSign}
            trend={12.5}
            color="primary"
            gradient="from-primary-500 to-teal-600"
          />
          <StatCard
            title="Total Bookings"
            value={overview.totalBookings.toLocaleString()}
            icon={Calendar}
            trend={8.2}
            color="info"
            gradient="from-info-500 to-cyan-600"
          />
          <StatCard
            title="Active Users"
            value={overview.totalUsers.toLocaleString()}
            icon={Users}
            trend={15.3}
            color="purple"
            gradient="from-purple-500 to-pink-600"
          />
          <StatCard
            title="Active Tours"
            value={overview.activeTours.toLocaleString()}
            icon={Package}
            trend={5.7}
            color="orange"
            gradient="from-orange-500 to-warning-600"
          />
        </div>

        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Revenue Trend Chart */}
          <div className="xl:col-span-2 bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-primary-500 to-teal-600 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">Revenue Trend</h3>
                  <p className="text-sm text-neutral-500">Revenue growth over time</p>
                </div>
              </div>
              <div className="bg-primary-50 px-3 py-1 rounded-full">
                <span className="text-sm font-semibold text-primary-600">+12.5%</span>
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

          {/* Right Sidebar - Quick Stats */}
          <div className="space-y-6">
            {/* Booking Status */}
            <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-info-500 to-cyan-600 rounded-lg">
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
                    <span className="text-sm font-medium capitalize">{status.name}</span>
                    <span className="text-sm text-neutral-600 ml-auto">{status.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Metrics (functional) */}
            <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Performance Metrics</h3>
              {(() => {
                const total = overview.totalBookings || 0;
                const paid = (bookingStatus && bookingStatus.paid) || 0;
                const pending = (bookingStatus && bookingStatus.pending) || 0;
                const refunded = ((bookingStatus && bookingStatus.refunded) || 0) + ((bookingStatus && bookingStatus.refund_requested) || 0);
                const avgBookingValue = total > 0 ? overview.totalRevenue / total : 0;
                const last = revenueTrend && revenueTrend.length > 0 ? revenueTrend[revenueTrend.length - 1].revenue : 0;
                const prev = revenueTrend && revenueTrend.length > 1 ? revenueTrend[revenueTrend.length - 2].revenue : 0;
                const momentum = prev > 0 ? ((last - prev) / prev) * 100 : (last > 0 ? 100 : 0);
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
                      <span className="font-semibold text-rose-600">{fmtPct(total ? (refunded / total) * 100 : 0)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                      <span className="text-sm text-neutral-600">Avg. Booking Value</span>
                      <span className="font-semibold">{fmtMoney(avgBookingValue)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                      <span className="text-sm text-neutral-600">Revenue Momentum</span>
                      <span className={`font-semibold ${momentum >= 0 ? 'text-primary-600' : 'text-rose-600'}`}>{fmtPct(momentum)}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Second Row - User Growth & Popular Destinations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Growth Chart */}
          <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">User Growth</h3>
                  <p className="text-sm text-neutral-500">New user registrations</p>
                </div>
              </div>
              <div className="bg-purple-50 px-3 py-1 rounded-full">
                <span className="text-sm font-semibold text-purple-600">+15.3%</span>
              </div>
            </div>
            <BarChart
              data={userGrowth}
              xKey="_id"
              yKey="count"
              color={violet[500]}
              height={300}
              period={period}
            />
          </div>

          {/* Popular Destinations - FIXED CLICKABLE VERSION */}
          <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-danger-500 to-orange-600 rounded-lg">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">Top Destinations</h3>
                  <p className="text-sm text-neutral-500">Most booked by travelers</p>
                </div>
              </div>
              <div className="bg-danger-50 px-3 py-1 rounded-full">
                <span className="text-sm font-semibold text-danger-600">{popularDestinations.length} destinations</span>
              </div>
            </div>

            <div className="space-y-4">
              {popularDestinations
                // Frontend-only safeguard: hide truly unnamed items
                .filter(item => (item.destination?.name || item.destinationName || item.tourName))
                .slice(0, 5)
                .map((item, index) => {
                const percentage = (item.bookings / (popularDestinations[0]?.bookings || 1)) * 100;
                const avgRevenuePerBooking = Math.round(item.revenue / item.bookings);
                const destinationName = item.destination?.name || item.destinationName || item.tourName || 'Archived Destination';
                
                return (
                  <div 
                    key={index} 
                    className="group relative p-5 bg-gradient-to-r from-white to-neutral-50 rounded-xl border border-neutral-200/60 hover:border-primary-200 hover:shadow-md transition-all duration-200 cursor-pointer"
                    onClick={() => handleDestinationClick(destinationName)}
                    title={`View details for ${destinationName}`}
                  >
                    <div className="flex items-start justify-between space-x-4">
                      {/* Left Side - Rank and Info */}
                      <div className="flex items-start space-x-4 flex-1 min-w-0">
                        {/* Rank Badge */}
                        <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-400 shadow-lg' :
                          index === 1 ? 'bg-gradient-to-r from-neutral-400 to-neutral-500 shadow-md' :
                          index === 2 ? 'bg-gradient-to-r from-warning-600 to-warning-700 shadow' :
                          'bg-gradient-to-r from-primary-400 to-teal-500'
                        }`}>
                          <span className="text-sm font-bold text-white">{index + 1}</span>
                          {index === 0 && (
                            <Crown className="absolute -top-1 -right-1 h-4 w-4 text-yellow-300" />
                          )}
                        </div>

                        {/* Destination Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 mb-2">
                            <h4 className="text-lg font-semibold text-neutral-900 truncate group-hover:text-primary-700 transition-colors">
                              {destinationName}
                            </h4>
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full whitespace-nowrap flex-shrink-0 mt-1 sm:mt-0">
                              {item.destination?.tour || item.tourName || 'Tour'}
                            </span>
                          </div>
                          
                          {/* Stats Row */}
                          <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-600">
                            <div className="flex items-center space-x-1 bg-info-50 px-2 py-1 rounded-lg">
                              <Users className="h-3 w-3 text-info-500" />
                              <span className="font-medium">{item.bookings} bookings</span>
                            </div>
                            <div className="flex items-center space-x-1 bg-success-50 px-2 py-1 rounded-lg">
                              <TrendingUp className="h-3 w-3 text-success-500" />
                              <span className="font-medium">${item.revenue.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center space-x-1 bg-orange-50 px-2 py-1 rounded-lg">
                              <DollarSign className="h-3 w-3 text-orange-500" />
                              <span className="font-medium">${avgRevenuePerBooking.toLocaleString()}/booking</span>
                            </div>
                          </div>

                          {/* Progress Bar */}
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
                              <span>Popularity</span>
                              <span>{Math.round(percentage)}% of top destination</span>
                            </div>
                            <div className="w-full bg-neutral-200 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-primary-400 to-teal-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Side - Revenue and Action */}
                      <div className="flex flex-col items-end flex-shrink-0 ml-4 space-y-2">
                        <div className="text-right mb-2">
                          <p className="text-xl font-bold text-primary-700 whitespace-nowrap">
                            ${item.revenue.toLocaleString()}
                          </p>
                          <p className="text-xs text-neutral-500 mt-1">Total Revenue</p>
                        </div>
                        
                        {/* Growth Indicator */}
                        <div className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          index < 2 ? 'bg-primary-100 text-primary-700' : 'bg-neutral-100 text-neutral-700'
                        }`}>
                          {index < 2 ? '🔥 Top Performer' : '📈 Growing'}
                        </div>

                        {/* View Details Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDestinationClick(destinationName);
                          }}
                          className="flex items-center space-x-1 text-xs text-primary-600 hover:text-primary-700 font-medium p-1"
                        >
                          <span>View Details</span>
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Hover effect background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-50 to-teal-50 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-200 -z-10" />
                  </div>
                );
              })}
            </div>

            {/* View All Footer */}
            {popularDestinations.length > 5 && (
              <div className="mt-6 pt-4 border-t border-neutral-200/60">
                <button 
                  onClick={handleViewAllDestinations}
                  className="w-full text-center text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center justify-center space-x-2 group"
                >
                  <span>View all {popularDestinations.length} destinations</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Third Row - Categories & Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Categories Distribution */}
          {/* <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-neutral-900">Destinations by Category</h3>
              <Globe className="h-5 w-5 text-info-500" />
            </div>
            <div className="space-y-4">
              {categories.map((category) => (
                <div key={category.name} className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-info-100 rounded-xl flex items-center justify-center">
                      <span className="text-lg">📌</span>
                    </div>
                    <span className="font-medium text-neutral-900">{category.name}</span>
                  </div>
                  <span className="bg-info-100 text-info-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {category.count}
                  </span>
                </div>
              ))}
            </div>
          </div> */}

          {/* Quick Stats */}
          {/* <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-6">Business Overview</h3>
            <div className="space-y-4">
              {[
                { icon: Sparkles, label: 'Featured Destinations', value: overview.featuredDestinations, color: 'text-yellow-600' },
                { icon: MapPin, label: 'Total Destinations', value: overview.totalDestinations, color: 'text-primary-600' },
                { icon: Package, label: 'Total Tours', value: overview.totalTours, color: 'text-info-600' },
                { icon: Star, label: 'Average Rating', value: '4.8/5', color: 'text-orange-600' }
              ].map((stat, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                  <div className="flex items-center space-x-3">
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    <span className="text-neutral-600">{stat.label}</span>
                  </div>
                  <span className="font-semibold text-neutral-900">{stat.value}</span>
                </div>
              ))}
            </div>
          </div> */}

          {/* System Health */}
          {/* <div className="bg-white rounded-2xl shadow-lg border border-neutral-200/60 p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-6">System Health</h3>
            <div className="space-y-4">
              {[
                { icon: Zap, label: 'Uptime', value: '99.9%', color: 'bg-primary-100 text-primary-700' },
                { icon: Rocket, label: 'Performance', value: 'Excellent', color: 'bg-info-100 text-info-700' },
                { icon: Shield, label: 'Security', value: 'Protected', color: 'bg-success-100 text-success-700' },
                { icon: Heart, label: 'User Satisfaction', value: '94%', color: 'bg-pink-100 text-pink-700' }
              ].map((metric, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-neutral-50 to-white rounded-xl">
                  <div className="flex items-center space-x-3">
                    <metric.icon className="h-5 w-5 text-neutral-600" />
                    <span className="text-neutral-600">{metric.label}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${metric.color}`}>
                    {metric.value}
                  </span>
                </div>
              ))}
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;