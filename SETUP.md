# Setup & Quick Start Guide

## 🚀 Project Setup

### Step 1: Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Train ML Models

```bash
cd ..
python ml/train_model.py
```

Expected output:
```
📦  Loading data …
    5000 rows | 3834 users | 898 products

🤖  Training SVD collaborative-filter …
    RMSE=0.7412  MAE=0.6389
    ✓  SVD model saved

📖  Building content-based model …
    ✓  Content model saved (898 products)

📊  Computing popularity baseline …
    ✓  Popularity baseline saved

✅  All models trained and saved to backend/models/
```

Models are now in: `backend/models/`

### Step 3: Setup MongoDB

**Option A - Local MongoDB:**
```bash
# macOS
brew services start mongodb-community

# Ubuntu/Windows
# Start MongoDB from Services or use MongoDB Compass
```

**Option B - MongoDB Atlas (Cloud):**
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`

### Step 4: Configure Environment

```bash
cd backend
cp .env.example .env
# Edit .env and set your MONGO_URI
```

### Step 5: Seed MongoDB

```bash
cd backend
python mongo_db.py
```

Output should show:
```
Seeding 5,000 rows into MongoDB …
  ✓ orders: 5,000 docs
  ✓ users: 3,834 docs
  ✓ products: 898 docs
Seeding complete ✓
```

### Step 6: Start Flask API

```bash
cd backend
python app.py
```

API should be running at: http://localhost:5000

Test with:
```bash
curl http://localhost:5000/api/meta
```

### Step 7: Setup & Start React Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend should be running at: http://localhost:5173

### Optional: Quick start with Makefile

If you have GNU Make installed, run these commands instead:

```bash
make install-backend
make train-quick
make run-backend
make run-frontend
```

### Optional: Use dummy artifacts for fast backend startup

If you want to start the backend without training full models first, run:

```bash
python backend/generate_dummy_models.py
cd backend
python app.py
```

### Alternative: Run with Docker (recommended if Python / Node not installed)

If you don't have Python or Node available locally you can run the entire stack with Docker:

```powershell
docker compose up --build
```

This will start three services:
- `mongo` — MongoDB (default port 27017)
- `backend` — Flask API (http://localhost:5000)
- `frontend` — Vite React app (http://localhost:5173)

When finished, stop the stack with:

```powershell
docker compose down
```

If Docker is unavailable, follow the local steps above after installing Python 3.10+ and Node 18+.

---

## 📁 Project Structure

```
instacart-recommender/
├── data/
│   └── instacart_recommendation_dataset_5000.csv
│
├── ml/
│   └── train_model.py
│
├── backend/
│   ├── app.py
│   ├── mongo_db.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── .env
│   └── models/ (created after training)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/meta` | Dataset stats + model metrics |
| GET | `/api/users` | List of user IDs |
| GET | `/api/categories` | All categories |
| GET | `/api/products?category=&limit=` | Browse products |
| POST | `/api/recommend/user` | Collaborative filtering recommendations |
| POST | `/api/recommend/similar` | Content-based similar products |
| GET | `/api/recommend/popular?category=&top_n=` | Popular products |
| GET | `/api/eda/category-dist` | Category distribution |
| GET | `/api/eda/hourly` | Hourly purchase distribution |
| GET | `/api/eda/top-products` | Top 10 products |

---

## 🖥️ React Frontend Features

### Dashboard
- 📊 KPI cards (Users, Products, Orders, RMSE)
- 📈 Category distribution bar chart
- 📉 Hourly purchase line chart
- 🥧 Category pie chart
- 🏆 Top 10 products list

### Get Recommendations
- Select a user from dropdown
- See top 8 personalized recommendations via SVD
- View predicted ratings and product details

### Similar Products
- Click on any product from popular list
- See similar products via TF-IDF cosine similarity
- View similarity scores

### Ask AI (Chat)
- Ask questions about the data
- Get responses powered by Claude API (when configured)

---

## 🔮 Troubleshooting

### Models not found
**Error:** `FileNotFoundError: backend/models/`
**Fix:** Run `python ml/train_model.py` first

### MongoDB connection error
**Error:** `pymongo.errors.ConnectionFailure`
**Fix:** 
- Ensure MongoDB is running: `mongod --version`
- Check MONGO_URI in `.env`
- Use MongoDB Compass to verify connection

### CORS error in frontend
**Error:** `Cross-Origin Request Blocked`
**Fix:** Already handled in Flask with `CORS(app)`

### Models loading in Flask
**Error:** `pickle.load() failed`
**Fix:** Delete old models and retrain: `python ml/train_model.py`

---

## 📝 Next Steps

1. ✅ Train models
2. ✅ Setup MongoDB
3. ✅ Start Flask API
4. ✅ Start React frontend
5. 🎯 Use the dashboard to explore data
6. 🎯 Get recommendations for users
7. 🎯 Find similar products

---

## 🛠️ Tech Stack

- **Backend**: Python 3.8+, Flask, scikit-surprise, scikit-learn, pandas
- **Database**: MongoDB 4.0+
- **Frontend**: React 18, Vite, Recharts
- **ML Models**: SVD (collaborative), TF-IDF (content-based)

---

## 📧 Support

For issues or questions, check the README.md for detailed documentation.

Happy recommending! 🚀
