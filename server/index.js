import express from 'express';
import cors from 'cors';
import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Data storage
let mobilesData = [];
let userBehavior = {
  viewedItems: [],
  searchHistory: [],
  priceRangeInteractions: [],
  brandPreferences: {},
  featurePreferences: {},
  clickedItems: [],
  timeSpentOnItems: {},
  favoriteSpecs: {
    memory: {},
    storage: {},
    priceRange: {},
    brands: {}
  },
  userProfile: {
    preferredPriceRange: null,
    preferredBrands: [],
    preferredSpecs: {
      minMemory: 0,
      minStorage: 0,
      minRating: 0
    }
  }
};

// Load user behavior from file if it exists
function loadUserBehavior() {
  try {
    const data = fs.readFileSync('userBehavior.json', 'utf8');
    const saved = JSON.parse(data);
    userBehavior = { ...userBehavior, ...saved };
    console.log('📊 Loaded user behavior data');
  } catch (error) {
    console.log('📊 No existing user behavior data found, starting fresh');
  }
}

// Save user behavior to file
function saveUserBehavior() {
  try {
    fs.writeFileSync('userBehavior.json', JSON.stringify(userBehavior, null, 2));
  } catch (error) {
    console.error('Error saving user behavior:', error);
  }
}

// Load CSV data
function loadMobileData() {
  return new Promise((resolve, reject) => {
    const results = [];
    // Try multiple likely locations for the CSV file (robust to different project layouts)
    const possibleCsvPaths = [
      path.join(__dirname, '../public/data/Flipkart_Mobiles_Cleaned_1.csv'),
      path.join(__dirname, '../data/Flipkart_Mobiles_Cleaned_1.csv'),
      path.join(__dirname, '../../data/Flipkart_Mobiles_Cleaned_1.csv'),
      path.join(__dirname, '../Flipkart_Mobiles_Cleaned_1.csv') // Root directory fallback
    ];

    console.log('🔍 Looking for CSV file...');
    console.log('📁 Server directory:', __dirname);
    
    const csvPath = possibleCsvPaths.find(p => {
      const exists = fs.existsSync(p);
      if (exists) {
        console.log(`✅ Found CSV file at: ${p}`);
      } else {
        console.log(`❌ Not found: ${p}`);
      }
      return exists;
    });
    
    if (!csvPath) {
      // If none of the expected files exist, reject early with a helpful message
      const errorMsg = `CSV file not found. Checked paths:\n${possibleCsvPaths.map(p => `  - ${p}`).join('\n')}`;
      console.error('❌', errorMsg);
      reject(new Error(errorMsg));
      return;
    }

    console.log(`📖 Reading CSV file from: ${csvPath}`);
    
    let rowCount = 0;
    let errorCount = 0;
    
    // Create the read stream with error handling
    const readStream = fs.createReadStream(csvPath, { encoding: 'utf8' });
    
    // Handle errors on the file read stream
    readStream.on('error', (error) => {
      console.error('❌ Error reading file stream:', error.message);
      console.error('   File path:', csvPath);
      console.error('   Error code:', error.code);
      reject(new Error(`Failed to read CSV file: ${error.message}`));
    });
    
    // Create CSV parser with error handling
    const csvParser = csv();
    
    // Handle errors on the CSV parser stream
    csvParser.on('error', (error) => {
      console.error('❌ Error parsing CSV:', error.message);
      console.error('   This might indicate malformed CSV data');
      reject(new Error(`Failed to parse CSV: ${error.message}`));
    });
    
    // Handle data rows
    csvParser.on('data', (data) => {
      try {
        rowCount++;
        // Process and enhance the data
        const mobile = {
          id: results.length + 1,
          brand: data.Brand,
          model: data.Model,
          color: data.Color,
          memory: data.Memory,
          storage: data.Storage,
          rating: parseFloat(data.Rating),
          sellingPrice: parseInt(data['Selling Price']),
          originalPrice: parseInt(data['Original Price']),
          memoryGB: parseInt(data.Memory.match(/\d+/)?.[0] || 0),
          storageGB: parseInt(data.Storage.match(/\d+/)?.[0] || 0),
          discount: Math.round(((parseInt(data['Original Price']) - parseInt(data['Selling Price'])) / parseInt(data['Original Price'])) * 100),
          priceSegment: getPriceSegment(parseInt(data['Selling Price'])),
          valueScore: calculateValueScore(parseFloat(data.Rating), data.Memory, data.Storage, parseInt(data['Selling Price']))
        };
        results.push(mobile);
      } catch (error) {
        errorCount++;
        if (errorCount <= 5) { // Only log first 5 errors to avoid spam
          console.warn(`⚠️ Error processing row ${rowCount}:`, error.message);
        }
      }
    });
    
    // Handle end of parsing
    csvParser.on('end', () => {
      mobilesData = results;
      console.log(`✅ Successfully loaded ${mobilesData.length} mobile phones`);
      if (errorCount > 0) {
        console.warn(`⚠️ ${errorCount} rows had errors and were skipped`);
      }
      if (mobilesData.length === 0) {
        console.error('❌ WARNING: No mobile phones were loaded! Check CSV file format.');
        reject(new Error('No valid mobile phone data found in CSV file'));
      } else {
        resolve();
      }
    });
    
    // Pipe the read stream to CSV parser
    readStream.pipe(csvParser);
  });
}

