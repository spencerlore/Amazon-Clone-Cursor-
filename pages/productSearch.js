import { useEffect, useState } from "react";
import Link from "next/link";

const CATEGORY_OPTIONS = [
  { label: "All categories", value: "" },
  { label: "Books", value: "Books" },
  { label: "Coffee Mugs", value: "Coffee Mug" },
  { label: "Sunglasses", value: "Sunglasses" }
];

export default function ProductSearchPage() {
  const [search, setSearch] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchProducts = async (opts = {}) => {
    const q = opts.search ?? search;
    const cat = opts.productCategory ?? productCategory;

    const params = new URLSearchParams();
    if (q && q.trim() !== "") params.set("search", q.trim());
    if (cat && cat.trim() !== "") params.set("productCategory", cat.trim());

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load all products on first render
    fetchProducts({ search: "", productCategory: "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="container">
      <h1 className="page-title">Amazon-style Product Search</h1>

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Search for products (supports regex, e.g. ^Clean)"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="select-input"
          value={productCategory}
          onChange={(e) => setProductCategory(e.target.value)}
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value || "all"} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button type="submit" className="search-button">
          Search
        </button>
      </form>

      {loading && <p className="muted">Loading products...</p>}
      {error && <p className="muted">{error}</p>}
      {!loading && !error && products.length === 0 && (
        <p className="muted">No products found. Try adjusting your search.</p>
      )}

      <div className="grid">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/productDetail?productId=${product.id}`}
          >
            <div className="card">
              {product.imageUrl && (
                <img src={product.imageUrl} alt={product.name} />
              )}
              <div>
                <div className="card-title">{product.name}</div>
                <div className="card-category">
                  <span className="badge">{product.productCategory}</span>
                </div>
                <div className="muted">
                  {(product.description || "").slice(0, 80)}
                  {product.description && product.description.length > 80
                    ? "…"
                    : ""}
                </div>
              </div>
              <div className="card-price">${product.price.toFixed(2)}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

