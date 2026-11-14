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
import ViewTourModal from '../../components/ui/ViewTourModal';
import Button from '../../components/ui/Button'; // Assuming Button is already imported
import StatCard from '../../components/ui/DestStatCard'; // New import
import Input from '../../components/ui/Input';
import { PlusIcon, EditIcon, DeleteIcon, EyeIcon, RefreshIcon, DownloadIcon, CheckIcon, XMarkIcon, FilterIcon, DollarSignIcon, CalendarIcon, StarIcon, UsersIcon, RouteIcon } from '../../icons/index';
import { adminToursApi, adminDestinationsApi } from '../../../shared/api/api';
import { ConfirmationModal } from '../../components/ui/Modal';

const TourManagement = () => {
  // State
  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTours, setSelectedTours] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [tourToDelete, setTourToDelete] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [updatingFeatured, setUpdatingFeatured] = useState(null);

  // View modal
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingTour, setViewingTour] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    featured: 0,
    totalBookings: 0,
    avgPrice: 0
  });

  // Filters
  const [filters, setFilters] = useState({
    destination: '',
    minPrice: '',
    maxPrice: '',
    difficulty: '',
    isActive: '',
    isFeatured: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  const navigate = useNavigate();

  // Fetch destinations for filters
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const res = await adminDestinationsApi.getAll({ limit: 1000 });
        if (res && res.success) setDestinations(res.data?.destinations || res.data || []);
      } catch (error) {
        console.error('Error fetching destinations:', error);
      }
    };
    fetchDestinations();
  }, []);

  // Fetch tours whenever filters, search, or pagination change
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

      const res = await adminToursApi.getAll(params);
      // support either shape: { success:true, data:{tours, total} } or { success: true, data: tours } or raw array
      if (!res) throw new Error('No response');

      if (res.success && res.data) {
        // res.data might be {tours, total} or an array
        if (Array.isArray(res.data)) {
          setTours(res.data);
          setTotalItems(res.total ?? res.data.length);
        } else {
          const toursList = res.data.tours ?? res.data;
          setTours(toursList);
          setTotalItems(res.data.total ?? (Array.isArray(toursList) ? toursList.length : 0));
        }
      } else {
        // fallback if api returns raw array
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
      // using admin endpoint to get all tours for stats (limit large)
      const res = await adminToursApi.getAll({ limit: 1000 });
      if (res && res.success) {
        const data = Array.isArray(res.data) ? res.data : (res.data.tours ?? res.data);
        const stats = {
          total: data.length,
          active: data.filter(t => t.isActive).length,
          featured: data.filter(t => t.isFeatured).length,
          totalBookings: data.reduce((sum, t) => sum + (t.bookingsCount || 0), 0),
          avgPrice: data.length > 0 ? Math.round(data.reduce((sum, t) => sum + (t.price || 0), 0) / data.length) : 0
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

  // Handlers
  const handleDeleteTour = async (id) => {
    try {
      if (id) {
        const res = await adminToursApi.delete(id);
        if (res && res.success) {
          toast.success('Tour deleted successfully');
          // if last item on page deleted, go to previous page if needed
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

  const handleToggleActive = async (tour) => {
    try {
      const res = await adminToursApi.update(tour._id, { isActive: !tour.isActive });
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

  const handleToggleFeatured = async (tour) => {
    try {
      setUpdatingFeatured(tour._id);
      
      const res = await adminToursApi.update(tour._id, { isFeatured: !tour.isFeatured });
      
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

  const handleBulkStatusUpdate = async (status) => {
    if (selectedTours.length === 0) return;
    try {
      setBulkActionLoading(true);
      await Promise.all(selectedTours.map(id => adminToursApi.update(id, { isActive: status })));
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

  const handleBulkFeaturedUpdate = async (featuredStatus) => {
    if (selectedTours.length === 0) return;
    try {
      setBulkActionLoading(true);
      await Promise.all(selectedTours.map(id => adminToursApi.update(id, { isFeatured: featuredStatus })));
      toast.success(`${selectedTours.length} tours ${featuredStatus ? 'featured' : 'unfeatured'} successfully`);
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

  const handleSelectAll = () => {
    setSelectedTours(prev => (prev.length === tours.length ? [] : tours.map(t => t._id)));
  };

  const handleSelectTour = (id) => {
    setSelectedTours(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  // View single tour in modal
  const handleViewTour = async (id) => {
    try {
      const res = await adminToursApi.getById(id);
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

  // Handle edit tour
  const handleEditTour = (id) => {
    navigate(`/admin/tours/${id}/edit`);
  };

  const handleExportData = async (useServer = true) => {
    try {
      // If server-side export available, request it with current filters so export matches what user sees
      if (useServer) {
        const params = {
          ...filters,
          search: searchTerm,
          format: 'csv'
        };
        // Build query string
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== '' && v !== null && typeof v !== 'undefined') qs.append(k, v);
        });

        const url = `/api/admin/tours/export?${qs.toString()}`;
        // open in new tab to trigger download
        window.open(url, '_blank');
        return;
      }

      // Client-side fallback: build CSV from currently loaded tours
      if (!tours || tours.length === 0) {
        toast('No tours to export');
        return;
      }

      const csvData = tours.map(t => ({
        Name: t.title,
        Destination: typeof t.destination === 'string' ? t.destination : t.destination?.name,
        Duration: t.duration,
        Difficulty: t.difficulty,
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
    } catch (error) {
      toast.error('Export failed');
      console.error(error);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-success-100 text-success-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'challenging': return 'bg-danger-100 text-danger-800';
      default: return 'bg-neutral-100 text-neutral-800';
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  useEffect(() => {
    // clamp page number if user changes itemsPerPage
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [itemsPerPage, totalItems, currentPage, totalPages]);

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Tour Management</h1>
          <p className="text-neutral-600 mt-1">Manage tour packages, pricing, and scheduling</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" startIcon={<RefreshIcon />} onClick={() => { fetchTours(); fetchStats(); }} disabled={loading}>Refresh</Button>
          <Button variant="outline" startIcon={<DownloadIcon />} onClick={() => handleExportData(true)}>Export (server)</Button>
          <Button variant="outline" startIcon={<DownloadIcon />} onClick={() => handleExportData(false)}>Export (client)</Button>
          <Link to="/admin/tours/create"><Button startIcon={<PlusIcon />}>Add Tour</Button></Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
  <StatCard icon={<RouteIcon />} label="Total Tours" value={stats.total} loading={statsLoading} />
  <StatCard icon={<CheckIcon />} label="Active Tours" value={stats.active} loading={statsLoading} />
  <StatCard icon={<StarIcon />} label="Featured Tours" value={stats.featured} loading={statsLoading} />
      </div>

      {/* Filters & Search */}
      <FiltersSection
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filters={filters}
        handleFilterChange={handleFilterChange}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        destinations={destinations}
      />

      {/* Bulk Actions */}
      {selectedTours.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 flex justify-between">
          <span className="text-sm font-medium text-primary-800">{selectedTours.length} tour{selectedTours.length > 1 ? 's' : ''} selected</span>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(true)} disabled={bulkActionLoading}>Activate</Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(false)} disabled={bulkActionLoading}>Deactivate</Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkFeaturedUpdate(true)} disabled={bulkActionLoading}>Feature</Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkFeaturedUpdate(false)} disabled={bulkActionLoading}>Unfeature</Button>
          </div>
        </div>
      )}

      {/* Tours Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableCell><input type="checkbox" checked={selectedTours.length === tours.length && tours.length > 0} onChange={handleSelectAll} /></TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Destination</TableCell>
            {/*<TableCell>Duration</TableCell>
           <TableCell>Difficulty</TableCell>*/}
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
              {/*<TableCell>{tour.duration} {tour.duration === 1 ? 'day' : 'days'}</TableCell>
              <TableCell><span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(tour.difficulty)}`}>{tour.difficulty || '—'}</span></TableCell>*/}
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
                <Button size="sm" variant="destructive" startIcon={<DeleteIcon />} onClick={() => { setTourToDelete(tour._id); setShowDeleteConfirm(true); }} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination controls (also allow items per page) */}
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

      {/* Modals */}
      {/* {showDeleteConfirm && (
        <ConfirmationModal
          title="Delete Tour"
          message="Are you sure you want to delete this tour? This action cannot be undone."
          onConfirm={() => { if (tourToDelete) handleDeleteTour(tourToDelete); }}
          onCancel={() => { setShowDeleteConfirm(false); setTourToDelete(null); }}
        />
      )} */}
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
          {/* Removed price filters from tour */}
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

export default TourManagement;