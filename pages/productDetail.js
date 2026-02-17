import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function ProductDetailPage() {
  const router = useRouter();
  const { productId } = router.query;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/products/${productId}`);
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error("Product not found");
          }
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data = await res.json();
        setProduct(data.product);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  return (
    <div className="container">
      <Link href="/productSearch" className="back-link">
        ← Back to product search
      </Link>

      {loading && <p className="muted">Loading product details...</p>}
      {error && <p className="muted">{error}</p>}

      {!loading && !error && !product && (
        <p className="muted">No product selected.</p>
      )}

      {product && (
        <div>
          <h1 className="page-title">{product.name}</h1>
          <div className="detail-layout">
            <div>
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="detail-image"
                />
              )}
            </div>
            <div className="detail-card">
              <div className="badge">{product.productCategory}</div>
              <div className="detail-price">
                ${product.price.toFixed(2)}
              </div>

              <div className="detail-label">Description</div>
              <p>{product.description}</p>

              <div className="detail-label">Product ID</div>
              <p className="muted">{product.id}</p>

              <div className="detail-label">Timestamps</div>
              <p className="muted">
                Created: {new Date(product.createdAt).toLocaleString()}
                <br />
                Updated: {new Date(product.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

