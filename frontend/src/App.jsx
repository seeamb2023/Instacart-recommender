import { useState, useEffect, useCallback, useRef } from "react";

// ── Dataset ───────────────────────────────────────────────────────────────────
const CATEGORIES = ["All","Fruits","Vegetables","Dairy","Bakery","Snacks","Beverages","Frozen","Breakfast","Household","Personal Care"];

const CAT_ICONS = {
  All:"🛒",Fruits:"🍎",Vegetables:"🥦",Dairy:"🥛",Bakery:"🥐",
  Snacks:"🍿",Beverages:"☕",Frozen:"🧊",Breakfast:"🥣",
  Household:"🧹","Personal Care":"🧴"
};

const CAT_COLORS = {
  Fruits:"#ff6b6b",Vegetables:"#51cf66",Dairy:"#ffd43b",Bakery:"#ff922b",
  Snacks:"#cc5de8",Beverages:"#339af0",Frozen:"#22b8cf",Breakfast:"#ff6b6b",
  Household:"#868e96","Personal Care":"#f06595"
};

const PRODUCTS = [
  {id:"P001",name:"Organic Apples",cat:"Fruits",price:89,unit:"1 kg",emoji:"🍎",rating:4.5,tag:"Organic"},
  {id:"P002",name:"Bananas",cat:"Fruits",price:39,unit:"6 pcs",emoji:"🍌",rating:4.3},
  {id:"P003",name:"Strawberries",cat:"Fruits",price:129,unit:"250g",emoji:"🍓",rating:4.7,tag:"Fresh"},
  {id:"P004",name:"Mangoes",cat:"Fruits",price:149,unit:"1 kg",emoji:"🥭",rating:4.8,tag:"Seasonal"},
  {id:"P005",name:"Grapes",cat:"Fruits",price:79,unit:"500g",emoji:"🍇",rating:4.2},
  {id:"P006",name:"Spinach",cat:"Vegetables",price:29,unit:"250g",emoji:"🥬",rating:4.4},
  {id:"P007",name:"Tomatoes",cat:"Vegetables",price:35,unit:"500g",emoji:"🍅",rating:4.3},
  {id:"P008",name:"Carrots",cat:"Vegetables",price:45,unit:"500g",emoji:"🥕",rating:4.1},
  {id:"P009",name:"Broccoli",cat:"Vegetables",price:59,unit:"1 pc",emoji:"🥦",rating:4.6,tag:"Fresh"},
  {id:"P010",name:"Onions",cat:"Vegetables",price:25,unit:"1 kg",emoji:"🧅",rating:4.0},
  {id:"P011",name:"Full Cream Milk",cat:"Dairy",price:68,unit:"1L",emoji:"🥛",rating:4.5},
  {id:"P012",name:"Greek Yogurt",cat:"Dairy",price:89,unit:"400g",emoji:"🫙",rating:4.7,tag:"Probiotic"},
  {id:"P013",name:"Paneer",cat:"Dairy",price:79,unit:"200g",emoji:"🧀",rating:4.6},
  {id:"P014",name:"Butter",cat:"Dairy",price:55,unit:"100g",emoji:"🧈",rating:4.4},
  {id:"P015",name:"Cheddar Cheese",cat:"Dairy",price:149,unit:"200g",emoji:"🧀",rating:4.3},
  {id:"P016",name:"Whole Wheat Bread",cat:"Bakery",price:45,unit:"400g",emoji:"🍞",rating:4.4},
  {id:"P017",name:"Croissants",cat:"Bakery",price:89,unit:"4 pcs",emoji:"🥐",rating:4.8,tag:"Freshly Baked"},
  {id:"P018",name:"Sourdough Loaf",cat:"Bakery",price:119,unit:"500g",emoji:"🍞",rating:4.9,tag:"Artisan"},
  {id:"P019",name:"Muffins",cat:"Bakery",price:99,unit:"6 pcs",emoji:"🧁",rating:4.5},
  {id:"P020",name:"Chips",cat:"Snacks",price:35,unit:"100g",emoji:"🥔",rating:4.2},
  {id:"P021",name:"Popcorn",cat:"Snacks",price:49,unit:"150g",emoji:"🍿",rating:4.4},
  {id:"P022",name:"Dark Chocolate",cat:"Snacks",price:99,unit:"100g",emoji:"🍫",rating:4.7,tag:"70% Cocoa"},
  {id:"P023",name:"Mixed Nuts",cat:"Snacks",price:199,unit:"200g",emoji:"🥜",rating:4.6,tag:"Premium"},
  {id:"P024",name:"Orange Juice",cat:"Beverages",price:89,unit:"1L",emoji:"🍊",rating:4.3,tag:"100% Natural"},
  {id:"P025",name:"Green Tea",cat:"Beverages",price:149,unit:"25 bags",emoji:"🍵",rating:4.6},
  {id:"P026",name:"Cold Coffee",cat:"Beverages",price:79,unit:"250ml",emoji:"☕",rating:4.4},
  {id:"P027",name:"Coconut Water",cat:"Beverages",price:55,unit:"200ml",emoji:"🥥",rating:4.5,tag:"Natural"},
  {id:"P028",name:"Frozen Pizza",cat:"Frozen",price:249,unit:"1 pc",emoji:"🍕",rating:4.1},
  {id:"P029",name:"Ice Cream",cat:"Frozen",price:179,unit:"500ml",emoji:"🍦",rating:4.8,tag:"Bestseller"},
  {id:"P030",name:"Frozen Fries",cat:"Frozen",price:129,unit:"500g",emoji:"🍟",rating:4.3},
  {id:"P031",name:"Oats",cat:"Breakfast",price:149,unit:"1 kg",emoji:"🌾",rating:4.5,tag:"Whole Grain"},
  {id:"P032",name:"Granola",cat:"Breakfast",price:199,unit:"400g",emoji:"🥣",rating:4.6,tag:"No Added Sugar"},
  {id:"P033",name:"Peanut Butter",cat:"Breakfast",price:179,unit:"500g",emoji:"🥜",rating:4.7},
  {id:"P034",name:"Honey",cat:"Breakfast",price:199,unit:"250g",emoji:"🍯",rating:4.8,tag:"Pure"},
  {id:"P035",name:"Dish Soap",cat:"Household",price:89,unit:"500ml",emoji:"🧼",rating:4.2},
  {id:"P036",name:"Floor Cleaner",cat:"Household",price:129,unit:"1L",emoji:"🧹",rating:4.1},
  {id:"P037",name:"Face Wash",cat:"Personal Care",price:149,unit:"100ml",emoji:"🧴",rating:4.5},
  {id:"P038",name:"Shampoo",cat:"Personal Care",price:199,unit:"200ml",emoji:"🚿",rating:4.4},
  {id:"P039",name:"Watermelon",cat:"Fruits",price:99,unit:"1 kg",emoji:"🍉",rating:4.5,tag:"Seasonal"},
  {id:"P040",name:"Potatoes",cat:"Vegetables",price:30,unit:"1 kg",emoji:"🥔",rating:4.0},
];

