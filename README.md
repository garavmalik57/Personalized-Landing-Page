AI-Driven E-Commerce Personalization System (Mobile Phones)
Executive Summary
An end-to-end AI-driven personalization system designed for e-commerce landing pages, focused on mobile phone recommendations.
The project applies machine learning and data analytics to understand user preferences and deliver personalized product recommendations, improving user experience and conversion rates.

Key Features
Personalized mobile phone recommendations

Price prediction for new phone configurations

Rating prediction based on specifications

Product clustering for similarity-based suggestions

Dynamic landing page personalization logic

Tech Stack
Programming Language: Python

Libraries: Pandas, NumPy, Scikit-learn

Machine Learning: Random Forest, K-Means Clustering

Visualization: Matplotlib, Seaborn

System Capabilities
1. Price Prediction
Predicts mobile phone prices using specifications such as brand, memory, storage, and ratings

Algorithm: Random Forest Regressor

Evaluated using R² score and Mean Squared Error

2. Rating Prediction
Estimates expected user ratings for new or unseen phone configurations

Helps assess perceived product quality before launch

3. Smart Clustering
Groups similar phones into meaningful categories

Enables similarity-based recommendations

Optimal clusters identified using the Elbow Method

4. Personalized Recommendation Engine
Price-based filtering (budget to premium)

Feature-based recommendations (RAM, storage, rating)

Similar phone suggestions using clustering

Brand preference learning

Dataset
The project uses a cleaned version of the Flipkart Mobile Phones Dataset, which includes:

Brand and model information

Hardware specifications (RAM, storage, color)

Pricing details (selling price, discounts)

User ratings

⚠️ Dataset is used strictly for educational and experimental purposes.

Installation
Prerequisites
Python 3.8 or higher

pip package manager

Setup
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
pip install -r requirements.txt
Place the dataset inside a data/ directory:

data/Flipkart_Mobiles_Cleaned.csv
Usage
Quick Start
Run the complete pipeline:

python model.py
Programmatic Usage
from model import MobilePhonePersonalizationModel

model = MobilePhonePersonalizationModel(
    dataset_path="data/Flipkart_Mobiles_Cleaned.csv"
)

model.run_complete_pipeline()
Model Outputs
Saved Models (/models)
Price prediction model

Rating prediction model

Clustering model

Label encoders and scalers

Visualizations
Dataset analysis plots

Feature correlation heatmap

Elbow curve for cluster selection

Use Cases
Personalized e-commerce landing pages

Feature-based product discovery

Chatbot and virtual assistant integration

User experience optimization

Performance Overview
Strong predictive performance achieved on price and rating estimation tasks

Clear separation of product categories through clustering

Improved recommendation relevance through feature and price filtering

Future Enhancements
Deep learning-based recommendation models

Real-time user behavior tracking

REST API integration

Analytics dashboard for monitoring recommendation performance

Website Screenshots
(Add images of your landing page, recommendation flow, and UI here)

![Home Page](<img width="1920" height="1080" alt="Screenshot 2025-09-22 225046" src="https://github.com/user-attachments/assets/265b681d-3273-40cb-8279-f416985e08f8" />
)
![Product Details](<img width="1920" height="1080" alt="Screenshot 2025-09-22 225152" src="https://github.com/user-attachments/assets/ee1a580e-bae6-4314-9e3c-4f26dbbdb1bf" />
<img width="1920" height="1080" alt="Screenshot 2025-09-22 225140" src="https://github.com/user-attachments/assets/e4b548e5-d2c8-4f01-8472-b8304a514074" />
)
![Recommendations](<img width="1920" height="1080" alt="Screenshot 2025-09-22 225240" src="https://github.com/user-attachments/assets/b49cd637-bc3a-4502-8986-e3dfb69defcc" />
<img width="1920" height="1080" alt="Screenshot 2025-09-22 225251" src="https://github.com/user-attachments/assets/c798c87b-87e8-4a27-8edc-c5b051b620f8" />
)

License
This project is intended for educational and portfolio purposes.
Please ensure compliance with dataset licensing and data usage policies.
