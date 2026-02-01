import React from 'react';
import { RefreshCw, Zap, TrendingUp, Star } from 'lucide-react';
import ProductCard from './ProductCard';

const RecommendationsSection = ({ recommendations, onMobileSelect, onRefresh, isUpdating = false }) => {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Zap className={`w-6 h-6 text-yellow-500 ${isUpdating ? 'animate-pulse' : ''}`} />
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                Personalized for You
                {isUpdating && (
                  <span className="ml-2 text-sm text-blue-600 font-normal">
                    (Updating...)
                  </span>
                )}
              </h2>
            </div>
            <p className="text-gray-600">
              AI-curated recommendations based on your preferences and behavior
            </p>
          </div>
          
          <button
            onClick={onRefresh}
            disabled={isUpdating}
            className={`flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ${
              isUpdating ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">{isUpdating ? 'Updating...' : 'Refresh'}</span>
          </button>
        </div>

        {/* Recommendations Grid */}
        {recommendations.length > 0 ? (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity ${
            isUpdating ? 'opacity-70' : 'opacity-100'
          }`}>
            {recommendations.map((mobile, index) => (
              <div key={mobile.id} className="relative">
                <ProductCard 
                  mobile={mobile}
                  onClick={() => onMobileSelect(mobile)}
                  isRecommendation={true}
                />
                
                {/* Recommendation Badge */}
                <div className="absolute -top-2 -left-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center space-x-1 shadow-lg">
                  <TrendingUp className="w-3 h-3" />
                  <span>#{index + 1}</span>
                </div>

                {/* Personalization Score */}
                {mobile.personalizedScore && (
                  <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                    {Math.round(mobile.personalizedScore * 10) / 10}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Building Your Profile
            </h3>
            <p className="text-gray-600">
              Browse some phones to get personalized recommendations
            </p>
          </div>
        )}

        {/* Recommendation Insights */}
        {recommendations.length > 0 && (
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Star className="w-5 h-5 text-blue-600 mr-2" />
              Why These Recommendations?
            </h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white rounded-lg p-4">
                <div className="font-medium text-gray-900 mb-1">Smart Learning</div>
                <div className="text-gray-600">Based on your viewing patterns and preferences</div>
              </div>
              <div className="bg-white rounded-lg p-4">
                <div className="font-medium text-gray-900 mb-1">Value Matching</div>
                <div className="text-gray-600">Optimized for your price range and feature needs</div>
              </div>
              <div className="bg-white rounded-lg p-4">
                <div className="font-medium text-gray-900 mb-1">Real-time Updates</div>
                <div className="text-gray-600">Recommendations improve as you browse more</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default RecommendationsSection;