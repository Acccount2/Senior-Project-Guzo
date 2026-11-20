// Categories screen. It loads all categories and renders them as a grid of
// linked cards, each showing an icon, a name and a destination count.
import React from 'react';
import { Link } from 'react-router-dom';
import { categoriesApi } from '../../shared/api/api';
import LoadingSpinner from '../../shared/ui/LoadingSpinner';
import ErrorMessage from '../../shared/ui/ErrorMessage';
import * as Icons from 'lucide-react';

const Categories = () => {
  // Category list together with its loading and error states
  const [categories, setCategories] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  // Fetches the full category list once the screen mounts
  const fetchCategories = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await categoriesApi.getAll();
      setCategories(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Resolves a lucide icon name into a component and falls back to a map pin
  const getIcon = (iconName) => {
    const IconComponent = Icons[iconName] || Icons.MapPin;
    return IconComponent;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LoadingSpinner text="Loading categories..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorMessage message={error} onRetry={fetchCategories} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-neutral-900 mb-4">
            Explore by Category
          </h1>
          <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
            Discover Ethiopia's diverse attractions organized by type. From ancient historical sites 
            to breathtaking natural wonders, find exactly what you're looking for.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category) => {
            const IconComponent = getIcon(category.icon);

            return (
              <Link
                key={category._id}
                to={`/categories/${category._id}`}
                className="group"
              >
                <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-8 hover:shadow-lg transition-all duration-300 group-hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-6">
                    <div className="bg-primary-100 w-16 h-16 rounded-xl flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                      <IconComponent className="h-8 w-8 text-primary-600" />
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-neutral-900">
                        {category.destinationCount || 0}
                      </span>
                      <p className="text-sm text-neutral-500">destinations</p>
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-neutral-900 mb-3 group-hover:text-primary-600 transition-colors">
                    {category.name}
                  </h3>

                  <p className="text-neutral-600 leading-relaxed">
                    {category.description}
                  </p>

                  <div className="mt-6 flex items-center text-primary-600 font-medium group-hover:text-primary-700 transition-colors">
                    <span>Explore {category.name.toLowerCase()} destinations</span>
                    <Icons.ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-neutral-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Icons.Folder className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">No categories found</h3>
            <p className="text-neutral-600">
              Categories will appear here once they are added to the system.
            </p>
          </div>
        )}

        <div className="mt-16 bg-primary-600 rounded-2xl p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Can't Find What You're Looking For?</h2>
          <p className="text-primary-100 mb-6 max-w-2xl mx-auto">
            Browse all destinations or use our search feature to find the perfect Ethiopian adventure for you.
          </p>
          <Link
            to="/destinations"
            className="inline-flex items-center px-6 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-neutral-50 transition-colors"
          >
            View All Destinations
            <Icons.ArrowRight className="h-4 w-4 ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Categories;
