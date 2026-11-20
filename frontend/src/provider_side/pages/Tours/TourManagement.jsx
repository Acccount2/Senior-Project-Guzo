import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableActionCell,
  TableEmpty,
  TableLoading,
  TablePagination,
} from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import StatCard from '../../components/ui/DestStatCard';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { PlusIcon, EditIcon, DeleteIcon, EyeIcon, RefreshIcon, DownloadIcon, CheckIcon, FilterIcon, StarIcon, RouteIcon } from '../../icons/index';
import { providerSideApi, destinationsApi } from '../../../shared/api/api';
import { ConfirmationModal } from '../../components/ui/Modal';

// Tour management page for the provider portal.
// Lists the provider's own tours with search and filters, and supports bulk
// status changes, featured toggling, CSV export, a details modal, and delete.
const TourManagement = () => {
  // Core tour list plus loading flags for the table and the stat cards
  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  // Search text, row selection, and confirmation toggles
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTours, setSelectedTours] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [tourToDelete, setTourToDelete] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [updatingFeatured, setUpdatingFeatured] = useState(null);

  // Controls the details modal and the tour currently shown in it
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingTour, setViewingTour] = useState(null);

  // Pagination values sent to the backend query
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Aggregated counts shown in the stat cards
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    featured: 0,
  });

  // Active filter values sent with every list request
  const [filters, setFilters] = useState({
    destination: '',
    difficulty: '',
    isActive: '',
    isFeatured: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  const navigate = useNavigate();

  // Loads all destinations once so the destination filter can list every option
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const res = await destinationsApi.getAll({ limit: 1000 });
        if (res && res.success) setDestinations(res.data?.destinations || res.data || []);
      } catch (error) {
        console.error('Error fetching destinations:', error);
      }
    };
    fetchDestinations();
  }, []);

  // Refetches the tour list whenever the page, page size, search, or filters change
  useEffect(() => {
    fetchTours();
  }, [currentPage, itemsPerPage, searchTerm, filters]);

  const fetchTours = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm,
        page: currentPage,
        limit: itemsPerPage,
        ...filters,
      };

      const res = await providerSideApi.tours.getAll(params);
      // The API can return a wrapped object, a wrapped list, or a raw array
      if (!res) throw new Error('No response');

      if (res.success && res.data) {
        // The data field can be an object holding tours and total, or a plain list
        if (Array.isArray(res.data)) {
          setTours(res.data);
          setTotalItems(res.total ?? res.data.length);
        } else {
          const toursList = res.data.tours ?? res.data;
          setTours(toursList);
          setTotalItems(res.data.total ?? (Array.isArray(toursList) ? toursList.length : 0));
        }
      } else {
        // Fallback when the API returns an array directly
        if (Array.isArray(res)) {
          setTours(res);
          setTotalItems(res.length);
        } else {
          toast.error('Failed to fetch tours');
        }
      }
    } catch (error) {
      toast.error('Failed to fetch tours');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const res = await providerSideApi.tours.getAll({ limit: 1000 });
      if (res && res.success) {
        const data = Array.isArray(res.data) ? res.data : (res.data.tours ?? res.data);
        const stats = {
          total: data.length,
          active: data.filter(t => t.isActive).length,
          featured: data.filter(t => t.isFeatured).length,
        };
        setStats(stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Deletes a single tour and refreshes the list and stats
  const handleDeleteTour = async (id) => {
    try {
      if (id) {
        const res = await providerSideApi.tours.delete(id);
        if (res && res.success) {
          toast.success('Tour deleted successfully');
          // Step back a page when the deleted row was the last one on this page
          const newTotal = Math.max(0, totalItems - 1);
          const newTotalPages = Math.ceil(newTotal / itemsPerPage) || 1;
          if (currentPage > newTotalPages) setCurrentPage(newTotalPages);
          fetchTours();
          fetchStats();
        } else {
          toast.error(res?.message || 'Error deleting tour');
        }
      }
    } catch (error) {
      toast.error('Error deleting tour');
      console.error(error);
    } finally {
      setShowDeleteConfirm(false);
      setTourToDelete(null);
    }
  };

  // Toggles a single tour between active and inactive
  const handleToggleActive = async (tour) => {
    try {
      const res = await providerSideApi.tours.update(tour._id, { isActive: !tour.isActive });
      if (res && res.success) {
        toast.success(`Tour ${!tour.isActive ? 'activated' : 'deactivated'} successfully`);
        fetchTours();
        fetchStats();
      } else {
        toast.error(res?.message || 'Error updating tour');
      }
    } catch (error) {
      toast.error('Error updating tour');
      console.error(error);
    }
  };

  // Toggles the featured flag for a single tour
  const handleToggleFeatured = async (tour) => {
    try {
      setUpdatingFeatured(tour._id);

      const res = await providerSideApi.tours.toggleFeatured(tour._id);

      if (res && res.success) {
        toast.success(`Tour ${!tour.isFeatured ? 'added to' : 'removed from'} featured successfully`);
        fetchTours();
        fetchStats();
      } else {
        toast.error(res?.message || 'Error updating featured status');
      }
    } catch (error) {
      toast.error('Error updating featured status');
      console.error(error);
    } finally {
      setUpdatingFeatured(null);
    }
  };

  // Applies a new active state to every selected tour
  const handleBulkStatusUpdate = async (status) => {
    if (selectedTours.length === 0) return;
    try {
      setBulkActionLoading(true);
      await Promise.all(selectedTours.map(id => providerSideApi.tours.update(id, { isActive: status })));
      toast.success(`${selectedTours.length} tours updated successfully`);
      setSelectedTours([]);
      fetchTours();
      fetchStats();
    } catch (error) {
      toast.error('Failed to update tours');
      console.error(error);
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Selects every row or clears the selection when all are already selected
  const handleSelectAll = () => {
    setSelectedTours(prev => (prev.length === tours.length ? [] : tours.map(t => t._id)));
  };

  // Adds or removes a single row from the current selection
  const handleSelectTour = (id) => {
    setSelectedTours(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  // Stores new filter values and returns to the first page
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  // Loads one tour and opens the details modal
  const handleViewTour = async (id) => {
    try {
      const res = await providerSideApi.tours.getById(id);
      if (res && res.success) {
        setViewingTour(res.data);
        setShowViewModal(true);
      } else {
        toast.error(res?.message || 'Failed to load tour');
      }
    } catch (err) {
      toast.error('Failed to load tour');
      console.error(err);
    }
  };

  // Sends the user to the edit form for the chosen tour
  const handleEditTour = (id) => {
    navigate(`/provider/tours/${id}/edit`);
  };

  // Builds a CSV file from the currently loaded tours and downloads it
  const handleExportData = () => {
    if (!tours || tours.length === 0) {
      toast('No tours to export');
      return;
    }

    const csvData = tours.map(t => ({
      Title: t.title,
      Destination: typeof t.destination === 'string' ? t.destination : t.destination?.name,
      Status: t.isActive ? 'Active' : 'Inactive',
      Featured: t.isFeatured ? 'Yes' : 'No',
      'Created At': new Date(t.createdAt).toLocaleString(),
    }));

    const header = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const csv = [header, ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tours.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  // Keeps the current page in range when the page size or totals change
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [itemsPerPage, totalItems, currentPage, totalPages]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">My Tours</h1>
          <p className="text-neutral-600 mt-1">Manage your tours, pricing, and scheduling</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" startIcon={<RefreshIcon />} onClick={() => { fetchTours(); fetchStats(); }} disabled={loading}>Refresh</Button>
          <Button variant="outline" startIcon={<DownloadIcon />} onClick={handleExportData}>Export</Button>
          <Link to="/provider/tours/create"><Button startIcon={<PlusIcon />}>Add Tour</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<RouteIcon />} label="Total Tours" value={stats.total} loading={statsLoading} />
        <StatCard icon={<CheckIcon />} label="Active Tours" value={stats.active} loading={statsLoading} />
        <StatCard icon={<StarIcon />} label="Featured Tours" value={stats.featured} loading={statsLoading} />
      </div>

      <FiltersSection
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filters={filters}
        handleFilterChange={handleFilterChange}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        destinations={destinations}
      />

      {selectedTours.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 flex justify-between">
          <span className="text-sm font-medium text-primary-800">{selectedTours.length} tour{selectedTours.length > 1 ? 's' : ''} selected</span>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(true)} disabled={bulkActionLoading}>Activate</Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(false)} disabled={bulkActionLoading}>Deactivate</Button>
          </div>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableCell><input type="checkbox" checked={selectedTours.length === tours.length && tours.length > 0} onChange={handleSelectAll} /></TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Destination</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Featured</TableCell>
            <TableCell>Created At</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading ? (
            <TableLoading colSpan={12} />
          ) : tours.length === 0 ? (
            <TableEmpty colSpan={12} message="No tours found" />
          ) : tours.map(tour => (
            <TableRow key={tour._id}>
              <TableCell><input type="checkbox" checked={selectedTours.includes(tour._id)} onChange={() => handleSelectTour(tour._id)} /></TableCell>
              <TableCell>
                <div className="flex items-center">
                  {tour.isFeatured && <StarIcon className="w-4 h-4 text-yellow-500 mr-1" />}
                  {tour.title}
                </div>
              </TableCell>
              <TableCell>{typeof tour.destination === 'string' ? tour.destination : tour.destination?.name}</TableCell>
              <TableCell>
                <Button size="sm" variant={tour.isActive ? 'success' : 'outline'} onClick={() => handleToggleActive(tour)}>
                  {tour.isActive ? 'Active' : 'Inactive'}
                </Button>
              </TableCell>
              <TableCell>
                <Button
                  size="sm"
                  variant={tour.isFeatured ? 'primary' : 'outline'}
                  onClick={() => handleToggleFeatured(tour)}
                  disabled={updatingFeatured === tour._id}
                >
                  {updatingFeatured === tour._id ? '...' : (tour.isFeatured ? 'Featured' : 'Feature')}
                </Button>
              </TableCell>
              <TableCell>{tour.createdAt ? new Date(tour.createdAt).toLocaleDateString() : '—'}</TableCell>
              <TableCell className="flex items-center space-x-2">
                <Button size="sm" variant="outline" startIcon={<EyeIcon />} onClick={() => handleViewTour(tour._id)} />
                <Button size="sm" variant="outline" startIcon={<EditIcon />} onClick={() => handleEditTour(tour._id)} />
                <Button size="sm" variant="danger" startIcon={<DeleteIcon />} onClick={() => { setTourToDelete(tour._id); setShowDeleteConfirm(true); }} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span>Items per page:</span>
          <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}>
            {[5,10,25,50].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        {totalPages > 1 && (
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={(p) => {
              const page = Math.max(1, Math.min(totalPages, p));
              setCurrentPage(page);
            }}
          />
        )}
      </div>

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => handleDeleteTour(tourToDelete)}
        title="Delete Tour"
        message="Are you sure you want to delete this Tour? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />

      {showViewModal && (
        <ViewTourModal
          isOpen={showViewModal}
          tour={viewingTour}
          onClose={() => setShowViewModal(false)}
        />
      )}
    </div>
  );
};

// Search bar and collapsible filter panel for the tours table
const FiltersSection = ({ searchTerm, setSearchTerm, filters, handleFilterChange, showFilters, setShowFilters, destinations }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <Input placeholder="Search tours..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <Button variant="outline" startIcon={<FilterIcon />} onClick={() => setShowFilters(prev => !prev)}>Filters</Button>
      </div>
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mt-3">
          <select value={filters.destination} onChange={(e) => handleFilterChange({ ...filters, destination: e.target.value })}>
            <option value="">All Destinations</option>
            {destinations.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <select value={filters.difficulty} onChange={(e) => handleFilterChange({ ...filters, difficulty: e.target.value })}>
            <option value="">All Difficulty</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="challenging">Challenging</option>
          </select>
          <select value={filters.isActive} onChange={(e) => handleFilterChange({ ...filters, isActive: e.target.value })}>
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          <select value={filters.isFeatured} onChange={(e) => handleFilterChange({ ...filters, isFeatured: e.target.value })}>
            <option value="">All Featured</option>
            <option value="true">Featured</option>
            <option value="false">Not Featured</option>
          </select>
        </div>
      )}
    </div>
  );
};

// Read only modal that shows the stored fields for a single tour
const ViewTourModal = ({ isOpen, onClose, tour }) => {
  if (!tour) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tour Details"
      size="md"
    >
      <div className="space-y-3">
        <p><strong>Title:</strong> {tour.title}</p>
        <p><strong>Destination:</strong> {typeof tour.destination === 'string' ? tour.destination : tour.destination?.name}</p>
        <p><strong>Category:</strong> {tour.category?.name || '—'}</p>
        <p><strong>Status:</strong> {tour.isActive ? 'Active' : 'Inactive'}</p>
        <p><strong>Featured:</strong> {tour.isFeatured ? 'Yes' : 'No'}</p>
        <p><strong>Created At:</strong> {tour.createdAt ? new Date(tour.createdAt).toLocaleDateString() : '—'}</p>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50"
        >
          Close
        </button>
      </div>
    </Modal>
  );
};

export default TourManagement;