function getPriceSegment(price) {
  if (price <= 15000) return 'Budget';
  if (price <= 25000) return 'Mid-Range';
  if (price <= 35000) return 'Upper Mid-Range';
  if (price <= 50000) return 'Premium';
  return 'Flagship';
}

function calculateValueScore(rating, memory, storage, price) {
  const memoryGB = parseInt(memory.match(/\d+/)?.[0] || 0);
  const storageGB = parseInt(storage.match(/\d+/)?.[0] || 0);
  
  // More sophisticated value calculation
  // Factor 1: Rating (0-5 points)
  const ratingScore = Math.min(5, rating * 1.2);
  
  // Factor 2: Memory + Storage per 1000 rupees (0-3 points)
  const specValue = (memoryGB + storageGB) / (price / 1000);
  const specScore = Math.min(3, specValue * 0.1);
  
  // Factor 3: Price efficiency (0-2 points)
  // Lower price gets higher score, but not too low (avoid very cheap phones)
  let priceScore = 0;
  if (price >= 10000 && price <= 50000) {
    priceScore = 2; // Sweet spot
  } else if (price >= 5000 && price < 10000) {
    priceScore = 1.5; // Budget but decent
  } else if (price > 50000 && price <= 100000) {
    priceScore = 1; // Premium but reasonable
  } else if (price > 100000) {
    priceScore = 0.5; // Very expensive
  } else {
    priceScore = 0.2; // Very cheap, likely poor quality
  }
  
  // Total value score (0-10)
  const totalScore = ratingScore + specScore + priceScore;
  
  // Apply some variation to avoid too many 10s
  const variation = (Math.random() - 0.5) * 0.3; // ±0.15 variation
  const finalScore = Math.max(0, Math.min(10, totalScore + variation));
  
  return Math.round(finalScore * 100) / 100;
}

// ML-inspired recommendation functions
function getPersonalizedRecommendations(userId, limit = 8) {
  const behavior = userBehavior;
  
  // Calculate personalized scores for all mobiles
  let scored = mobilesData.map(mobile => ({
    ...mobile,
    personalizedScore: calculatePersonalizedScore(mobile, behavior),
    brandScore: calculateBrandScore(mobile, behavior),
    specsScore: calculateSpecsScore(mobile, behavior),
    otherScore: calculateOtherFeaturesScore(mobile, behavior)
  }));

  // Sort by personalized score
  scored.sort((a, b) => b.personalizedScore - a.personalizedScore);
  
  // Apply the 50-30-20 distribution rule
  const recommendations = applyDistributionRule(scored, limit);
  
  return recommendations;
}

function applyDistributionRule(scoredMobiles, limit) {
  const totalLimit = limit;
  const brandLimit = Math.floor(totalLimit * 0.5); // 50% for SAME brand
  const specsLimit = Math.floor(totalLimit * 0.3); // 30% for OTHER brands with similar specs
  const otherLimit = totalLimit - brandLimit - specsLimit; // 20% for OTHER brands with other features
  
  const recommendations = [];
  const usedIds = new Set();
  
  // Get the most viewed brand from recent activity
  const mostViewedBrand = getMostViewedBrand();
  
  console.log(`🎯 Most viewed brand: ${mostViewedBrand}`);
  console.log(`📊 Brand preferences:`, userBehavior.brandPreferences);
  
  // 1. Add SAME BRAND recommendations (50%) - from the brand user viewed most
  if (mostViewedBrand) {
    const sameBrandMobiles = scoredMobiles
      .filter(mobile => 
        mobile.brand === mostViewedBrand && 
        !usedIds.has(mobile.id)
      )
      .slice(0, brandLimit);
    
    sameBrandMobiles.forEach(mobile => {
      recommendations.push(mobile);
      usedIds.add(mobile.id);
    });
    
    console.log(`✅ Added ${sameBrandMobiles.length} same brand (${mostViewedBrand}) recommendations`);
  }
  
  // 2. Add OTHER BRANDS with similar specs (30%)
  const otherBrandsWithSpecs = scoredMobiles
    .filter(mobile => 
      mobile.brand !== mostViewedBrand && 
      mobile.specsScore > 0 && 
      !usedIds.has(mobile.id)
    )
    .slice(0, specsLimit);
    
  otherBrandsWithSpecs.forEach(mobile => {
    recommendations.push(mobile);
    usedIds.add(mobile.id);
  });
  
  console.log(`✅ Added ${otherBrandsWithSpecs.length} other brands with similar specs`);
  
  // 3. Add OTHER BRANDS with other features (20%)
  const otherBrandsWithFeatures = scoredMobiles
    .filter(mobile => 
      mobile.brand !== mostViewedBrand && 
      mobile.otherScore > 0 && 
      !usedIds.has(mobile.id)
    )
    .slice(0, otherLimit);
    
  otherBrandsWithFeatures.forEach(mobile => {
    recommendations.push(mobile);
    usedIds.add(mobile.id);
  });
  
  console.log(`✅ Added ${otherBrandsWithFeatures.length} other brands with other features`);
  
  // 4. Fill remaining slots with top scored items from any brand
  const remaining = totalLimit - recommendations.length;
  if (remaining > 0) {
    const remainingItems = scoredMobiles
      .filter(mobile => !usedIds.has(mobile.id))
      .slice(0, remaining);
      
    remainingItems.forEach(mobile => {
      recommendations.push(mobile);
      usedIds.add(mobile.id);
    });
    
    console.log(`✅ Added ${remainingItems.length} remaining items`);
  }
  
  console.log(`🎯 Final distribution: ${recommendations.length} total recommendations`);
  console.log(`   - Same brand: ${recommendations.filter(r => r.brand === mostViewedBrand).length}`);
  console.log(`   - Other brands: ${recommendations.filter(r => r.brand !== mostViewedBrand).length}`);
  
  return recommendations;
}

function getMostViewedBrand() {
  // Get the brand with highest preference score
  const brandEntries = Object.entries(userBehavior.brandPreferences);
  if (brandEntries.length === 0) return null;
  
  return brandEntries
    .sort(([,a], [,b]) => b - a)[0][0]; // Return brand with highest count
}

function calculatePersonalizedScore(mobile, behavior) {
  // PRIORITY ORDER: Brand > Rating > Memory > Storage > Discount > Color
  // DISTRIBUTION: 50% Brand, 30% Specs (Rating+Memory+Storage), 20% Other (Discount+Color)
  
  let totalScore = 0;
  
  // ===== 50% BRAND-BASED SCORING =====
  const brandScore = calculateBrandScore(mobile, behavior);
  totalScore += brandScore * 0.5; // 50% weight
  
  // ===== 30% SPECS-BASED SCORING (Rating + Memory + Storage) =====
  const specsScore = calculateSpecsScore(mobile, behavior);
  totalScore += specsScore * 0.3; // 30% weight
  
  // ===== 20% OTHER FEATURES (Discount + Color) =====
  const otherScore = calculateOtherFeaturesScore(mobile, behavior);
  totalScore += otherScore * 0.2; // 20% weight
  
  return Math.round(totalScore * 100) / 100;
}

function calculateBrandScore(mobile, behavior) {
  let brandScore = 0;
  
  // 1. BRAND PREFERENCE (0-10 points) - HIGHEST PRIORITY
  const brandViews = behavior.brandPreferences[mobile.brand] || 0;
  const brandClicks = behavior.clickedItems.filter(item => item.brand === mobile.brand).length;
  
  // Recent brand activity (last 10 views)
  const recentBrandViews = behavior.viewedItems
    .slice(0, 10)
    .filter(item => item.brand === mobile.brand).length;
  
  // Brand search matches
  const brandSearchMatches = behavior.searchHistory.filter(search => 
    search.query.toLowerCase().includes(mobile.brand.toLowerCase()) ||
    mobile.brand.toLowerCase().includes(search.query.toLowerCase())
  ).length;
  
  // Calculate brand score (0-10)
  brandScore = Math.min(10, 
    (brandViews * 1.5) +           // Each view = 1.5 points
    (brandClicks * 2.0) +          // Each click = 2.0 points  
    (recentBrandViews * 1.0) +     // Recent views = 1.0 point each
    (brandSearchMatches * 1.5)     // Search matches = 1.5 points each
  );
  
  return brandScore;
}

function calculateSpecsScore(mobile, behavior) {
  let specsScore = 0;
  
  // 2. RATING (0-4 points) - SECOND PRIORITY
  const ratingScore = Math.min(4, mobile.rating * 0.8);
  
  // 3. MEMORY (0-3 points) - THIRD PRIORITY
  const memoryScore = calculateMemoryScore(mobile, behavior);
  
  // 4. STORAGE (0-3 points) - FOURTH PRIORITY  
  const storageScore = calculateStorageScore(mobile, behavior);
  
  specsScore = ratingScore + memoryScore + storageScore;
  return Math.min(10, specsScore); // Cap at 10
}

function calculateMemoryScore(mobile, behavior) {
  // Check if user has viewed similar memory specs
  const similarMemoryViews = behavior.viewedItems.filter(item => 
    Math.abs(item.memoryGB - mobile.memoryGB) <= 2 // Within 2GB difference
  ).length;
  
  const similarMemoryClicks = behavior.clickedItems.filter(item => 
    Math.abs(item.memoryGB - mobile.memoryGB) <= 2
  ).length;
  
  // Base memory score (0-3)
  let memoryScore = 0;
  if (mobile.memoryGB >= 8) memoryScore = 3;
  else if (mobile.memoryGB >= 6) memoryScore = 2;
  else if (mobile.memoryGB >= 4) memoryScore = 1;
  
  // Boost for similar memory preferences
  memoryScore += Math.min(2, similarMemoryViews * 0.3 + similarMemoryClicks * 0.5);
  
  return Math.min(3, memoryScore);
}

function calculateStorageScore(mobile, behavior) {
  // Check if user has viewed similar storage specs
  const similarStorageViews = behavior.viewedItems.filter(item => 
    Math.abs(item.storageGB - mobile.storageGB) <= 32 // Within 32GB difference
  ).length;
  
  const similarStorageClicks = behavior.clickedItems.filter(item => 
    Math.abs(item.storageGB - mobile.storageGB) <= 32
  ).length;
  
  // Base storage score (0-3)
  let storageScore = 0;
  if (mobile.storageGB >= 256) storageScore = 3;
  else if (mobile.storageGB >= 128) storageScore = 2;
  else if (mobile.storageGB >= 64) storageScore = 1;
  
  // Boost for similar storage preferences
  storageScore += Math.min(2, similarStorageViews * 0.3 + similarStorageClicks * 0.5);
  
  return Math.min(3, storageScore);
}

function calculateOtherFeaturesScore(mobile, behavior) {
  let otherScore = 0;
  
  // 5. DISCOUNT (0-5 points) - FIFTH PRIORITY
  const discountScore = Math.min(5, mobile.discount * 0.1); // 10% discount = 1 point
  
  // 6. COLOR (0-5 points) - SIXTH PRIORITY
  const colorScore = calculateColorScore(mobile, behavior);
  
  otherScore = discountScore + colorScore;
  return Math.min(10, otherScore); // Cap at 10
}

function calculateColorScore(mobile, behavior) {
  // Check if user has viewed similar colors
  const similarColorViews = behavior.viewedItems.filter(item => 
    item.color.toLowerCase() === mobile.color.toLowerCase()
  ).length;
  
  const similarColorClicks = behavior.clickedItems.filter(item => 
    item.color.toLowerCase() === mobile.color.toLowerCase()
  ).length;
  
  // Base color score (0-5)
  let colorScore = Math.min(5, similarColorViews * 0.8 + similarColorClicks * 1.2);
  
  return colorScore;
}

function getSimilarPhones(phoneId, limit = 4) {
  const phone = mobilesData.find(p => p.id === parseInt(phoneId));
  if (!phone) return [];

  return mobilesData
    .filter(p => p.id !== phone.id)
    .map(p => ({
      ...p,
      similarity: calculateSimilarity(phone, p)
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

function calculateSimilarity(phone1, phone2) {
  let similarity = 0;

  // Brand match
  if (phone1.brand === phone2.brand) similarity += 0.4;

  // Price segment match
  if (phone1.priceSegment === phone2.priceSegment) similarity += 0.3;

  // Memory similarity
  const memoryDiff = Math.abs(phone1.memoryGB - phone2.memoryGB);
  similarity += Math.max(0, 0.2 - (memoryDiff / 16) * 0.2);

  // Storage similarity
  const storageDiff = Math.abs(phone1.storageGB - phone2.storageGB);
  similarity += Math.max(0, 0.1 - (storageDiff / 256) * 0.1);

  return similarity;
}

// Helper function to update user profile based on behavior
function updateUserProfile(userId, mobile) {
  const profile = userBehavior.userProfile;
  
  // Update preferred price range based on viewed items
  const recentViews = userBehavior.viewedItems.slice(0, 10);
  if (recentViews.length >= 3) {
    const prices = recentViews.map(item => item.sellingPrice);
    const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    const priceVariance = prices.reduce((sum, price) => sum + Math.pow(price - avgPrice, 2), 0) / prices.length;
    
    if (priceVariance < 10000000) { // Low variance means consistent price preference
      profile.preferredPriceRange = {
        min: Math.max(0, avgPrice - 5000),
        max: avgPrice + 5000
      };
    }
  }
  
  // Update preferred brands
  const brandCounts = {};
  recentViews.forEach(item => {
    brandCounts[item.brand] = (brandCounts[item.brand] || 0) + 1;
  });
  
  profile.preferredBrands = Object.entries(brandCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
    .map(([brand]) => brand);
  
  // Update preferred specs
  const memories = recentViews.map(item => item.memoryGB).filter(m => m > 0);
  const storages = recentViews.map(item => item.storageGB).filter(s => s > 0);
  const ratings = recentViews.map(item => item.rating).filter(r => r > 0);
  
  if (memories.length > 0) {
    profile.preferredSpecs.minMemory = Math.floor(memories.reduce((sum, m) => sum + m, 0) / memories.length);
  }
  if (storages.length > 0) {
    profile.preferredSpecs.minStorage = Math.floor(storages.reduce((sum, s) => sum + s, 0) / storages.length);
  }
  if (ratings.length > 0) {
    profile.preferredSpecs.minRating = Math.floor((ratings.reduce((sum, r) => sum + r, 0) / ratings.length) * 10) / 10;
  }
}

// Helper function to update favorite specs
function updateFavoriteSpecs(mobile) {
  const specs = userBehavior.favoriteSpecs;
  
  // Update memory preferences
  const memoryKey = `${mobile.memoryGB}GB`;
  specs.memory[memoryKey] = (specs.memory[memoryKey] || 0) + 1;
  
  // Update storage preferences
  const storageKey = `${mobile.storageGB}GB`;
  specs.storage[storageKey] = (specs.storage[storageKey] || 0) + 1;
  
  // Update price range preferences
  const priceRange = mobile.priceSegment;
  specs.priceRange[priceRange] = (specs.priceRange[priceRange] || 0) + 1;
  
  // Update brand preferences
  specs.brands[mobile.brand] = (specs.brands[mobile.brand] || 0) + 1;
}

// API Routes
app.get('/api/mobiles', (req, res) => {
  const { page = 1, limit = 20, brand, priceRange, minRating, search, userId } = req.query;
  
  console.log(`📱 GET /api/mobiles - Total mobiles in memory: ${mobilesData.length}`);
  console.log(`   Filters: brand=${brand}, priceRange=${priceRange}, minRating=${minRating}, search=${search}`);
  
  if (mobilesData.length === 0) {
    console.error('❌ WARNING: mobilesData is empty! CSV may not have loaded correctly.');
    return res.json({
      data: [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: 0,
        totalPages: 0
      }
    });
  }
  
  let filtered = [...mobilesData];

  // Apply filters
  if (brand && brand !== 'all') {
    filtered = filtered.filter(m => m.brand.toLowerCase() === brand.toLowerCase());
  }

  if (priceRange && priceRange !== 'all') {
    const [min, max] = priceRange.split('-').map(Number);
    filtered = filtered.filter(m => m.sellingPrice >= min && (max ? m.sellingPrice <= max : true));
  }

  if (minRating) {
    filtered = filtered.filter(m => m.rating >= parseFloat(minRating));
  }

  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter(m =>
      m.brand.toLowerCase().includes(searchLower) ||
      m.model.toLowerCase().includes(searchLower) ||
      m.color.toLowerCase().includes(searchLower)
    );
  }

  console.log(`   After filtering: ${filtered.length} mobiles`);

  // Add personalized scoring if userId is provided
  if (userId) {
    filtered = filtered.map(mobile => ({
      ...mobile,
      personalizedScore: calculatePersonalizedScore(mobile, userBehavior)
    }));
    
    // Sort by personalized score for better recommendations
    filtered.sort((a, b) => (b.personalizedScore || 0) - (a.personalizedScore || 0));
  }

  // Pagination
  const startIndex = (parseInt(page) - 1) * parseInt(limit);
  const endIndex = startIndex + parseInt(limit);
  const paginatedResults = filtered.slice(startIndex, endIndex);

  console.log(`   Returning page ${page}: ${paginatedResults.length} mobiles`);

  res.json({
    data: paginatedResults,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / parseInt(limit))
    }
  });
});

app.get('/api/recommendations/:userId', (req, res) => {
  const { userId } = req.params;
  const { limit = 8 } = req.query;
  
  const recommendations = getPersonalizedRecommendations(userId, parseInt(limit));
  res.json(recommendations);
});

app.get('/api/similar/:phoneId', (req, res) => {
  const { phoneId } = req.params;
  const { limit = 4 } = req.query;
  
  const similar = getSimilarPhones(phoneId, parseInt(limit));
  res.json(similar);
});

app.get('/api/mobile/:id', (req, res) => {
  const mobile = mobilesData.find(m => m.id === parseInt(req.params.id));
  if (!mobile) {
    return res.status(404).json({ error: 'Mobile not found' });
  }
  res.json(mobile);
});

app.get('/api/brands', (req, res) => {
  const brands = [...new Set(mobilesData.map(m => m.brand))].sort();
  res.json(brands);
});

app.get('/api/stats', (req, res) => {
  const stats = {
    totalPhones: mobilesData.length,
    brands: [...new Set(mobilesData.map(m => m.brand))].length,
    priceSegments: {
      budget: mobilesData.filter(m => m.priceSegment === 'Budget').length,
      midRange: mobilesData.filter(m => m.priceSegment === 'Mid-Range').length,
      premium: mobilesData.filter(m => m.priceSegment === 'Premium').length,
      flagship: mobilesData.filter(m => m.priceSegment === 'Flagship').length
    },
    averageRating: mobilesData.length > 0 
      ? (mobilesData.reduce((sum, m) => sum + m.rating, 0) / mobilesData.length).toFixed(1)
      : 0
  };
  res.json(stats);
});

// Health check endpoint to verify data loading
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mobilesLoaded: mobilesData.length,
    timestamp: new Date().toISOString()
  });
});

