"""
MongoDB integration for Instacart Recommender
Handles: user profiles, order history, recommendation logs, feedback

Collections:
  - users          : user profiles + purchase history
  - orders         : raw order records
  - recommendations: logged recommendation events
  - feedback       : user rating/feedback on recommendations

Run this script once to seed MongoDB from the CSV.
"""

import os, json
from datetime import datetime
from pymongo import MongoClient, ASCENDING, DESCENDING
import pandas as pd
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME   = "instacart_recommender"
DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/instacart_recommendation_dataset_5000.csv")

client = MongoClient(MONGO_URI)
db     = client[DB_NAME]


def seed_from_csv():
    """Load the CSV into MongoDB collections."""
    df = pd.read_csv(DATA_PATH)
    print(f"Seeding {len(df):,} rows into MongoDB …")

    # ── orders collection ──────────────────────────────────────────────────────
    db.orders.drop()
    orders = df.to_dict("records")
    db.orders.insert_many(orders)
    db.orders.create_index([("user_id", ASCENDING)])
    db.orders.create_index([("product_id", ASCENDING)])
    db.orders.create_index([("category", ASCENDING)])
    print(f"  ✓ orders: {db.orders.count_documents({}):,} docs")

    # ── users collection ───────────────────────────────────────────────────────
    db.users.drop()
    user_docs = []
    for uid, grp in df.groupby("user_id"):
        history = grp[["order_id","product_id","product_name","category","rating","purchase_date"]].to_dict("records")
        user_docs.append({
            "user_id":        int(uid),
            "order_count":    len(grp),
            "avg_rating":     round(float(grp["rating"].mean()), 2),
            "categories":     grp["category"].value_counts().to_dict(),
            "purchase_history": history,
            "created_at":     datetime.utcnow(),
        })
    db.users.insert_many(user_docs)
    db.users.create_index([("user_id", ASCENDING)], unique=True)
    print(f"  ✓ users: {db.users.count_documents({}):,} docs")

    # ── products collection ────────────────────────────────────────────────────
    db.products.drop()
    pop = (
        df.groupby(["product_id","product_name","category"])
          .agg(order_count=("order_id","count"), avg_rating=("rating","mean"), avg_price=("price","mean"))
          .reset_index()
    )
    prod_docs = []
    for _, row in pop.iterrows():
        prod_docs.append({
            "product_id":   row["product_id"],
            "product_name": row["product_name"],
            "category":     row["category"],
            "order_count":  int(row["order_count"]),
            "avg_rating":   round(float(row["avg_rating"]), 2),
            "avg_price":    round(float(row["avg_price"]), 2),
        })
    db.products.insert_many(prod_docs)
    db.products.create_index([("product_id", ASCENDING)], unique=True)
    db.products.create_index([("category", ASCENDING)])
    db.products.create_index([("order_count", DESCENDING)])
    print(f"  ✓ products: {db.products.count_documents({}):,} docs")

    print("Seeding complete ✓")


def log_recommendation(user_id: int, method: str, recommendations: list):
    """Log a recommendation event for analytics."""
    db.recommendations.insert_one({
        "user_id":         user_id,
        "method":          method,
        "recommendations": recommendations,
        "timestamp":       datetime.utcnow(),
    })


def log_feedback(user_id: int, product_id: str, clicked: bool, rating: float = None):
    """Store user feedback on a recommendation."""
    db.feedback.insert_one({
        "user_id":    user_id,
        "product_id": product_id,
        "clicked":    clicked,
        "rating":     rating,
        "timestamp":  datetime.utcnow(),
    })


def get_user_profile(user_id: int) -> dict:
    """Retrieve user profile from MongoDB."""
    return db.users.find_one({"user_id": user_id}, {"_id": 0})


def get_product(product_id: str) -> dict:
    """Retrieve a product from MongoDB."""
    return db.products.find_one({"product_id": product_id}, {"_id": 0})


def get_popular_products(category: str = None, limit: int = 10) -> list:
    """Get top products by order count."""
    query = {"category": category} if category else {}
    return list(
        db.products.find(query, {"_id": 0})
                   .sort("order_count", DESCENDING)
                   .limit(limit)
    )


def get_analytics():
    """Return aggregate analytics for the dashboard."""
    return {
        "total_orders":    db.orders.count_documents({}),
        "total_users":     db.users.count_documents({}),
        "total_products":  db.products.count_documents({}),
        "rec_events":      db.recommendations.count_documents({}),
        "feedback_events": db.feedback.count_documents({}),
        "category_dist":   {
            d["_id"]: d["count"]
            for d in db.orders.aggregate([
                {"$group": {"_id": "$category", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}},
            ])
        },
    }


if __name__ == "__main__":
    seed_from_csv()
    print("\nAnalytics snapshot:")
    print(json.dumps(get_analytics(), indent=2))
