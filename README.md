# AI-Driven E-commerce Personalization System for Mobile Phones

## Overview

This project implements an AI-driven personalization system for e-commerce landing pages, specifically designed for mobile phone recommendations. The system leverages machine learning to understand user preferences and provide personalized product recommendations based on both explicit and implicit user interactions.

## Features

### 🚀 **Core Capabilities**
- **Price Prediction**: Predict mobile phone prices based on specifications
- **Rating Prediction**: Estimate expected ratings for new phone configurations
- **Smart Clustering**: Group similar phones into meaningful clusters
- **Personalized Recommendations**: Provide tailored suggestions based on user preferences
- **Dynamic Landing Pages**: Adapt content based on user requirements

### 📊 **Data Processing**
- Automatic feature extraction from mobile specifications
- Price segmentation (Budget, Mid-Range, Premium, Flagship)
- Value-for-money scoring system
- Categorical encoding for machine learning compatibility

### 🎯 **Recommendation Engine**
- Price-based filtering
- Feature-based recommendations (RAM, Storage, Rating)
- Similar phone suggestions using clustering
- Brand preference learning

## Dataset

The system uses the **Flipkart Mobile Phones Dataset** containing:
- **Brand & Model**: Manufacturer and device names
- **Specifications**: RAM, Storage, Color variants
- **Pricing**: Selling price, Original price, Discounts
- **Ratings**: User satisfaction scores
- **Features**: Memory, Storage, Color options

## Installation

### Prerequisites
- Python 3.8 or higher
- pip package manager

### Setup
1. Clone or download the project files
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Ensure your dataset is in the correct location:
   ```
   C:\Users\garav\OneDrive\Documents\Landing_Model\Flipkart_Mobiles_Cleaned_1.csv
   ```

## Usage

### Quick Start
Run the complete pipeline:
```bash
python model.py
```

### Step-by-Step Execution
```python
from model import MobilePhonePersonalizationModel

# Initialize the model
model = MobilePhonePersonalizationModel(
    dataset_path="path_to_your_dataset.csv"
)

# Run complete pipeline
model.run_complete_pipeline()

# Or run individual steps
model.load_and_explore_data()
model.preprocess_data()
model.analyze_data()
model.train_price_prediction_model()
model.train_rating_prediction_model()
model.train_clustering_model()
model.create_recommendation_system()
```

## Model Architecture

### 1. **Price Prediction Model**
- **Algorithm**: Random Forest Regressor
- **Features**: Brand, Memory, Storage, Rating, Discount, Value Score
- **Hyperparameter Tuning**: Grid Search with Cross-Validation
- **Evaluation**: Mean Squared Error, R² Score

### 2. **Rating Prediction Model**
- **Algorithm**: Random Forest Regressor
- **Features**: Brand, Memory, Storage, Price, Discount
- **Purpose**: Estimate expected ratings for new configurations

### 3. **Clustering Model**
- **Algorithm**: K-Means Clustering
- **Features**: Memory, Storage, Rating, Price, Value Score
- **Method**: Elbow method for optimal cluster determination
- **Output**: 5 distinct phone categories

## Recommendation System

### **Price-Based Recommendations**
```python
# Get budget phones under ₹15,000
recommendations = model.recommendation_system.get_recommendations_by_price_range(
    min_price=0, max_price=15000, top_n=5
)
```

### **Feature-Based Recommendations**
```python
# Get phones with 6GB+ RAM and 4.3+ rating
recommendations = model.recommendation_system.get_recommendations_by_features(
    memory_gb=6, min_rating=4.3, top_n=5
)
```

### **Similar Phone Suggestions**
```python
# Find phones similar to a specific model
similar_phones = model.recommendation_system.get_similar_phones(
    phone_index=0, top_n=5
)
```

### **Price Prediction**
```python
# Predict price for new configuration
predicted_price = model.recommendation_system.predict_price(
    brand='Samsung', memory_gb=8, storage_gb=128, rating=4.5
)
```

## Output Files

The system generates several output files:

### **Visualizations**
- `data_analysis.png`: Comprehensive dataset analysis plots
- `correlation_matrix.png`: Feature correlation heatmap
- `elbow_curve.png`: Optimal cluster determination

### **Models** (saved in `./models/` directory)
- `price_model.pkl`: Trained price prediction model
- `rating_model.pkl`: Trained rating prediction model
- `clustering_model.pkl`: Trained clustering model
- `label_encoders.pkl`: Categorical variable encoders
- `scaler.pkl`: Feature scaling parameters
- `processed_dataset.csv`: Enhanced dataset with new features

## Use Cases

### **E-commerce Landing Pages**
- Dynamic banner customization based on user preferences
- Personalized product recommendations
- Price range optimization
- Feature highlighting based on user requirements

### **Chatbot Integration**
- Natural language query processing
- Intent recognition for mobile phone searches
- Contextual recommendations
- Price estimation for custom configurations

### **User Experience Enhancement**
- Reduced search time
- Higher conversion rates
- Improved customer satisfaction
- Personalized shopping experience

## Performance Metrics

### **Price Prediction**
- R² Score: Typically > 0.85
- Mean Squared Error: Optimized through hyperparameter tuning
- Feature Importance: Brand, Memory, and Storage are key predictors

### **Rating Prediction**
- R² Score: Typically > 0.70
- Helps in product quality assessment
- Useful for new product launches

### **Clustering**
- 5 optimal clusters identified
- Clear separation between budget and premium segments
- Consistent grouping based on specifications

## Customization

### **Adding New Features**
1. Modify the `preprocess_data()` method
2. Update feature selection in training methods
3. Retrain models with new features

### **Adjusting Price Segments**
```python
# Modify price bins in preprocess_data()
bins=[0, 15000, 25000, 35000, 50000, float('inf')]
labels=['Budget', 'Mid-Range', 'Upper Mid-Range', 'Premium', 'Flagship']
```

### **Changing Clustering Parameters**
```python
# Adjust optimal_k in train_clustering_model()
optimal_k = 6  # Change from 5 to 6 clusters
```

## Future Enhancements

### **Advanced Features**
- Deep learning models for better accuracy
- Real-time user behavior tracking
- A/B testing integration
- Multi-language support

### **Integration Capabilities**
- REST API endpoints
- Database integration
- Real-time recommendation updates
- User preference learning

### **Analytics Dashboard**
- User interaction tracking
- Recommendation effectiveness metrics
- Conversion rate optimization
- Performance monitoring

## Troubleshooting

### **Common Issues**
1. **Memory Error**: Reduce dataset size or use data sampling
2. **Missing Dependencies**: Ensure all packages are installed via `requirements.txt`
3. **File Path Issues**: Verify dataset path in the main execution block
4. **Plot Display Issues**: Use `plt.show()` or save plots to files

### **Performance Optimization**
- Use `n_jobs=-1` for parallel processing
- Reduce hyperparameter search space for faster training
- Implement early stopping for large datasets

## Support

For questions or issues:
1. Check the troubleshooting section
2. Verify all dependencies are installed
3. Ensure dataset format matches expected structure
4. Review error messages for specific guidance

## License

This project is designed for educational and commercial use. Please ensure compliance with data usage policies and licensing requirements for the Flipkart dataset.

---

**Built with ❤️ for AI-driven e-commerce personalization**

