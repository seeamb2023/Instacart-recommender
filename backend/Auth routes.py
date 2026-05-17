"""
Auth routes to add to app.py
Add these imports at the top of app.py:
  import hashlib, secrets
  from datetime import datetime

Add these routes to app.py after the existing routes.
Also update mongo_db.py with the new functions below.
"""

# ── AUTH ROUTES (add to app.py) ────────────────────────────────────────────────

# POST /api/auth/register
# Body: { "name": str, "email": str, "password": str }
# Returns: { "user_id": int, "name": str, "email": str, "token": str }

# POST /api/auth/login
# Body: { "email": str, "password": str }
# Returns: { "user_id": int, "name": str, "email": str, "token": str }

# GET /api/auth/me  (header: X-User-Token: <token>)
# Returns: { "user_id": int, "name": str, "email": str, "order_count": int }


# ── PASTE THIS INTO app.py ─────────────────────────────────────────────────────

AUTH_SNIPPET = '''
import hashlib, secrets
from datetime import datetime as _dt

def _hash_password(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()

@app.route("/api/auth/register", methods=["POST"])
def auth_register():
    body  = request.get_json(force=True)
    name  = (body.get("name") or "").strip()
    email = (body.get("email") or "").strip().lower()
    pw    = body.get("password") or ""

    if not name or not email or not pw:
        return jsonify({"error": "name, email and password are required"}), 400

    try:
        existing = mongo_db.db.app_users.find_one({"email": email})
        if existing:
            return jsonify({"error": "Email already registered"}), 409

        # Assign a new numeric user_id above the dataset range (max 9999)
        last = mongo_db.db.app_users.find_one(sort=[("user_id", -1)])
        new_id = (last["user_id"] + 1) if last else 10001

        token = secrets.token_hex(32)
        mongo_db.db.app_users.insert_one({
            "user_id":        new_id,
            "name":           name,
            "email":          email,
            "password_hash":  _hash_password(pw),
            "token":          token,
            "order_count":    0,
            "purchase_history": [],
            "categories":     {},
            "created_at":     _dt.utcnow(),
        })
        return jsonify({"user_id": new_id, "name": name, "email": email, "token": token}), 201

    except Exception as e:
        print(f"Register error: {e}")
        return jsonify({"error": "Database unavailable"}), 503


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

        # Refresh token on each login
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
        return jsonify({"error": "Database unavailable"}), 503


@app.route("/api/auth/me")
def auth_me():
    token = request.headers.get("X-User-Token") or request.args.get("token")
    if not token:
        return jsonify({"error": "Unauthorized"}), 401
    try:
        user = mongo_db.db.app_users.find_one({"token": token}, {"_id": 0, "password_hash": 0, "token": 0})
        if not user:
            return jsonify({"error": "Unauthorized"}), 401
        return jsonify(user)
    except Exception:
        return jsonify({"error": "Database unavailable"}), 503
'''