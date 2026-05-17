"""
Instacart Recommendation Engine
Trains two models:
  1. Collaborative Filtering (SVD via Surprise) — user–product interaction matrix
  2. Content-Based (TF-IDF on category + product name) — for cold-start / fallback
Saves both to ../backend/models/
"""

import os, pickle, json, argparse
import pandas as pd
import numpy as np
from collections import defaultdict

# ── Collaborative Filtering ────────────────────────────────────────────────────
from surprise import Dataset, Reader, SVD, accuracy
from surprise.model_selection import train_test_split

# ── Content-Based ─────────────────────────────────────────────────────────────
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

DATA_PATH  = os.path.join(os.path.dirname(__file__), "../data/instacart_recommendation_dataset_5000.csv")
MODEL_DIR  = os.path.join(os.path.dirname(__file__), "../backend/models")
os.makedirs(MODEL_DIR, exist_ok=True)

# ──────────────────────────────────────────────────────────────────────────────
def parse_args():
    p = argparse.ArgumentParser(description="Train Instacart recommendation models")
    p.add_argument("--quick", action="store_true", help="Quick mode (fewer epochs, smaller factors) for CI/tests")
    return p.parse_args()


args = parse_args()

print("📦  Loading data …")
df = pd.read_csv(DATA_PATH)
print(f"    {len(df):,} rows | {df['user_id'].nunique()} users | {df['product_id'].nunique()} products")

# ── 1. Collaborative Filtering ────────────────────────────────────────────────
print("\n🤖  Training SVD collaborative-filter …")
reader = Reader(rating_scale=(df["rating"].min(), df["rating"].max()))
data   = Dataset.load_from_df(df[["user_id", "product_id", "rating"]], reader)
trainset, testset = train_test_split(data, test_size=0.2, random_state=42)

if args.quick:
    n_factors = 20
    n_epochs = 5
else:
    n_factors = 50
    n_epochs = 20

svd = SVD(n_factors=n_factors, n_epochs=n_epochs, lr_all=0.005, reg_all=0.02, random_state=42)
svd.fit(trainset)
preds  = svd.test(testset)
rmse   = accuracy.rmse(preds, verbose=False)
mae    = accuracy.mae(preds,  verbose=False)
print(f"    RMSE={rmse:.4f}  MAE={mae:.4f}")

with open(os.path.join(MODEL_DIR, "svd_model.pkl"), "wb") as f:
    pickle.dump(svd, f)
print("    ✓  SVD model saved")

# Build the full trainset (all data) for serving
full_data = Dataset.load_from_df(df[["user_id", "product_id", "rating"]], reader)
full_trainset = full_data.build_full_trainset()
svd_full = SVD(n_factors=n_factors, n_epochs=n_epochs, lr_all=0.005, reg_all=0.02, random_state=42)
svd_full.fit(full_trainset)
with open(os.path.join(MODEL_DIR, "svd_full_model.pkl"), "wb") as f:
    pickle.dump(svd_full, f)

# ── 2. Content-Based ──────────────────────────────────────────────────────────
print("\n📖  Building content-based model …")
products = (
    df[["product_id", "product_name", "category", "price"]]
    .drop_duplicates("product_id")
    .reset_index(drop=True)
)
products["text"] = products["product_name"] + " " + products["category"]

tfidf     = TfidfVectorizer(stop_words="english")
tfidf_mat = tfidf.fit_transform(products["text"])
cosine_sim = cosine_similarity(tfidf_mat, tfidf_mat)

with open(os.path.join(MODEL_DIR, "tfidf_model.pkl"),   "wb") as f:
    pickle.dump(tfidf, f)
np.save(os.path.join(MODEL_DIR, "cosine_sim.npy"), cosine_sim)
products.to_csv(os.path.join(MODEL_DIR, "products.csv"), index=False)
print(f"    ✓  Content model saved ({len(products)} products)")

# ── 3. Product popularity baseline ────────────────────────────────────────────
print("\n📊  Computing popularity baseline …")
popularity = (
    df.groupby(["product_id", "product_name", "category"])
      .agg(order_count=("order_id", "count"), avg_rating=("rating", "mean"), avg_price=("price", "mean"))
      .reset_index()
      .sort_values("order_count", ascending=False)
)
popularity.to_csv(os.path.join(MODEL_DIR, "popularity.csv"), index=False)
print(f"    ✓  Popularity baseline saved")

# ── 4. Save product → index mapping ───────────────────────────────────────────
prod_to_idx = {pid: i for i, pid in enumerate(products["product_id"])}
with open(os.path.join(MODEL_DIR, "prod_to_idx.pkl"), "wb") as f:
    pickle.dump(prod_to_idx, f)

# ── 5. Save user purchase history ─────────────────────────────────────────────
user_history = df.groupby("user_id")["product_id"].apply(list).to_dict()
with open(os.path.join(MODEL_DIR, "user_history.pkl"), "wb") as f:
    pickle.dump(user_history, f)

# ── 6. Save meta JSON for the API ─────────────────────────────────────────────
meta = {
    "n_users":    int(df["user_id"].nunique()),
    "n_products": int(df["product_id"].nunique()),
    "n_orders":   int(len(df)),
    "categories": df["category"].unique().tolist(),
    "rmse":       round(rmse, 4),
    "mae":        round(mae, 4),
}
with open(os.path.join(MODEL_DIR, "meta.json"), "w") as f:
    json.dump(meta, f, indent=2)

print("\n✅  All models trained and saved to backend/models/")
print(json.dumps(meta, indent=2))
