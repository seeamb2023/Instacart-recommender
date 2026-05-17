#!/bin/sh
set -e

# Ensure models directory exists
mkdir -p /app/backend/models

# Train models if missing
if [ ! -f /app/backend/models/svd_full_model.pkl ]; then
  echo "Training models (this may take a few minutes)..."
  python /app/ml/train_model.py || true
fi

# Seed MongoDB if available
if [ -n "$MONGO_URI" ]; then
  echo "Waiting for MongoDB to be ready..."
  python /app/backend/wait_for_mongo.py || echo "MongoDB not reachable; proceeding without seeding"
  echo "Seeding MongoDB (if not already seeded)..."
  cd /app/backend && python mongo_db.py || true
fi

# Start Flask app
echo "Starting Flask API on 0.0.0.0:${API_PORT:-5000}"
cd /app/backend
python app.py
