import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
import Input from '../../components/ui/Input';
import Modal, { ConfirmationModal } from '../../components/ui/Modal';
import {
  PlusIcon,
  EditIcon,
  DeleteIcon,
  EyeIcon,
  FilterIcon,
  SearchIcon,
  DownloadIcon,
  TagIcon,
  RefreshIcon,
  CheckIcon,
  XMarkIcon,
  CalendarIcon,
  LayersIcon,
} from '../../icons/index';
import { categoriesApi } from '../../../shared/api/api';

const CategoryManagement = () => {
  // State
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [viewCategory, setViewCategory] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
  });
  const [formLoading, setFormLoading] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    avgDestinations: 0
  });

  // Filters
  const [filters, setFilters] = useState({
    isActive: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // Fetch categories
  useEffect(() => {
    fetchCategories();
    fetchStats();
  }, [currentPage, itemsPerPage, searchTerm, filters]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm,
        page: currentPage,
        limit: itemsPerPage,
        ...filters,
      };

      const response = await categoriesApi.getAll(params);
      
      if (response.success) {
        setCategories(response.data || []);
        setTotalItems(response.data?.length || 0);
      }
    } catch (error) {
      toast.error('Error fetching categories');
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await categoriesApi.getAll({ limit: 1000 });
      if (response.success) {
        const data = response.data || [];
        const stats = {
          total: data.length,
          active: data.filter(cat => cat.isActive).length,
          avgDestinations: data.length > 0 ? Math.round(data.reduce((sum, cat) => sum + (cat.destinationsCount || 0), 0) / data.length) : 0
        };
        setStats(stats);
      }
    } catch (error) {
      console.error('Error fetching category stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Form Handlers
  const handleOpenForm = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        description: category.description || '',
        isActive: category.isActive,
      });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', description: '', isActive: true });
    }
    setShowFormModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      if (editingCategory) {
        await categoriesApi.update(editingCategory._id, formData);
        toast.success('Category updated successfully');
      } else {
        await categoriesApi.create(formData);
        toast.success('Category created successfully');
      }
      setShowFormModal(false);
      fetchCategories();
      fetchStats();
    } catch (error) {
      toast.error('Error saving category');
      console.error('Error saving category:', error);
    } finally {
      setFormLoading(false);
    }
  };

  // Delete
  const handleDeleteCategory = async (id) => {
    try {
      await categoriesApi.delete(id);
      toast.success('Category deleted successfully');
      fetchCategories();
      fetchStats();
      setShowDeleteConfirm(false);
      setCategoryToDelete(null);
    } catch (error) {
      toast.error('Error deleting category');
      console.error('Error deleting category:', error);
    }
  };

  // Bulk delete
  const handleBulkDelete = async () => {
    try {
      setBulkActionLoading(true);
      await Promise.all(selectedCategories.map(id => categoriesApi.delete(id)));
      toast.success(`${selectedCategories.length} categories deleted`);
      setSelectedCategories([]);
      fetchCategories();
      fetchStats();
    } catch (error) {
      toast.error('Error deleting categories');
      console.error('Error deleting categories:', error);
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Toggle
  const handleToggleActive = async (category) => {
    try {
      await categoriesApi.update(category._id, { 
        isActive: !category.isActive 
      });
      toast.success(`Category ${!category.isActive ? 'activated' : 'deactivated'} successfully`);
      fetchCategories();
      fetchStats();
    } catch (error) {
      toast.error('Error updating category');
      console.error('Error updating category:', error);
    }
  };

  // Selection
  const handleSelectAll = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(categories.map(cat => cat._id));
    }
  };

  const handleSelectCategory = (id) => {
    setSelectedCategories(prev => 
      prev.includes(id) 
        ? prev.filter(catId => catId !== id)
        : [...prev, id]
    );
  };

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">Category Management</h1>
            <p className="text-neutral-600 mt-1">
              Manage destination categories with hierarchical organization
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              startIcon={<RefreshIcon />}
              onClick={() => {
                fetchCategories();
                fetchStats();
              }}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              startIcon={<PlusIcon />}
              onClick={() => handleOpenForm()}
            >
              Add Category
            </Button>
          </div>
        </div>
      </div>
<Table>
  <TableHeader>
    <TableRow>
      <TableCell isHeader className="w-12 text-center">
        <input
          type="checkbox"
          checked={selectedCategories.length === categories.length && categories.length > 0}
          onChange={handleSelectAll}
        />
      </TableCell>
      <TableCell isHeader>Category</TableCell>
      <TableCell isHeader>Description</TableCell>
      <TableCell isHeader className="w-32 text-center">Actions</TableCell>
    </TableRow>
  </TableHeader>
  <TableBody>
    {loading ? (
      <TableLoading rows={itemsPerPage} columns={4} />
    ) : categories.length === 0 ? (
      <TableEmpty message="No categories found" />
    ) : (
      categories.map((category) => (
        <TableRow key={category._id}>
          <TableCell className="w-12 text-center">
            <input
              type="checkbox"
              checked={selectedCategories.includes(category._id)}
              onChange={() => handleSelectCategory(category._id)}
            />
          </TableCell>
          <TableCell>{category.name}</TableCell>
          <TableCell>{category.description || '-'}</TableCell>
          <TableActionCell className="w-32 text-center">
            <div className="flex items-center justify-center space-x-2">
              <button onClick={() => { setViewCategory(category); setShowViewModal(true); }} className="text-info-600">
                <EyeIcon />
              </button>
              <button onClick={() => handleOpenForm(category)} className="text-primary-600">
                <EditIcon />
              </button>
              <button onClick={() => { setCategoryToDelete(category); setShowDeleteConfirm(true); }} className="text-danger-600">
                <DeleteIcon />
              </button>
            </div>
          </TableActionCell>
        </TableRow>
      ))
    )}
  </TableBody>
</Table>

      {/* Pagination */}
      {!loading && categories.length > 0 && (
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

      {/* Add/Edit Form Modal */}
      <Modal isOpen={showFormModal} onClose={() => setShowFormModal(false)} title={editingCategory ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
          {/* <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
            />
            <span>Active</span>
          </label> */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowFormModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={formLoading}>
              {editingCategory ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal isOpen={showViewModal} onClose={() => setShowViewModal(false)} title="Category Details">
        {viewCategory && (
          <div className="space-y-2">
            <p><strong>Name:</strong> {viewCategory.name}</p>
            <p><strong>Description:</strong> {viewCategory.description || '-'}</p>
            {/* <p><strong>Status:</strong> {viewCategory.isActive ? 'Active' : 'Inactive'}</p> */}
            <p><strong>Created:</strong> {new Date(viewCategory.createdAt).toLocaleDateString()}</p>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => {
          if (selectedCategories.length > 0) {
            handleBulkDelete();
          } else {
            handleDeleteCategory(categoryToDelete._id);
          }
        }}
        title="Delete Category"
        message={
          selectedCategories.length > 0
            ? `Are you sure you want to delete ${selectedCategories.length} categories? This action cannot be undone.`
            : `Are you sure you want to delete "${categoryToDelete?.name}"? This action cannot be undone.`
        }
        confirmText="Delete"
        variant="danger"
        isLoading={bulkActionLoading}
      />
    </div>
  );
};

export default CategoryManagement;
