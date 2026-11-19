// pages/tour-providers/TourProviderManagement.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminTourProvidersApi } from '../../../shared/api/api';
import { 
  PlusIcon, 
  XIcon, 
  SearchIcon, 
  FilterIcon, 
  EyeIcon, 
  CheckCircleIcon, 
  PencilIcon, 
  TrashIcon,
  ChartBarIcon,
  DownloadIcon,
  RefreshIcon
} from '../../icons/index';
import Button from '../../components/ui/Button';

const TourProviderManagement = () => {
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    status: 'all',
    country: '',
    sort: 'newest'
  });
  const [provider, setProvider] = useState(null);
  const [stats, setStats] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  useEffect(() => {
    fetchProviders();
    fetchStats();
  }, [filters]);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const response = await adminTourProvidersApi.getAll(filters);
      if (response.success) {
        setProviders(response.data.docs || response.data);
        setPagination({
          page: response.data.page,
          totalPages: response.data.totalPages,
          total: response.data.total
        });
      }
    } catch (error) {
      console.error('Error fetching tour providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await adminTourProvidersApi.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };
const handleVerify = async (providerId) => {
  try {
    const response = await adminTourProvidersApi.verify(providerId); // use the proper API helper

    if (response.success) {
      // Refresh providers list and stats
      fetchProviders();
      fetchStats();

      alert('Provider verified successfully!');
    } else {
      alert(response.message || 'Failed to verify provider');
    }
  } catch (error) {
    console.error('Error verifying provider:', error);
    alert(error.response?.data?.message || 'Server error');
  }
};




  const handleDelete = async (providerId) => {
    if (window.confirm('Are you sure you want to delete this tour provider?')) {
      try {
        const response = await adminTourProvidersApi.delete(providerId);
        if (response.success) {
          setProviders(providers.filter(p => p._id !== providerId));
          fetchStats(); // Refresh stats after deletion
        }
      } catch (error) {
        console.error('Error deleting provider:', error);
      }
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const handleExport = async () => {
  setExportLoading(true);
  try {
    const response = await adminTourProvidersApi.export();
    if (response.success) {
      const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tour-providers-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Error exporting data:', error);
  } finally {
    setExportLoading(false);
  }
};


  const handleRefresh = () => {
    fetchProviders();
    fetchStats();
  };

  const getStatusBadge = (isVerified) => {
    return isVerified 
      ? 'bg-success-100 text-success-800 border-success-200' 
      : 'bg-yellow-100 text-yellow-800 border-yellow-200';
  };

  const getRatingColor = (rating) => {
    if (!rating) return 'text-neutral-400';
    if (rating >= 4.5) return 'text-success-600';
    if (rating >= 4.0) return 'text-info-600';
    if (rating >= 3.0) return 'text-yellow-600';
    return 'text-danger-600';
  };

  if (loading && !providers.length) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-success-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Tour Provider Management</h1>
          <p className="text-neutral-600 mt-2">Manage and monitor all tour providers in one place</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            startIcon={<DownloadIcon />}
            loading={exportLoading}
            onClick={handleExport}
            className="whitespace-nowrap"
          >
            Export Data
          </Button>
          <Button
            variant="outline"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            className="whitespace-nowrap"
          >
            Refresh
          </Button>
          <Link to="/admin/tour-providers/create">
            <Button startIcon={<PlusIcon />} className="whitespace-nowrap">
              Add Provider
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Total Providers</p>
                <p className="text-2xl font-bold text-neutral-900">{stats.totalProviders || 0}</p>
              </div>
              <div className="p-3 bg-info-50 rounded-lg">
                <ChartBarIcon className="w-6 h-6 text-info-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Verified</p>
                <p className="text-2xl font-bold text-success-600">{stats.verifiedProviders || 0}</p>
              </div>
              <div className="p-3 bg-success-50 rounded-lg">
                <CheckCircleIcon className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.totalProviders - stats.verifiedProviders || 0}</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <EyeIcon className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-600">Avg Rating</p>
                <p className="text-2xl font-bold text-purple-600">{stats.avgRating ? stats.avgRating.toFixed(1) : 'N/A'}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <span className="text-lg font-bold text-purple-600">⭐</span>
              </div>
            </div>
          </div> */}
        </div>
      )}
{/* Enhanced Modern Filters Section */}
<div className="bg-white rounded-2xl p-6 shadow-lg border border-neutral-100">
  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
    <div>
      <h3 className="text-xl font-semibold text-neutral-900 bg-gradient-to-r from-neutral-900 to-neutral-700 bg-clip-text text-transparent">
        Advanced Filters
      </h3>
      <p className="text-sm text-neutral-500 mt-1">
        Refine your search with precision filters
      </p>
    </div>
    
    <div className="flex items-center gap-3">
      <Button
        variant="ghost"
        size="sm"
        className="group hover:bg-neutral-50 transition-all duration-200"
        onClick={() => {
          setFilters({
            page: 1,
            limit: 10,
            search: '',
            status: 'all',
            country: '',
            sort: 'newest'
          });
        }}
      >
        <RefreshIcon className="w-4 h-4 mr-1 group-hover:rotate-180 transition-transform duration-300" />
        Reset All
      </Button>
      
      <Button
        variant={showFilters ? "primary" : "outline"}
        size="sm"
        startIcon={
          <div className="relative">
            <FilterIcon className="w-4 h-4" />
            {filters.status !== 'all' || filters.country || filters.sort !== 'newest' ? (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
            ) : null}
          </div>
        }
        onClick={() => setShowFilters(!showFilters)}
        className="transition-all duration-200 hover:shadow-md"
      >
        {showFilters ? 'Hide Filters' : 'Show Filters'}
        {(filters.status !== 'all' || filters.country || filters.sort !== 'newest') && (
          <span className="ml-1.5 bg-success-100 text-success-800 text-xs px-2 py-0.5 rounded-full">
            Active
          </span>
        )}
      </Button>
    </div>
  </div>

  {/* Main Search Bar */}
  <div className="relative group">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <SearchIcon className="h-5 w-5 text-neutral-400 group-focus-within:text-success-500 transition-colors duration-200" />
    </div>
    <input
      type="text"
      value={filters.search}
      onChange={(e) => handleFilterChange('search', e.target.value)}
      placeholder="Search providers, locations, specialties..."
      className="w-full pl-10 pr-12 py-4 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-success-500 focus:border-transparent 
                 transition-all duration-200 placeholder-neutral-400 text-neutral-900 bg-neutral-50/50
                 hover:bg-white hover:shadow-sm focus:bg-white focus:shadow-md"
    />
    {filters.search && (
      <button
        onClick={() => handleFilterChange('search', '')}
        className="absolute inset-y-0 right-0 pr-3 flex items-center"
      >
        <XIcon className="h-5 w-5 text-neutral-400 hover:text-neutral-600 transition-colors duration-200" />
      </button>
    )}
  </div>

  {/* Advanced Filters Panel */}
  {showFilters && (
    <div className="mt-6 pt-6 border-t border-neutral-200 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        
        {/* Status Filter */}
        <div className="space-y-2">
          <label className=" text-sm font-medium text-neutral-700 flex items-center gap-2">
            <span className="w-2 h-2 bg-success-500 rounded-full"></span>
            Verification Status
          </label>
          <div className="bg-neutral-50/50 p-3 rounded-xl border border-neutral-200">
            {['all', 'verified', 'pending'].map((status) => (
              <label key={status} className="flex items-center gap-3 py-2 cursor-pointer group">
                <div className="relative">
                  <input
                    type="radio"
                    name="status"
                    value={status}
                    checked={filters.status === status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 transition-all duration-200 group-hover:border-success-400 ${
                    filters.status === status 
                      ? 'border-success-500 bg-success-500 ring-2 ring-success-200' 
                      : 'border-neutral-300 bg-white'
                  }`}>
                    {filters.status === status && (
                      <div className="w-1.5 h-1.5 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                </div>
                <span className="text-sm text-neutral-700 capitalize group-hover:text-neutral-900 transition-colors duration-200">
                  {status === 'all' ? 'All Status' : status}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Sort Filter */}
        <div className="space-y-2">
          <label className=" text-sm font-medium text-neutral-700 flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            Sort By
          </label>
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-purple-500 
                         focus:border-transparent bg-white appearance-none cursor-pointer
                         transition-all duration-200 hover:shadow-sm focus:shadow-md"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="rating">Highest Rating</option>
              <option value="name">Company Name (A-Z)</option>
              <option value="name_desc">Company Name (Z-A)</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

      </div>

      {/* Active Filters Badges */}
      {(filters.status !== 'all' || filters.country || filters.sort !== 'newest' || filters.minRating) && (
        <div className="mt-6 pt-4 border-t border-neutral-200">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-neutral-500">Active filters:</span>
            {filters.status !== 'all' && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-success-100 text-success-800 text-sm rounded-full">
                Status: {filters.status}
                <button
                  onClick={() => handleFilterChange('status', 'all')}
                  className="hover:text-success-900"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.country && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-info-100 text-info-800 text-sm rounded-full">
                Country: {filters.country}
                <button
                  onClick={() => handleFilterChange('country', '')}
                  className="hover:text-info-900"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.sort !== 'newest' && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
                Sort: {filters.sort}
                <button
                  onClick={() => handleFilterChange('sort', 'newest')}
                  className="hover:text-purple-900"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.minRating && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded-full">
                Rating: {filters.minRating}+
                <button
                  onClick={() => handleFilterChange('minRating', null)}
                  className="hover:text-yellow-900"
                >
                  <XIcon className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )}

  {/* Quick Stats */}
  <div className="mt-4 pt-4 border-t border-neutral-200">
    <div className="flex items-center justify-between text-xs text-neutral-500">
      <span>Showing {providers.length} of {pagination.total} providers</span>
      <span>Last updated: {new Date().toLocaleTimeString()}</span>
    </div>
  </div>
</div>


      {/* Providers Table */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Company</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Contact Info</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Location</th>
                {/* <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Rating</th> */}
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {providers.map(provider => (
                <tr key={provider._id} className="hover:bg-neutral-50 transition-colors duration-150">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {provider.logo ? (
                          <img 
                            className="h-12 w-12 rounded-lg object-cover border" 
                            src={provider.logo} 
                            alt={provider.companyName} 
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-info-100 to-info-200 border flex items-center justify-center">
                            <span className="text-lg font-bold text-info-600">
                              {provider.companyName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-neutral-900">{provider.companyName}</div>
                        <div className="text-xs text-neutral-500">Reg: {provider.businessRegistrationNumber}</div>
                        {provider.specialties && provider.specialties.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {provider.specialties.slice(0, 2).map((specialty, index) => (
                              <span key={index} className="px-2 py-1 bg-neutral-100 text-xs text-neutral-600 rounded-full">
                                {specialty}
                              </span>
                            ))}
                            {provider.specialties.length > 2 && (
                              <span className="px-2 py-1 bg-neutral-100 text-xs text-neutral-600 rounded-full">
                                +{provider.specialties.length - 2} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-neutral-900">{provider.contactPerson.firstName} {provider.contactPerson.lastName}</div>
                    <div className="text-sm text-neutral-500">{provider.contactPerson.email}</div>
                    <div className="text-sm text-neutral-500">{provider.contactPerson.phone}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-neutral-900">
                      {provider.businessAddress.city}, {provider.businessAddress.state}
                    </div>
                    <div className="text-sm text-neutral-500">{provider.businessAddress.country}</div>
                  </td>
                  {/* <td className="px-6 py-4">
                    <div className={`text-lg font-bold ${getRatingColor(provider.rating)}`}>
                      {provider.rating || 'N/A'}
                      {provider.rating && <span className="text-xs text-neutral-400">/5</span>}
                    </div>
                    {provider.reviewCount > 0 && (
                      <div className="text-xs text-neutral-500">{provider.reviewCount} reviews</div>
                    )}
                  </td> */}
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(provider.isVerified)}`}>
                      {provider.isVerified ? 'Verified' : 'Pending Review'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedProvider(provider)}
                        className="p-2 text-neutral-600 hover:text-info-600 hover:bg-info-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      
                      {!provider.isVerified && (
                        <button
                          onClick={() => handleVerify(provider._id)}
                          className="p-2 text-neutral-600 hover:text-success-600 hover:bg-success-50 rounded-lg transition-colors"
                          title="Verify Provider"
                        >
                          <CheckCircleIcon className="w-4 h-4" />
                        </button>
                      )}
                      
                      <Link
                        to={`/admin/tour-providers/${provider._id}/edit`}
                        className="p-2 text-neutral-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit Provider"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Link>
                      
                      <Link
                        to={`/admin/tour-providers/${provider._id}/tours`}
                        className="p-2 text-neutral-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="View Tours"
                      >
                        <span className="text-sm font-medium">Tours</span>
                      </Link>
                      
                      <button
                        onClick={() => handleDelete(provider._id)}
                        className="p-2 text-neutral-600 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                        title="Delete Provider"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {providers.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-neutral-400 mb-4">No tour providers found</div>
            <Link to="/admin/tour-providers/create">
              <Button startIcon={<PlusIcon />}>Add Your First Provider</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages && pagination.totalPages > 1 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <div className="text-sm text-neutral-700">
              Showing <span className="font-semibold">{(filters.page - 1) * filters.limit + 1}</span> to{' '}
              <span className="font-semibold">{Math.min(filters.page * filters.limit, pagination.total)}</span> of{' '}
              <span className="font-semibold">{pagination.total}</span> results
            </div>
            
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(filters.page - 1)}
                disabled={filters.page === 1}
              >
                Previous
              </Button>
              
              {[...Array(pagination.totalPages)].map((_, i) => (
                <Button
                  key={i + 1}
                  variant={filters.page === i + 1 ? "primary" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(i + 1)}
                  className="min-w-[40px]"
                >
                  {i + 1}
                </Button>
              ))}
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(filters.page + 1)}
                disabled={filters.page === pagination.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
{/* Provider Detail Modal */}
{selectedProvider && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
    <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl">
      
      {/* Modal Header */}
      <div className="sticky top-0 bg-white border-b border-neutral-200 p-6 flex justify-between items-center rounded-t-2xl">
        <h3 className="text-xl font-semibold text-neutral-900">Provider Details</h3>
        <button
          onClick={() => setSelectedProvider(null)}
          className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
        >
          <XIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {selectedProvider?.logo && (
            <img 
              src={selectedProvider.logo} 
              alt={selectedProvider.companyName} 
              className="w-24 h-24 rounded-xl object-cover border"
            />
          )}
          <div className="flex-1">
            <h4 className="text-2xl font-bold text-neutral-900">{selectedProvider?.companyName || 'N/A'}</h4>
            <p className="text-neutral-600 mt-1">{selectedProvider?.description || 'No description provided'}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusBadge(selectedProvider?.isVerified)}`}>
                {selectedProvider?.isVerified ? 'Verified' : 'Pending Verification'}
              </span>
              {/* {selectedProvider?.rating && (
                <span className="px-3 py-1 bg-info-100 text-info-800 rounded-full text-sm font-medium">
                  ⭐ {selectedProvider.rating} ({selectedProvider.reviewCount || 0} reviews)
                </span>
              )} */}
            </div>
          </div>
        </div>

        {/* Grid Layout for Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Contact Information */}
          <div className="space-y-4">
            <h5 className="text-lg font-semibold text-neutral-900">Contact Information</h5>
            <div className="space-y-2">
              <div>
                <span className="text-sm font-medium text-neutral-600">Contact Person:</span>
                <p className="text-neutral-900">{selectedProvider?.contactPerson?.firstName || ''} {selectedProvider?.contactPerson?.lastName || ''}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-neutral-600">Email:</span>
                <p className="text-neutral-900">{selectedProvider?.contactPerson?.email || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-neutral-600">Phone:</span>
                <p className="text-neutral-900">{selectedProvider?.contactPerson?.phone || 'N/A'}</p>
              </div>
              {selectedProvider?.website && (
                <div>
                  <span className="text-sm font-medium text-neutral-600">Website:</span>
                  <a href={selectedProvider.website} target="_blank" rel="noopener noreferrer" className="text-info-600 hover:underline">
                    {selectedProvider.website}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Business Information */}
          <div className="space-y-4">
            <h5 className="text-lg font-semibold text-neutral-900">Business Information</h5>
            <div className="space-y-2">
              <div>
                <span className="text-sm font-medium text-neutral-600">Registration Number:</span>
                <p className="text-neutral-900">{selectedProvider?.businessRegistrationNumber || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-neutral-600">Years in Business:</span>
                <p className="text-neutral-900">{selectedProvider?.yearsInBusiness || 'Not specified'}</p>
              </div>
              {selectedProvider?.specialties?.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-neutral-600">Specialties:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedProvider.specialties.map((spec, i) => (
                      <span key={i} className="px-2 py-1 bg-neutral-100 text-xs text-neutral-600 rounded-full">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-4">
            <h5 className="text-lg font-semibold text-neutral-900">Business Address</h5>
            <div className="space-y-2">
              <div>
                <span className="text-sm font-medium text-neutral-600">Street:</span>
                <p className="text-neutral-900">{selectedProvider?.businessAddress?.street || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-neutral-600">City:</span>
                <p className="text-neutral-900">{selectedProvider?.businessAddress?.city || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-neutral-600">State:</span>
                <p className="text-neutral-900">{selectedProvider?.businessAddress?.state || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-neutral-600">Country:</span>
                <p className="text-neutral-900">{selectedProvider?.businessAddress?.country || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-neutral-600">ZIP Code:</span>
                <p className="text-neutral-900">{selectedProvider?.businessAddress?.zipCode || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-4">
            <h5 className="text-lg font-semibold text-neutral-900">Additional Details</h5>
            <div className="space-y-2">
              {selectedProvider?.certifications?.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-neutral-600">Certifications:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedProvider.certifications.map((cert, i) => (
                      <span key={i} className="px-2 py-1 bg-success-100 text-xs text-success-800 rounded-full">
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <span className="text-sm font-medium text-neutral-600">Member Since:</span>
                <p className="text-neutral-900">
                  {selectedProvider?.createdAt ? new Date(selectedProvider.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-6 border-t border-neutral-200">
          <Button
            onClick={() => handleVerify(selectedProvider?._id)}
            disabled={selectedProvider?.isVerified}
            variant={selectedProvider?.isVerified ? 'success' : 'primary'}
          >
            {selectedProvider?.isVerified ? 'Verified' : 'Verify'}
          </Button>

          <Link to={`/admin/tour-providers/${selectedProvider?._id}/edit`}>
            <Button variant="outline" startIcon={<PencilIcon />}>
              Edit Provider
            </Button>
          </Link>

          <Link to={`/admin/tour-providers/${selectedProvider?._id}/tours`}>
            <Button variant="outline">
              View Tours
            </Button>
          </Link>

          <Button
            variant="outline"
            onClick={() => setSelectedProvider(null)}
          >
            Close
          </Button>
        </div>

      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default TourProviderManagement;