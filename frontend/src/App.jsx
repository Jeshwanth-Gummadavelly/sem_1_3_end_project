import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import {
  Boxes,
  BrainCircuit,
  Database,
  Filter,
  Gauge,
  GitBranch,
  Layers3,
  Loader2,
  PackageCheck,
  RefreshCcw,
  Search,
  ServerCog,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X
} from "lucide-react";

import { fetchCategories, fetchProductDetail, fetchProducts, semanticSearch } from "./api.js";
import ProductCard from "./components/ProductCard.jsx";
import ProductDrawer from "./components/ProductDrawer.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/SignUp.jsx";

const starterQueries = [
  "Affordable gaming laptop",
  "Best phone for photography",
  "Noise cancelling headphones for travel"
];

function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("browse");
  const [filters, setFilters] = useState({
    category: "",
    brand: "",
    min_price: "",
    max_price: "",
    in_stock: ""
  });
  const [user, setUser] = useState(null);

  const brands = useMemo(() => [...new Set(products.map((item) => item.brand))].sort(), [products]);
  const stockCount = products.filter((item) => item.inStock).length;
  const avgRating = products.length
    ? (products.reduce((sum, item) => sum + item.rating, 0) / products.length).toFixed(1)
    : "0.0";
  const topProduct = products[0];

  useEffect(() => {
    loadInitial();
    const storedUser = localStorage.getItem("catalogUser");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Error reading stored user details", e);
      }
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("catalogUser");
    setUser(null);
    window.location.reload();
  }

  async function loadInitial() {
    setLoading(true);
    setError("");
    try {
      const [productData, categoryData] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(productData);
      setCategories(categoryData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function applyFilters(nextFilters = filters) {
    setLoading(true);
    setMode("browse");
    setError("");
    try {
      const data = await fetchProducts(nextFilters);
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function runSearch(nextQuery = query) {
    if (!nextQuery.trim()) return;
    setSearching(true);
    setMode("discover");
    setError("");
    try {
      const data = await semanticSearch(nextQuery);
      setProducts(data.results);
      setQuery(data.query);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  }

  async function openProduct(product) {
    setSelected({ ...product, loading: true });
    try {
      const detail = await fetchProductDetail(product.id);
      setSelected(detail);
    } catch {
      setSelected(product);
    }
  }

  function updateFilter(key, value) {
    const next = { ...filters, [key]: value };
    setFilters(next);
    return next;
  }

  function resetFilters() {
    const next = { category: "", brand: "", min_price: "", max_price: "", in_stock: "" };
    setFilters(next);
    applyFilters(next);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand-mark" to="/">
          <span className="brand-icon"><Boxes size={22} /></span>
          <span>
            <strong>Catalog IQ</strong>
            <small>AI product intelligence</small>
          </span>
        </Link>

        <nav className="nav-stack">
          <button className={mode === "browse" ? "active" : ""} onClick={() => applyFilters()}>
            <Layers3 size={18} /> Browse Catalog
          </button>
          <button className={mode === "discover" ? "active" : ""} onClick={() => runSearch(query || starterQueries[0])}>
            <Sparkles size={18} /> AI Discovery
          </button>
        </nav>

        <div className="sidebar-card">
          <div className="mini-kicker">Architecture</div>
          <span><GitBranch size={16} /> FastAPI Gateway</span>
          <span><ServerCog size={16} /> Spring Boot + PostgreSQL</span>
          <span><Database size={16} /> Node.js + MongoDB</span>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">PS-03 API-Driven Product Catalog</p>
            <h1>AI-powered product discovery for modern digital catalogs.</h1>
            <p className="hero-copy">
              Browse structured inventory from PostgreSQL and discover products using natural-language search powered by MongoDB descriptions.
            </p>
          </div>

          <div className="top-actions">
            {user ? (
              <>
                <span className="user-profile" style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginRight: "12px", color: "var(--text-light)" }}>
                  <UserRound size={17} />
                  <strong>{user.name || user.email}</strong>
                </span>
                <button className="quiet-link" onClick={handleLogout} style={{ background: "none", border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="quiet-link" to="/login"><UserRound size={17} /> Login</Link>
                <Link className="primary-link" to="/signup"><ShieldCheck size={17} /> Create Account</Link>
              </>
            )}
          </div>
        </header>

        <section className="command-panel">
          <div className="command-copy">
            <span><BrainCircuit size={18} /> Semantic Product Search</span>
            <strong>{mode === "discover" ? "Discovery mode active" : "Ask for what you need"}</strong>
          </div>
          <div className="search-box">
            <Search size={20} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && runSearch()}
              placeholder="Try affordable gaming laptop or best phone for photography"
            />
            <button onClick={() => runSearch()} disabled={searching}>
              {searching ? <Loader2 className="spin" size={18} /> : <Sparkles size={18} />}
              {searching ? "Searching" : "Search"}
            </button>
          </div>
          <div className="query-chips">
            {starterQueries.map((item) => (
              <button key={item} onClick={() => runSearch(item)}>{item}</button>
            ))}
          </div>
        </section>

        <section className="metric-grid">
          <div><Gauge size={20} /><span>{products.length}</span><small>Visible products</small></div>
          <div><Layers3 size={20} /><span>{categories.length}</span><small>Categories</small></div>
          <div><PackageCheck size={20} /><span>{stockCount}</span><small>Ready in stock</small></div>
          <div><Sparkles size={20} /><span>{avgRating}</span><small>Average rating</small></div>
        </section>

        <section className="content-grid">
          <aside className="filters">
            <div className="panel-title">
              <Filter size={17} />
              <strong>Catalog Filters</strong>
            </div>
            <label>
              Category
              <select value={filters.category} onChange={(e) => updateFilter("category", e.target.value)}>
                <option value="">All categories</option>
                {categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
              </select>
            </label>
            <label>
              Brand
              <select value={filters.brand} onChange={(e) => updateFilter("brand", e.target.value)}>
                <option value="">All brands</option>
                {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
              </select>
            </label>
            <div className="price-fields">
              <label>
                Min price
                <input type="number" min="0" value={filters.min_price} onChange={(e) => updateFilter("min_price", e.target.value)} />
              </label>
              <label>
                Max price
                <input type="number" min="0" value={filters.max_price} onChange={(e) => updateFilter("max_price", e.target.value)} />
              </label>
            </div>
            <label>
              Stock
              <select value={filters.in_stock} onChange={(e) => updateFilter("in_stock", e.target.value)}>
                <option value="">Any stock status</option>
                <option value="true">In stock</option>
                <option value="false">Out of stock</option>
              </select>
            </label>
            <button className="apply-button" onClick={() => applyFilters()}>
              <SlidersHorizontal size={17} /> Apply Filters
            </button>
            <button className="ghost-button" onClick={resetFilters}>
              <RefreshCcw size={17} /> Reset
            </button>

            {topProduct && (
              <div className="insight-box">
                <span>Featured match</span>
                <strong>{topProduct.name}</strong>
                <small>{topProduct.brand} / {topProduct.category?.name}</small>
              </div>
            )}
          </aside>

          <section className="product-area">
            {error && <div className="error-state">{error}</div>}
            {loading ? (
              <div className="loading-state"><Loader2 className="spin" size={22} /> Loading catalog from services...</div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <X size={28} />
                <strong>No products found</strong>
                <p>Check Spring Boot is running on port 8181 and that PostgreSQL database `product_catalog` is connected.</p>
                <button onClick={loadInitial}>Try again</button>
              </div>
            ) : (
              <div className="products-grid">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} onOpen={() => openProduct(product)} />
                ))}
              </div>
            )}
          </section>
        </section>
      </main>

      {selected && <ProductDrawer product={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}
