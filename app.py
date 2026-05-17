"""
Instacart Recommendation API  –  Flask backend
Endpoints:
  GET  /api/meta                     — dataset stats + model metrics
  GET  /api/products                 — all products (with filters)
  GET  /api/categories               — all categories
  POST /api/recommend/user           — CF recommendations for a user
  POST /api/recommend/similar        — content-based similar products
  GET  /api/recommend/popular        — top popular products
  GET  /api/users                    — list of user IDs (sample)
  GET  /api/eda/category-dist        — category distribution
  GET  /api/eda/hourly               — purchase hour distribution
  GET  /api/eda/top-products         — top-10 most ordered products
  POST /api/auth/register            — register a new user (stores in MongoDB)
  POST /api/auth/login               — login, returns token
  GET  /api/auth/me                  — get current user profile (token header)
"""

import os, json, pickle, hashlib, secrets
import numpy as np
import pandas as pd
from datetime import datetime
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
import mongo_db

# ── paths ─────────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(__file__)
MODEL_DIR  = os.path.join(BASE_DIR, "models")
DATA_PATH  = os.path.join(BASE_DIR, "../data/instacart_recommendation_dataset_5000.csv")

app = Flask(__name__)
CORS(app)
load_dotenv()

# ── load models at startup ─────────────────────────────────────────────────────
print("Loading models …")
if not os.path.isdir(MODEL_DIR) or not os.listdir(MODEL_DIR):
    try:
        import subprocess
        subprocess.run(["python", os.path.join(BASE_DIR, "generate_dummy_models.py")], check=True)
    except Exception:
        print("Warning: failed to auto-generate dummy models.")

with open(os.path.join(MODEL_DIR, "svd_full_model.pkl"), "rb") as f:
    svd = pickle.load(f)
with open(os.path.join(MODEL_DIR, "tfidf_model.pkl"), "rb") as f:
    tfidf = pickle.load(f)
with open(os.path.join(MODEL_DIR, "prod_to_idx.pkl"), "rb") as f:
    prod_to_idx = pickle.load(f)
with open(os.path.join(MODEL_DIR, "user_history.pkl"), "rb") as f:
    user_history = pickle.load(f)
with open(os.path.join(MODEL_DIR, "meta.json")) as f:
    meta = json.load(f)

cosine_sim = np.load(os.path.join(MODEL_DIR, "cosine_sim.npy"))
products   = pd.read_csv(os.path.join(MODEL_DIR, "products.csv"))
popularity = pd.read_csv(os.path.join(MODEL_DIR, "popularity.csv"))
df_raw     = pd.read_csv(DATA_PATH)

idx_to_prod = {v: k for k, v in prod_to_idx.items()}
all_users   = sorted(df_raw["user_id"].unique().tolist())
print("Models loaded ✓")


