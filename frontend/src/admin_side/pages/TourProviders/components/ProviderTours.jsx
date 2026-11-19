import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { adminPackagesApi, adminTourProvidersApi } from '../../../../shared/api/api';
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
} from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import { PlusIcon, EditIcon, DeleteIcon, RefreshIcon } from '../../../icons/index';
import { ConfirmationModal } from '../../../components/ui/Modal';

const ProviderPackages = () => {
  const { id } = useParams(); // Gets the provider ID from URL
  const [provider, setProvider] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    fetchProviderDetails();
    fetchPackages();
  }, [id, currentPage, itemsPerPage]);

  const fetchProviderDetails = async () => {
    try {
      const providerResponse = await adminTourProvidersApi.getById(id);
      if (providerResponse.success) {
        setProvider(providerResponse.data);
      }
    } catch (error) {
      toast.error('Error fetching provider details');
      console.error('Error fetching provider details:', error);
    }
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const packagesResponse = await adminPackagesApi.getPackagesByProvider(id, {
        page: currentPage,
        limit: itemsPerPage
      });
      if (packagesResponse.success && packagesResponse.data) {
        const packagesList = packagesResponse.data.packages ?? packagesResponse.data;
        setPackages(packagesList);
        setTotalItems(packagesResponse.data.total ?? (Array.isArray(packagesList) ? packagesList.length : 0));
      }
    } catch (error) {
      toast.error('Error fetching packages for this provider');
      console.error('Error fetching packages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePackage = async (packageId) => {
    try {
      const res = await adminPackagesApi.deletePackage(packageId);
      if (res && res.success) {
        toast.success('Package deleted successfully');
        fetchPackages();
      } else {
        toast.error(res?.message || 'Error deleting package');
      }
    } catch (error) {
      toast.error('Error deleting package');
      console.error(error);
    } finally {
      setShowDeleteConfirm(false);
      setPackageToDelete(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  if (loading && !provider) return <div className="flex justify-center items-center h-96"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  if (!provider) return <div className="text-center py-10 text-neutral-500">Provider not found.</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              Packages by {provider.companyName}
            </h1>
            <p className="text-neutral-600 mt-1">
              Manage packages offered by {provider.companyName}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              startIcon={<RefreshIcon />}
              onClick={fetchPackages}
              disabled={loading}
            >
              Refresh
            </Button>
            <Link to="/admin/packages/create">
              <Button size="sm" startIcon={<PlusIcon />}>
                Add New Package
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow>
                <TableCell isHeader>Package Name</TableCell>
                <TableCell isHeader>Tour Name</TableCell>
                <TableCell isHeader>Price</TableCell>
                <TableCell isHeader>Duration</TableCell>
                <TableCell isHeader>Actions</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableLoading rows={itemsPerPage} columns={5} />
              ) : packages.length === 0 ? (
                <TableEmpty message={`No packages found for ${provider.companyName}`} />
              ) : (
                packages.map(pkg => (
                  <TableRow key={pkg._id}>
                    <TableCell>{pkg.name}</TableCell>
                    <TableCell>{pkg.tour?.title}</TableCell>
                    <TableCell>${pkg.price?.toLocaleString()}</TableCell>
                    <TableCell>{pkg.duration}</TableCell>
                    <TableActionCell>
                      <Link
                        to={`/admin/packages/${pkg._id}/edit`}
                        className="p-1.5 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
                        title="Edit package"
                      >
                        <EditIcon className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => {
                          setPackageToDelete(pkg._id);
                          setShowDeleteConfirm(true);
                        }}
                        className="p-1.5 text-danger-600 hover:text-danger-700 hover:bg-danger-50 rounded-lg transition-colors"
                        title="Delete package"
                      >
                        <DeleteIcon className="w-4 h-4" />
                      </button>
                    </TableActionCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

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

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => handleDeletePackage(packageToDelete)}
        title="Delete Package"
        message={`Are you sure you want to delete this package? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default ProviderPackages;
