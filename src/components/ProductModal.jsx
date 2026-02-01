import React, { useState, useEffect } from 'react';
import { 
  X, Star, Smartphone, HardDrive, Zap, Award, 
  TrendingUp, Heart, Share2, ShoppingCart 
} from 'lucide-react';

const API_BASE = 'http://localhost:3001/api';

const ProductModal = ({ mobile, onClose, userId }) => {
  const [similarPhones, setSimilarPhones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSimilarPhones();
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobile.id]);

  const loadSimilarPhones = async () => {
    try {
      const response = await fetch(`${API_BASE}/similar/${mobile.id}?limit=4`);
      const data = await response.json();
      setSimilarPhones(data);
    } catch (error) {
      console.error('Error loading similar phones:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleSimilarPhoneClick = (phone) => {
    // This would typically open a new modal or navigate
    console.log('Similar phone clicked:', phone);
    // Close current modal and trigger parent to select new phone
    onClose();
    // This would need to be passed from parent component
    // For now, we'll just close the modal
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-4xl max-h-[90vh] overflow-y-auto w-full">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {mobile.brand} {mobile.model}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Main Product Info */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Product Image */}
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl flex items-center justify-center">
                <Smartphone className="w-32 h-32 text-blue-600" />
              </div>
              
              {/* Badges */}
              <div className="absolute top-4 left-4 space-y-2">
                {mobile.discount > 0 && (
                  <div className="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                    {mobile.discount}% OFF
                  </div>
                )}
                <div className={`text-sm font-medium px-3 py-1 rounded-full ${getPriceSegmentColor(mobile.priceSegment)}`}>
                  {mobile.priceSegment}
                </div>
              </div>
            </div>

            {/* Product Details */}
            <div>
              <div className="mb-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {mobile.brand} {mobile.model}
                </h1>
                <p className="text-lg text-gray-600">{mobile.color}</p>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 fill-current text-yellow-400" />
                  <span className="text-lg font-semibold">{mobile.rating}</span>
                </div>
                <span className="text-gray-500">•</span>
                <span className="text-gray-600">Excellent rating</span>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="text-3xl font-bold text-gray-900">
                  {formatPrice(mobile.sellingPrice)}
                </div>
                {mobile.discount > 0 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-lg text-gray-500 line-through">
                      {formatPrice(mobile.originalPrice)}
                    </span>
                    <span className="text-green-600 font-semibold">
                      Save {formatPrice(mobile.originalPrice - mobile.sellingPrice)}
                    </span>
                  </div>
                )}
              </div>

              {/* Specifications */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Zap className="w-5 h-5 text-blue-600" />
                    <span className="font-medium">Memory</span>
                  </div>
                  <span className="text-lg text-gray-900">{mobile.memory}</span>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <HardDrive className="w-5 h-5 text-blue-600" />
                    <span className="font-medium">Storage</span>
                  </div>
                  <span className="text-lg text-gray-900">{mobile.storage}</span>
                </div>
              </div>

              {/* Value Score */}
              {mobile.valueScore && (
                <div className="bg-green-50 p-4 rounded-lg mb-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <Award className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-800">Value Score</span>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {mobile.valueScore.toFixed(1)}/10
                  </div>
                  <p className="text-sm text-green-700">
                    Excellent value for money based on specifications and price
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center justify-center space-x-2">
                  <ShoppingCart className="w-5 h-5" />
                  <span>Add to Cart</span>
                </button>
                
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Heart className="w-5 h-5" />
                </button>
                
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Similar Phones */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
              Similar Phones You Might Like
            </h3>
            
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {similarPhones.map((phone) => (
                  <div
                    key={phone.id}
                    onClick={() => handleSimilarPhoneClick(phone)}
                    className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <div className="aspect-square bg-white rounded-lg flex items-center justify-center mb-3">
                      <Smartphone className="w-12 h-12 text-gray-400" />
                    </div>
                    
                    <h4 className="font-medium text-gray-900 text-sm mb-1 truncate">
                      {phone.brand} {phone.model}
                    </h4>
                    
                    <div className="flex items-center space-x-1 mb-2">
                      <Star className="w-3 h-3 fill-current text-yellow-400" />
                      <span className="text-xs text-gray-600">{phone.rating}</span>
                    </div>
                    
                    <div className="text-sm font-semibold text-gray-900">
                      {formatPrice(phone.sellingPrice)}
                    </div>
                    
                    {phone.similarity && (
                      <div className="text-xs text-blue-600 mt-1">
                        {Math.round(phone.similarity * 100)}% similar
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;