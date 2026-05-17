import { useState, useEffect, useCallback, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
} from "recharts";

// ── Static dataset constants ──────────────────────────────────────────────────
const CATEGORIES = ["Fruits","Snacks","Bakery","Breakfast","Frozen","Household","Personal Care","Dairy","Beverages","Vegetables"];

const CAT_DIST = {Frozen:536,Vegetables:530,Bakery:519,"Personal Care":517,Snacks:496,Beverages:490,Household:488,Fruits:485,Dairy:480,Breakfast:459};

const HOURLY = {"6":277,"7":295,"8":265,"9":273,"10":252,"11":278,"12":260,"13":288,"14":286,"15":283,"16":273,"17":268,"18":306,"19":308,"20":264,"21":263,"22":284,"23":277};

const POPULAR_PRODUCTS = [
  {product_id:"P651",product_name:"Fries",category:"Frozen",order_count:3,avg_rating:4.07,price:22.90},
  {product_id:"P716",product_name:"Face Wash",category:"Personal Care",order_count:3,avg_rating:4.37,price:26.78},
  {product_id:"P945",product_name:"Oats",category:"Breakfast",order_count:3,avg_rating:4.00,price:38.50},
  {product_id:"P642",product_name:"Coffee",category:"Beverages",order_count:3,avg_rating:3.70,price:36.81},
  {product_id:"P549",product_name:"Milk",category:"Dairy",order_count:3,avg_rating:3.13,price:21.99},
  {product_id:"P514",product_name:"Jam",category:"Breakfast",order_count:2,avg_rating:3.00,price:9.01},
  {product_id:"P904",product_name:"Cleaner",category:"Household",order_count:2,avg_rating:3.55,price:17.37},
  {product_id:"P902",product_name:"Carrot",category:"Vegetables",order_count:2,avg_rating:3.75,price:28.32},
  {product_id:"P377",product_name:"Popcorn",category:"Snacks",order_count:2,avg_rating:3.70,price:44.74},
  {product_id:"P416",product_name:"Frozen Peas",category:"Frozen",order_count:2,avg_rating:4.35,price:8.92},
  {product_id:"P380",product_name:"Croissant",category:"Bakery",order_count:2,avg_rating:3.85,price:30.18},
  {product_id:"P153",product_name:"Butter",category:"Dairy",order_count:2,avg_rating:4.50,price:12.19},
];

const CAT_COLORS = {
  Frozen:"#38bdf8",Vegetables:"#4ade80",Bakery:"#fb923c",Breakfast:"#fbbf24",
  Snacks:"#c084fc",Beverages:"#22d3ee","Personal Care":"#f472b6",
  Dairy:"#facc15",Household:"#94a3b8",Fruits:"#f87171",
};
const PIE_COLORS = Object.values(CAT_COLORS);

const CAT_ICONS = {
  Frozen:"🧊",Vegetables:"🥦",Bakery:"🥐",Breakfast:"🥣",Snacks:"🍿",
  Beverages:"☕","Personal Care":"🧴",Dairy:"🥛",Household:"🧹",Fruits:"🍎",
};

const API = "http://localhost:5000";

// ── Claude API helper ─────────────────────────────────────────────────────────
async function callClaude(systemPrompt, userMessage) {
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });
  const data = await resp.json();
  return data.content?.[0]?.text || "";
}

// ── Backend API helpers ───────────────────────────────────────────────────────
async function apiPost(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["X-User-Token"] = token;
  const r = await fetch(`${API}${path}`, { method: "POST", headers, body: JSON.stringify(body) });
  return r.json();
}

async function apiGet(path, token) {
  const headers = {};
  if (token) headers["X-User-Token"] = token;
  const r = await fetch(`${API}${path}`, { headers });
  return r.json();
}

// ── Shared UI components ──────────────────────────────────────────────────────
const Badge = ({ text }) => {
  const color = CAT_COLORS[text] || "#94a3b8";
  return (
    <span style={{
      background: color + "20", color, border: `1px solid ${color}40`,
      borderRadius: 20, padding: "2px 10px", fontSize: 10, fontWeight: 700,
      letterSpacing: "0.05em", textTransform: "uppercase", whiteSpace: "nowrap",
    }}>{CAT_ICONS[text] || "•"} {text}</span>
  );
};

