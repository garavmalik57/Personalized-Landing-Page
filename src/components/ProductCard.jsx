import React from 'react';
import { Star, Heart, Zap, Smartphone, HardDrive, Eye } from 'lucide-react';

const ProductCard = ({ mobile, onClick, isRecommendation = false, viewMode = 'grid' }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getPriceSegmentColor = (segment) => {
    switch (segment) {
      case 'Budget': return 'bg-green-100 text-green-800';
      case 'Mid-Range': return 'bg-blue-100 text-blue-800';
      case 'Upper Mid-Range': return 'bg-purple-100 text-purple-800';
      case 'Premium': return 'bg-orange-100 text-orange-800';
      case 'Flagship': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (viewMode === 'list') {
    return (
      <div
        onClick={onClick}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-4 mb-3">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                <Smartphone className="w-8 h-8 text-blue-600" />
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {mobile.brand} {mobile.model}
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">{mobile.color}</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriceSegmentColor(mobile.priceSegment)}`}>
                    {mobile.priceSegment}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {formatPrice(mobile.sellingPrice)}
            </div>
            {mobile.discount > 0 && (
              <div className="text-sm text-gray-500 line-through">
                {formatPrice(mobile.originalPrice)}
              </div>
            )}
            
            <div className="flex items-center justify-end space-x-4 mt-2">
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-current text-yellow-400" />
                <span className="text-sm font-medium">{mobile.rating}</span>
              </div>
              
              <div className="text-xs text-gray-600">
                {mobile.memory} • {mobile.storage}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group ${
        isRecommendation ? 'ring-2 ring-blue-100' : ''
      }`}
    >
      {/* Image Placeholder with Brand Color */}
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <Smartphone className="w-16 h-16 text-blue-600 group-hover:scale-110 transition-transform" />
        
        {/* Discount Badge */}
        {mobile.discount > 0 && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            {mobile.discount}% OFF
          </div>
        )}
        
        {/* Price Segment Badge */}
        <div className={`absolute top-2 right-2 text-xs font-medium px-2 py-1 rounded-full ${getPriceSegmentColor(mobile.priceSegment)}`}>
          {mobile.priceSegment}
        </div>

        {/* View Icon on Hover */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
          <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="p-4">
        {/* Brand and Model */}
        <h3 className="font-semibold text-gray-900 text-lg mb-1 truncate">
          {mobile.brand} {mobile.model}
        </h3>
        
        <p className="text-sm text-gray-600 mb-3">{mobile.color}</p>

        {/* Specifications */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <div className="flex items-center space-x-1">
            <Zap className="w-3 h-3" />
            <span>{mobile.memory}</span>
          </div>
          <div className="flex items-center space-x-1">
            <HardDrive className="w-3 h-3" />
            <span>{mobile.storage}</span>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center space-x-1 mb-3">
          <Star className="w-4 h-4 fill-current text-yellow-400" />
          <span className="text-sm font-medium text-gray-900">{mobile.rating}</span>
          <span className="text-xs text-gray-500">rating</span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-bold text-gray-900">
              {formatPrice(mobile.sellingPrice)}
            </div>
            {mobile.discount > 0 && (
              <div className="text-sm text-gray-500 line-through">
                {formatPrice(mobile.originalPrice)}
              </div>
            )}
          </div>
          
          {/* Value Score (for recommendations) */}
          {isRecommendation && mobile.valueScore && (
            <div className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
              Value: {mobile.valueScore.toFixed(1)}
            </div>
          )}
        </div>

        {/* CTA Button */}
        <button className="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
          View Details
        </button>
      </div>
    </div>
  );
};

export default ProductCard;