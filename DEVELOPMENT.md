# Development Guide

## 🧠 Machine Learning Architecture

### 1. Collaborative Filtering (SVD)

**Algorithm**: Singular Value Decomposition via scikit-surprise

**How it works:**
- Learns latent factors (50 dimensions) for both users and products
- Decomposes user-product interaction matrix
- Predicts ratings for unseen products
- Great for personalized recommendations

**Performance:**
- RMSE ≈ 0.74 (average prediction error)
- MAE ≈ 0.64 (mean absolute error)
- Trained on 4,000 ratings, tested on 1,000

**Configuration:**
```python
SVD(
    n_factors=50,      # latent dimensions
    n_epochs=20,       # training iterations
    lr_all=0.005,      # learning rate
    reg_all=0.02,      # regularization
    random_state=42
)
```

**Use Cases:**
- ✅ Personalized recommendations
- ✅ New products (if user has history)
- ❌ Cold-start (new users with no history)

---

### 2. Content-Based Filtering (TF-IDF)

**Algorithm**: TF-IDF + Cosine Similarity

**How it works:**
- Converts product names + categories to sparse vectors
- Computes cosine similarity between all products
- Returns most similar products
- Language-agnostic and quick

**Matrix:**
- 898 products × vocabulary size sparse matrix
- Pre-computed 898 × 898 similarity matrix
- Loaded into memory for fast inference

**Use Cases:**
- ✅ Similar product discovery
- ✅ Cold-start scenarios
- ✅ New products (if similar exists)
- ❌ Personalization (ignores user history)

---

### 3. Popularity Baseline

**Algorithm**: Order count ranking

**How it works:**
- Ranks products by total order frequency
- Simple fallback when other methods fail

**Use Cases:**
- ✅ New users (cold-start)
- ✅ Top products feed
- ✅ Trending items

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│  (Dashboard, Recommendations, Chat, Analytics)          │
└────────────────────┬────────────────────────────────────┘
                     │ (Axios / REST)
