// Admin destination management page with listing, filters, stats, bulk actions, and a detail modal.

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Table, TableHeader, TableBody, TableRow, TableCell, TableActionCell, TableEmpty, TableLoading, TablePagination } from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal, { ConfirmationModal } from '../../components/ui/Modal';
import { PlusIcon, EditIcon, DeleteIcon, ViewIcon, FilterIcon, SearchIcon, DownloadIcon, UploadIcon, MapPinIcon, StarIcon, EyeIcon, CalendarIcon, TagIcon, CheckIcon, XMarkIcon, RefreshIcon } from '../../icons/index';
import { destinationsApi, adminDestinationsApi, categoriesApi } from '../../../shared/api/api';

// Renders the destination table along with its filters, summary cards, and dialogs.
const DestinationManagement = () => {
  const navigate = useNavigate();

  // Core list data and categories used by the table and the filter dropdown.
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  // Search, category filter, and row selection for the table.
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDestinations, setSelectedDestinations] = useState([]);
  // Visibility flags and loading flags for the various dialogs and bulk actions.
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [destinationToDelete, setDestinationToDelete] = useState(null);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [updatingFeatured, setUpdatingFeatured] = useState(null);

  // View modal state for the read only destination preview.
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingDestination, setViewingDestination] = useState(null);

  // Paging controls for the table query and the pager component.
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Aggregate counters for the summary cards.
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    featured: 0,
    byCategory: {}
  });

  // Boolean filters plus sorting options for the list query.
  const [filters, setFilters] = useState({
    isActive: '',
    region: '',
    isFeatured: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // Load destinations, categories, and stats whenever paging, search, category, or filters change.
  useEffect(() => {
    fetchDestinations();
    fetchCategories();
    fetchStats();
  }, [currentPage, itemsPerPage, searchTerm, selectedCategory, filters]);

  // Load the destination list for the current page using the active filters.
  const fetchDestinations = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        category: selectedCategory,
        ...filters,
      };

      const response = await adminDestinationsApi.getAll(params);

      if (response.success) {
        setDestinations(response.data.destinations || response.data);
        setTotalItems(response.data.total || response.data.length);
      }
    } catch (error) {
      toast.error('Error fetching destinations');
      console.error('Error fetching destinations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load the category options used by the filter dropdown.
  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.getAll();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Compute the summary counters from a large destination fetch.
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await adminDestinationsApi.getAll({ limit: 1000 });
      if (response.success) {
        const data = response.data.destinations || response.data;
        const stats = {
          total: data.length,
          active: data.filter(d => d.isActive).length,
          featured: data.filter(d => d.isFeatured).length,
          byCategory: data.reduce((acc, dest) => {
            const cat = dest.category?.name || 'Uncategorized';
            acc[cat] = (acc[cat] || 0) + 1;
            return acc;
          }, {})
        };
        setStats(stats);
      }
    } catch (error) {
      console.error('Error fetching destination stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Delete one destination then refresh the list.
  const handleDeleteDestination = async (id) => {
    try {
      await adminDestinationsApi.delete(id);
      toast.success('Destination deleted successfully');
      fetchDestinations();
      setShowDeleteConfirm(false);
      setDestinationToDelete(null);
    } catch (error) {
      toast.error('Error deleting destination');
      console.error('Error deleting destination:', error);
    }
  };

  // Fetch one destination and open the read only preview dialog.
  const handleViewDestination = async (id) => {
    try {
      const res = await adminDestinationsApi.getById(id);
      if (res && res.success) {
        setViewingDestination(res.data);
        setShowViewModal(true);
      } else {
        toast.error(res?.message || 'Failed to load destination details');
      }
    } catch (err) {
      toast.error('Failed to load destination details');
      console.error(err);
    }
  };

  // Delete every selected destination then clear the selection.
  const handleBulkDelete = async () => {
    try {
      setBulkActionLoading(true);
      await Promise.all(
        selectedDestinations.map(id => adminDestinationsApi.delete(id))
      );
      toast.success(`${selectedDestinations.length} destinations deleted successfully`);
      setSelectedDestinations([]);
      setShowBulkActions(false);
      fetchDestinations();
    } catch (error) {
      toast.error('Error deleting destinations');
      console.error('Error deleting destinations:', error);
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Set the active flag of every selected destination then refresh the list and stats.
  const handleBulkStatusUpdate = async (status) => {
    try {
      setBulkActionLoading(true);
      await Promise.all(
        selectedDestinations.map(id =>
          adminDestinationsApi.update(id, { isActive: status })
        )
      );
      toast.success(`${selectedDestinations.length} destinations updated successfully`);
      setSelectedDestinations([]);
      setShowBulkActions(false);
      fetchDestinations();
      fetchStats();
    } catch (error) {
      toast.error('Error updating destinations');
      console.error('Error updating destinations:', error);
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Flip the featured flag of one destination, patch local state, and refresh stats.
  const handleToggleFeatured = async (destination) => {
    try {
      setUpdatingFeatured(destination._id);

      const response = await adminDestinationsApi.toggleFeatured(destination._id);

      if (response.success) {
        toast.success(response.message);

        setDestinations(prevDestinations =>
          prevDestinations.map(dest =>
            dest._id === destination._id
              ? { ...dest, isFeatured: !dest.isFeatured }
              : dest
          )
        );

        fetchStats();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating featured status');
    } finally {
      setUpdatingFeatured(null);
    }
  };

  // Flip the active flag of one destination then refresh the list and stats.
  const handleToggleActive = async (destination) => {
    try {
      const newActiveStatus = !destination.isActive;
      await adminDestinationsApi.update(destination._id, {
        isActive: newActiveStatus
      });
      toast.success(`Destination ${newActiveStatus ? 'activated' : 'deactivated'} successfully`);
      fetchDestinations();
      fetchStats();
    } catch (error) {
      toast.error('Error updating destination');
      console.error('Error updating destination:', error);
    }
  };

  // Build and download a CSV file from the currently loaded destinations.
  const handleExportData = () => {
    const csvData = destinations.map(dest => ({
      Name: dest.name,
      Category: dest.category?.name || '',
      Location: dest.location?.name || '',
      Region: dest.region || '',
      Status: dest.isActive ? 'Active' : 'Inactive',
      Featured: dest.isFeatured ? 'Yes' : 'No',
      'Created At': new Date(dest.createdAt).toLocaleDateString(),
    }));

    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'destinations.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Toggle the header checkbox to select or clear every row.
  const handleSelectAll = () => {
    if (selectedDestinations.length === destinations.length) {
      setSelectedDestinations([]);
    } else {
      setSelectedDestinations(destinations.map(dest => dest._id));
    }
  };

  // Add or remove one row id from the selection.
  const handleSelectDestination = (id) => {
    setSelectedDestinations(prev =>
      prev.includes(id)
        ? prev.filter(destId => destId !== id)
        : [...prev, id]
    );
  };

  // Merge new filter values and return to the first page.
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  // Number of pages derived from the total item count.
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">Destination Management</h1>
            <p className="text-neutral-600 mt-1">
              Manage your travel destinations, tours, and experiences
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              startIcon={<RefreshIcon />}
              onClick={() => {
                fetchDestinations();
                fetchStats();
              }}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              startIcon={<DownloadIcon />}
              onClick={handleExportData}
            >
              Export
            </Button>
            <Link to="/admin/destinations/create">
              <Button size="sm" startIcon={<PlusIcon />}>
                Add Destination
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-primary-50 text-primary-600">
              <MapPinIcon className="w-5 h-5" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-neutral-600">Total Destinations</p>
              {statsLoading ? (
                <div className="bg-neutral-200 rounded h-6 w-12 animate-pulse mt-1"></div>
              ) : (
                <p className="text-xl font-bold text-neutral-900">{stats.total}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-success-50 text-success-600">
              <CheckIcon className="w-5 h-5" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-neutral-600">Active</p>
              {statsLoading ? (
                <div className="bg-neutral-200 rounded h-6 w-12 animate-pulse mt-1"></div>
              ) : (
                <p className="text-xl font-bold text-neutral-900">{stats.active}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-yellow-50 text-yellow-600">
              <StarIcon className="w-5 h-5" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-neutral-600">Featured</p>
              {statsLoading ? (
                <div className="bg-neutral-200 rounded h-6 w-12 animate-pulse mt-1"></div>
              ) : (
                <p className="text-xl font-bold text-neutral-900">{stats.featured}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-info-50 text-info-600">
              <TagIcon className="w-5 h-5" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-neutral-600">Categories</p>
              {statsLoading ? (
                <div className="bg-neutral-200 rounded h-6 w-12 animate-pulse mt-1"></div>
              ) : (
                <p className="text-xl font-bold text-neutral-900">{Object.keys(stats.byCategory).length}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h3 className="text-lg font-medium text-neutral-900">Search & Filters</h3>
          <Button
            variant="outline"
            size="sm"
            startIcon={<FilterIcon />}
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Input
              placeholder="Search destinations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              startIcon={<SearchIcon />}
              size="sm"
            />
          </div>
          <div>
            <select
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <select
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
              value={filters.isActive}
              onChange={(e) => handleFilterChange({ ...filters, isActive: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-neutral-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <Input
                  placeholder="Region filter..."
                  value={filters.region}
                  onChange={(e) => handleFilterChange({ ...filters, region: e.target.value })}
                  startIcon={<MapPinIcon />}
                  size="sm"
                />
              </div>
              <div>
                <select
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
                  value={filters.isFeatured}
                  onChange={(e) => handleFilterChange({ ...filters, isFeatured: e.target.value })}
                >
                  <option value="">All Featured Status</option>
                  <option value="true">Featured</option>
                  <option value="false">Not Featured</option>
                </select>
              </div>
              <div>
                <select
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange({ ...filters, sortBy: e.target.value })}
                >
                  <option value="createdAt">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                  <option value="region">Sort by Region</option>
                </select>
              </div>
              <div>
                <select
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange({ ...filters, sortOrder: e.target.value })}
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedDestinations.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <span className="text-sm font-medium text-primary-800">
              {selectedDestinations.length} destination{selectedDestinations.length > 1 ? 's' : ''} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate(true)}
                disabled={bulkActionLoading}
              >
                Activate
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkStatusUpdate(false)}
                disabled={bulkActionLoading}
              >
                Deactivate
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => setShowBulkActions(true)}
                disabled={bulkActionLoading}
              >
                Delete Selected
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableCell isHeader className="w-12">
                  <input
                    type="checkbox"
                    checked={selectedDestinations.length === destinations.length && destinations.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                </TableCell>
                <TableCell isHeader className="min-w-[200px]">Destination</TableCell>
                <TableCell isHeader className="min-w-[120px]">Category</TableCell>
                <TableCell isHeader className="min-w-[120px]">Location</TableCell>
                <TableCell isHeader className="min-w-[100px]">Region</TableCell>
                <TableCell isHeader className="min-w-[100px]">Status</TableCell>
                <TableCell isHeader className="min-w-[100px]">Created</TableCell>
                <TableCell isHeader className="min-w-[140px] text-right">Actions</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableLoading rows={itemsPerPage} columns={9} />
              ) : destinations.length === 0 ? (
                <TableEmpty message="No destinations found" />
              ) : (
                destinations.map((destination) => (
                  <TableRow key={destination._id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedDestinations.includes(destination._id)}
                        onChange={() => handleSelectDestination(destination._id)}
                        className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img
                            className="h-10 w-10 rounded-lg object-cover"
                            src={destination.images?.[0]?.url || '/placeholder-image.jpg'}
                            alt={destination.name}
                            onError={(e) => {
                              e.target.src = '/placeholder-image.jpg';
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <div className="text-sm font-medium text-neutral-900 truncate">
                              {destination.name}
                            </div>
                            {destination.isFeatured && (
                              <StarIcon className="w-4 h-4 text-yellow-500 fill-current" />
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-info-100 text-info-800">
                        {destination.categories?.name || 'Uncategorized'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-neutral-900">
                        {destination.location?.city || destination.location?.name || 'No location'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-neutral-900">
                        {destination.region || 'No region'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        destination.isActive
                          ? 'bg-success-100 text-success-800'
                          : 'bg-danger-100 text-danger-800'
                      }`}>
                        {destination.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-neutral-500">
                        {new Date(destination.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableActionCell>
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => handleViewDestination(destination._id)}
                          disabled={updatingFeatured === destination._id}
                          className="p-1.5 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors"
                          title="View details"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(destination)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            destination.isActive
                              ? 'text-success-600 hover:text-success-700 hover:bg-success-50'
                              : 'text-neutral-400 hover:text-success-600 hover:bg-success-50'
                          }`}
                          title={destination.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {destination.isActive ? <CheckIcon className="w-4 h-4" /> : <XMarkIcon className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleToggleFeatured(destination)}
                          disabled={updatingFeatured === destination._id}
                          className={`p-1.5 rounded-lg transition-colors ${destination.isFeatured ? 'text-yellow-600 hover:text-yellow-700 bg-yellow-50' : 'text-neutral-400 hover:text-yellow-600 hover:bg-yellow-50'} ${updatingFeatured === destination._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title={destination.isFeatured ? 'Remove from featured' : 'Add to featured'}
                        >
                          {updatingFeatured === destination._id ? (
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <StarIcon className="w-4 h-4" />
                          )}
                        </button>
                        <Link
                          to={`/admin/destinations/${destination._id}/edit`}
                          className="p-1.5 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
                          title="Edit destination"
                        >
                          <EditIcon className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => {
                            setDestinationToDelete(destination);
                            setShowDeleteConfirm(true);
                          }}
                          className="p-1.5 text-danger-600 hover:text-danger-700 hover:bg-danger-50 rounded-lg transition-colors"
                          title="Delete destination"
                        >
                          <DeleteIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </TableActionCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {!loading && destinations.length > 0 && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(newItemsPerPage) => {
            setItemsPerPage(newItemsPerPage);
            setCurrentPage(1);
          }}
        />
      )}

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => handleDeleteDestination(destinationToDelete._id)}
        title="Delete Destination"
        message={`Are you sure you want to delete "${destinationToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmationModal
        isOpen={showBulkActions}
        onClose={() => setShowBulkActions(false)}
        onConfirm={handleBulkDelete}
        title="Delete Multiple Destinations"
        message={`Are you sure you want to delete ${selectedDestinations.length} destinations? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
        isLoading={bulkActionLoading}
      />

      {showViewModal && (
        <ViewDestinationModal
          destination={viewingDestination}
          onClose={() => setShowViewModal(false)}
        />
      )}
    </div>
  );
};

// Overlay dialog that shows the read only details of one destination.
const ViewDestinationModal = ({ destination, onClose }) => {
  if (!destination) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{destination.name}</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-700">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Details</h3>
            <p><strong>Region:</strong> {destination.region}</p>
            <p><strong>Category:</strong> {destination.category?.name || 'N/A'}</p>
            <p><strong>Location:</strong> {destination.location?.city || 'N/A'}</p>
            <p><strong>Duration:</strong> {destination.duration}</p>
            <p><strong>Difficulty:</strong> {destination.difficulty}</p>
            <p><strong>Best Time:</strong> {destination.bestTimeToVisit}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Status & Pricing</h3>
            <p><strong>Status:</strong> {destination.isActive ? 'Active' : 'Inactive'}</p>
            <p><strong>Featured:</strong> {destination.isFeatured ? 'Yes' : 'No'}</p>
            <p><strong>Price Range:</strong> ${destination.priceRange?.min} - ${destination.priceRange?.max}</p>
            <p><strong>Avg Rating:</strong> {destination.ratingAvg} ({destination.ratingCount} reviews)</p>
          </div>
        </div>

        {destination.shortDescription && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Short Description</h3>
            <p>{destination.shortDescription}</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
};

export default DestinationManagement;