const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  const frac = rating - full;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{
          fontSize: 12,
          color: i < full ? "#fbbf24" : (i === full && frac >= 0.5) ? "#fbbf24" : "#2d3748",
          opacity: i < full ? 1 : (i === full && frac >= 0.5) ? 0.7 : 0.3,
        }}>★</span>
      ))}
      <span style={{ color: "#64748b", fontSize: 11, marginLeft: 4, fontFamily: "monospace" }}>{rating.toFixed(1)}</span>
    </span>
  );
};

const Spinner = ({ size = 20, color = "#38bdf8" }) => (
  <div style={{
    width: size, height: size, border: `2px solid ${color}30`,
    borderTop: `2px solid ${color}`, borderRadius: "50%",
    animation: "spin 0.7s linear infinite", display: "inline-block",
  }} />
);

const ProductCard = ({ product, onSimilar, highlight }) => {
  const [hov, setHov] = useState(false);
  const price = product.price ?? product.avg_price ?? 0;
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => onSimilar && onSimilar(product)}
      style={{
        background: hov ? "#0f1f2e" : "#0a1628",
        border: `1px solid ${hov ? "#1e4060" : "#112240"}`,
        borderRadius: 14, padding: "16px 18px",
        cursor: onSimilar ? "pointer" : "default",
        transition: "all 0.18s ease",
        position: "relative",
        boxShadow: hov ? "0 8px 32px #00000060" : "none",
      }}
    >
      {highlight && (
        <div style={{
          position: "absolute", top: -1, left: 16,
          background: "linear-gradient(90deg,#38bdf8,#818cf8)",
          color: "#000", fontSize: 9, fontWeight: 800,
          padding: "2px 8px", borderRadius: "0 0 6px 6px",
          letterSpacing: "0.06em", textTransform: "uppercase",
        }}>{highlight}</div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, marginTop: highlight ? 8 : 0 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, color: "#e2e8f0", fontSize: 14, marginBottom: 6, fontFamily: "'DM Serif Display', Georgia, serif" }}>
            {product.product_name}
          </div>
          <Badge text={product.category} />
        </div>
        <div style={{ textAlign: "right", marginLeft: 12, flexShrink: 0 }}>
          <div style={{ color: "#4ade80", fontWeight: 800, fontSize: 16, fontFamily: "monospace" }}>₹{Number(price).toFixed(2)}</div>
          {product.order_count > 0 && (
            <div style={{ color: "#334155", fontSize: 10, marginTop: 2 }}>{product.order_count} orders</div>
          )}
        </div>
      </div>
      <Stars rating={product.avg_rating || product.rating || 0} />
      {product.predicted_rating != null && (
        <div style={{ marginTop: 8, fontSize: 11, color: "#818cf8", display: "flex", alignItems: "center", gap: 4 }}>
          <span>🤖</span>
          <span>Predicted <strong>{product.predicted_rating}</strong> ★ for you</span>
        </div>
      )}
      {product.similarity_score != null && (
        <div style={{ marginTop: 8 }}>
          <div style={{ height: 3, background: "#0f2040", borderRadius: 99, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 99,
              width: `${(product.similarity_score * 100).toFixed(0)}%`,
              background: "linear-gradient(90deg,#4ade80,#38bdf8)",
            }} />
          </div>
          <div style={{ fontSize: 10, color: "#4ade80", marginTop: 3 }}>
            {(product.similarity_score * 100).toFixed(0)}% match
          </div>
        </div>
      )}
      {onSimilar && (
        <div style={{
          position: "absolute", bottom: 10, right: 12,
          fontSize: 10, color: hov ? "#38bdf8" : "#1e3a5f",
          transition: "color 0.18s",
        }}>find similar →</div>
      )}
    </div>
  );
};

