// Admin user management page for browsing, creating, and moderating user accounts.

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { adminUsersApi } from '../../../shared/api/api';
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
  ViewIcon,
  FilterIcon,
  SearchIcon,
  DownloadIcon,
  UserIcon,
  MailIcon,
  PhoneIcon,
  CalendarIcon,
  ShieldIcon,
} from '../../icons/index';

// Renders the user table with filters, summary stats, bulk actions, and edit dialogs.
const UserManagement = () => {
  // Core list data plus loading flags for the table and the summary cards.
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    verified: 0,
    byRole: {}
  });
  // Free text search and the role selector that both drive the list query.
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  // Row selection that powers the bulk action bar.
  const [selectedUsers, setSelectedUsers] = useState([]);
  // Visibility flags and payloads for each dialog on the page.
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [userToUpdate, setUserToUpdate] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  // Draft values for the add user form before submission.
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
  });

  // Paging controls for the table query and the pager component.
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Boolean filters for account status and email verification.
  const [filters, setFilters] = useState({
    isActive: '',
    emailVerified: '',
    role: '',
  });

  // Reload users and stats whenever paging, search, role, or filter values change.
  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, [currentPage, itemsPerPage, searchTerm, selectedRole, filters]);

  // Load aggregate counters for the summary cards.
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await adminUsersApi.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Load the user list for the current page and hide admins unless that role is chosen.
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const effectiveRole = selectedRole;
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        ...filters,
        role: effectiveRole,
      };

      const response = await adminUsersApi.getAll(params);

      if (response.success) {
        const rawUsers = response.data.users || response.data || [];
        const filteredUsers = selectedRole === 'admin'
          ? rawUsers
          : rawUsers.filter((u) => u.role !== 'admin');
        setUsers(filteredUsers);
        setTotalItems(filteredUsers.length);
        // Reuse the stats bundled with this response so the cards stay in sync.
        const s = response?.data?.stats;
        if (s) {
          setStats({
            total: s.totalUsers || 0,
            active: s.activeUsers || 0,
            verified: s.verifiedUsers || 0,
            byRole: {
              admin: s.adminUsers || 0,
              user: s.regularUsers || 0,
            },
          });
        }
      }
    } catch (error) {
      toast.error('Error fetching users');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Remove a single user then refresh the list and counters.
  const handleDeleteUser = async (id) => {
    try {
      const response = await adminUsersApi.delete(id);
      if (response.success) {
        toast.success(response.message || 'User deleted successfully');
        fetchUsers();
        fetchStats();
      }
      setShowDeleteConfirm(false);
      setUserToDelete(null);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error deleting user';
      toast.error(errorMessage);
      console.error('Error deleting user:', error);
    }
  };

  // Apply the chosen role to the selected user then reload the list and counters.
  const handleUpdateRole = async () => {
    try {
      const response = await adminUsersApi.updateRole(userToUpdate._id, newRole);
      if (response.success) {
        toast.success(response.message || 'User role updated successfully');
        fetchUsers();
        fetchStats();
      }
      setShowRoleModal(false);
      setUserToUpdate(null);
      setNewRole('');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error updating user role';
      toast.error(errorMessage);
      console.error('Error updating user role:', error);
    }
  };

  // Create a new account from the draft form then reset the form on success.
  const handleCreateUser = async () => {
    try {
      setCreatingUser(true);
      const response = await adminUsersApi.create(newUser);
      if (response.success) {
        toast.success(response.message || 'User created successfully');
        setShowAddUserModal(false);
        setNewUser({ firstName: '', lastName: '', email: '', phone: '', password: '', role: 'user' });
        fetchUsers();
        fetchStats();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error creating user';
      toast.error(errorMessage);
    } finally {
      setCreatingUser(false);
    }
  };

  // Flip the active flag of one user and refresh the list afterward.
  const handleToggleStatus = async (user) => {
    try {
      const response = await adminUsersApi.updateStatus(user._id, !user.isActive);
      if (response.success) {
        toast.success(response.message || `User ${!user.isActive ? 'activated' : 'deactivated'} successfully`);
        fetchUsers();
        fetchStats();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error updating user status';
      toast.error(errorMessage);
      console.error('Error updating user status:', error);
    }
  };

  // Run a bulk action over every selected user then clear the selection.
  const handleBulkUpdate = async (action, value) => {
    try {
      setBulkUpdating(true);
      const response = await adminUsersApi.bulkUpdate(selectedUsers, action, value);
      if (response.success) {
        toast.success(response.message || 'Users updated successfully');
        fetchUsers();
        fetchStats();
        setSelectedUsers([]);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error updating users';
      toast.error(errorMessage);
      console.error('Error bulk updating users:', error);
    } finally {
      setBulkUpdating(false);
    }
  };

  // Deactivate every selected user.
  const handleBulkDeactivate = () => {
    handleBulkUpdate('deactivate');
  };

  // Activate every selected user.
  const handleBulkActivate = () => {
    handleBulkUpdate('activate');
  };

  // Build and download a CSV file from the currently loaded users.
  const handleExportData = () => {
    const csvData = users.map(user => ({
      Name: `${user.firstName} ${user.lastName}`,
      Email: user.email,
      Phone: user.phone || '',
      Role: user.role,
      Status: user.isActive ? 'Active' : 'Inactive',
      'Email Verified': user.emailVerified ? 'Yes' : 'No',
      'Travel Style': user.preferences?.travelStyle || '',
      'Budget Preference': user.preferences?.budget || '',
      'Joined Date': new Date(user.createdAt).toLocaleDateString(),
      'Last Login': user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never',
    }));

    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Toggle the header checkbox to select or clear every row.
  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(user => user._id));
    }
  };

  // Add or remove one row id from the selection.
  const handleSelectUser = (id) => {
    setSelectedUsers(prev =>
      prev.includes(id)
        ? prev.filter(userId => userId !== id)
        : [...prev, id]
    );
  };

  // Map a role to its badge colors.
  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'provider': return 'bg-warning-100 text-warning-800';
      case 'user': return 'bg-neutral-100 text-neutral-800';
      default: return 'bg-neutral-100 text-neutral-800';
    }
  };

  // Keep admins out of the normal list and compute the number of pages.
  const displayedUsers = selectedRole === 'admin'
    ? users.filter(u => u.role === 'admin')
    : users.filter(u => u.role !== 'admin');
  const totalPages = Math.ceil((displayedUsers.length || totalItems) / itemsPerPage);

  return (
    <div className="p-6 space-y-6 overflow-x-hidden max-w-full">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">User Management</h1>
          <p className="text-neutral-600 mt-2">Manage and monitor all users in one place</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            startIcon={<DownloadIcon />}
            onClick={handleExportData}
            className="whitespace-nowrap"
          >
            Export Users
          </Button>
          <Button startIcon={<PlusIcon />} className="whitespace-nowrap" onClick={() => setShowAddUserModal(true)}>
            Add User
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Total Users</p>
              {statsLoading ? (
                <div className="bg-neutral-200 rounded h-8 w-16 animate-pulse mt-2"></div>
              ) : (
                <p className="text-2xl font-bold text-neutral-900">{stats.total}</p>
              )}
            </div>
            <div className="p-3 bg-info-50 rounded-lg">
              <UserIcon />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Active Users</p>
              {statsLoading ? (
                <div className="bg-neutral-200 rounded h-8 w-16 animate-pulse mt-2"></div>
              ) : (
                <p className="text-2xl font-bold text-neutral-900">{stats.active}</p>
              )}
            </div>
            <div className="p-3 bg-success-50 rounded-lg text-success-600">
              <ShieldIcon />
            </div>
          </div>
        </div>

      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg border border-neutral-100">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4">
          <div>
            <h3 className="text-xl font-semibold text-neutral-900">Filters</h3>
            <p className="text-sm text-neutral-500 mt-1">Refine your search and quickly find users</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedRole('');
                setFilters({ isActive: '', emailVerified: '', role: '' });
                setCurrentPage(1);
              }}
              className="transition-all duration-200"
            >
              Reset All
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              startIcon={<SearchIcon />}
            />
          </div>
          <div>
            <select
              className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white appearance-none"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="user">Users</option>
              <option value="provider">Tour Providers</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
          <div>
            <select
              className="w-full px-4 py-3 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white appearance-none"
              value={filters.isActive}
              onChange={(e) => {
                setFilters({ ...filters, isActive: e.target.value });
                setCurrentPage(1);
              }}
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {selectedUsers.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-primary-800">
              {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
            </span>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleBulkActivate}
                disabled={bulkUpdating}
              >
                {bulkUpdating ? 'Updating...' : 'Activate'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleBulkDeactivate}
                disabled={bulkUpdating}
              >
                {bulkUpdating ? 'Updating...' : 'Deactivate'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const selectedUsersData = users.filter(user => selectedUsers.includes(user._id));
                  const csvData = selectedUsersData.map(user => ({
                    Name: `${user.firstName} ${user.lastName}`,
                    Email: user.email,
                    Phone: user.phone || '',
                    Role: user.role,
                    Status: user.isActive ? 'Active' : 'Inactive',
                    'Email Verified': user.emailVerified ? 'Yes' : 'No',
                    'Joined Date': new Date(user.createdAt).toLocaleDateString(),
                  }));
                  const csv = [
                    Object.keys(csvData[0]).join(','),
                    ...csvData.map(row => Object.values(row).join(','))
                  ].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'selected-users.csv';
                  a.click();
                  window.URL.revokeObjectURL(url);
                }}
              >
                Export Selected
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden w-full max-w-full">
        <div className="overflow-x-auto w-full max-w-full">
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableCell isHeader className="w-6 px-1">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === users.length && users.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                </TableCell>
                <TableCell isHeader className="pl-0">User</TableCell>
                <TableCell isHeader className="hidden lg:table-cell">Contact</TableCell>
                <TableCell isHeader>Role</TableCell>
                <TableCell isHeader>Status</TableCell>
                <TableCell isHeader className="hidden md:table-cell">Verification</TableCell>
                <TableCell isHeader className="hidden md:table-cell">Joined</TableCell>
                <TableCell isHeader className="hidden lg:table-cell">Last Login</TableCell>
                <TableCell isHeader>Actions</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableLoading rows={itemsPerPage} columns={9} />
              ) : users.length === 0 ? (
                <TableEmpty message="No users found" />
              ) : (
                displayedUsers.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell className="w-6 px-1">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user._id)}
                        onChange={() => handleSelectUser(user._id)}
                        className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                      />
                    </TableCell>
                    <TableCell className="pl-0 pr-3">
                      <div className="flex items-center space-x-1">
                        <div className="flex-shrink-0 h-9 w-9">
                          <div className="h-9 w-9 rounded-full bg-neutral-200 flex items-center justify-center">
                            <span className="text-sm font-medium text-neutral-600">
                              {user.firstName[0]}{user.lastName[0]}
                            </span>
                          </div>
                        </div>
                        <div>
                          <div className="text-sm font-small text-neutral-900 break-words max-w-[200px]">
                            {user.firstName} {user.lastName}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="text-sm text-neutral-900">
                        <div className="flex flex-col space-y-1.5">
                          <div className="flex items-center text-neutral-700">
                            <MailIcon className="w-4 h-4 mr-2 text-neutral-400" />
                            <a
                              href={`mailto:${user.email}`}
                              className="truncate max-w-[320px] inline-block hover:underline"
                              title={user.email}
                            >
                              {user.email}
                            </a>
                          </div>
                          {user.phone && (
                            <div className="flex items-center text-neutral-700">
                              <PhoneIcon className="w-4 h-4 mr-2 text-neutral-400" />
                              <span className="truncate max-w-[320px] inline-block" title={user.phone}>
                                {user.phone}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.isActive
                          ? 'bg-success-100 text-success-800'
                          : 'bg-danger-100 text-danger-800'
                      }`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.emailVerified
                          ? 'bg-success-100 text-success-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {user.emailVerified ? 'Verified' : 'Pending'}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex items-center text-sm text-neutral-500">
                        <CalendarIcon className="w-4 h-4 mr-1" />
                        {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="text-sm text-neutral-500">
                        {user.lastLogin
                          ? new Date(user.lastLogin).toLocaleDateString()
                          : 'Never'
                        }
                      </span>
                    </TableCell>
                    <TableActionCell>
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserDetails(true);
                        }}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <ViewIcon />
                      </button>

                      <button
                        onClick={() => {
                          setUserToUpdate(user);
                          setNewRole(user.role);
                          setShowRoleModal(true);
                        }}
                        className="text-info-600 hover:text-info-900"
                      >
                        <EditIcon />
                      </button>

                      <button
                        onClick={() => handleToggleStatus(user)}
                        className="text-yellow-600 hover:text-yellow-900"
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => {
                          setUserToDelete(user);
                          setShowDeleteConfirm(true);
                        }}
                        className="text-danger-600 hover:text-danger-900"
                      >
                        <DeleteIcon />
                      </button>
                    </TableActionCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {!loading && users.length > 0 && (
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

      {selectedUser && (
        <Modal
          isOpen={showUserDetails}
          onClose={() => setShowUserDetails(false)}
          title={`${selectedUser.firstName} ${selectedUser.lastName}`}
          size="lg"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-neutral-900 mb-2">Basic Information</h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-neutral-500">Email:</span>
                    <span className="text-sm text-neutral-900 ml-2">{selectedUser.email}</span>
                  </div>
                  <div>
                    <span className="text-sm text-neutral-500">Phone:</span>
                    <span className="text-sm text-neutral-900 ml-2">{selectedUser.phone || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-sm text-neutral-500">Role:</span>
                    <span className="text-sm text-neutral-900 ml-2">{selectedUser.role}</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-neutral-900 mb-2">Travel Preferences</h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-neutral-500">Favorite Destinations:</span>
                    <span className="text-sm text-neutral-900 ml-2">{selectedUser.preferences?.favoriteDestinations?.length || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <Modal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        title="Update User Role"
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Change the role for {userToUpdate?.firstName} {userToUpdate?.lastName}
          </p>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Select Role
            </label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="user">User</option>
              <option value="provider">Tour Provider</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setShowRoleModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateRole}>
              Update Role
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => handleDeleteUser(userToDelete._id)}
        title="Delete User"
        message={`Are you sure you want to delete ${userToDelete?.firstName} ${userToDelete?.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <Modal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        title="Add User"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={newUser.firstName}
              onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              value={newUser.lastName}
              onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
            />
            <Input
              label="Password"
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Role
            </label>
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="user">User</option>
              <option value="provider">Tour Provider</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setShowAddUserModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateUser} loading={creatingUser}>
              Create User
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;
