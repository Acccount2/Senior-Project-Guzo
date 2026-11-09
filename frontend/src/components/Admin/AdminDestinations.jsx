import React, { useEffect, useState } from "react";
import { adminDestinationsApi, categoriesApi } from "../../api/api";
import { Link } from "react-router-dom";
import LoadingSpinner from "../../components/UI/LoadingSpinner";

const AdminDestinations = () => {
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDestinations = async () => {
    try {
      setLoading(true);
      const response = await adminDestinationsApi.getAll();
      setDestinations(response.data);
    } catch (err) {
      setError(err.message || "Failed to fetch destinations");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.getAll();
      setCategories(response.data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  useEffect(() => {
    fetchDestinations();
    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this destination?")) return;

    try {
      await adminDestinationsApi.delete(id);
      setDestinations(destinations.filter(d => d._id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete destination");
    }
  };

  if (loading) return <LoadingSpinner text="Loading Destinations..." />;
  if (error) return <div className="text-danger-500">{error}</div>;

  return (
    <div className="min-h-screen bg-neutral-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Destinations</h1>
        <Link
          to="/admin/destinations/create"
          className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold mt-[100px] py-2 px-4 rounded"
        >
          + Add New
        </Link>
      </div>

      <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
        <thead className="bg-neutral-100">
          <tr>
            <th className="py-2 px-4 text-left">Name</th>
            <th className="py-2 px-4 text-left">Category</th>
            <th className="py-2 px-4 text-left">Region</th>
            <th className="py-2 px-4 text-left">Price</th>
            <th className="py-2 px-4 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {destinations.map(dest => (
            <tr key={dest._id} className="border-b">
              <td className="py-2 px-4">{dest.name}</td>
              <td className="py-2 px-4">{dest.category?.name || '-'}</td>
              <td className="py-2 px-4">{dest.location?.region || '-'}</td>
              <td className="py-2 px-4">{dest.priceRange?.min} - {dest.priceRange?.max} ETB</td>
              <td className="py-2 px-4 space-x-2">
                <Link
                  to={`/admin/destinations/${dest._id}/edit`}
                  className="text-info-500 hover:text-info-700"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(dest._id)}
                  className="text-danger-500 hover:text-danger-700"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminDestinations;