// ── AUTH SCREEN ───────────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError(""); setLoading(true);
    try {
      const path  = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body  = mode === "login" ? { email: form.email, password: form.password }
                                     : { name: form.name, email: form.email, password: form.password };
      const data  = await apiPost(path, body);
      if (data.error) {
        setError(data.error);
        setShake(true); setTimeout(() => setShake(false), 500);
      } else {
        localStorage.setItem("instacart_token", data.token);
        localStorage.setItem("instacart_user", JSON.stringify({ user_id: data.user_id, name: data.name, email: data.email }));
        onAuth({ user_id: data.user_id, name: data.name, email: data.email, token: data.token });
      }
    } catch {
      setError("Cannot connect to server. Is Flask running on port 5000?");
      setShake(true); setTimeout(() => setShake(false), 500);
    }
    setLoading(false);
  };

  const inputStyle = {
    width: "100%", background: "#060f1c", border: "1px solid #1a3050",
    borderRadius: 10, padding: "13px 16px", color: "#e2e8f0",
    fontSize: 14, outline: "none", fontFamily: "inherit",
    boxSizing: "border-box", transition: "border-color 0.2s",
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#020c1b",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', system-ui, sans-serif",
      backgroundImage: "radial-gradient(ellipse at 20% 50%, #0a1f3a 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, #071830 0%, transparent 50%)",
    }}>
      {/* Decorative grid */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(#0a2040 1px, transparent 1px), linear-gradient(90deg, #0a2040 1px, transparent 1px)",
        backgroundSize: "60px 60px", opacity: 0.4,
      }} />

      <div style={{
        width: "100%", maxWidth: 420, padding: "0 20px", position: "relative",
        animation: shake ? "shake 0.4s ease" : "fadeUp 0.4s ease both",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 42, marginBottom: 12 }}>🛒</div>
          <h1 style={{
            margin: 0, fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em",
            fontFamily: "'DM Serif Display', Georgia, serif",
            background: "linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>Instacart Recs</h1>
          <p style={{ color: "#334155", fontSize: 13, margin: "6px 0 0", letterSpacing: "0.02em" }}>
            ML-powered grocery recommendations
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "#060f1c", border: "1px solid #112240",
          borderRadius: 20, padding: "32px 28px",
          boxShadow: "0 24px 64px #00000080",
        }}>
          {/* Mode toggle */}
          <div style={{
            display: "flex", background: "#020c1b", borderRadius: 10,
            padding: 4, marginBottom: 28,
          }}>
            {["login","register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
                flex: 1, padding: "9px 0", border: "none", borderRadius: 7,
                cursor: "pointer", fontSize: 13, fontWeight: 600,
                fontFamily: "inherit", transition: "all 0.2s",
                background: mode === m ? "linear-gradient(135deg,#1e4060,#0f2d50)" : "transparent",
                color: mode === m ? "#e2e8f0" : "#334155",
                letterSpacing: "0.02em",
              }}>{m === "login" ? "Sign In" : "Create Account"}</button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "register" && (
              <div>
                <label style={{ display: "block", color: "#475569", fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 6 }}>Full Name</label>
                <input
                  style={inputStyle} placeholder="Jane Doe"
                  value={form.name} onChange={set("name")}
                  onFocus={e => e.target.style.borderColor = "#38bdf8"}
                  onBlur={e => e.target.style.borderColor = "#1a3050"}
                />
              </div>
            )}
            <div>
              <label style={{ display: "block", color: "#475569", fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 6 }}>Email</label>
              <input
                style={inputStyle} type="email" placeholder="you@example.com"
                value={form.email} onChange={set("email")}
                onKeyDown={e => e.key === "Enter" && submit()}
                onFocus={e => e.target.style.borderColor = "#38bdf8"}
                onBlur={e => e.target.style.borderColor = "#1a3050"}
              />
            </div>
            <div>
              <label style={{ display: "block", color: "#475569", fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 6 }}>Password</label>
              <input
                style={inputStyle} type="password" placeholder={mode === "register" ? "Min. 6 characters" : "••••••••"}
                value={form.password} onChange={set("password")}
                onKeyDown={e => e.key === "Enter" && submit()}
                onFocus={e => e.target.style.borderColor = "#38bdf8"}
                onBlur={e => e.target.style.borderColor = "#1a3050"}
              />
            </div>
          </div>

          {error && (
            <div style={{
              marginTop: 16, padding: "10px 14px", background: "#1a0a0a",
              border: "1px solid #7f1d1d", borderRadius: 8,
              color: "#fca5a5", fontSize: 12, lineHeight: 1.5,
            }}>⚠️ {error}</div>
          )}

          <button onClick={submit} disabled={loading} style={{
            marginTop: 22, width: "100%", padding: "13px 0",
            background: loading ? "#0a1628" : "linear-gradient(135deg, #0ea5e9, #6366f1)",
            border: "none", borderRadius: 10, color: loading ? "#334155" : "#fff",
            fontWeight: 700, fontSize: 14, cursor: loading ? "not-allowed" : "pointer",
            fontFamily: "inherit", letterSpacing: "0.03em",
            transition: "all 0.2s", display: "flex", alignItems: "center",
            justifyContent: "center", gap: 10,
          }}>
            {loading && <Spinner size={16} color="#fff" />}
            {loading ? "Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>

          <p style={{ textAlign: "center", color: "#1e3a5f", fontSize: 12, marginTop: 20, marginBottom: 0 }}>
            {mode === "login" ? "New here? " : "Already have an account? "}
            <span
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
              style={{ color: "#38bdf8", cursor: "pointer", fontWeight: 600 }}
            >{mode === "login" ? "Create an account" : "Sign in"}</span>
          </p>
        </div>

        <p style={{ textAlign: "center", color: "#0f2040", fontSize: 11, marginTop: 20 }}>
          Trained on 5,000 orders · 898 products · SVD + TF-IDF
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Serif+Display&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null); // { user_id, name, email, token }
  const [activeTab, setActiveTab] = useState("dashboard");
  const [cfRecs, setCfRecs] = useState([]);
  const [cfLoading, setCfLoading] = useState(false);
  const [cfMethod, setCfMethod] = useState("");
  const [similarRecs, setSimilarRecs] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const chatEndRef = useRef(null);

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem("instacart_token");
    const stored = localStorage.getItem("instacart_user");
    if (token && stored) {
      try {
        const u = JSON.parse(stored);
        setUser({ ...u, token });
      } catch { /* bad storage */ }
    }
  }, []);

  // Auto-fetch recs when user is set
  useEffect(() => {
    if (user) getRecommendations(user.user_id, user.token);
  }, [user?.user_id]);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  const handleAuth = (u) => setUser(u);

  const handleLogout = () => {
    localStorage.removeItem("instacart_token");
    localStorage.removeItem("instacart_user");
    setUser(null);
    setCfRecs([]); setSimilarRecs(null); setChatMessages([]);
  };

  // ── CF Recommendations ───────────────────────────────────────────────────────
  const getRecommendations = useCallback(async (userId, token) => {
    setCfLoading(true); setCfRecs([]); setCfMethod("");
    try {
      // Try backend first
      const data = await apiPost("/api/recommend/user", { user_id: userId, top_n: 8 }, token);
      if (data.recommendations && !data.error) {
        setCfRecs(data.recommendations);
        setCfMethod(data.method || "");
        setCfLoading(false);
        return;
      }
    } catch { /* fall through to Claude */ }

    // Claude fallback
    const systemPrompt = `You are an Instacart recommendation engine simulating a trained SVD collaborative filtering model.
Dataset: 5000 orders, 898 products, 10 categories: ${CATEGORIES.join(", ")}.
Model metrics: RMSE=0.74, MAE=0.64.
Respond ONLY with a valid JSON array of exactly 8 recommendation objects. No explanation, no markdown, no code fences.
Each object: product_id (P100-P999), product_name, category (one of the 10), price (5-80), avg_rating (2.5-5.0), predicted_rating (3.0-5.0).`;

    const userMsg = `New user (ID: ${userId}) — no purchase history yet. Recommend 8 popular items across different categories. Return JSON array only.`;

    try {
      const text = await callClaude(systemPrompt, userMsg);
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setCfRecs(Array.isArray(parsed) ? parsed : parsed.recommendations || []);
      setCfMethod("Claude AI (new user)");
    } catch {
      setCfRecs(POPULAR_PRODUCTS.slice(0, 8).map(p => ({ ...p, predicted_rating: +(3.5 + Math.random() * 1.2).toFixed(2) })));
      setCfMethod("Popularity Baseline");
    }
    setCfLoading(false);
  }, []);

  // ── Similar Products ─────────────────────────────────────────────────────────
  const getSimilarProducts = async (product) => {
    setSimilarRecs({ loading: true, source: product, items: [], method: "" });
    try {
      const data = await apiPost("/api/recommend/similar", { product_id: product.product_id, top_n: 8 });
      if (data.recommendations) {
        setSimilarRecs({ loading: false, source: product, items: data.recommendations, method: data.method });
        return;
      }
    } catch { /* fall through */ }

    // Claude fallback
    const systemPrompt = `You are a content-based product recommender using TF-IDF cosine similarity.
Respond ONLY with a valid JSON array of 6 similar product objects. No markdown, no code fences.
Each: product_id (P100-P999), product_name, category (one of: ${CATEGORIES.join(",")}), price (5-80), avg_rating (2.5-5.0), similarity_score (0.60-0.98).`;
    const userMsg = `Find 6 products similar to: "${product.product_name}" in category "${product.category}". Return JSON array only.`;
    try {
      const text = await callClaude(systemPrompt, userMsg);
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setSimilarRecs({ loading: false, source: product, items: Array.isArray(parsed) ? parsed : [], method: "Claude AI (TF-IDF fallback)" });
    } catch {
      setSimilarRecs({ loading: false, source: product, items: POPULAR_PRODUCTS.slice(0, 6), method: "Popularity fallback" });
    }
  };

  // ── Chat ─────────────────────────────────────────────────────────────────────
  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const msg = chatInput.trim();
    setChatMessages(m => [...m, { role: "user", text: msg }]);
    setChatInput(""); setChatLoading(true);
    const systemPrompt = `You are an expert Instacart data scientist assistant helping a user understand their recommendation system.
Dataset: 5000 orders, 3834 users, 898 products, 10 categories.
Models: SVD collaborative filtering (RMSE=0.74, MAE=0.64), content-based TF-IDF cosine similarity.
Categories: ${CATEGORIES.join(", ")}.
Tech: Python, scikit-surprise, scikit-learn, Flask, React, MongoDB.
Answer clearly in 2-4 sentences. Use markdown sparingly. If asked for code, keep snippets short.`;
    try {
      const reply = await callClaude(systemPrompt, msg);
      setChatMessages(m => [...m, { role: "assistant", text: reply }]);
    } catch {
      setChatMessages(m => [...m, { role: "assistant", text: "Sorry, couldn't process that right now." }]);
    }
    setChatLoading(false);
  };

  // ── Chart data ───────────────────────────────────────────────────────────────
  const catChartData = Object.entries(CAT_DIST).map(([name, value]) => ({ name, value, color: CAT_COLORS[name] }))
    .sort((a, b) => b.value - a.value);
  const hourlyData = Object.entries(HOURLY).map(([h, v]) => ({ hour: `${h}h`, orders: v }));
  const filteredProducts = selectedCategory === "All"
    ? POPULAR_PRODUCTS
    : POPULAR_PRODUCTS.filter(p => p.category === selectedCategory);

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "recommend", label: "For You",   icon: "✨" },
    { id: "similar",   label: "Explore",   icon: "🔍" },
    { id: "chat",      label: "Ask AI",    icon: "💬" },
  ];

  if (!user) return <AuthScreen onAuth={handleAuth} />;

  // ── Shared styles ──────────────────────────────────────────────────────────
  const card = {
    background: "#060f1c", border: "1px solid #112240",
    borderRadius: 16, padding: 22,
  };

  const isNewUser = user.user_id >= 10001;

  return (
    <div style={{
      minHeight: "100vh", background: "#020c1b", color: "#e2e8f0",
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      {/* ── HEADER ── */}
      <div style={{
        background: "#030e1a",
        borderBottom: "1px solid #0d2035",
        padding: "0 28px",
        position: "sticky", top: 0, zIndex: 100,
        backdropFilter: "blur(12px)",
      }}>
        <div style={{
          maxWidth: 1160, margin: "0 auto",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 58,
        }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>🛒</span>
            <span style={{
              fontWeight: 800, fontSize: 17, letterSpacing: "-0.03em",
              fontFamily: "'DM Serif Display', Georgia, serif",
              background: "linear-gradient(90deg,#e2e8f0,#64748b)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>Instacart Recs</span>
          </div>

          {/* Nav tabs */}
          <div style={{ display: "flex", gap: 2, height: "100%" }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
                height: "100%", padding: "0 18px", border: "none",
                background: "transparent", cursor: "pointer",
                fontFamily: "inherit", fontWeight: 600, fontSize: 13,
                color: activeTab === t.id ? "#38bdf8" : "#334155",
                borderBottom: `2px solid ${activeTab === t.id ? "#38bdf8" : "transparent"}`,
                transition: "all 0.15s",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                <span>{t.icon}</span><span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* User + logout */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              background: "#0a1f3a", border: "1px solid #1a3050",
              borderRadius: 20, padding: "5px 14px",
              display: "flex", alignItems: "center", gap: 8,
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%",
                background: "linear-gradient(135deg,#0ea5e9,#6366f1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 800, color: "#fff",
              }}>{user.name[0].toUpperCase()}</div>
              <span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>{user.name.split(" ")[0]}</span>
              {isNewUser && (
                <span style={{
                  background: "#164e63", color: "#22d3ee", fontSize: 9,
                  padding: "1px 6px", borderRadius: 99, fontWeight: 700,
                }}>NEW</span>
              )}
            </div>
            <button onClick={handleLogout} style={{
              background: "transparent", border: "1px solid #1a3050",
              borderRadius: 8, padding: "5px 12px", color: "#334155",
              cursor: "pointer", fontSize: 12, fontFamily: "inherit",
              transition: "all 0.15s",
            }}
              onMouseEnter={e => { e.target.style.borderColor="#7f1d1d"; e.target.style.color="#fca5a5"; }}
              onMouseLeave={e => { e.target.style.borderColor="#1a3050"; e.target.style.color="#334155"; }}
            >Sign out</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "28px 28px" }}>

        {/* ── DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <div style={{ animation: "fadeUp 0.3s ease" }}>
            {/* Welcome */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ margin: "0 0 4px", fontSize: 24, fontWeight: 800, fontFamily: "'DM Serif Display', Georgia, serif", letterSpacing: "-0.02em" }}>
                Good to see you, {user.name.split(" ")[0]} 👋
              </h2>
              <p style={{ margin: 0, color: "#334155", fontSize: 13 }}>Here's an overview of the recommendation dataset</p>
            </div>

            {/* KPIs */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 14, marginBottom: 28 }}>
              {[
                ["5,000","Total Orders","📦","#38bdf8"],
                ["898","Products","🏷️","#4ade80"],
                ["3,834","Dataset Users","👥","#818cf8"],
                ["10","Categories","🗂️","#fb923c"],
                ["0.74","RMSE","🎯","#f472b6"],
                ["51.4%","Reorder Rate","🔄","#22d3ee"],
              ].map(([val, label, icon, color]) => (
                <div key={label} style={{
                  ...card,
                  padding: "18px 20px",
                  borderColor: color + "20",
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{
                    position: "absolute", right: -8, top: -8,
                    fontSize: 48, opacity: 0.06,
                  }}>{icon}</div>
                  <div style={{ fontSize: 11, color: "#1e3a5f", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>{label}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color, fontFamily: "monospace", letterSpacing: "-0.02em" }}>{val}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              {/* Category bar chart */}
              <div style={card}>
                <h3 style={{ margin: "0 0 18px", fontSize: 14, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Orders by Category
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={catChartData} margin={{ left: -24, bottom: 10 }}>
                    <XAxis dataKey="name" tick={{ fill: "#334155", fontSize: 9 }} angle={-35} textAnchor="end" height={52} interval={0} />
                    <YAxis tick={{ fill: "#334155", fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: "#060f1c", border: "1px solid #112240", borderRadius: 8, color: "#e2e8f0", fontSize: 12 }} cursor={{ fill: "#0a1f3a" }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {catChartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Hourly line chart */}
              <div style={card}>
                <h3 style={{ margin: "0 0 18px", fontSize: 14, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Purchase Activity by Hour
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={hourlyData} margin={{ left: -24 }}>
                    <CartesianGrid stroke="#0a1f3a" strokeDasharray="3 3" />
                    <XAxis dataKey="hour" tick={{ fill: "#334155", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#334155", fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: "#060f1c", border: "1px solid #112240", borderRadius: 8, color: "#e2e8f0", fontSize: 12 }} />
                    <Line type="monotone" dataKey="orders" stroke="#38bdf8" strokeWidth={2} dot={false} activeDot={{ r: 5, fill: "#38bdf8" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20 }}>
              {/* Pie */}
              <div style={card}>
                <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Category Share
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={catChartData} dataKey="value" cx="50%" cy="50%" outerRadius={75} paddingAngle={2} innerRadius={30}>
                      {catChartData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#060f1c", border: "1px solid #112240", borderRadius: 8, color: "#e2e8f0", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 10, color: "#334155" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Top products */}
              <div style={card}>
                <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Top Products
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {POPULAR_PRODUCTS.slice(0, 7).map((p, i) => (
                    <div key={p.product_id} style={{
                      display: "flex", alignItems: "center", gap: 14,
                      padding: "8px 12px", background: "#0a1628", borderRadius: 10,
                    }}>
                      <span style={{ color: "#1e3a5f", fontWeight: 900, fontSize: 11, width: 20, fontFamily: "monospace" }}>#{i + 1}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#cbd5e1", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.product_name}</div>
                        <div style={{ fontSize: 10, color: "#1e3a5f", marginTop: 1 }}>{p.category}</div>
                      </div>
                      <Stars rating={p.avg_rating} />
                      <span style={{ color: "#4ade80", fontSize: 12, fontWeight: 700, fontFamily: "monospace" }}>₹{p.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── FOR YOU (RECOMMENDATIONS) ── */}
        {activeTab === "recommend" && (
          <div style={{ animation: "fadeUp 0.3s ease" }}>
            <div style={{ ...card, marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 800, fontFamily: "'DM Serif Display', Georgia, serif" }}>
                    Your Recommendations
                  </h3>
                  <p style={{ margin: 0, color: "#1e3a5f", fontSize: 13 }}>
                    {isNewUser
                      ? "You're new — showing trending picks. The more you shop, the better your recommendations get."
                      : `Personalised using SVD collaborative filtering · User #${user.user_id}`}
                  </p>
                </div>
                <button onClick={() => getRecommendations(user.user_id, user.token)} disabled={cfLoading} style={{
                  background: cfLoading ? "#0a1628" : "linear-gradient(135deg,#0ea5e9,#6366f1)",
                  border: "none", borderRadius: 10, padding: "9px 20px",
                  color: cfLoading ? "#1e3a5f" : "#fff", fontWeight: 700,
                  cursor: cfLoading ? "not-allowed" : "pointer", fontSize: 13,
                  fontFamily: "inherit", display: "flex", alignItems: "center", gap: 8,
                  transition: "all 0.2s",
                }}>
                  {cfLoading ? <><Spinner size={14} color="#334155" /> Refreshing…</> : "↻ Refresh"}
                </button>
              </div>
            </div>

            {cfLoading ? (
              <div style={{ textAlign: "center", padding: "64px 0" }}>
                <Spinner size={36} />
                <div style={{ color: "#1e3a5f", fontWeight: 600, marginTop: 16 }}>Computing recommendations…</div>
                <div style={{ color: "#0f2040", fontSize: 12, marginTop: 6 }}>Scoring 898 products via SVD</div>
              </div>
            ) : cfRecs.length > 0 ? (
              <div>
                {cfMethod && (
                  <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{
                      background: "#0a1f3a", border: "1px solid #1a3050",
                      borderRadius: 20, padding: "3px 12px", fontSize: 11,
                      color: "#38bdf8", fontWeight: 600,
                    }}>⚡ {cfMethod}</span>
                  </div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14 }}>
                  {cfRecs.map((p, i) => (
                    <ProductCard
                      key={i} product={p}
                      highlight={i === 0 ? "Top Pick" : i < 3 ? "Recommended" : null}
                      onSimilar={(prod) => { setActiveTab("similar"); getSimilarProducts(prod); }}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "48px 0", color: "#1e3a5f" }}>
                No recommendations loaded yet.
              </div>
            )}
          </div>
        )}

        {/* ── EXPLORE (SIMILAR) ── */}
        {activeTab === "similar" && (
          <div style={{ animation: "fadeUp 0.3s ease" }}>
            {!similarRecs ? (
              <>
                <div style={{ ...card, marginBottom: 24 }}>
                  <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 800, fontFamily: "'DM Serif Display', Georgia, serif" }}>
                    Explore Similar Products
                  </h3>
                  <p style={{ margin: "0 0 16px", color: "#1e3a5f", fontSize: 13 }}>
                    Click any product to find similar items using TF-IDF cosine similarity
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["All", ...CATEGORIES].map(c => (
                      <button key={c} onClick={() => setSelectedCategory(c)} style={{
                        background: selectedCategory === c ? CAT_COLORS[c] + "25" || "#1e4060" : "#060f1c",
                        border: `1px solid ${selectedCategory === c ? CAT_COLORS[c] || "#38bdf8" : "#112240"}`,
                        borderRadius: 20, padding: "5px 14px", color: selectedCategory === c ? CAT_COLORS[c] || "#38bdf8" : "#334155",
                        cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit",
                        transition: "all 0.15s",
                      }}>{c === "All" ? "All" : `${CAT_ICONS[c]} ${c}`}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 14 }}>
                  {filteredProducts.map((p, i) => (
                    <ProductCard key={i} product={p} onSimilar={getSimilarProducts} />
                  ))}
                </div>
              </>
            ) : (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
                  <button onClick={() => setSimilarRecs(null)} style={{
                    background: "#060f1c", border: "1px solid #112240",
                    borderRadius: 8, padding: "7px 14px", color: "#64748b",
                    cursor: "pointer", fontSize: 13, fontFamily: "inherit",
                  }}>← Back</button>
                  <div>
                    <h3 style={{ margin: "0 0 2px", fontSize: 16, fontWeight: 700 }}>
                      Similar to <span style={{ color: "#38bdf8" }}>{similarRecs.source.product_name}</span>
                    </h3>
                    {similarRecs.method && (
                      <span style={{ fontSize: 11, color: "#334155" }}>{similarRecs.method}</span>
                    )}
                  </div>
                </div>

                {similarRecs.loading ? (
                  <div style={{ textAlign: "center", padding: "48px 0" }}>
                    <Spinner size={32} color="#4ade80" />
                    <div style={{ color: "#1e3a5f", marginTop: 12 }}>Computing cosine similarity…</div>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14 }}>
                    {similarRecs.items.map((p, i) => (
                      <ProductCard key={i} product={p} onSimilar={getSimilarProducts} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── ASK AI (CHAT) ── */}
        {activeTab === "chat" && (
          <div style={{ animation: "fadeUp 0.3s ease" }}>
            <div style={{ ...card }}>
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 800, fontFamily: "'DM Serif Display', Georgia, serif" }}>
                  Ask the Data Scientist
                </h3>
                <p style={{ margin: 0, color: "#1e3a5f", fontSize: 13 }}>
                  Ask anything about the model, dataset, or how recommendations work
                </p>
              </div>

              {/* Quick prompts */}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
                {[
                  "How does SVD work?",
                  "What does RMSE 0.74 mean?",
                  "How is TF-IDF used here?",
                  "How improve cold-start?",
                  "What's a hybrid model?",
                ].map(q => (
                  <button key={q} onClick={() => setChatInput(q)} style={{
                    background: "#0a1628", border: "1px solid #112240",
                    borderRadius: 20, padding: "5px 14px", color: "#334155",
                    cursor: "pointer", fontSize: 12, fontFamily: "inherit",
                    transition: "all 0.15s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor="#1e4060"; e.currentTarget.style.color="#38bdf8"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor="#112240"; e.currentTarget.style.color="#334155"; }}
                  >{q}</button>
                ))}
              </div>

              {/* Messages */}
              <div style={{
                minHeight: 300, maxHeight: 420, overflowY: "auto",
                background: "#020c1b", borderRadius: 12, border: "1px solid #0d2035",
                padding: 16, marginBottom: 14,
                display: "flex", flexDirection: "column", gap: 12,
              }}>
                {chatMessages.length === 0 && (
                  <div style={{ color: "#0f2040", fontSize: 13, textAlign: "center", marginTop: 80 }}>
                    Ask anything about the recommendation system…
                  </div>
                )}
                {chatMessages.map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                    <div style={{
                      maxWidth: "78%", padding: "10px 14px", borderRadius: 12, fontSize: 13, lineHeight: 1.65,
                      background: m.role === "user" ? "linear-gradient(135deg,#0ea5e9,#6366f1)" : "#060f1c",
                      color: m.role === "user" ? "#fff" : "#cbd5e1",
                      border: m.role === "assistant" ? "1px solid #112240" : "none",
                      borderBottomRightRadius: m.role === "user" ? 2 : 12,
                      borderBottomLeftRadius: m.role === "assistant" ? 2 : 12,
                    }}>{m.text}</div>
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ display: "flex", justifyContent: "flex-start" }}>
                    <div style={{ background: "#060f1c", border: "1px solid #112240", borderRadius: 12, padding: "10px 14px", display: "flex", gap: 8, alignItems: "center" }}>
                      <Spinner size={14} />
                      <span style={{ color: "#334155", fontSize: 13 }}>Thinking…</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input row */}
              <div style={{ display: "flex", gap: 10 }}>
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendChat()}
                  placeholder="Ask about the model, metrics, code…"
                  style={{
                    flex: 1, background: "#020c1b", border: "1px solid #0d2035",
                    borderRadius: 10, padding: "11px 14px", color: "#e2e8f0",
                    fontSize: 14, outline: "none", fontFamily: "inherit",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={e => e.target.style.borderColor = "#1e4060"}
                  onBlur={e => e.target.style.borderColor = "#0d2035"}
                />
                <button onClick={sendChat} disabled={chatLoading || !chatInput.trim()} style={{
                  background: chatLoading || !chatInput.trim() ? "#060f1c" : "linear-gradient(135deg,#0ea5e9,#6366f1)",
                  border: "1px solid #112240", borderRadius: 10, padding: "11px 22px",
                  color: chatLoading || !chatInput.trim() ? "#1e3a5f" : "#fff",
                  fontWeight: 700, cursor: chatLoading || !chatInput.trim() ? "not-allowed" : "pointer",
                  fontSize: 14, fontFamily: "inherit", transition: "all 0.2s",
                }}>Send</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Serif+Display&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #020c1b; }
        ::-webkit-scrollbar-thumb { background: #0d2035; border-radius: 99px; }
        ::placeholder { color: #1e3a5f !important; }
      `}</style>
    </div>
  );
}