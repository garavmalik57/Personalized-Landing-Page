import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.cluster import KMeans
import pickle
import warnings
warnings.filterwarnings('ignore')

class MobilePhonePersonalizationModel:
    def __init__(self, dataset_path):
        self.dataset_path = dataset_path
        self.df = None
        self.df_processed = None
        self.label_encoders = {}
        self.price_scaler = StandardScaler()
        self.rating_scaler = StandardScaler()
        self.clustering_scaler = StandardScaler()
        self.price_model = None
        self.rating_model = None
        self.clustering_model = None
        self.feature_importance = None
        
    def load_and_explore_data(self):
        print("Loading dataset...")
        self.df = pd.read_csv(self.dataset_path)
        
        print(f"Dataset shape: {self.df.shape}")
        print(f"Columns: {self.df.columns.tolist()}")
        print("\nDataset info:")
        print(self.df.info())
        print("\nFirst few rows:")
        print(self.df.head())
        print("\nMissing values:")
        print(self.df.isnull().sum())
        print("\nData types:")
        print(self.df.dtypes)
        
        return self.df
    
    def preprocess_data(self):
        print("\nPreprocessing data...")
        self.df_processed = self.df.copy()
        
        # Extract numeric values from Memory and Storage columns
        self.df_processed['Memory_GB'] = self.df_processed['Memory'].str.extract(r'(\d+)').astype(int)
        self.df_processed['Storage_GB'] = self.df_processed['Storage'].str.extract(r'(\d+)').astype(int)
        
        # Create price segments
        self.df_processed['Price_Segment'] = pd.cut(
            self.df_processed['Selling Price'], 
            bins=[0, 15000, 25000, 35000, 50000, float('inf')],
            labels=['Budget', 'Mid-Range', 'Upper Mid-Range', 'Premium', 'Flagship']
        )
        
        # Create discount percentage
        self.df_processed['Discount_Percentage'] = (
            (self.df_processed['Original Price'] - self.df_processed['Selling Price']) / 
            self.df_processed['Original Price'] * 100
        )
        
        # Create value for money score
        self.df_processed['Value_Score'] = (
            self.df_processed['Rating'] * 
            (self.df_processed['Memory_GB'] + self.df_processed['Storage_GB']) / 
            (self.df_processed['Selling Price'] / 1000)
        )
        
        # Encode categorical variables
        categorical_columns = ['Brand', 'Color', 'Price_Segment']
        for col in categorical_columns:
            if col in self.df_processed.columns:
                le = LabelEncoder()
                self.df_processed[f'{col}_Encoded'] = le.fit_transform(self.df_processed[col])
                self.label_encoders[col] = le
        
        print("Data preprocessing completed!")
        print(f"Processed dataset shape: {self.df_processed.shape}")
        
        return self.df_processed
    
    def analyze_data(self):
        print("\nPerforming data analysis...")
        
        # Create analysis plots
        fig, axes = plt.subplots(2, 3, figsize=(18, 12))
        fig.suptitle('Mobile Phone Dataset Analysis', fontsize=16)
        
        # Brand distribution
        brand_counts = self.df_processed['Brand'].value_counts().head(10)
        axes[0, 0].bar(brand_counts.index, brand_counts.values)
        axes[0, 0].set_title('Top 10 Brands')
        axes[0, 0].tick_params(axis='x', rotation=45)
        
        # Price distribution
        axes[0, 1].hist(self.df_processed['Selling Price'], bins=30, alpha=0.7)
        axes[0, 1].set_title('Price Distribution')
        axes[0, 1].set_xlabel('Price (₹)')
        
        # Rating distribution
        axes[0, 2].hist(self.df_processed['Rating'], bins=20, alpha=0.7)
        axes[0, 2].set_title('Rating Distribution')
        axes[0, 2].set_xlabel('Rating')
        
        # Memory vs Price
        axes[1, 0].scatter(self.df_processed['Memory_GB'], self.df_processed['Selling Price'], alpha=0.6)
        axes[1, 0].set_title('Memory vs Price')
        axes[1, 0].set_xlabel('Memory (GB)')
        axes[1, 0].set_ylabel('Price (₹)')
        
        # Storage vs Price
        axes[1, 1].scatter(self.df_processed['Storage_GB'], self.df_processed['Selling Price'], alpha=0.6)
        axes[1, 1].set_title('Storage vs Price')
        axes[1, 1].set_xlabel('Storage (GB)')
        axes[1, 1].set_ylabel('Price (₹)')
        
        # Price segments
        price_seg_counts = self.df_processed['Price_Segment'].value_counts()
        axes[1, 2].pie(price_seg_counts.values, labels=price_seg_counts.index, autopct='%1.1f%%')
        axes[1, 2].set_title('Price Segment Distribution')
        
        plt.tight_layout()
        plt.savefig('data_analysis.png', dpi=300, bbox_inches='tight')
        plt.show()
        
        # Correlation analysis
        numeric_columns = ['Memory_GB', 'Storage_GB', 'Rating', 'Selling Price', 'Original Price', 'Discount_Percentage', 'Value_Score']
        correlation_matrix = self.df_processed[numeric_columns].corr()
        
        plt.figure(figsize=(10, 8))
        sns.heatmap(correlation_matrix, annot=True, cmap='coolwarm', center=0)
        plt.title('Feature Correlation Matrix')
        plt.tight_layout()
        plt.savefig('correlation_matrix.png', dpi=300, bbox_inches='tight')
        plt.show()
        
        print("Data analysis completed and plots saved!")
    
    def train_price_prediction_model(self):
        print("\nTraining price prediction model...")
        
        # Select features for price prediction
        price_features = [
            'Brand_Encoded', 'Memory_GB', 'Storage_GB', 'Rating',
            'Discount_Percentage', 'Value_Score'
        ]
        
        X_price = self.df_processed[price_features].dropna()
        y_price = self.df_processed.loc[X_price.index, 'Selling Price']
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X_price, y_price, test_size=0.2, random_state=42
        )
        
        # Scale features
        X_train_scaled = self.price_scaler.fit_transform(X_train)
        X_test_scaled = self.price_scaler.transform(X_test)
        
        # Train Random Forest model
        self.price_model = RandomForestRegressor(
            n_estimators=100, 
            random_state=42,
            n_jobs=-1
        )
        
        # Hyperparameter tuning
        param_grid = {
            'n_estimators': [50, 100, 200],
            'max_depth': [10, 20, None],
            'min_samples_split': [2, 5, 10]
        }
        
        grid_search = GridSearchCV(
            self.price_model, 
            param_grid, 
            cv=5, 
            scoring='neg_mean_squared_error',
            n_jobs=-1
        )
        
        grid_search.fit(X_train_scaled, y_train)
        self.price_model = grid_search.best_estimator_
        
        # Make predictions
        y_pred = self.price_model.predict(X_test_scaled)
        
        # Evaluate model
        mse = mean_squared_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        print(f"Price Prediction Model Results:")
        print(f"Best parameters: {grid_search.best_params_}")
        print(f"Mean Squared Error: {mse:.2f}")
        print(f"R² Score: {r2:.4f}")
        
        # Feature importance
        self.feature_importance = pd.DataFrame({
            'feature': price_features,
            'importance': self.price_model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print("\nFeature Importance for Price Prediction:")
        print(self.feature_importance)
        
        return self.price_model
    
    def train_rating_prediction_model(self):
        print("\nTraining rating prediction model...")
        
        # Select features for rating prediction
        rating_features = [
            'Brand_Encoded', 'Memory_GB', 'Storage_GB', 'Selling Price',
            'Discount_Percentage'
        ]
        
        X_rating = self.df_processed[rating_features].dropna()
        y_rating = self.df_processed.loc[X_rating.index, 'Rating']
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X_rating, y_rating, test_size=0.2, random_state=42
        )
        
        # Scale features
        X_train_scaled = self.rating_scaler.fit_transform(X_train)
        X_test_scaled = self.rating_scaler.transform(X_test)
        
        # Train Random Forest model
        self.rating_model = RandomForestRegressor(
            n_estimators=100, 
            random_state=42,
            n_jobs=-1
        )
        
        self.rating_model.fit(X_train_scaled, y_train)
        
        # Make predictions
        y_pred = self.rating_model.predict(X_test_scaled)
        
        # Evaluate model
        mse = mean_squared_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        print(f"Rating Prediction Model Results:")
        print(f"Mean Squared Error: {mse:.4f}")
        print(f"R² Score: {r2:.4f}")
        
        return self.rating_model
    
    def train_clustering_model(self):
        print("\nTraining clustering model...")
        
        # Select features for clustering
        clustering_features = [
            'Memory_GB', 'Storage_GB', 'Rating', 'Selling Price', 'Value_Score'
        ]
        
        X_cluster = self.df_processed[clustering_features].dropna()
        
        # Scale features
        X_cluster_scaled = self.clustering_scaler.fit_transform(X_cluster)
        
        # Determine optimal number of clusters using elbow method
        inertias = []
        K_range = range(2, 11)
        
        for k in K_range:
            kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
            kmeans.fit(X_cluster_scaled)
            inertias.append(kmeans.inertia_)
        
        # Plot elbow curve
        plt.figure(figsize=(8, 6))
        plt.plot(K_range, inertias, 'bo-')
        plt.xlabel('Number of Clusters (k)')
        plt.ylabel('Inertia')
        plt.title('Elbow Method for Optimal k')
        plt.grid(True)
        plt.savefig('elbow_curve.png', dpi=300, bbox_inches='tight')
        plt.show()
        
        # Choose optimal k (you can adjust this based on the elbow curve)
        optimal_k = 5
        
        # Train final clustering model
        self.clustering_model = KMeans(n_clusters=optimal_k, random_state=42, n_init=10)
        cluster_labels = self.clustering_model.fit_predict(X_cluster_scaled)
        
        # Add cluster labels to dataframe
        self.df_processed.loc[X_cluster.index, 'Cluster'] = cluster_labels
        
        print(f"Clustering completed with {optimal_k} clusters!")
        
        # Analyze clusters
        cluster_analysis = self.df_processed.groupby('Cluster')[clustering_features].mean()
        print("\nCluster Analysis:")
        print(cluster_analysis)
        
        return self.clustering_model
    
    def create_recommendation_system(self):
        print("\nCreating recommendation system...")
        
        class MobileRecommendationSystem:
            def __init__(self, df_processed, price_model, rating_model, clustering_model, fitted_scaler):
                self.df_processed = df_processed
                self.price_model = price_model
                self.rating_model = rating_model
                self.clustering_model = clustering_model
                self.scaler = fitted_scaler
            
            def get_recommendations_by_price_range(self, min_price, max_price, top_n=5):
                filtered_df = self.df_processed[
                    (self.df_processed['Selling Price'] >= min_price) & 
                    (self.df_processed['Selling Price'] <= max_price)
                ]
                
                if filtered_df.empty:
                    return "No phones found in this price range."
                
                # Sort by value score and rating
                recommendations = filtered_df.sort_values(
                    ['Value_Score', 'Rating'], 
                    ascending=[False, False]
                ).head(top_n)
                
                return recommendations[['Brand', 'Model', 'Memory', 'Storage', 'Rating', 'Selling Price', 'Value_Score']]
            
            def get_recommendations_by_features(self, memory_gb=None, storage_gb=None, min_rating=None, top_n=5):
                filtered_df = self.df_processed.copy()
                
                if memory_gb:
                    filtered_df = filtered_df[filtered_df['Memory_GB'] >= memory_gb]
                if storage_gb:
                    filtered_df = filtered_df[filtered_df['Storage_GB'] >= storage_gb]
                if min_rating:
                    filtered_df = filtered_df[filtered_df['Rating'] >= min_rating]
                
                if filtered_df.empty:
                    return "No phones found with the specified features."
                
                # Sort by value score
                recommendations = filtered_df.sort_values('Value_Score', ascending=False).head(top_n)
                
                return recommendations[['Brand', 'Model', 'Memory', 'Storage', 'Rating', 'Selling Price', 'Value_Score']]
            
            def get_similar_phones(self, phone_index, top_n=5):
                if 'Cluster' not in self.df_processed.columns:
                    return "Clustering not available. Please train clustering model first."
                
                phone_cluster = self.df_processed.loc[phone_index, 'Cluster']
                similar_phones = self.df_processed[
                    (self.df_processed['Cluster'] == phone_cluster) & 
                    (self.df_processed.index != phone_index)
                ]
                
                if similar_phones.empty:
                    return "No similar phones found."
                
                # Sort by similarity (based on value score)
                similar_phones = similar_phones.sort_values('Value_Score', ascending=False).head(top_n)
                
                return similar_phones[['Brand', 'Model', 'Memory', 'Storage', 'Rating', 'Selling Price', 'Value_Score']]
            
            def predict_price(self, brand, memory_gb, storage_gb, rating, discount_percentage=0):
                # Encode brand
                if brand in self.df_processed['Brand'].values:
                    brand_encoded = self.df_processed[self.df_processed['Brand'] == brand]['Brand_Encoded'].iloc[0]
                else:
                    brand_encoded = 0  # Default encoding for unknown brands
                
                # Calculate value score for the new configuration
                value_score = (rating * (memory_gb + storage_gb)) / 1000
                
                # Create feature vector (matching the training features exactly)
                features = np.array([[
                    brand_encoded, memory_gb, storage_gb, rating, 
                    discount_percentage, value_score
                ]])
                
                # Scale features
                features_scaled = self.scaler.transform(features)
                
                # Predict price
                predicted_price = self.price_model.predict(features_scaled)[0]
                
                return max(0, predicted_price)  # Ensure non-negative price
        
        self.recommendation_system = MobileRecommendationSystem(
            self.df_processed, 
            self.price_model, 
            self.rating_model, 
            self.clustering_model,
            self.price_scaler
        )
        
        print("Recommendation system created successfully!")
        return self.recommendation_system
    
    def save_models(self, output_dir='./models'):
        import os
        
        # Create output directory if it doesn't exist
        os.makedirs(output_dir, exist_ok=True)
        
        # Save models
        if self.price_model:
            with open(f'{output_dir}/price_model.pkl', 'wb') as f:
                pickle.dump(self.price_model, f)
        
        if self.rating_model:
            with open(f'{output_dir}/rating_model.pkl', 'wb') as f:
                pickle.dump(self.rating_model, f)
        
        if self.clustering_model:
            with open(f'{output_dir}/clustering_model.pkl', 'wb') as f:
                pickle.dump(self.clustering_model, f)
        
        # Save encoders
        with open(f'{output_dir}/label_encoders.pkl', 'wb') as f:
            pickle.dump(self.label_encoders, f)
        
        # Save scalers
        with open(f'{output_dir}/price_scaler.pkl', 'wb') as f:
            pickle.dump(self.price_scaler, f)
        with open(f'{output_dir}/rating_scaler.pkl', 'wb') as f:
            pickle.dump(self.rating_scaler, f)
        with open(f'{output_dir}/clustering_scaler.pkl', 'wb') as f:
            pickle.dump(self.clustering_scaler, f)
        
        # Save processed dataset
        self.df_processed.to_csv(f'{output_dir}/processed_dataset.csv', index=False)
        
        print(f"All models and data saved to {output_dir}/")
    
    def demonstrate_recommendations(self):
        print("\n" + "="*60)
        print("RECOMMENDATION SYSTEM DEMONSTRATION")
        print("="*60)
        
        # Example 1: Budget phones under ₹15,000
        print("\n1. Budget Phones Under ₹15,000:")
        budget_recommendations = self.recommendation_system.get_recommendations_by_price_range(0, 15000, top_n=5)
        print(budget_recommendations)
        
        # Example 2: Mid-range phones with good camera (high rating)
        print("\n2. Mid-Range Phones with Good Rating (≥4.3):")
        mid_range_recommendations = self.recommendation_system.get_recommendations_by_features(
            memory_gb=6, min_rating=4.3, top_n=5
        )
        print(mid_range_recommendations)
        
        # Example 3: Premium phones with high storage
        print("\n3. Premium Phones with High Storage (≥128GB):")
        premium_recommendations = self.recommendation_system.get_recommendations_by_features(
            storage_gb=128, min_rating=4.4, top_n=5
        )
        print(premium_recommendations)
        
        # Example 4: Price prediction
        print("\n4. Price Prediction Example:")
        print("Predicting price for: Samsung, 8GB RAM, 128GB Storage, 4.5 Rating")
        predicted_price = self.recommendation_system.predict_price(
            brand='Samsung', memory_gb=8, storage_gb=128, rating=4.5
        )
        print(f"Predicted Price: ₹{predicted_price:,.0f}")
        
        print("\n" + "="*60)
    
    def run_complete_pipeline(self):
        print("Starting AI-Driven Personalization System Training Pipeline")
        print("="*70)
        
        # Step 1: Load and explore data
        self.load_and_explore_data()
        
        # Step 2: Preprocess data
        self.preprocess_data()
        
        # Step 3: Analyze data
        self.analyze_data()
        
        # Step 4: Train models
        self.train_price_prediction_model()
        self.train_rating_prediction_model()
        self.train_clustering_model()
        
        # Step 5: Create recommendation system
        self.create_recommendation_system()
        
        # Step 6: Demonstrate recommendations
        self.demonstrate_recommendations()
        
        # Step 7: Save models
        self.save_models()
        
        print("\n" + "="*70)
        print("PIPELINE COMPLETED SUCCESSFULLY!")
        print("="*70)
        print("\nThe AI-driven personalization system is now ready to:")
        print("• Predict mobile phone prices based on features")
        print("• Predict ratings based on specifications")
        print("• Group similar phones into clusters")
        print("• Provide personalized recommendations")
        print("• Handle user queries for specific requirements")
        print("\nAll models have been saved and can be loaded for production use.")

# Main execution
if __name__ == "__main__":
    # Initialize the personalization model
    model = MobilePhonePersonalizationModel(
        dataset_path=r"C:\Users\garav\OneDrive\Documents\Landing_Model\Flipkart_Mobiles_Cleaned_1.csv"
    )
    
    # Run the complete pipeline
    model.run_complete_pipeline()
