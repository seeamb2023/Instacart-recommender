# ⚡ Quick Start Guide

Your **Instacart Recommendation System** is now fully structured! Follow these steps to get it running.

---

## 🎯 What You Have

✅ **Backend** - Flask API with ML models (Collaborative Filtering + Content-Based)
✅ **Frontend** - React dashboard with charts and recommendations
✅ **Database** - MongoDB integration for analytics
✅ **ML Models** - SVD (user recommendations) & TF-IDF (similar products)
✅ **Documentation** - Complete setup and development guides

---

## 📋 Prerequisites

- Python 3.8+ (with pip)
- Node.js 16+ (with npm)
- MongoDB (local or Atlas cloud)

---

## 🚀 5-Minute Setup

### Step 1️⃣: Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
cd ..
```

### Step 2️⃣: Train ML Models (1-2 minutes)
```bash
python ml/train_model.py
```

You should see:
```
📦  Loading data … 5000 rows | 3834 users | 898 products
🤖  Training SVD collaborative-filter … RMSE=0.7412  MAE=0.6389
📖  Building content-based model … ✓ Content model saved (898 products)
📊  Computing popularity baseline … ✓ Popularity baseline saved
✅  All models trained and saved to backend/models/
```

### Step 3️⃣: Setup MongoDB

**Option A - Local MongoDB (recommended for testing):**
```bash
# macOS
brew install mongodb-community
brew services start mongodb-community

# Windows
# Download from https://www.mongodb.com/try/download/community
```

**Option B - MongoDB Atlas (free cloud):**
1. Go to https://cloud.mongodb.com
2. Create free account
3. Create a cluster
4. Get connection string: `mongodb+srv://user:pass@...`

### Step 4️⃣: Configure Environment
```bash
cd backend
cp .env.example .env
# Edit .env - add your MONGO_URI
```

### Step 5️⃣: Seed Database (30 seconds)
```bash
cd backend
python mongo_db.py
```

### Step 6️⃣: Start Flask API
```bash
cd backend
python app.py
```

Visit: http://localhost:5000/api/meta

### Step 7️⃣: Install & Start Frontend
```bash
cd frontend
npm install
npm run dev
```

Visit: http://localhost:5173

---

## 🎉 You're Done!

### Dashboard Features
- 📊 **Analytics** - Category distribution, hourly trends, top products
- 🤖 **Recommendations** - Select a user, get personalized picks
- 🔍 **Similar** - Find products similar to any item
- 💬 **Chat** - Ask questions about the data (demo mode)

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `ModuleNotFoundError: No module named 'flask'` | Run `pip install -r requirements.txt` |
| `FileNotFoundError: backend/models/` | Run `python ml/train_model.py` first |
| `ConnectionFailure: MongoDB` | Make sure MongoDB is running (`mongod`) |
| `CORS error` | Already fixed - just refresh the page |
| `npm: command not found` | Install Node.js from nodejs.org |

---

## 📚 Documentation

- **SETUP.md** - Detailed step-by-step setup
- **DEVELOPMENT.md** - ML architecture, model tuning, advanced config
- **README.md** - Full project overview

---

## 🗂️ Project Structure

```
instacart-recommender/
├── data/                      # Dataset
│   └── instacart_...csv
├── ml/                        # ML training
│   └── train_model.py
├── backend/                   # Flask API
│   ├── app.py                (8 endpoints)
│   ├── mongo_db.py           (database)
│   ├── requirements.txt
│   ├── .env.example
│   └── models/               (generated after training)
├── frontend/                  # React dashboard
│   ├── src/
│   │   ├── App.jsx           (main component)
│   │   └── App.css           (styling)
│   ├── package.json
│   └── vite.config.js
└── README.md, SETUP.md, etc.
```

---

## 🔌 API Endpoints

```bash
# Get model metadata
curl http://localhost:5000/api/meta

# Get recommendations for a user
curl -X POST http://localhost:5000/api/recommend/user \
  -H "Content-Type: application/json" \
  -d '{"user_id": 2535, "top_n": 8}'

# Find similar products
curl -X POST http://localhost:5000/api/recommend/similar \
  -H "Content-Type: application/json" \
  -d '{"product_id": "P651", "top_n": 8}'

# Get popular products
curl "http://localhost:5000/api/recommend/popular?top_n=10"

# Get category distribution
curl http://localhost:5000/api/eda/category-dist
```

---

## 🎓 What You Built

| Layer | Tech | Purpose |
|-------|------|---------|
| **ML** | SVD + TF-IDF | Personalized recommendations |
| **Backend** | Flask + scikit-surprise | Serving predictions |
| **Database** | MongoDB | Analytics & logging |
| **Frontend** | React + Recharts | Interactive dashboard |

---

## 🚀 Next Steps

1. ✅ Get recommendations for different users
2. ✅ Find similar products
3. ✅ Explore the analytics dashboard
4. ✅ Customize the models (see DEVELOPMENT.md)
5. ✅ Deploy to the cloud (Heroku, AWS, etc.)

---

## 📞 Need Help?

1. Check the **troubleshooting** section above
2. Read **SETUP.md** for detailed instructions
3. Check **DEVELOPMENT.md** for ML details
4. Verify all files are in `backend/models/` after training

---

**Enjoy your recommendation system! 🎉**
