import React, { useState, useEffect } from 'react';
import { Smartphone, Search, Filter, Star, TrendingUp, Zap, Heart } from 'lucide-react';
import Header from './components/Header';
import RecommendationsSection from './components/RecommendationsSection';
import ProductCatalog from './components/ProductCatalog';
import ProductModal from './components/ProductModal';
import LoadingSpinner from './components/LoadingSpinner';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [recommendations, setRecommendations] = useState([]);
  const [allMobiles, setAllMobiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMobile, setSelectedMobile] = useState(null);
  const [filters, setFilters] = useState({
    brand: 'all',
    priceRange: 'all',
    minRating: '',
    search: ''
  });
  const [pagination, setPagination] = useState({});
  const [stats, setStats] = useState({});
  const [userId] = useState(`user_${Date.now()}`); // Simple user ID generation
  const [recommendationsUpdating, setRecommendationsUpdating] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Load filtered mobiles when filters change
  useEffect(() => {
    loadMobiles();
  }, [filters]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadRecommendations(),
        loadMobiles(),
        loadStats()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async (showLoading = false) => {
    try {
      if (showLoading) {
        setRecommendationsUpdating(true);
      }
      const response = await fetch(`${API_BASE}/recommendations/${userId}?limit=8`);
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data);
        console.log('✅ Recommendations updated:', data.length, 'items');
      }
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      if (showLoading) {
        setTimeout(() => setRecommendationsUpdating(false), 500);
      }
    }
  };

  const loadMobiles = async (page = 1) => {
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        userId: userId, // Add userId for personalization
        ...filters
      });

      console.log(`📡 Fetching mobiles from: ${API_BASE}/mobiles?${queryParams}`);
      const response = await fetch(`${API_BASE}/mobiles?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`✅ Received ${data.data?.length || 0} mobiles, total: ${data.pagination?.total || 0}`);
      
      if (page === 1) {
        setAllMobiles(data.data || []);
      } else {
        setAllMobiles(prev => [...prev, ...(data.data || [])]);
      }
      
      setPagination(data.pagination || {});

      // Track search behavior and reload recommendations when filters change
      if (filters.search || filters.brand !== 'all' || filters.priceRange !== 'all') {
        trackSearch();
        // Reload recommendations after filter change to show personalized results
        setTimeout(() => loadRecommendations(), 300);
      }
    } catch (error) {
      console.error('❌ Error loading mobiles:', error);
      console.error('Error details:', error.message);
      // Set empty arrays on error to prevent UI issues
      if (page === 1) {
        setAllMobiles([]);
        setPagination({});
      }
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/stats`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log('📊 Stats loaded:', data);
      setStats(data);
    } catch (error) {
      console.error('❌ Error loading stats:', error);
    }
  };

  const trackView = async (mobileId) => {
    try {
      const response = await fetch(`${API_BASE}/track/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, mobileId })
      });
      
      // Wait for the server to process the tracking before reloading recommendations
      if (response.ok) {
        // Reload recommendations immediately after successful tracking with loading indicator
        await loadRecommendations(true);
      }
    } catch (error) {
      console.error('Error tracking view:', error);
    }
  };

  const trackClick = async (mobileId) => {
    try {
      const response = await fetch(`${API_BASE}/track/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, mobileId })
      });
      
      // Wait for the server to process the tracking before reloading recommendations
      if (response.ok) {
        // Reload recommendations immediately after successful tracking with loading indicator
        await loadRecommendations(true);
      }
    } catch (error) {
      console.error('Error tracking click:', error);
    }
  };

  const trackSearch = async () => {
    try {
      await fetch(`${API_BASE}/track/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, query: filters.search, filters })
      });
    } catch (error) {
      console.error('Error tracking search:', error);
    }
  };

  const trackPriceInteraction = async (minPrice, maxPrice) => {
    try {
      await fetch(`${API_BASE}/track/price-interaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, minPrice, maxPrice })
      });
    } catch (error) {
      console.error('Error tracking price interaction:', error);
    }
  };

  const handleMobileSelect = async (mobile) => {
    setSelectedMobile(mobile);
    // Track view and click - both will reload recommendations when complete
    await trackView(mobile.id);
    await trackClick(mobile.id); // Track both view and click for better personalization
  };

  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters });
    
    // Track price range interactions
    if (newFilters.priceRange && newFilters.priceRange !== 'all') {
      const [min, max] = newFilters.priceRange.split('-').map(Number);
      trackPriceInteraction(min, max || 999999);
    }
  };

  const loadMoreMobiles = () => {
    if (pagination.page < pagination.totalPages) {
      loadMobiles(pagination.page + 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        filters={filters} 
        onFilterChange={handleFilterChange}
        stats={stats}
      />
      
      <main className="pt-20">
        {/* Hero Stats Section */}
        <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-6">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                AI-Powered Mobile Phone Discovery
              </h1>
              <p className="text-xl opacity-90">
                Personalized recommendations powered by machine learning
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-white/10 rounded-lg p-4">
                <Smartphone className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.totalPhones?.toLocaleString()}</div>
                <div className="text-sm opacity-80">Total Phones</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.brands}</div>
                <div className="text-sm opacity-80">Brands</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <Star className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.averageRating}</div>
                <div className="text-sm opacity-80">Avg Rating</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <Zap className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">AI</div>
                <div className="text-sm opacity-80">Powered</div>
              </div>
            </div>
          </div>
        </section>

        {/* Personalized Recommendations */}
        <RecommendationsSection 
          recommendations={recommendations}
          onMobileSelect={handleMobileSelect}
          onRefresh={() => loadRecommendations(true)}
          isUpdating={recommendationsUpdating}
        />

        {/* Complete Product Catalog */}
        <ProductCatalog 
          mobiles={allMobiles}
          pagination={pagination}
          filters={filters}
          onMobileSelect={handleMobileSelect}
          onLoadMore={loadMoreMobiles}
          onFilterChange={handleFilterChange}
        />
      </main>

      {/* Product Details Modal */}
      {selectedMobile && (
        <ProductModal 
          mobile={selectedMobile}
          onClose={async () => {
            setSelectedMobile(null);
            // Reload recommendations when modal closes to show updated recommendations
            await loadRecommendations(true);
          }}
          userId={userId}
        />
      )}
    </div>
  );
}

export default App;