// Recommendation logic — category affinity + co-purchase rules
const RELATED = {
  Fruits:["Dairy","Beverages","Breakfast"],
  Vegetables:["Dairy","Household","Bakery"],
  Dairy:["Bakery","Breakfast","Fruits"],
  Bakery:["Dairy","Beverages","Snacks"],
  Snacks:["Beverages","Frozen","Snacks"],
  Beverages:["Snacks","Breakfast","Fruits"],
  Frozen:["Snacks","Beverages","Dairy"],
  Breakfast:["Dairy","Fruits","Beverages"],
  Household:["Personal Care","Household"],
  "Personal Care":["Household","Personal Care"],
};

function getRecommendations(cartItems, allProducts, limit = 8) {
  if (cartItems.length === 0) {
    return allProducts.filter(p => p.tag).slice(0, limit);
  }
  const cartIds = new Set(cartItems.map(i => i.id));
  const catCounts = {};
  cartItems.forEach(item => {
    const related = RELATED[item.cat] || [];
    related.forEach(c => { catCounts[c] = (catCounts[c] || 0) + 1; });
    catCounts[item.cat] = (catCounts[item.cat] || 0) + 0.5;
  });
  const scored = allProducts
    .filter(p => !cartIds.has(p.id))
    .map(p => ({ ...p, score: (catCounts[p.cat] || 0) + (p.tag ? 0.3 : 0) + p.rating * 0.1 }))
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

const API = "";

async function apiPost(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["X-User-Token"] = token;
  try {
    const r = await fetch(`${API}${path}`, { method: "POST", headers, body: JSON.stringify(body) });
    return r.json();
  } catch { return { error: "Network error" }; }
}

// ── UI Components ─────────────────────────────────────────────────────────────
const Stars = ({ r }) => (
  <span style={{ color: "#fbbf24", fontSize: 11 }}>
    {"★".repeat(Math.floor(r))}{"☆".repeat(5 - Math.floor(r))}
    <span style={{ color: "#9ca3af", marginLeft: 3 }}>{r}</span>
  </span>
);

// ── AUTH ──────────────────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError(""); setLoading(true);
    const path = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body = mode === "login"
      ? { email: form.email, password: form.password }
      : { name: form.name, email: form.email, password: form.password };
    const data = await apiPost(path, body);
    if (data.error) setError(data.error);
    else {
      localStorage.setItem("gc_token", data.token);
      localStorage.setItem("gc_user", JSON.stringify({ user_id: data.user_id, name: data.name, email: data.email }));
      onAuth({ ...data });
    }
    setLoading(false);
  };

  const inp = {
    width: "100%", padding: "12px 14px", borderRadius: 10,
    border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none",
    fontFamily: "inherit", background: "#fafafa", color: "#111",
    boxSizing: "border-box", transition: "border-color 0.2s",
  };

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0f9ff 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Nunito', system-ui, sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 420, padding: "0 20px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 10,
            background: "#fff", borderRadius: 20, padding: "12px 24px",
            boxShadow: "0 4px 24px #00000012", marginBottom: 16,
          }}>
            <span style={{ fontSize: 32 }}>🛒</span>
            <div>
              <div style={{ fontWeight: 900, fontSize: 22, color: "#111", letterSpacing: "-0.03em", fontFamily: "'Nunito', sans-serif" }}>
                Fresh<span style={{ color: "#10b981" }}>Kart</span>
              </div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: -2 }}>10-min delivery</div>
            </div>
          </div>
          <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
            Groceries delivered to your door
          </p>
        </div>

        <div style={{
          background: "#fff", borderRadius: 20, padding: "28px 24px",
          boxShadow: "0 8px 40px #00000010",
        }}>
          <div style={{ display: "flex", background: "#f3f4f6", borderRadius: 10, padding: 4, marginBottom: 24 }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
                flex: 1, padding: "9px 0", border: "none", borderRadius: 8,
                background: mode === m ? "#fff" : "transparent",
                color: mode === m ? "#111" : "#9ca3af",
                fontWeight: 700, fontSize: 13, cursor: "pointer",
                fontFamily: "inherit", boxShadow: mode === m ? "0 1px 4px #00000015" : "none",
                transition: "all 0.2s",
              }}>{m === "login" ? "Sign In" : "Sign Up"}</button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "register" && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 5 }}>Full Name</label>
                <input style={inp} placeholder="Your name" value={form.name} onChange={set("name")}
                  onFocus={e => e.target.style.borderColor = "#10b981"}
                  onBlur={e => e.target.style.borderColor = "#e5e7eb"} />
              </div>
            )}
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 5 }}>Email</label>
              <input style={inp} type="email" placeholder="you@example.com" value={form.email} onChange={set("email")}
                onKeyDown={e => e.key === "Enter" && submit()}
                onFocus={e => e.target.style.borderColor = "#10b981"}
                onBlur={e => e.target.style.borderColor = "#e5e7eb"} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 5 }}>Password</label>
              <input style={inp} type="password" placeholder="Min. 6 characters" value={form.password} onChange={set("password")}
                onKeyDown={e => e.key === "Enter" && submit()}
                onFocus={e => e.target.style.borderColor = "#10b981"}
                onBlur={e => e.target.style.borderColor = "#e5e7eb"} />
            </div>
          </div>

          {error && (
            <div style={{ marginTop: 14, padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, color: "#dc2626", fontSize: 13 }}>
              ⚠️ {error}
            </div>
          )}

          <button onClick={submit} disabled={loading} style={{
            marginTop: 20, width: "100%", padding: "13px",
            background: loading ? "#d1fae5" : "linear-gradient(135deg, #10b981, #059669)",
            border: "none", borderRadius: 12, color: "#fff",
            fontWeight: 800, fontSize: 15, cursor: loading ? "not-allowed" : "pointer",
            fontFamily: "inherit", letterSpacing: "-0.01em",
            boxShadow: "0 4px 16px #10b98140", transition: "all 0.2s",
          }}>
            {loading ? "Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </div>
      </div>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'); * { box-sizing: border-box; }`}</style>
    </div>
  );
}

