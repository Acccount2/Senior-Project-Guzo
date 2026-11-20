// Admin location management page for creating, viewing, and deleting geographic locations.

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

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
} from "../../components/ui/Table";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal, { ConfirmationModal } from "../../components/ui/Modal";

import {
  PlusIcon,
  EditIcon,
  DeleteIcon,
  ViewIcon,
  FilterIcon,
  SearchIcon,
  DownloadIcon,
  MapPinIcon,
  RefreshIcon,
  EyeIcon,
  CalendarIcon,
  GlobeIcon,
} from "../../icons/index";

import { locationsApi } from "../../../shared/api/api";

// Renders the location table with search, filters, stats, and create or edit dialogs.
const LocationManagement = () => {
  // List data plus loading flags for the table and the summary cards.
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  // Search term and row selection for the table.
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocations, setSelectedLocations] = useState([]);

  // Paging controls for the table query and the pager component.
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Aggregate counters for the summary cards.
  const [stats, setStats] = useState({
    total: 0,
    byRegion: {},
    avgDestinations: 0,
  });

  // Filters panel visibility plus the region and sorting filters.
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    region: "",
    country: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // Create and edit dialog state including the draft form data.
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [formData, setFormData] = useState({
    city: "",
    region: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  // Read only view dialog state.
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewLocation, setViewLocation] = useState(null);

  // Delete confirmation state for both single and bulk deletes.
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState(null);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Reload locations and stats whenever paging, search, or filters change.
  useEffect(() => {
    fetchLocations();
    fetchStats();
  }, [currentPage, itemsPerPage, searchTerm, filters]);

  // Load the location list for the current page using the active filters.
  const fetchLocations = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm || undefined,
        page: currentPage,
        limit: itemsPerPage,
        ...filters,
      };

      const response = await locationsApi.getAll(params);

      if (response.success) {
        const data = response.data || [];
        setLocations(data);
        setTotalItems(response.total || data.length);
      } else {
        setLocations([]);
        setTotalItems(0);
        toast.error(response.message || "Failed to fetch locations");
      }
    } catch (error) {
      console.error("Error fetching locations:", error);
      toast.error("Error fetching locations");
      setLocations([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  // Compute the summary counters from a large location fetch.
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await locationsApi.getAll({ limit: 1000 });
      if (response.success) {
        const data = response.data || [];
        const stats = {
          total: data.length,
          byRegion: data.reduce((acc, loc) => {
            const r = loc.region || "Unknown";
            acc[r] = (acc[r] || 0) + 1;
            return acc;
          }, {}),
          avgDestinations:
            data.length > 0
              ? Math.round(
                  (data.reduce((sum, loc) => sum + (loc.destinationsCount || 0), 0) /
                    data.length) || 0
                )
              : 0,
        };
        setStats(stats);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Toggle the header checkbox to select or clear every row.
  const handleSelectAll = () => {
    if (selectedLocations.length === locations.length) {
      setSelectedLocations([]);
    } else {
      setSelectedLocations(locations.map((l) => l._id));
    }
  };

  // Add or remove one row id from the selection.
  const handleSelectLocation = (id) => {
    setSelectedLocations((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  // Open the create dialog with an empty form.
  const openAddModal = () => {
    setEditingLocation(null);
    setFormData({
      city: "",
      region: "",
      address: "",
      latitude: "",
      longitude: "",
    });
    setIsFormOpen(true);
  };

  // Open the edit dialog prefilled with the chosen location.
  const openEditModal = (location) => {
    setEditingLocation(location);
    setFormData({
      city: location.city || "",
      region: location.region || "",
      address: location.address || "",
      latitude: location.latitude != null ? String(location.latitude) : "",
      longitude: location.longitude != null ? String(location.longitude) : "",
    });
    setIsFormOpen(true);
  };

  // Open the read only view dialog for one location.
  const openViewModal = (location) => {
    setViewLocation(location);
    setIsViewOpen(true);
  };

  // Validate the form, then create or update the location and refresh the list.
  const handleSaveLocation = async () => {
    if (!formData.city || !formData.region) {
      toast.error("Please provide both city and region.");
      return;
    }

    const payload = {
      city: formData.city,
      region: formData.region,
      address: formData.address || "",
    };

    if (formData.latitude !== "" && formData.latitude != null) {
      const lat = parseFloat(formData.latitude);
      if (!isFinite(lat)) {
        toast.error("Latitude must be a valid number");
        return;
      }
      payload.latitude = lat;
    } else {
      payload.latitude = undefined;
    }

    if (formData.longitude !== "" && formData.longitude != null) {
      const lng = parseFloat(formData.longitude);
      if (!isFinite(lng)) {
        toast.error("Longitude must be a valid number");
        return;
      }
      payload.longitude = lng;
    } else {
      payload.longitude = undefined;
    }

    try {
      if (editingLocation) {
        await locationsApi.update(editingLocation._id, payload);
        toast.success("Location updated successfully");
      } else {
        await locationsApi.create(payload);
        toast.success("Location created successfully");
      }
      setIsFormOpen(false);
      setEditingLocation(null);
      fetchLocations();
      fetchStats();
      setSelectedLocations([]);
    } catch (err) {
      console.error("Error saving location:", err);
      const msg = err?.response?.data?.message || "Error saving location";
      toast.error(msg);
    }
  };

  // Delete one location then refresh the list and stats.
  const handleDeleteLocation = async (id) => {
    try {
      await locationsApi.delete(id);
      toast.success("Location deleted");
      setShowDeleteConfirm(false);
      setLocationToDelete(null);
      fetchLocations();
      fetchStats();
      setSelectedLocations((s) => s.filter((x) => x !== id));
    } catch (err) {
      console.error("Error deleting location:", err);
      toast.error(err?.response?.data?.message || "Error deleting location");
    }
  };

  // Delete every selected location then refresh the list and stats.
  const handleBulkDelete = async () => {
    if (selectedLocations.length === 0) {
      setShowDeleteConfirm(false);
      return;
    }

    try {
      setBulkActionLoading(true);
      await Promise.all(selectedLocations.map((id) => locationsApi.delete(id)));
      toast.success(`${selectedLocations.length} locations deleted`);
      setSelectedLocations([]);
      setShowDeleteConfirm(false);
      fetchLocations();
      fetchStats();
    } catch (err) {
      console.error("Bulk delete error:", err);
      toast.error("Error deleting selected locations");
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Build and download a CSV file from the currently loaded locations.
  const handleExportData = () => {
    if (!locations || locations.length === 0) {
      toast.error("No data to export");
      return;
    }
    const csvData = locations.map((loc) => ({
      City: loc.city,
      Region: loc.region,
      Address: loc.address || "",
      Latitude: loc.latitude ?? "",
      Longitude: loc.longitude ?? "",
      "Created At": new Date(loc.createdAt).toLocaleDateString(),
    }));

    const header = Object.keys(csvData[0]).join(",");
    const rows = csvData.map((r) => Object.values(r).map(v => `"${String(v).replace(/"/g,'""')}"`).join(","));
    const csv = [header, ...rows].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `locations_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Number of pages derived from the total item count.
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Location Management</h1>
          <p className="text-neutral-600 mt-1">Manage geographic locations and regions</p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            startIcon={<RefreshIcon />}
            onClick={() => { fetchLocations(); fetchStats(); }}
            disabled={loading}
          >
            Refresh
          </Button>

          <Button variant="outline" startIcon={<DownloadIcon />} onClick={handleExportData}>
            Export
          </Button>

          <Button startIcon={<PlusIcon />} onClick={openAddModal}>
            Add Location
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg p-6 border">
          <div className="text-sm text-neutral-600">Total Locations</div>
          <div className="text-2xl font-bold">{statsLoading ? "..." : stats.total}</div>
        </div>

        <div className="bg-white rounded-lg p-6 border">
          <div className="text-sm text-neutral-600">Regions</div>
          <div className="text-2xl font-bold">{statsLoading ? "..." : Object.keys(stats.byRegion).length}</div>
        </div>

        <div className="bg-white rounded-lg p-6 border">
          <div className="text-sm text-neutral-600">Recently Added (7d)</div>
          <div className="text-2xl font-bold">
            {statsLoading ? "..." : locations.filter(l => new Date(l.createdAt) > new Date(Date.now() - 7*24*3600*1000)).length}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg p-6 border">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <div className="flex-1">
            <Input
              placeholder="Search locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              startIcon={<SearchIcon />}
            />
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Region filter..."
              value={filters.region}
              onChange={(e) => setFilters({...filters, region: e.target.value})}
              startIcon={<MapPinIcon />}
            />
            <Input
              placeholder="Country filter (if used)..."
              value={filters.country}
              onChange={(e) => setFilters({...filters, country: e.target.value})}
              startIcon={<GlobeIcon />}
            />
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
              {showFilters ? "Hide Filters" : "Show Filters"}
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select value={filters.sortBy} onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                className="px-3 py-2 border rounded">
                <option value="createdAt">Sort by Date</option>
                <option value="city">Sort by City</option>
                <option value="region">Sort by Region</option>
              </select>
              <select value={filters.sortOrder} onChange={(e) => setFilters({...filters, sortOrder: e.target.value})}
                className="px-3 py-2 border rounded">
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {selectedLocations.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <strong>{selectedLocations.length}</strong> selected
            </div>
            <div>
              <Button variant="danger" onClick={() => setShowDeleteConfirm(true)} disabled={bulkActionLoading}>
                Delete Selected
              </Button>
            </div>
          </div>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableCell isHeader>
              <input type="checkbox" checked={selectedLocations.length === locations.length && locations.length > 0} onChange={handleSelectAll} />
            </TableCell>
            <TableCell isHeader>City</TableCell>
            <TableCell isHeader>Region</TableCell>
            <TableCell isHeader>Address</TableCell>
            <TableCell isHeader>Latitude</TableCell>
            <TableCell isHeader>Longitude</TableCell>
            <TableCell isHeader>Created</TableCell>
            <TableCell isHeader>Actions</TableCell>
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading ? (
            <TableLoading rows={itemsPerPage} columns={8} />
          ) : locations.length === 0 ? (
            <TableEmpty message="No locations found" />
          ) : (
            locations.map((loc) => (
              <TableRow key={loc._id}>
                <TableCell>
                  <input type="checkbox" checked={selectedLocations.includes(loc._id)} onChange={() => handleSelectLocation(loc._id)} />
                </TableCell>
                <TableCell>{loc.city}</TableCell>
                <TableCell>{loc.region}</TableCell>
                <TableCell>{loc.address || "-"}</TableCell>
                <TableCell>{loc.latitude ?? "-"}</TableCell>
                <TableCell>{loc.longitude ?? "-"}</TableCell>
                <TableCell>{new Date(loc.createdAt).toLocaleDateString()}</TableCell>
                <TableActionCell>
                  <div className="flex items-center space-x-2">
                    <button onClick={() => { setViewLocation(loc); setIsViewOpen(true); }} className="p-1 text-neutral-400 hover:text-neutral-600 rounded" title="View">
                      <EyeIcon />
                    </button>

                    <button onClick={() => openEditModal(loc)} className="p-1 text-primary-600 hover:text-primary-700 rounded" title="Edit">
                      <EditIcon />
                    </button>

                    <button onClick={() => { setLocationToDelete(loc); setShowDeleteConfirm(true); }} className="p-1 text-danger-600 hover:text-danger-700 rounded" title="Delete">
                      <DeleteIcon />
                    </button>
                  </div>
                </TableActionCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {!loading && locations.length > 0 && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(newItemsPerPage) => { setItemsPerPage(newItemsPerPage); setCurrentPage(1); }}
        />
      )}

      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title={editingLocation ? "Edit Location" : "Add Location"}>
        <div className="space-y-4">
          <Input label="City" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} />
          <Input label="Region" value={formData.region} onChange={(e) => setFormData({...formData, region: e.target.value})} />
          <Input label="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input label="Latitude" type="number" value={formData.latitude} onChange={(e) => setFormData({...formData, latitude: e.target.value})} />
            <Input label="Longitude" type="number" value={formData.longitude} onChange={(e) => setFormData({...formData, longitude: e.target.value})} />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => { setIsFormOpen(false); setEditingLocation(null); }}>
              Cancel
            </Button>
            <Button onClick={handleSaveLocation}>
              {editingLocation ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isViewOpen} onClose={() => setIsViewOpen(false)} title="Location Details">
        {viewLocation ? (
          <div className="space-y-2">
            <p><strong>City:</strong> {viewLocation.city}</p>
            <p><strong>Region:</strong> {viewLocation.region}</p>
            <p><strong>Address:</strong> {viewLocation.address || "—"}</p>
            <p><strong>Latitude:</strong> {viewLocation.latitude ?? "—"}</p>
            <p><strong>Longitude:</strong> {viewLocation.longitude ?? "—"}</p>
            <p><strong>Created:</strong> {new Date(viewLocation.createdAt).toLocaleString()}</p>
          </div>
        ) : <p>No data</p>}
      </Modal>

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setLocationToDelete(null); }}
        onConfirm={() => {
          if (selectedLocations.length > 0 && !locationToDelete) {
            handleBulkDelete();
          } else if (locationToDelete) {
            handleDeleteLocation(locationToDelete._id);
          }
        }}
        title="Delete Location"
        message={
          selectedLocations.length > 0 && !locationToDelete
            ? `Are you sure you want to delete ${selectedLocations.length} locations? This cannot be undone.`
            : `Are you sure you want to delete "${locationToDelete?.city}"? This cannot be undone.`
        }
        confirmText="Delete"
        variant="danger"
        isLoading={bulkActionLoading}
      />
    </div>
  );
};

export default LocationManagement;
