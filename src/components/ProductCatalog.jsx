import React, { useState } from 'react';
import { Grid, List, ChevronDown, Filter } from 'lucide-react';
import ProductCard from './ProductCard';
import LoadingSpinner from './LoadingSpinner';

const ProductCatalog = ({ 
  mobiles, 
  pagination, 
  filters, 
  onMobileSelect, 
  onLoadMore, 
  onFilterChange 
}) => {
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);

  const handleSortChange = (value) => {
    setSortBy(value);
    // Sort mobiles based on selection
    // This would typically trigger a re-fetch with sort parameter
  };

  const getSortedMobiles = () => {
    let sorted = [...mobiles];
    
    switch (sortBy) {
      case 'priceLow':
        return sorted.sort((a, b) => a.sellingPrice - b.sellingPrice);
      case 'priceHigh':
        return sorted.sort((a, b) => b.sellingPrice - a.sellingPrice);
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'discount':
        return sorted.sort((a, b) => b.discount - a.discount);
      case 'newest':
        return sorted.sort((a, b) => b.id - a.id);
      default:
        return sorted;
    }
  };

  const sortedMobiles = getSortedMobiles();

  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Complete Mobile Catalog
          </h2>
          <p className="text-gray-600">
            Explore our entire collection of {pagination.total?.toLocaleString()} mobile phones
          </p>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            {/* View Mode Toggle */}
            <div className="flex bg-white rounded-lg border border-gray-200 p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${
                  viewMode === 'grid' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${
                  viewMode === 'list' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Results Count */}
            <div className="text-sm text-gray-600">
              Showing {mobiles.length} of {pagination.total?.toLocaleString()} results
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Mobile Filters Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="relevance">Sort by Relevance</option>
              <option value="priceLow">Price: Low to High</option>
              <option value="priceHigh">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="discount">Best Discount</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {/* Active Filters */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {filters.search && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                Search: "{filters.search}"
                <button
                  onClick={() => onFilterChange({ search: '' })}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters.brand !== 'all' && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                Brand: {filters.brand}
                <button
                  onClick={() => onFilterChange({ brand: 'all' })}
                  className="ml-2 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters.priceRange !== 'all' && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800">
                Price: {filters.priceRange === '0-15000' ? 'Under ₹15,000' : 
                        filters.priceRange === '15000-25000' ? '₹15,000-₹25,000' :
                        filters.priceRange === '25000-35000' ? '₹25,000-₹35,000' :
                        filters.priceRange === '35000-50000' ? '₹35,000-₹50,000' :
                        'Above ₹50,000'}
                <button
                  onClick={() => onFilterChange({ priceRange: 'all' })}
                  className="ml-2 text-purple-600 hover:text-purple-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters.minRating && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
                Rating: {filters.minRating}+ Stars
                <button
                  onClick={() => onFilterChange({ minRating: '' })}
                  className="ml-2 text-yellow-600 hover:text-yellow-800"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {sortedMobiles.length > 0 ? (
          <>
            <div className={
              viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
            }>
              {sortedMobiles.map((mobile) => (
                <ProductCard
                  key={mobile.id}
                  mobile={mobile}
                  onClick={() => onMobileSelect(mobile)}
                  viewMode={viewMode}
                />
              ))}
            </div>

            {/* Load More Button */}
            {pagination.page < pagination.totalPages && (
              <div className="text-center mt-8">
                <button
                  onClick={onLoadMore}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
                >
                  <span>Load More Phones</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Phones Found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters to see more results
            </p>
            <button
              onClick={() => onFilterChange({ 
                brand: 'all', 
                priceRange: 'all', 
                minRating: '', 
                search: '' 
              })}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductCatalog;