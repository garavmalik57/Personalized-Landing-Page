# AI-Driven E-commerce Personalization System for Mobile Phones

AI-powered recommendation engine for mobile phones with personalized product suggestions, price prediction, and user behavior tracking.

## Overview

Full-stack e-commerce personalization system combining machine learning with real-time user behavior tracking for personalized mobile phone recommendations. The platform features a modern React frontend with an Express.js backend, delivering intelligent product suggestions based on user interactions.

**Tech Stack:** React • Node.js • Express • Python • Scikit-learn • Tailwind CSS

## Website Screenshots

### Home Page
![Home Page](https://github.com/user-attachments/assets/265b681d-3273-40cb-8279-f416985e08f8)

### Product Details
![Product Details](https://github.com/user-attachments/assets/ee1a580e-bae6-4314-9e3c-4f26dbbdb1bf)
![Product Details](https://github.com/user-attachments/assets/e4b548e5-d2c8-4f01-8472-b8304a514074)

### Recommendations
![Recommendations](https://github.com/user-attachments/assets/b49cd637-bc3a-4502-8986-e3dfb69defcc)
![Recommendations](https://github.com/user-attachments/assets/c798c87b-87e8-4a27-8edc-c5b051b620f8)

## Features

### Core Capabilities
- **Price & Rating Prediction**: ML models for predicting prices and ratings based on specifications
- **Personalized Recommendations**: User behavior-based product suggestions with intelligent ranking
- **Smart Filtering**: Advanced search and filter by brand, price range, rating, and specifications
- **Real-time Tracking**: Track user views, clicks, searches, and interactions for continuous personalization
- **Similar Products**: Find phones similar to viewed items using clustering algorithms
- **Dynamic UI**: Responsive design with modern interface and smooth interactions

### Frontend Features
- Responsive React application with Tailwind CSS
- Dynamic product catalog with pagination
- Personalized recommendation section with scoring
- Product detail modals with similar phone suggestions
- Real-time behavior tracking integration
- Advanced filtering and search capabilities

### Backend Features
- RESTful API with Express.js
- CSV data processing and parsing
- User behavior analytics and persistent storage
- Recommendation engine with 50-30-20 distribution rule
- Health check and debugging endpoints
- Error handling and logging

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+ (for ML models, optional)
- CSV dataset file

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd mobile-phone-personalization-system
```

2. Install Node.js dependencies
```bash
npm install
```

3. Install Python dependencies (optional, for ML training)
```bash
pip install -r backend/requirements.txt
```

4. Place your CSV dataset at:
```
public/data/Flipkart_Mobiles_Cleaned_1.csv
```

The CSV should have columns: `Brand`, `Model`, `Color`, `Memory`, `Storage`, `Rating`, `Selling Price`, `Original Price`

### Running the Application

**Terminal 1 - Backend Server:**
```bash
npm run server
```
Server runs on `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
npm run dev
```
Frontend runs on `http://localhost:5173` (or the port Vite assigns)

### Training ML Models (Optional)

If you want to train new models or analyze the dataset:

```bash
cd backend
python model.py
```

This will train price and rating prediction models, perform clustering analysis, and generate visualizations.

## API Endpoints

### Mobile Phones
- `GET /api/mobiles` - Get paginated list of mobile phones with filtering
- `GET /api/mobile/:id` - Get specific mobile phone details
- `GET /api/brands` - Get list of all brands

### Recommendations
- `GET /api/recommendations/:userId` - Get personalized recommendations for a user
- `GET /api/similar/:phoneId` - Get similar phones to a specific phone

### Analytics
- `GET /api/stats` - Get overall statistics
- `GET /api/health` - Health check endpoint
- `GET /api/user-insights/:userId` - Get user behavior insights

### Tracking
- `POST /api/track/view` - Track when user views a product
- `POST /api/track/click` - Track when user clicks a product
- `POST /api/track/search` - Track search queries
- `POST /api/track/price-interaction` - Track price range interactions

## Project Structure

```
├── server/
│   └── index.js          # Express backend server
├── src/
│   ├── components/       # React components
│   │   ├── Header.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductCatalog.jsx
│   │   ├── ProductModal.jsx
│   │   └── RecommendationsSection.jsx
│   ├── App.jsx           # Main app component
│   └── main.tsx           # Entry point
├── backend/
│   ├── model.py          # ML models and training
│   └── requirements.txt  # Python dependencies
├── public/
│   └── data/             # CSV dataset location
└── package.json
```

## Recommendation Algorithm

The system uses a multi-factor personalization approach:

1. **Brand Preference (50%)**: Prioritizes brands the user has viewed or clicked most frequently
2. **Specifications (30%)**: Matches phones with similar RAM, storage, and ratings
3. **Other Features (20%)**: Considers discounts, colors, and additional features

Recommendations are distributed as:
- 50% from the most viewed brand
- 30% from other brands with similar specifications
- 20% from other brands with different features

This ensures a balanced mix of familiar preferences and discovery of new options.

## Configuration

### Changing Ports

Edit `server/index.js`:
```javascript
const PORT = 3001; // Change to your preferred port
```

### CSV File Location

The server automatically searches for the CSV in these locations:
1. `public/data/Flipkart_Mobiles_Cleaned_1.csv`
2. `data/Flipkart_Mobiles_Cleaned_1.csv`
3. Root directory: `Flipkart_Mobiles_Cleaned_1.csv`

## Development

### Scripts

- `npm run dev` - Start Vite development server
- `npm run server` - Start Express backend server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Data Format

The CSV file should follow this structure:
```csv
Brand,Model,Color,Memory,Storage,Rating,Selling Price,Original Price
OPPO,A53,Moonlight Black,4 GB,64 GB,4.5,11990,15990
```

## Troubleshooting

**Server won't start:**
- Check if port 3001 is available
- Verify CSV file exists and is readable
- Check Node.js version (requires 18+)

**No mobiles showing:**
- Ensure server is running on port 3001
- Check browser console for API errors
- Verify CSV file has valid data rows
- Check server console for loading errors

**Connection refused:**
- Make sure backend server is running (`npm run server`)
- Verify the port matches frontend API configuration in `src/App.jsx`

## License

This project is available for educational and commercial use. Ensure compliance with data usage policies for any datasets used.

## Contributing

Contributions are welcome. Please ensure code follows existing patterns and includes appropriate error handling.