// Track user behavior
app.post('/api/track/view', (req, res) => {
  const { userId, mobileId } = req.body;
  const mobile = mobilesData.find(m => m.id === parseInt(mobileId));
  
  if (mobile) {
    // Update viewed items
    userBehavior.viewedItems.unshift({
      ...mobile,
      timestamp: new Date(),
      userId
    });
    
    // Keep only recent views (last 50)
    userBehavior.viewedItems = userBehavior.viewedItems.slice(0, 50);
    
    // Update brand preferences
    userBehavior.brandPreferences[mobile.brand] = (userBehavior.brandPreferences[mobile.brand] || 0) + 1;
    
    // Update user profile based on viewing patterns
    updateUserProfile(userId, mobile);
    
    // Debug logging
    console.log(`📱 User ${userId} viewed ${mobile.brand} ${mobile.model}`);
    console.log(`📊 Brand preferences:`, userBehavior.brandPreferences);
    
    // Save user behavior after each update
    saveUserBehavior();
  }
  
  res.json({ success: true });
});

// Track item clicks (when user clicks on a product)
app.post('/api/track/click', (req, res) => {
  const { userId, mobileId } = req.body;
  const mobile = mobilesData.find(m => m.id === parseInt(mobileId));
  
  if (mobile) {
    // Add to clicked items
    userBehavior.clickedItems.unshift({
      ...mobile,
      timestamp: new Date(),
      userId
    });
    
    // Keep only recent clicks (last 30)
    userBehavior.clickedItems = userBehavior.clickedItems.slice(0, 30);
    
    // Update brand preferences more heavily for clicks
    userBehavior.brandPreferences[mobile.brand] = (userBehavior.brandPreferences[mobile.brand] || 0) + 2;
    
    // Update favorite specs
    updateFavoriteSpecs(mobile);
    
    // Debug logging
    console.log(`🖱️ User ${userId} clicked ${mobile.brand} ${mobile.model}`);
    console.log(`📊 Updated brand preferences:`, userBehavior.brandPreferences);
    
    // Save user behavior after each update
    saveUserBehavior();
  }
  
  res.json({ success: true });
});

