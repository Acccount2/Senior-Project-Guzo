import React from 'react';
import { Search, Filter, X } from 'lucide-react';

const SearchFilters = ({
  filters,
  categories,
  onFiltersChange,
  onClearFilters
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const regions = [
    'Amhara', 'Oromia', 'Tigray', 'SNNPR', 'Afar', 'Somali', 
    'Benishangul-Gumuz', 'Gambela', 'Harari', 'Dire Dawa', 'Addis Ababa'
  ];

  const sortOptions = [
  { value: 'createdAt', label: 'Newest First' },
  { value: 'ratingAvg', label: 'Highest Rated' },
  { value: 'name', label: 'Name A-Z' },
  ];

  const hasActiveFilters = filters.category || filters.region || filters.minPrice || 
                          filters.minRating || filters.search;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-4 mb-6">
      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
        <input
          type="text"
          placeholder="Search destinations..."
          value={filters.search || ''}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value, page: 1 })}
          className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center space-x-2 text-neutral-700 hover:text-primary-600 transition-colors"
        >
          <Filter className="h-4 w-4" />
          <span className="font-medium">Filters</span>
          {hasActiveFilters && (
            <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
              Active
            </span>
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center space-x-1 text-neutral-500 hover:text-danger-600 transition-colors"
          >
            <X className="h-4 w-4" />
            <span className="text-sm">Clear All</span>
          </button>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-neutral-200">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Category</label>
            <select
              value={filters.category || ''}
              onChange={(e) => onFiltersChange({ ...filters, category: e.target.value || undefined, page: 1 })}
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Region Filter */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Region</label>
            <select
              value={filters.region || ''}
              onChange={(e) => onFiltersChange({ ...filters, region: e.target.value || undefined, page: 1 })}
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">All Regions</option>
              {regions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}


          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">Sort By</label>
            <select
              value={`${filters.sortBy || 'createdAt'}-${filters.sortOrder || 'desc'}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                onFiltersChange({ 
                  ...filters, 
                  sortBy, 
                  sortOrder,
                  page: 1 
                });
              }}
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {sortOptions.map((option) => (
                <option key={`${option.value}-desc`} value={`${option.value}-desc`}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchFilters;