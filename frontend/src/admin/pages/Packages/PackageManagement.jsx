import React, { useState, useEffect } from 'react';
import  StatCard  from '../../components/ui/DestStatCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Link, useNavigate } from 'react-router-dom';
import { adminPackagesApi } from '../../../shared/api/api';
import { toast } from 'react-hot-toast';
import { Table, TableHeader, TableBody, TableRow, TableCell, TableActionCell, TableEmpty, TableLoading, TablePagination } from '../../components/ui/Table';
import { PlusIcon, EditIcon, DeleteIcon, RefreshIcon, FilterIcon, DollarSignIcon, StarIcon, CheckIcon, RouteIcon } from '../../icons/index';
import { ConfirmationModal } from '../../components/ui/Modal';

const PackageManagement = () => {
  // Departure modal state
  const [showDepartureModal, setShowDepartureModal] = useState(false);
  const [departureModalPkg, setDepartureModalPkg] = useState(null);
  const [packages, setPackages] = useState([]);
  // departures state removed; use package.departures directly
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, featured: 0, avgPrice: 0 });
  const [filters, setFilters] = useState({ search: '', tour: '', provider: '', minPrice: '', maxPrice: '', isActive: '', isFeatured: '' });
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [itemsPerPage, currentPage, filters]);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const res = await adminPackagesApi.getAllPackages({ 
        ...filters,
        page: currentPage,
        limit: itemsPerPage
      });
      if (res.success) {
        const pkgs = res.data.packages || res.data || [];
        setPackages(pkgs);
        // Always use total from backend if available
        setTotalItems(typeof res.data.total === 'number' ? res.data.total : pkgs.length);
      }
    } catch (error) {
      toast.error('Failed to fetch packages');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await adminPackagesApi.getAllPackages({});
      if (res.success) {
        const pkgs = res.data.packages || res.data || [];
        const total = typeof res.data.total === 'number' ? res.data.total : pkgs.length;
        const active = typeof res.data.totalActive === 'number' ? res.data.totalActive : pkgs.filter(p => p.isActive).length;
        setStats({
          total,
          active,
          avgPrice: pkgs.length > 0 ? Math.round(pkgs.reduce((sum, p) => sum + (p.price || 0), 0) / pkgs.length) : 0
        });
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setStatsLoading(false);
    }
  };
  const handleBulkStatusUpdate = async (status) => {
    if (selectedPackages.length === 0) return;
    try {
      await Promise.all(selectedPackages.map(id => adminPackagesApi.updatePackage(id, { isActive: status })));
      toast.success(`${selectedPackages.length} packages updated successfully`);
      setSelectedPackages([]);
      fetchPackages();
      fetchStats();
    } catch (error) {
      toast.error('Failed to update packages');
    }
  };

  // const handleBulkFeaturedUpdate = async (featuredStatus) => {
  //   if (selectedPackages.length === 0) return;
  //   try {
  //     await Promise.all(selectedPackages.map(id => adminPackagesApi.updatePackage(id, { isFeatured: featuredStatus })));
  //     toast.success(`${selectedPackages.length} packages ${featuredStatus ? 'featured' : 'unfeatured'} successfully`);
  //     setSelectedPackages([]);
  //     fetchPackages();
  //     fetchStats();
  //   } catch (error) {
  //     toast.error('Failed to update packages');
  //   }
  // };

  const handleSelectAll = () => {
    setSelectedPackages(prev => (prev.length === packages.length ? [] : packages.map(p => p._id)));
  };

  const handleSelectPackage = (id) => {
    setSelectedPackages(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleFilterChange = (newFilters) => {
  setFilters(newFilters);
  setCurrentPage(1);
  fetchPackages();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      try {
        await adminPackagesApi.deletePackage(id);
        toast.success('Package deleted successfully');
        fetchPackages();
        fetchStats();
        setShowDeleteConfirm(false);
        setPackageToDelete(null);
      } catch (error) {
        toast.error('Failed to delete package');
      }
    }
  }

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Package Management</h1>
          <p className="text-neutral-600 mt-1">Oversee all available tour packages</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" startIcon={<RefreshIcon />} onClick={() => { fetchPackages(); fetchStats(); }} disabled={loading}>Refresh</Button>
          <Link to="/admin/packages/create">
            <Button startIcon={<PlusIcon />}>Add Package</Button>
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<RouteIcon />} label="Total Packages" value={stats.total} loading={statsLoading} />
        <StatCard icon={<CheckIcon />} label="Active Packages" value={stats.active} loading={statsLoading} />
        {/* <StatCard icon={<StarIcon />} label="Featured Packages" value={stats.featured} loading={statsLoading} /> */}
        <StatCard icon={<DollarSignIcon />} label="Avg Price" value={`$${stats.avgPrice}`} loading={statsLoading} />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <Input placeholder="Search packages..." value={filters.search} onChange={(e) => handleFilterChange({ ...filters, search: e.target.value })} />
          <Button variant="outline" startIcon={<FilterIcon />} onClick={() => setShowFilters(prev => !prev)}>Filters</Button>
        </div>
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t">
            <Input type="text" placeholder="Tour" value={filters.tour} onChange={e => handleFilterChange({ ...filters, tour: e.target.value })} />
            <select className="w-full px-3 py-2 border border-neutral-300 rounded-lg" value={filters.isActive} onChange={e => handleFilterChange({ ...filters, isActive: e.target.value })}>
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            {/* <select className="w-full px-3 py-2 border border-neutral-300 rounded-lg" value={filters.isFeatured} onChange={e => handleFilterChange({ ...filters, isFeatured: e.target.value })}>
              <option value="">All Featured</option>
              <option value="true">Featured</option>
              <option value="false">Not Featured</option>
            </select> */}
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedPackages.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 flex justify-between">
          <span className="text-sm font-medium text-primary-800">{selectedPackages.length} package{selectedPackages.length > 1 ? 's' : ''} selected</span>
          <div className="flex items-center space-x-3">
            <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(true)}>Activate</Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(false)}>Deactivate</Button>
            {/* <Button size="sm" variant="outline" onClick={() => handleBulkFeaturedUpdate(true)}>Feature</Button>
            <Button size="sm" variant="outline" onClick={() => handleBulkFeaturedUpdate(false)}>Unfeature</Button> */}
            {/* Bulk delete removed for clarity */}
          </div>
        </div>
      )}

      {/* Packages Table */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableCell isHeader><input type="checkbox" checked={selectedPackages.length === packages.length && packages.length > 0} onChange={handleSelectAll} /></TableCell>
              <TableCell isHeader>Name</TableCell>
              <TableCell isHeader>Tour</TableCell>
              <TableCell isHeader>Provider</TableCell>
              <TableCell isHeader>Price</TableCell>
              <TableCell isHeader>Departures</TableCell>
              <TableCell isHeader>Status</TableCell>
              {/* <TableCell isHeader>Featured</TableCell> */}
              <TableCell isHeader>Actions</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableLoading colSpan={8} />
            ) : packages.length === 0 ? (
              <TableEmpty colSpan={8} message="No packages found" />
            ) : (
              packages.map((pkg) => (
                <TableRow key={pkg._id}>
                  <TableCell><input type="checkbox" checked={selectedPackages.includes(pkg._id)} onChange={() => handleSelectPackage(pkg._id)} /></TableCell>
                  <TableCell>{pkg.name}</TableCell>
                  <TableCell>{pkg.tour?.title}</TableCell>
                  <TableCell>{pkg.provider?.companyName}</TableCell>
                  <TableCell>${pkg.price?.toLocaleString()}</TableCell>
                  <TableCell>
                    {pkg.departures && pkg.departures.length > 0 ? (
                      <>
                        <button className="font-semibold text-primary-700 underline" onClick={() => { setDepartureModalPkg(pkg); setShowDepartureModal(true); }}>
                          {pkg.departures.length} total
                        </button><br />
                        <span className="text-xs text-neutral-600">Next: {pkg.departures[0].date ? new Date(pkg.departures[0].date).toLocaleDateString() : 'N/A'}</span>
                      </>
                    ) : (
                      <span className="text-neutral-400">None</span>
                    )}
                  </TableCell>
  {/* Departure Details Modal */}
  {showDepartureModal && departureModalPkg && (
    <ConfirmationModal
      isOpen={showDepartureModal}
      onClose={() => setShowDepartureModal(false)}
      title={`Departures for ${departureModalPkg.name}`}
      message={
        <div className="space-y-2">
          {departureModalPkg.departures.map((dep, idx) => (
            <div key={dep._id || idx} className="border-b pb-2">
              <div><span className="font-semibold">Date:</span> {dep.date ? new Date(dep.date).toLocaleDateString() : 'N/A'}</div>
              <div><span className="font-semibold">Slots:</span> {dep.slots_available ?? 'N/A'}</div>
              <div><span className="font-semibold">Status:</span> {dep.status ?? 'N/A'}</div>
            </div>
          ))}
        </div>
      }
      confirmText="Close"
      variant="default"
      onConfirm={() => setShowDepartureModal(false)}
    />
  )}
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${pkg.isActive ? 'bg-success-100 text-success-800' : 'bg-danger-100 text-danger-800'}`}>
                      {pkg.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  {/* <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${pkg.isFeatured ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-800'}`}>
                      {pkg.isFeatured ? 'Featured' : 'No'}
                    </span>
                  </TableCell> */}
                  <TableActionCell>
                    <Link to={`/admin/packages/${pkg._id}/edit`} className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg">
                      <EditIcon className="w-4 h-4" />
                    </Link>
                    <button onClick={() => { setPackageToDelete(pkg._id); setShowDeleteConfirm(true); }} className="p-1.5 text-danger-600 hover:bg-danger-50 rounded-lg">
                      <DeleteIcon className="w-4 h-4" />
                    </button>
                  </TableActionCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!loading && packages.length > 0 && (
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

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => handleDelete(packageToDelete)}
        title="Delete Package"
        message="Are you sure you want to delete this package? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default PackageManagement;