// Track time spent on item
app.post('/api/track/time', (req, res) => {
  const { userId, mobileId, timeSpent } = req.body;
  
  if (mobileId && timeSpent) {
    userBehavior.timeSpentOnItems[mobileId] = timeSpent;
  }
  
  res.json({ success: true });
});

app.post('/api/track/search', (req, res) => {
  const { userId, query, filters } = req.body;
  
  userBehavior.searchHistory.unshift({
    query,
    filters,
    timestamp: new Date(),
    userId
  });
  
  // Keep only recent searches (last 30)
  userBehavior.searchHistory = userBehavior.searchHistory.slice(0, 30);
  
  res.json({ success: true });
});

app.post('/api/track/price-interaction', (req, res) => {
  const { userId, minPrice, maxPrice } = req.body;
  
  userBehavior.priceRangeInteractions.unshift({
    min: minPrice,
    max: maxPrice,
    timestamp: new Date(),
    userId
  });
  
  // Keep only recent interactions (last 20)
  userBehavior.priceRangeInteractions = userBehavior.priceRangeInteractions.slice(0, 20);
  
  res.json({ success: true });
});

// Get user behavior insights
app.get('/api/user-insights/:userId', (req, res) => {
  const { userId } = req.params;
  
  const insights = {
    totalViews: userBehavior.viewedItems.length,
    totalClicks: userBehavior.clickedItems.length,
    totalSearches: userBehavior.searchHistory.length,
    topBrands: Object.entries(userBehavior.brandPreferences)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([brand, count]) => ({ brand, count })),
    favoriteSpecs: userBehavior.favoriteSpecs,
    userProfile: userBehavior.userProfile,
    recentActivity: {
      viewedItems: userBehavior.viewedItems.slice(0, 10),
      clickedItems: userBehavior.clickedItems.slice(0, 10),
      searchHistory: userBehavior.searchHistory.slice(0, 10)
    }
  };
  
  res.json(insights);
});

