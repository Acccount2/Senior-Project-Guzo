// Category detail screen. It loads one category by id and lists every
// destination that belongs to it, with a back link and an empty state.
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { categoriesApi } from '../../shared/api/api';
import DestinationCard from '../../shared/ui/DestinationCard';
import LoadingSpinner from '../../shared/ui/LoadingSpinner';
import ErrorMessage from '../../shared/ui/ErrorMessage';
import * as Icons from 'lucide-react';

const CategoryDetail = () => {
  const { id } = useParams();
  // Category payload together with its loading and error states
  const [categoryData, setCategoryData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  // Fetches the category document and its destinations for the route id
  const fetchCategory = React.useCallback(async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await categoriesApi.getById(id);
      setCategoryData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch category details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    fetchCategory();
  }, [fetchCategory]);

  // Resolves a lucide icon name into a component and falls back to a map pin
  const getIcon = (iconName) => {
    const IconComponent = Icons[iconName] || Icons.MapPin;
    return IconComponent;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LoadingSpinner text="Loading category details..." />
        </div>
      </div>
    );
  }

  if (error || !categoryData) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorMessage message={error || 'Category not found'} onRetry={fetchCategory} />
        </div>
      </div>
    );
  }

  const IconComponent = getIcon(categoryData.icon);

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/categories"
            className="inline-flex items-center text-neutral-600 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Categories
          </Link>
        </div>
      </div>

      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center space-x-6">
            <div className="bg-primary-100 w-20 h-20 rounded-2xl flex items-center justify-center">
              <IconComponent className="h-10 w-10 text-primary-600" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-neutral-900 mb-2">
                {categoryData.name} Destinations
              </h1>
              <p className="text-xl text-neutral-600 mb-4">
                {categoryData.description}
              </p>
              <div className="flex items-center space-x-4 text-sm text-neutral-500">
                <span>{categoryData.destinations.length} destinations available</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {categoryData.destinations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categoryData.destinations.map((destination) => (
              <DestinationCard key={destination._id} destination={destination} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-neutral-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <IconComponent className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">
              No {categoryData.name.toLowerCase()} destinations yet
            </h3>
            <p className="text-neutral-600 mb-6">
              We're working on adding more {categoryData.name.toLowerCase()} destinations. 
              Check back soon or explore other categories.
            </p>
            <Link
              to="/categories"
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Explore Other Categories
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDetail;
