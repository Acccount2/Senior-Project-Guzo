import React, { useState, useEffect } from 'react';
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
  RefreshIcon,
} from '../../icons/index';
import { providerSideApi } from '../../../shared/api/api';

// Category management page for the provider portal.
// Lists the provider's own categories with search, supports create and edit in
// a modal, a details view, bulk and single delete, and pagination.
const CategoryManagement = () => {
  // Core list data plus selection and confirmation toggles
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Controls the form and details modals plus their bound records
  const [showFormModal, setShowFormModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [viewCategory, setViewCategory] = useState(null);

  // Values bound to the create and edit form and its submit flag
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
  });
  const [formLoading, setFormLoading] = useState(false);

  // Pagination values sent to the backend query
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Refetches the category list whenever the page, page size, or search change
  useEffect(() => {
    fetchCategories();
  }, [currentPage, itemsPerPage, searchTerm]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm,
        page: currentPage,
        limit: itemsPerPage,
      };

      const response = await providerSideApi.categories.getAll(params);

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

  // Opens the form modal in edit mode with a category or in create mode with none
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

  // Creates a new category or updates the one being edited
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      if (editingCategory) {
        await providerSideApi.categories.update(editingCategory._id, formData);
        toast.success('Category updated successfully');
      } else {
        await providerSideApi.categories.create(formData);
        toast.success('Category created successfully');
      }
      setShowFormModal(false);
      fetchCategories();
    } catch (error) {
      toast.error('Error saving category');
      console.error('Error saving category:', error);
    } finally {
      setFormLoading(false);
    }
  };

  // Deletes a single category and refreshes the list
  const handleDeleteCategory = async (id) => {
    try {
      await providerSideApi.categories.delete(id);
      toast.success('Category deleted successfully');
      fetchCategories();
      setShowDeleteConfirm(false);
      setCategoryToDelete(null);
    } catch (error) {
      toast.error('Error deleting category');
      console.error('Error deleting category:', error);
    }
  };

  // Deletes every selected category in one batch
  const handleBulkDelete = async () => {
    try {
      setBulkActionLoading(true);
      await Promise.all(selectedCategories.map(id => providerSideApi.categories.delete(id)));
      toast.success(`${selectedCategories.length} categories deleted`);
      setSelectedCategories([]);
      fetchCategories();
    } catch (error) {
      toast.error('Error deleting categories');
      console.error('Error deleting categories:', error);
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Selects every row or clears the selection when all are already selected
  const handleSelectAll = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(categories.map(cat => cat._id));
    }
  };

  // Adds or removes a single row from the current selection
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
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">My Categories</h1>
            <p className="text-neutral-600 mt-1">
              Manage your destination categories with hierarchical organization
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              startIcon={<RefreshIcon />}
              onClick={() => fetchCategories()}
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

      <Modal isOpen={showFormModal} onClose={() => setShowFormModal(false)} title={editingCategory ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowFormModal(false)}>Cancel</Button>
            <Button type="submit" loading={formLoading}>
              {editingCategory ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showViewModal} onClose={() => setShowViewModal(false)} title="Category Details">
        {viewCategory && (
          <div className="space-y-2">
            <p><strong>Name:</strong> {viewCategory.name}</p>
            <p><strong>Description:</strong> {viewCategory.description || '-'}</p>
            <p><strong>Created:</strong> {new Date(viewCategory.createdAt).toLocaleDateString()}</p>
          </div>
        )}
      </Modal>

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
