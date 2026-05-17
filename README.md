# 🛒 Instacart Recommendation System

A full-stack ML-powered recommendation engine built with **Python (Flask)**, **MongoDB**, and **React**.

---

## 📁 Project Structure

```
instacart-recommender/
├── data/
│   └── instacart_recommendation_dataset_5000.csv
│
├── ml/
│   └── train_model.py          ← trains SVD + TF-IDF models
│
├── backend/
│   ├── app.py                  ← Flask REST API (8 endpoints)
│   ├── mongo_db.py             ← MongoDB integration + seeding
│   ├── requirements.txt
│   ├── .env.example
│   └── models/                 ← auto-created after training
│       ├── svd_full_model.pkl
│       ├── tfidf_model.pkl
│       ├── cosine_sim.npy
│       ├── products.csv
│       ├── popularity.csv
│       ├── prod_to_idx.pkl
│       ├── user_history.pkl
│       └── meta.json
│
└── frontend/
    ├── src/
    │   └── App.jsx             ← React dashboard
    ├── package.json
    └── vite.config.js
```

---

## 🧠 ML Models

| Model | Algorithm | Purpose | RMSE | MAE |
|-------|-----------|---------|------|-----|
| Collaborative Filter | SVD (Matrix Factorization) | Personalized user recommendations | **0.74** | **0.64** |
| Content-Based | TF-IDF + Cosine Similarity | Similar product discovery | — | — |
| Popularity Baseline | Order count ranking | Cold-start / new users | — | — |

---

## 🚀 Setup — Step by Step

### Step 1 — Clone & install Python dependencies

```bash
cd instacart-recommender/backend
pip install -r requirements.txt
```

### Step 2 — Train the ML models

```bash
cd instacart-recommender
python3 ml/train_model.py
```

This will:
- Load `data/instacart_recommendation_dataset_5000.csv`
- Train SVD collaborative filter (RMSE ≈ 0.74)
- Build TF-IDF content similarity matrix (898 × 898)
- Compute popularity rankings
- Save all artifacts to `backend/models/`

### Step 3 — Start MongoDB

**Option A — Local:**
```bash
# macOS
brew services start mongodb-community

# Ubuntu
sudo systemctl start mongod
```

**Option B — MongoDB Atlas (cloud):**
1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Copy connection string to `.env`

### Step 4 — Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI
```

### Step 5 — Seed MongoDB from CSV

```bash
cd backend
python3 mongo_db.py
```

This populates:
- `orders` — 5,000 order records
- `users` — 3,834 user profiles with purchase history
- `products` — 898 deduplicated products with stats

### Step 6 — Start the Flask API

```bash
cd backend
python3 app.py
# API running at http://localhost:5000
```

### Step 7 — Start the React frontend

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

### Quick start with Makefile

If you have GNU Make installed, use the repo Makefile for common commands:

```bash
make install-backend
make train-quick   # fast model build for development
make run-backend
make run-frontend
```

### Dummy model fallback

If you want to start the backend immediately without full training, use:

```bash
python backend/generate_dummy_models.py
cd backend
python app.py
```

---

### Run with Docker

If you don't have Python/Node locally, run the entire stack with Docker:

```bash
docker compose up --build
```

Services will be available at:
- Backend API: http://localhost:5000
- Frontend: http://localhost:5173

Stop the stack with:

```bash
docker compose down
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/meta` | Dataset stats + model metrics |
| GET | `/api/users` | Sample user IDs |
| GET | `/api/categories` | All 10 categories |
| GET | `/api/products?category=&limit=` | Browse products |
| POST | `/api/recommend/user` | CF recommendations `{user_id, top_n}` |
| POST | `/api/recommend/similar` | Content-based `{product_id, top_n}` |
| GET | `/api/recommend/popular?category=&top_n=` | Popularity baseline |
| GET | `/api/eda/category-dist` | Orders by category |
| GET | `/api/eda/hourly` | Purchase hour distribution |
| GET | `/api/eda/top-products` | Top 10 most ordered |

### Example API calls

```bash
# Get recommendations for user 2535
curl -X POST http://localhost:5000/api/recommend/user \
  -H "Content-Type: application/json" \
  -d '{"user_id": 2535, "top_n": 10}'

# Find products similar to P651
curl -X POST http://localhost:5000/api/recommend/similar \
  -H "Content-Type: application/json" \
  -d '{"product_id": "P651", "top_n": 8}'

# Top 5 Frozen products
curl "http://localhost:5000/api/recommend/popular?category=Frozen&top_n=5"
```

---

## 🖥️ React Frontend Pages

| Tab | Description |
|-----|-------------|
| 📊 Dashboard | KPI cards, category bar chart, hourly purchase chart, pie chart, top products |
| 🤖 Get Recs | Select a user ID → SVD model returns top 8 personalised picks |
| 🔍 Similar | Click any product → TF-IDF cosine similarity finds related items |
| 💬 Ask AI | Chat interface powered by Claude API for data science Q&A |

---

## 🗄️ MongoDB Schema

### `orders` collection
```json
{
  "order_id": "O100000",
  "user_id": 2824,
  "product_id": "P350",
  "product_name": "Chips",
  "category": "Snacks",
  "quantity": 2,
  "price": 29.99,
  "rating": 4.2,
  "reordered": 1,
  "purchase_day": "Monday",
  "purchase_hour": 19,
  "purchase_date": "2026-04-29"
}
```

### `users` collection
```json
{
  "user_id": 2535,
  "order_count": 2,
  "avg_rating": 2.95,
  "categories": {"Snacks": 1, "Personal Care": 1},
  "purchase_history": [...]
}
```

### `recommendations` collection (logged)
```json
{
  "user_id": 2535,
  "method": "Collaborative Filtering (SVD)",
  "recommendations": [...],
  "timestamp": "2026-05-15T10:00:00Z"
}
```

---

## 📌 Technologies Used

| Layer | Technology |
|-------|-----------|
| ML — Collaborative Filter | Python, scikit-surprise (SVD) |
| ML — Content Based | scikit-learn (TF-IDF, cosine_similarity) |
| ML — Data Processing | pandas, numpy |
| Backend API | Flask, Flask-CORS |
| Database | MongoDB (pymongo) |
| Frontend | React 18, Recharts, Tailwind-compatible |
| AI Chat | Anthropic Claude API |

---

## 🔮 Future Enhancements

- [ ] **Hybrid model** — blend SVD score + cosine similarity score
- [ ] **Real-time feedback loop** — retrain model on new clicks/ratings
- [ ] **A/B testing** — compare CF vs content-based conversion rates
- [ ] **User segmentation** — cluster users by purchase behaviour (K-Means)
- [ ] **Deep learning** — Neural Collaborative Filtering (NCF) with PyTorch
- [ ] **Docker** — containerise Flask + MongoDB for deployment
- [ ] **CI/CD** — GitHub Actions pipeline for model retraining
