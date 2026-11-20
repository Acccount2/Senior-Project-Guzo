import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { culturalHeritageApi } from '../../../shared/api/api';
import { Plus, Edit, Trash2, Eye, EyeOff, Loader, Star, Search } from 'lucide-react';
import CulturalHeritageDetailPopup from './components/CulturalHeritageDetailPopup';

const CulturalHeritageList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await culturalHeritageApi.getAll({
        limit: 100,
        search: searchTerm,
        all: true // Fetch both published and unpublished
      });
      setItems(response.culturalHeritage || []);
    } catch (err) {
      setError('Failed to fetch cultural heritage items.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await culturalHeritageApi.delete(id);
        fetchItems(); // Refresh list
      } catch (err) {
        setError('Failed to delete item.');
      }
    }
  };

  const handleTogglePublish = async (id) => {
    try {
      await culturalHeritageApi.togglePublish(id);
      fetchItems(); // Refresh list
    } catch (err) {
      setError('Failed to toggle publish status.');
    }
  };

  const handleToggleFeatured = async (id) => {
    try {
      await culturalHeritageApi.toggleFeatured(id);
      fetchItems(); // Refresh list
    } catch (err) {
      setError('Failed to toggle featured status.');
    }
  };

  const handleViewDetails = (item) => {
    setSelectedItem(item);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader className="animate-spin" size={48} /></div>;
  }

  if (error) {
    return <div className="text-danger-500 text-center p-4">{error}</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Cultural Heritage</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by title or tag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
          </div>
          <button
            onClick={() => navigate('/admin/cultural-heritage/create')}
            className="bg-success-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-success-700"
          >
            <Plus size={20} /> Add New
          </button>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-left text-neutral-500">
          <thead className="text-xs text-neutral-700 uppercase bg-neutral-50">
            <tr>
              <th scope="col" className="px-6 py-3">Title</th>
              <th scope="col" className="px-6 py-3">Category</th>
              <th scope="col" className="px-6 py-3">Location</th>
              <th scope="col" className="px-6 py-3">Featured</th>
              <th scope="col" className="px-6 py-3">Status</th>
              <th scope="col" className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="bg-white border-b hover:bg-neutral-50">
                <td className="px-6 py-4 font-medium text-neutral-900">{item.title}</td>
                <td className="px-6 py-4">{item.category}</td>
                <td className="px-6 py-4">{item.location}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.featured ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-800'}`}>
                    {item.featured ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.isPublished ? 'bg-success-100 text-success-800' : 'bg-danger-100 text-danger-800'}`}>
                    {item.isPublished ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right flex justify-end items-center gap-1">
                  <button onClick={() => handleViewDetails(item)} className="p-2 text-info-600 hover:bg-info-100 rounded-full"><Eye size={16} /></button>
                  <button onClick={() => handleToggleFeatured(item._id)} className={`p-2 hover:bg-neutral-200 rounded-full ${item.featured ? 'text-yellow-500' : 'text-neutral-400'}`}><Star size={16} fill={item.featured ? 'currentColor' : 'none'} /></button>
                  <button onClick={() => handleTogglePublish(item._id)} className="p-2 hover:bg-neutral-200 rounded-full">{item.isPublished ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                  <button onClick={() => navigate(`/admin/cultural-heritage/${item._id}/edit`)} className="p-2 hover:bg-neutral-200 rounded-full"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(item._id)} className="p-2 text-danger-600 hover:bg-danger-100 rounded-full"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedItem && <CulturalHeritageDetailPopup item={selectedItem} onClose={() => setSelectedItem(null)} />}

              
    </div>
  );
};

export default CulturalHeritageList;