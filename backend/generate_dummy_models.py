"""
Generate lightweight fallback model artifacts from the CSV so the API can start
without running full training. This creates:
- svd_full_model.pkl (DummySVD with .predict returning average product rating)
- tfidf_model.pkl (TF-IDF fitted on product text)
- cosine_sim.npy
- products.csv
- popularity.csv
- prod_to_idx.pkl
- user_history.pkl
- meta.json

Run: python backend/generate_dummy_models.py
"""

import os, pickle, json
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

BASE_DIR = os.path.dirname(__file__)
PROJECT_ROOT = os.path.abspath(os.path.join(BASE_DIR, ".."))
DATA_PATH = os.path.join(PROJECT_ROOT, "data", "instacart_recommendation_dataset_5000.csv")
MODEL_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODEL_DIR, exist_ok=True)

print("Generating dummy model artifacts from CSV…")
if not os.path.isfile(DATA_PATH):
    raise FileNotFoundError(f"CSV not found at {DATA_PATH}")

df = pd.read_csv(DATA_PATH)

# products
products = (
    df[["product_id", "product_name", "category", "price"]]
    .drop_duplicates("product_id")
    .reset_index(drop=True)
)
products["text"] = products["product_name"].astype(str) + " " + products["category"].astype(str)
products.to_csv(os.path.join(MODEL_DIR, "products.csv"), index=False)

# TF-IDF + cosine
tfidf = TfidfVectorizer(stop_words="english")
tfidf_mat = tfidf.fit_transform(products["text"].astype(str))
cosine_sim = (tfidf_mat @ tfidf_mat.T).toarray()
with open(os.path.join(MODEL_DIR, "tfidf_model.pkl"), "wb") as f:
    pickle.dump(tfidf, f)
np.save(os.path.join(MODEL_DIR, "cosine_sim.npy"), cosine_sim)

# popularity
popularity = (
    df.groupby(["product_id", "product_name", "category"]) 
      .agg(order_count=("order_id", "count"), avg_rating=("rating", "mean"), avg_price=("price", "mean"))
      .reset_index()
      .sort_values("order_count", ascending=False)
)
popularity.to_csv(os.path.join(MODEL_DIR, "popularity.csv"), index=False)

# prod_to_idx
prod_to_idx = {pid: i for i, pid in enumerate(products["product_id"]) }
with open(os.path.join(MODEL_DIR, "prod_to_idx.pkl"), "wb") as f:
    pickle.dump(prod_to_idx, f)

# user_history
user_history = df.groupby("user_id")["product_id"].apply(list).to_dict()
with open(os.path.join(MODEL_DIR, "user_history.pkl"), "wb") as f:
    pickle.dump(user_history, f)

from dummy_model import DummySVD

svd = DummySVD(popularity)
with open(os.path.join(MODEL_DIR, "svd_full_model.pkl"), "wb") as f:
    pickle.dump(svd, f)

# meta
meta = {
    "n_users": int(df["user_id"].nunique()),
    "n_products": int(df["product_id"].nunique()),
    "n_orders": int(len(df)),
    "categories": df["category"].unique().tolist(),
    "rmse": None,
    "mae": None,
}
with open(os.path.join(MODEL_DIR, "meta.json"), "w") as f:
    json.dump(meta, f, indent=2)

print("Dummy artifacts created in backend/models/")