# ── auth helpers ───────────────────────────────────────────────────────────────
def _hash_password(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()

def _get_token_user(req):
    """Return app_users doc if token valid, else None."""
    token = req.headers.get("X-User-Token") or req.args.get("token")
    if not token:
        return None
    try:
        return mongo_db.db.app_users.find_one({"token": token})
    except Exception:
        return None


# ── product helper ─────────────────────────────────────────────────────────────
def prod_row(pid):
    row = products[products["product_id"] == pid]
    if row.empty:
        return None
    r = row.iloc[0]
    pop = popularity[popularity["product_id"] == pid]
    order_count = int(pop["order_count"].values[0]) if not pop.empty else 0
    avg_rating  = float(pop["avg_rating"].values[0]) if not pop.empty else 0.0
    return {
        "product_id":   r["product_id"],
        "product_name": r["product_name"],
        "category":     r["category"],
        "price":        round(float(r["price"]), 2),
        "order_count":  order_count,
        "avg_rating":   round(avg_rating, 2),
    }


# ── AUTH ROUTES ────────────────────────────────────────────────────────────────

@app.route("/api/auth/register", methods=["POST"])
def auth_register():
    body  = request.get_json(force=True)
    name  = (body.get("name") or "").strip()
    email = (body.get("email") or "").strip().lower()
    pw    = body.get("password") or ""

    if not name or not email or not pw:
        return jsonify({"error": "name, email and password are required"}), 400
    if len(pw) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    try:
        existing = mongo_db.db.app_users.find_one({"email": email})
        if existing:
            return jsonify({"error": "Email already registered"}), 409

        # Assign a new numeric user_id above the training dataset range
        last = mongo_db.db.app_users.find_one(sort=[("user_id", -1)])
        new_id = (last["user_id"] + 1) if last else 10001

        token = secrets.token_hex(32)
        mongo_db.db.app_users.insert_one({
            "user_id":          new_id,
            "name":             name,
            "email":            email,
            "password_hash":    _hash_password(pw),
            "token":            token,
            "order_count":      0,
            "purchase_history": [],
            "categories":       {},
            "created_at":       datetime.utcnow(),
        })
        return jsonify({"user_id": new_id, "name": name, "email": email, "token": token}), 201

    except Exception as e:
        print(f"Register error: {e}")
        return jsonify({"error": "Database unavailable — ensure MongoDB is running"}), 503


@app.route("/api/auth/login", methods=["POST"])
def auth_login():
    body  = request.get_json(force=True)
    email = (body.get("email") or "").strip().lower()
    pw    = body.get("password") or ""

    if not email or not pw:
        return jsonify({"error": "email and password are required"}), 400

    try:
        user = mongo_db.db.app_users.find_one({"email": email})
        if not user or user.get("password_hash") != _hash_password(pw):
            return jsonify({"error": "Invalid email or password"}), 401

        token = secrets.token_hex(32)
        mongo_db.db.app_users.update_one({"email": email}, {"$set": {"token": token}})
        return jsonify({
            "user_id": user["user_id"],
            "name":    user["name"],
            "email":   user["email"],
            "token":   token,
        })
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({"error": "Database unavailable — ensure MongoDB is running"}), 503


@app.route("/api/auth/me")
def auth_me():
    user = _get_token_user(request)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify({
        "user_id":          user["user_id"],
        "name":             user["name"],
        "email":            user["email"],
        "order_count":      user.get("order_count", 0),
        "purchase_history": user.get("purchase_history", []),
        "categories":       user.get("categories", {}),
    })


# ── STANDARD ROUTES ────────────────────────────────────────────────────────────

@app.route("/api/meta")
def api_meta():
    return jsonify(meta)


@app.route("/api/users")
def api_users():
    sample = all_users[:200]
    return jsonify({"users": sample, "total": len(all_users)})


@app.route("/api/categories")
def api_categories():
    return jsonify({"categories": meta["categories"]})


@app.route("/api/products")
def api_products():
    cat   = request.args.get("category")
    limit = int(request.args.get("limit", 50))
    df_p  = popularity.copy()
    if cat:
        df_p = df_p[df_p["category"] == cat]
    df_p = df_p.head(limit)
    result = []
    for _, row in df_p.iterrows():
        result.append({
            "product_id":   row["product_id"],
            "product_name": row["product_name"],
            "category":     row["category"],
            "order_count":  int(row["order_count"]),
            "avg_rating":   round(float(row["avg_rating"]), 2),
            "avg_price":    round(float(row["avg_price"]), 2),
        })
    return jsonify({"products": result})


@app.route("/api/recommend/user", methods=["POST"])
def recommend_user():
    body    = request.get_json(force=True)
    user_id = body.get("user_id")
    top_n   = int(body.get("top_n", 10))

    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid user_id"}), 400

    # New app users (id >= 10001) get popularity-based recs since they're not in the ML model
    if user_id >= 10001:
        df_p = popularity.head(top_n)
        recs = []
        for _, row in df_p.iterrows():
            recs.append({
                "product_id":      row["product_id"],
                "product_name":    row["product_name"],
                "category":        row["category"],
                "price":           round(float(row["avg_price"]), 2),
                "order_count":     int(row["order_count"]),
                "avg_rating":      round(float(row["avg_rating"]), 2),
                "predicted_rating": round(float(row["avg_rating"]), 2),
            })
        return jsonify({
            "user_id":         user_id,
            "recommendations": recs,
            "method":          "Popularity Baseline (new user)",
        })

    if user_id not in all_users:
        return jsonify({"error": "User not found"}), 404

    bought = set(user_history.get(user_id, []))

    scores = []
    for pid, idx in prod_to_idx.items():
        if pid in bought:
            continue
        try:
            pred = svd.predict(user_id, pid)
            scores.append((pid, pred.est))
        except Exception as e:
            print(f"Warning: prediction failed for user={user_id} pid={pid}: {e}")

    scores.sort(key=lambda x: -x[1])
    recs = []
    for pid, score in scores[:top_n]:
        p = prod_row(pid)
        if p:
            p["predicted_rating"] = round(score, 2)
            recs.append(p)

    try:
        mongo_db.log_recommendation(user_id, "Collaborative Filtering", [r["product_id"] for r in recs])
    except Exception as e:
        print(f"Warning: failed to log recommendation: {e}")

    return jsonify({
        "user_id":         user_id,
        "recommendations": recs,
        "method":          "Collaborative Filtering (SVD)",
    })


@app.route("/api/recommend/similar", methods=["POST"])
def recommend_similar():
    body       = request.get_json(force=True)
    product_id = body.get("product_id")
    top_n      = int(body.get("top_n", 8))
    if product_id not in prod_to_idx:
        return jsonify({"error": "Product not found"}), 404

    idx  = prod_to_idx[product_id]
    sims = list(enumerate(cosine_sim[idx]))
    sims.sort(key=lambda x: -x[1])

    recs = []
    for i, score in sims[1: top_n + 1]:
        pid = idx_to_prod[i]
        p   = prod_row(pid)
        if p:
            p["similarity_score"] = round(float(score), 4)
            recs.append(p)

    source = prod_row(product_id)
    return jsonify({
        "source_product":  source,
        "recommendations": recs,
        "method":          "Content-Based (TF-IDF cosine similarity)",
    })


@app.route("/api/recommend/popular")
def recommend_popular():
    top_n    = int(request.args.get("top_n", 10))
    category = request.args.get("category")

    result = []
    try:
        db_items = mongo_db.get_popular_products(category, top_n)
        for row in db_items:
            result.append({
                "product_id":   row["product_id"],
                "product_name": row["product_name"],
                "category":     row["category"],
                "order_count":  int(row["order_count"]),
                "avg_rating":   round(float(row.get("avg_rating", 0.0)), 2),
                "avg_price":    round(float(row.get("avg_price", 0.0)), 2),
            })
        if result:
            return jsonify({"recommendations": result, "method": "Popularity Baseline"})
    except Exception as e:
        print(f"Warning: MongoDB popular products failed: {e}")

    df_p = popularity.copy()
    if category:
        df_p = df_p[df_p["category"] == category]
    df_p = df_p.head(top_n)
    for _, row in df_p.iterrows():
        result.append({
            "product_id":   row["product_id"],
            "product_name": row["product_name"],
            "category":     row["category"],
            "order_count":  int(row["order_count"]),
            "avg_rating":   round(float(row["avg_rating"]), 2),
            "avg_price":    round(float(row["avg_price"]), 2),
        })
    return jsonify({"recommendations": result, "method": "Popularity Baseline (fallback)"})


@app.route("/api/user/<int:user_id>")
def api_user_profile(user_id):
    profile = None
    try:
        profile = mongo_db.get_user_profile(user_id)
    except Exception:
        profile = None

    if profile:
        return jsonify(profile)

    return jsonify({
        "user_id": user_id,
        "purchase_history": user_history.get(user_id, []),
        "message": "MongoDB profile unavailable; returning history from model artifacts.",
    })


@app.route("/api/product/<product_id>")
def api_product(product_id):
    try:
        product = mongo_db.get_product(product_id)
        if product:
            return jsonify(product)
    except Exception:
        pass
    p = prod_row(product_id)
    if p:
        return jsonify(p)
    return jsonify({"error": "Product not found"}), 404


@app.route("/api/db/health")
def api_db_health():
    try:
        mongo_db.db.list_collection_names()
        return jsonify({"status": "ok"})
    except Exception as err:
        return jsonify({"status": "error", "detail": str(err)}), 500


# ── EDA endpoints ──────────────────────────────────────────────────────────────
@app.route("/api/eda/category-dist")
def eda_category():
    dist = df_raw["category"].value_counts().to_dict()
    return jsonify(dist)


@app.route("/api/eda/hourly")
def eda_hourly():
    dist = df_raw["purchase_hour"].value_counts().sort_index().to_dict()
    return jsonify(dist)


@app.route("/api/eda/top-products")
def eda_top():
    top = (
        df_raw.groupby(["product_id", "product_name", "category"])
              .size().reset_index(name="count")
              .sort_values("count", ascending=False)
              .head(10)
    )
    return jsonify(top.to_dict(orient="records"))


if __name__ == "__main__":
    port  = int(os.getenv("API_PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "0").lower() in ("1", "true", "yes")
    app.run(debug=debug, host="0.0.0.0", port=port)