// Debug endpoint to see personalization scores
app.get('/api/debug/personalization/:userId', (req, res) => {
  const { userId } = req.params;
  const { limit = 8 } = req.query;
  
  console.log(`🔍 Debug request for user: ${userId}`);
  console.log(`📊 Current brand preferences:`, userBehavior.brandPreferences);
  console.log(`👀 Viewed items count:`, userBehavior.viewedItems.length);
  console.log(`🖱️ Clicked items count:`, userBehavior.clickedItems.length);
  
  // Get top personalized recommendations with scores
  const recommendations = getPersonalizedRecommendations(userId, parseInt(limit));
  
  // Get most viewed brand
  const mostViewedBrand = getMostViewedBrand();
  
  // Get some products from the most viewed brand
  const mostViewedBrandProducts = mobilesData
    .filter(m => m.brand === mostViewedBrand)
    .slice(0, 5)
    .map(mobile => ({
      ...mobile,
      personalizedScore: calculatePersonalizedScore(mobile, userBehavior),
      brandScore: calculateBrandScore(mobile, userBehavior),
      specsScore: calculateSpecsScore(mobile, userBehavior),
      otherScore: calculateOtherFeaturesScore(mobile, userBehavior)
    }));
  
  res.json({
    recommendations,
    mostViewedBrand,
    mostViewedBrandProducts,
    distribution: {
      total: recommendations.length,
      sameBrand: recommendations.filter(r => r.brand === mostViewedBrand).length,
      otherBrands: recommendations.filter(r => r.brand !== mostViewedBrand).length
    },
    userBehavior: {
      brandPreferences: userBehavior.brandPreferences,
      viewedItems: userBehavior.viewedItems.slice(0, 5),
      clickedItems: userBehavior.clickedItems.slice(0, 5)
    }
  });
});

// Initialize server
loadMobileData().then(() => {
  // Load user behavior data
  loadUserBehavior();
  
  // Verify data was loaded
  if (mobilesData.length === 0) {
    console.error('❌ CRITICAL: No mobile data loaded! Server will start but API will return empty results.');
    console.error('   Please check:');
    console.error('   1. CSV file exists and is readable');
    console.error('   2. CSV file has correct column headers');
    console.error('   3. CSV file has data rows');
  } else {
    console.log(`✅ Server ready with ${mobilesData.length} mobile phones loaded`);
  }
  
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📱 Mobiles API: http://localhost:${PORT}/api/mobiles`);
  });
}).catch(error => {
  console.error('❌ Failed to load mobile data:', error);
  console.error('   Server will not start. Please fix the CSV file issue and restart.');
  process.exit(1);
});