┌────────────────────┴────────────────────────────────────┐
│                  Flask API (Port 5000)                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Routes: /api/meta, /api/recommend/*, /api/eda/* │  │
│  └──────────────────────────────────────────────────┘  │
└──────────────┬─────────────────────────────┬────────────┘
               │                             │
         ┌─────┴─────┐              ┌────────┴──────┐
         │  Models   │              │   MongoDB     │
         │ SVD, TF-IDF│              │  (Analytics)  │
         └───────────┘              └───────────────┘
```

---

## 📦 Models Storage

After training, `backend/models/` contains:

| File | Size | Purpose |
|------|------|---------|
| `svd_full_model.pkl` | ~2MB | Trained SVD model |
| `tfidf_model.pkl` | ~1MB | TF-IDF vectorizer |
| `cosine_sim.npy` | ~6MB | Pre-computed similarity matrix (898×898) |
| `products.csv` | ~50KB | Product metadata |
| `popularity.csv` | ~50KB | Product popularity stats |
| `prod_to_idx.pkl` | ~50KB | Product ID → index mapping |
| `user_history.pkl` | ~100KB | User purchase history |
| `meta.json` | ~1KB | Dataset statistics |

**Total**: ~10MB

---

## 🔄 Data Flow

### Recommendation Request

```
Client
  │
  ├─ POST /api/recommend/user
  │  {user_id: 2535, top_n: 8}
  │
  ├─ Flask App loads SVD model (cached in memory)
  │
  ├─ Iterate through all 898 products
  │  └─ Skip products user already bought
  │  └─ Predict rating using SVD
  │
  ├─ Sort by predicted rating (descending)
  │
  ├─ Return top 8 with metadata
  │
  └─ Response: [Product[], method, user_id]
```

**Latency**: ~50-200ms per request

---

### Similar Products Request

```
Client
  │
  ├─ POST /api/recommend/similar
  │  {product_id: "P651", top_n: 8}
  │
  ├─ Flask App loads pre-computed cosine_sim matrix
  │
  ├─ Lookup product ID → index
  │
  ├─ Get similarity row from matrix
  │
  ├─ Sort by similarity score (descending)
  │
  ├─ Return top 8 similar products
  │
  └─ Response: [Product[], similarity_scores, method]
```

**Latency**: ~5-20ms per request (very fast)

---

## 📊 Dataset Statistics

- **Total Records**: 5,000 orders
- **Users**: 3,834 unique users
- **Products**: 898 unique products
- **Categories**: 10
- **Rating Range**: 1.0 - 5.0 stars
- **Reorders**: ~25% of orders are reorders
- **Date Range**: 2025-2026

---

## 🔧 Advanced Configuration

### Tuning SVD for Better Performance

**Decrease RMSE** (more accurate):
```python
SVD(n_factors=100, n_epochs=50, lr_all=0.001)
```

**Faster training**:
```python
SVD(n_factors=30, n_epochs=10, lr_all=0.01)
```

### Tuning TF-IDF

```python
TfidfVectorizer(
    max_features=5000,        # limit vocabulary
    min_df=2,                 # ignore rare terms
    max_df=0.8,               # ignore common terms
    ngram_range=(1, 2)        # unigrams + bigrams
)
```

---

## 📈 Model Evaluation

### Metrics Used

**RMSE** (Root Mean Squared Error):
- Penalizes large errors more heavily
- Scale: same as rating scale (1-5)
- Target: < 0.8 for good recommendations

**MAE** (Mean Absolute Error):
- Average absolute error
- Scale: same as rating scale (1-5)
- Target: < 0.7

### Cross-Validation

Currently using 80/20 train-test split. For production:

```python
from sklearn.model_selection import cross_val_score
scores = cross_val_score(
    svd, data,
    cv=5,
    scoring='neg_mean_squared_error'
)
```

---

## 🚀 Production Considerations

### 1. Model Serving
- Pre-load models into memory ✅
- Cache similarity matrix ✅
- Use gunicorn for production: `gunicorn app:app -w 4`

### 2. Scalability
- Horizontal scaling via load balancer
- Model caching with Redis for frequently accessed products
- Batch recommendations API for bulk requests

### 3. Model Updates
- Retrain weekly/monthly on new data
- Blue-green deployment to avoid downtime
- A/B test new model versions

### 4. Monitoring
- Track recommendation click-through rates
- Monitor inference latency
- Log user feedback

---

## 🔍 Debugging

### Check Model Artifacts

```python
import pickle
import numpy as np

# Load and inspect SVD model
with open('backend/models/svd_full_model.pkl', 'rb') as f:
    svd = pickle.load(f)
print(f"Trainset size: {svd.trainset.n_users} users")
print(f"Number of factors: {svd.pu.shape}")

# Check cosine similarity matrix
cosine_sim = np.load('backend/models/cosine_sim.npy')
print(f"Similarity matrix shape: {cosine_sim.shape}")
```

### Test Predictions

```python
# Predict for a specific user-product pair
pred = svd.predict(user_id=2535, iid="P651")
print(f"User 2535 → P651: {pred.est:.2f}")
```

---

## 📚 References

- [Surprise Documentation](https://surprise.readthedocs.io/)
- [Scikit-Learn TF-IDF](https://scikit-learn.org/stable/modules/feature_extraction.html#tfidf-term-weighting)
- [SVD for Recommendations](https://en.wikipedia.org/wiki/Collaborative_filtering#Matrix_factorization)
- [Cosine Similarity](https://en.wikipedia.org/wiki/Cosine_similarity)

---

## 🎯 Future Improvements

- [ ] Hybrid model (blend CF + content)
- [ ] Neural Collaborative Filtering (PyTorch)
- [ ] Real-time feedback loop
- [ ] User segmentation (K-Means clustering)
- [ ] A/B testing framework
- [ ] Docker containerization
- [ ] CI/CD pipeline (GitHub Actions)