// ── PRODUCT CARD ──────────────────────────────────────────────────────────────
function ProductCard({ product, cartQty, onAdd, onRemove }) {
  const [adding, setAdding] = useState(false);
  const color = CAT_COLORS[product.cat] || "#10b981";

  const handleAdd = async () => {
    setAdding(true);
    onAdd(product);
    setTimeout(() => setAdding(false), 400);
  };

  return (
    <div style={{
      background: "#fff", borderRadius: 16, overflow: "hidden",
      boxShadow: "0 2px 12px #00000008", border: "1px solid #f3f4f6",
      transition: "transform 0.2s, box-shadow 0.2s",
      display: "flex", flexDirection: "column",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px #00000015"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px #00000008"; }}
    >
      {/* Product image area */}
      <div style={{
        background: `linear-gradient(135deg, ${color}15, ${color}08)`,
        padding: "20px 16px 12px", textAlign: "center", position: "relative",
      }}>
        {product.tag && (
          <div style={{
            position: "absolute", top: 8, left: 8,
            background: color, color: "#fff", fontSize: 9, fontWeight: 800,
            padding: "2px 8px", borderRadius: 99, letterSpacing: "0.04em",
          }}>{product.tag}</div>
        )}
        <div style={{ fontSize: 44, lineHeight: 1 }}>{product.emoji}</div>
      </div>

      {/* Info */}
      <div style={{ padding: "10px 12px 14px", flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#111", marginBottom: 2, lineHeight: 1.3 }}>{product.name}</div>
        <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>{product.unit}</div>
        <Stars r={product.rating} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
          <div style={{ fontWeight: 900, fontSize: 16, color: "#111" }}>₹{product.price}</div>

          {cartQty === 0 ? (
            <button onClick={handleAdd} style={{
              background: adding ? "#d1fae5" : "#fff",
              border: `1.5px solid ${color}`,
              borderRadius: 8, padding: "5px 14px",
              color: color, fontWeight: 800, fontSize: 13,
              cursor: "pointer", fontFamily: "inherit",
              transition: "all 0.2s",
              transform: adding ? "scale(0.95)" : "scale(1)",
            }}>+ Add</button>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: color, borderRadius: 8, padding: "4px 8px" }}>
              <button onClick={() => onRemove(product)} style={{ background: "none", border: "none", color: "#fff", fontWeight: 900, fontSize: 16, cursor: "pointer", padding: "0 2px", lineHeight: 1 }}>−</button>
              <span style={{ color: "#fff", fontWeight: 800, fontSize: 14, minWidth: 14, textAlign: "center" }}>{cartQty}</span>
              <button onClick={handleAdd} style={{ background: "none", border: "none", color: "#fff", fontWeight: 900, fontSize: 16, cursor: "pointer", padding: "0 2px", lineHeight: 1 }}>+</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── CART SIDEBAR ──────────────────────────────────────────────────────────────
function CartSidebar({ cart, onAdd, onRemove, onCheckout, recommendations, onClose }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div style={{
      position: "fixed", right: 0, top: 0, bottom: 0, width: 360,
      background: "#fff", boxShadow: "-4px 0 32px #00000018",
      display: "flex", flexDirection: "column", zIndex: 200,
      fontFamily: "'Nunito', system-ui, sans-serif",
    }}>
      {/* Header */}
      <div style={{ padding: "18px 20px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 17, color: "#111" }}>🛒 Your Cart</div>
          <div style={{ fontSize: 12, color: "#6b7280", marginTop: 1 }}>{itemCount} item{itemCount !== 1 ? "s" : ""}</div>
        </div>
        <button onClick={onClose} style={{ background: "#f3f4f6", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13, fontWeight: 700, color: "#374151", fontFamily: "inherit" }}>✕ Close</button>
      </div>

      {/* Delivery badge */}
      <div style={{ margin: "12px 20px 0", background: "#f0fdf4", borderRadius: 10, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 16 }}>⚡</span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#065f46" }}>Delivery in 10 minutes</div>
          <div style={{ fontSize: 11, color: "#6b7280" }}>Free delivery on orders above ₹199</div>
        </div>
      </div>

      {/* Cart items */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 20px" }}>
        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#9ca3af" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
            <div style={{ fontWeight: 700 }}>Your cart is empty</div>
            <div style={{ fontSize: 12, marginTop: 4 }}>Add items to get started</div>
          </div>
        ) : (
          cart.map(item => (
            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #f9fafb" }}>
              <div style={{ fontSize: 28, width: 44, height: 44, background: "#f3f4f6", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>{item.emoji}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>{item.unit} · ₹{item.price}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#10b981", borderRadius: 8, padding: "4px 8px" }}>
                <button onClick={() => onRemove(item)} style={{ background: "none", border: "none", color: "#fff", fontWeight: 900, fontSize: 15, cursor: "pointer", padding: 0, lineHeight: 1 }}>−</button>
                <span style={{ color: "#fff", fontWeight: 800, fontSize: 13, minWidth: 12, textAlign: "center" }}>{item.qty}</span>
                <button onClick={() => onAdd(item)} style={{ background: "none", border: "none", color: "#fff", fontWeight: 900, fontSize: 15, cursor: "pointer", padding: 0, lineHeight: 1 }}>+</button>
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#111", minWidth: 40, textAlign: "right" }}>₹{item.price * item.qty}</div>
            </div>
          ))
        )}

        {/* Recommendations in cart */}
        {recommendations.length > 0 && cart.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#374151", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              🤖 You might also like
            </div>
            <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 8 }}>
              {recommendations.slice(0, 5).map(p => (
                <div key={p.id} onClick={() => onAdd(p)} style={{
                  minWidth: 110, background: "#f9fafb", borderRadius: 12,
                  padding: "10px", cursor: "pointer", textAlign: "center",
                  border: "1.5px solid #e5e7eb", transition: "border-color 0.2s",
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "#10b981"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "#e5e7eb"}
                >
                  <div style={{ fontSize: 28, marginBottom: 4 }}>{p.emoji}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#111", lineHeight: 1.2, marginBottom: 3 }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: "#10b981", fontWeight: 800 }}>₹{p.price}</div>
                  <div style={{ fontSize: 10, color: "#10b981", marginTop: 4 }}>+ Add</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bill summary + checkout */}
      {cart.length > 0 && (
        <div style={{ padding: "16px 20px", borderTop: "1px solid #f3f4f6" }}>
          <div style={{ background: "#f9fafb", borderRadius: 12, padding: "12px 14px", marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#6b7280", marginBottom: 6 }}>
              <span>Subtotal</span><span>₹{total}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#6b7280", marginBottom: 6 }}>
              <span>Delivery</span><span style={{ color: "#10b981" }}>{total >= 199 ? "FREE" : "₹25"}</span>
            </div>
            <div style={{ height: 1, background: "#e5e7eb", margin: "8px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 900, color: "#111" }}>
              <span>Total</span><span>₹{total >= 199 ? total : total + 25}</span>
            </div>
          </div>
          <button onClick={onCheckout} style={{
            width: "100%", padding: "14px",
            background: "linear-gradient(135deg, #10b981, #059669)",
            border: "none", borderRadius: 12, color: "#fff",
            fontWeight: 900, fontSize: 15, cursor: "pointer",
            fontFamily: "inherit", boxShadow: "0 4px 16px #10b98140",
          }}>
            Place Order · ₹{total >= 199 ? total : total + 25}
          </button>
        </div>
      )}
    </div>
  );
}

// ── ORDER SUCCESS ─────────────────────────────────────────────────────────────
function OrderSuccess({ order, onContinue }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#00000060",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 300, fontFamily: "'Nunito', system-ui, sans-serif",
    }}>
      <div style={{
        background: "#fff", borderRadius: 24, padding: "40px 32px",
        maxWidth: 400, width: "90%", textAlign: "center",
        boxShadow: "0 24px 64px #00000030",
        animation: "popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        <h2 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 900, color: "#111" }}>Order Placed!</h2>
        <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 20px" }}>
          Your order #{order.id} is confirmed.<br />Arriving in <strong style={{ color: "#10b981" }}>10 minutes</strong>!
        </p>
        <div style={{ background: "#f0fdf4", borderRadius: 12, padding: "12px 16px", marginBottom: 24, textAlign: "left" }}>
          {order.items.slice(0, 3).map(i => (
            <div key={i.id} style={{ fontSize: 13, color: "#374151", padding: "3px 0" }}>
              {i.emoji} {i.name} × {i.qty} — ₹{i.price * i.qty}
            </div>
          ))}
          {order.items.length > 3 && <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>+{order.items.length - 3} more items</div>}
          <div style={{ borderTop: "1px solid #d1fae5", marginTop: 8, paddingTop: 8, fontWeight: 800, fontSize: 14, color: "#065f46" }}>
            Total paid: ₹{order.total}
          </div>
        </div>
        <button onClick={onContinue} style={{
          width: "100%", padding: "13px",
          background: "linear-gradient(135deg, #10b981, #059669)",
          border: "none", borderRadius: 12, color: "#fff",
          fontWeight: 800, fontSize: 14, cursor: "pointer", fontFamily: "inherit",
        }}>Continue Shopping</button>
      </div>
      <style>{`@keyframes popIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState([]);
  const [successOrder, setSuccessOrder] = useState(null);
  const [activeTab, setActiveTab] = useState("shop"); // "shop" | "orders"
  const [addedNotif, setAddedNotif] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("gc_token");
    const stored = localStorage.getItem("gc_user");
    if (token && stored) {
      try { setUser({ ...JSON.parse(stored), token }); } catch {}
    }
    const savedOrders = localStorage.getItem("gc_orders");
    if (savedOrders) {
      try { setOrders(JSON.parse(savedOrders)); } catch {}
    }
  }, []);

  const handleAuth = u => setUser(u);

  const handleLogout = () => {
    localStorage.removeItem("gc_token");
    localStorage.removeItem("gc_user");
    setUser(null); setCart([]);
  };

  const addToCart = useCallback((product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    setAddedNotif(product.name);
    setTimeout(() => setAddedNotif(null), 1500);
  }, []);

  const removeFromCart = useCallback((product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (!existing) return prev;
      if (existing.qty === 1) return prev.filter(i => i.id !== product.id);
      return prev.map(i => i.id === product.id ? { ...i, qty: i.qty - 1 } : i);
    });
  }, []);

  const handleCheckout = async () => {
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const deliveryFee = total >= 199 ? 0 : 25;
    const order = {
      id: "ORD" + Date.now().toString().slice(-6),
      items: [...cart],
      total: total + deliveryFee,
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      status: "Delivered",
    };
    const newOrders = [order, ...orders];
    setOrders(newOrders);
    localStorage.setItem("gc_orders", JSON.stringify(newOrders));

    // Log to backend
    try {
      await apiPost("/api/recommend/user", { user_id: user?.user_id, top_n: 1 }, user?.token);
    } catch {}

    setShowCart(false);
    setCart([]);
    setSuccessOrder(order);
  };

  const recommendations = getRecommendations(cart, PRODUCTS);

  const filteredProducts = PRODUCTS.filter(p => {
    const matchCat = activeCategory === "All" || p.cat === activeCategory;
    const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.cat.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  if (!user) return <AuthScreen onAuth={handleAuth} />;

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Nunito', system-ui, sans-serif" }}>

      {/* ── HEADER ── */}
      <div style={{
        background: "#fff", borderBottom: "1px solid #f3f4f6",
        padding: "0 24px", position: "sticky", top: 0, zIndex: 100,
        boxShadow: "0 2px 12px #00000008",
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", gap: 16, height: 60 }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 8 }}>
            <span style={{ fontSize: 24 }}>🛒</span>
            <span style={{ fontWeight: 900, fontSize: 18, color: "#111", letterSpacing: "-0.03em" }}>
              Fresh<span style={{ color: "#10b981" }}>Kart</span>
            </span>
          </div>

          {/* Delivery badge */}
          <div style={{ background: "#f0fdf4", borderRadius: 8, padding: "4px 10px", display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12 }}>⚡</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#065f46" }}>10 min delivery</span>
          </div>

          {/* Search */}
          <div style={{ flex: 1, position: "relative", maxWidth: 400 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#9ca3af" }}>🔍</span>
            <input
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search products…"
              style={{
                width: "100%", padding: "9px 12px 9px 34px",
                border: "1.5px solid #e5e7eb", borderRadius: 10,
                fontSize: 13, outline: "none", fontFamily: "inherit",
                background: "#f9fafb", color: "#111",
                boxSizing: "border-box", transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = "#10b981"}
              onBlur={e => e.target.style.borderColor = "#e5e7eb"}
            />
          </div>

          {/* Nav */}
          <div style={{ display: "flex", gap: 2 }}>
            {[["shop", "🏪 Shop"], ["orders", "📦 Orders"]].map(([t, l]) => (
              <button key={t} onClick={() => setActiveTab(t)} style={{
                padding: "7px 14px", border: "none", borderRadius: 8, cursor: "pointer",
                background: activeTab === t ? "#f0fdf4" : "transparent",
                color: activeTab === t ? "#10b981" : "#6b7280",
                fontWeight: 700, fontSize: 13, fontFamily: "inherit",
                transition: "all 0.15s",
              }}>{l}</button>
            ))}
          </div>

          {/* User */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>
              Hi, {user.name.split(" ")[0]} 👋
            </div>
            <button onClick={handleLogout} style={{
              background: "transparent", border: "1px solid #e5e7eb",
              borderRadius: 8, padding: "5px 12px", color: "#9ca3af",
              cursor: "pointer", fontSize: 12, fontFamily: "inherit",
              transition: "all 0.15s",
            }}
              onMouseEnter={e => { e.target.style.borderColor = "#fca5a5"; e.target.style.color = "#dc2626"; }}
              onMouseLeave={e => { e.target.style.borderColor = "#e5e7eb"; e.target.style.color = "#9ca3af"; }}
            >Sign out</button>
          </div>

          {/* Cart button */}
          <button onClick={() => setShowCart(true)} style={{
            background: "linear-gradient(135deg, #10b981, #059669)",
            border: "none", borderRadius: 12, padding: "8px 16px",
            color: "#fff", fontWeight: 800, fontSize: 13,
            cursor: "pointer", fontFamily: "inherit",
            display: "flex", alignItems: "center", gap: 8,
            boxShadow: "0 3px 12px #10b98140",
            transition: "transform 0.15s",
          }}
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.03)"}
            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
          >
            🛒
            {cartCount > 0 && (
              <span style={{ background: "#fff", color: "#10b981", borderRadius: 99, padding: "1px 7px", fontSize: 12 }}>
                {cartCount}
              </span>
            )}
            <span>{cartCount > 0 ? `₹${cartTotal}` : "Cart"}</span>
          </button>
        </div>
      </div>

      {/* ── ADD NOTIFICATION ── */}
      {addedNotif && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: "#111", color: "#fff", borderRadius: 99, padding: "10px 20px",
          fontSize: 13, fontWeight: 700, zIndex: 400,
          boxShadow: "0 8px 32px #00000040",
          animation: "slideUp 0.3s ease",
        }}>
          ✅ {addedNotif} added to cart
        </div>
      )}

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px" }}>

        {/* ── SHOP TAB ── */}
        {activeTab === "shop" && (
          <>
            {/* Hero banner */}
            <div style={{
              background: "linear-gradient(135deg, #ecfdf5, #d1fae5)",
              borderRadius: 20, padding: "24px 32px", marginBottom: 24,
              display: "flex", alignItems: "center", justifyContent: "space-between",
              border: "1px solid #a7f3d0",
            }}>
              <div>
                <div style={{ fontWeight: 900, fontSize: 22, color: "#065f46", marginBottom: 4 }}>
                  Good to see you, {user.name.split(" ")[0]}! 👋
                </div>
                <div style={{ color: "#059669", fontSize: 14 }}>
                  ⚡ Free delivery on orders above ₹199 · 10-min express delivery
                </div>
              </div>
              <div style={{ fontSize: 56 }}>🥗</div>
            </div>

            {/* Recommendations row (if cart has items) */}
            {cart.length > 0 && recommendations.length > 0 && (
              <div style={{ marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <div style={{ fontWeight: 900, fontSize: 17, color: "#111" }}>🤖 Recommended for you</div>
                  <div style={{ background: "#f0fdf4", color: "#10b981", fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 99, border: "1px solid #a7f3d0" }}>
                    Based on your cart
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
                  {recommendations.slice(0, 6).map(p => (
                    <ProductCard
                      key={p.id} product={p}
                      cartQty={cart.find(i => i.id === p.id)?.qty || 0}
                      onAdd={addToCart} onRemove={removeFromCart}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Category tabs */}
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 20 }}>
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setActiveCategory(c)} style={{
                  padding: "8px 16px", border: "1.5px solid",
                  borderColor: activeCategory === c ? (CAT_COLORS[c] || "#10b981") : "#e5e7eb",
                  borderRadius: 99, background: activeCategory === c ? (CAT_COLORS[c] || "#10b981") + "15" : "#fff",
                  color: activeCategory === c ? (CAT_COLORS[c] || "#10b981") : "#6b7280",
                  fontWeight: 700, fontSize: 13, cursor: "pointer",
                  fontFamily: "inherit", whiteSpace: "nowrap", transition: "all 0.15s",
                  flexShrink: 0,
                }}>
                  {CAT_ICONS[c]} {c}
                </button>
              ))}
            </div>

            {/* Products grid */}
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: "#111", marginBottom: 16 }}>
                {searchQuery ? `Results for "${searchQuery}"` : activeCategory === "All" ? "All Products" : `${CAT_ICONS[activeCategory]} ${activeCategory}`}
                <span style={{ color: "#9ca3af", fontSize: 13, fontWeight: 600, marginLeft: 8 }}>({filteredProducts.length} items)</span>
              </div>
              {filteredProducts.length === 0 ? (
                <div style={{ textAlign: "center", padding: "48px 0", color: "#9ca3af" }}>
                  <div style={{ fontSize: 48 }}>🔍</div>
                  <div style={{ fontWeight: 700, marginTop: 12 }}>No products found</div>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 14 }}>
                  {filteredProducts.map(p => (
                    <ProductCard
                      key={p.id} product={p}
                      cartQty={cart.find(i => i.id === p.id)?.qty || 0}
                      onAdd={addToCart} onRemove={removeFromCart}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── ORDERS TAB ── */}
        {activeTab === "orders" && (
          <div>
            <h2 style={{ margin: "0 0 20px", fontWeight: 900, fontSize: 20, color: "#111" }}>📦 Your Orders</h2>
            {orders.length === 0 ? (
              <div style={{ textAlign: "center", padding: "64px 0", color: "#9ca3af" }}>
                <div style={{ fontSize: 56 }}>📦</div>
                <div style={{ fontWeight: 700, fontSize: 16, marginTop: 12 }}>No orders yet</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>Your order history will appear here</div>
                <button onClick={() => setActiveTab("shop")} style={{
                  marginTop: 20, padding: "10px 24px",
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  border: "none", borderRadius: 12, color: "#fff",
                  fontWeight: 800, cursor: "pointer", fontFamily: "inherit", fontSize: 14,
                }}>Start Shopping →</button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {orders.map(order => (
                  <div key={order.id} style={{ background: "#fff", borderRadius: 16, padding: "20px 24px", boxShadow: "0 2px 12px #00000008", border: "1px solid #f3f4f6" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                      <div>
                        <div style={{ fontWeight: 900, fontSize: 15, color: "#111" }}>Order #{order.id}</div>
                        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{order.date} · {order.time}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ background: "#f0fdf4", color: "#10b981", fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 99 }}>
                          ✅ {order.status}
                        </span>
                        <span style={{ fontWeight: 900, fontSize: 15, color: "#111" }}>₹{order.total}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {order.items.map(i => (
                        <div key={i.id} style={{ background: "#f9fafb", borderRadius: 8, padding: "5px 10px", fontSize: 12, color: "#374151", display: "flex", alignItems: "center", gap: 4 }}>
                          {i.emoji} {i.name} × {i.qty}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── CART SIDEBAR ── */}
      {showCart && (
        <>
          <div onClick={() => setShowCart(false)} style={{ position: "fixed", inset: 0, background: "#00000040", zIndex: 150 }} />
          <CartSidebar
            cart={cart} onAdd={addToCart} onRemove={removeFromCart}
            onCheckout={handleCheckout} recommendations={recommendations}
            onClose={() => setShowCart(false)}
          />
        </>
      )}

      {/* ── ORDER SUCCESS ── */}
      {successOrder && (
        <OrderSuccess order={successOrder} onContinue={() => setSuccessOrder(null)} />
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { height: 4px; width: 4px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }
        @keyframes slideUp { from { opacity: 0; transform: translateX(-50%) translateY(10px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        ::placeholder { color: #9ca3af !important; }
      `}</style>
    </div>
  );
}