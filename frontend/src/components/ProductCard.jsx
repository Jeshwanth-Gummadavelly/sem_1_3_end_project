import { ArrowUpRight, PackageCheck, PackageX, Star } from "lucide-react";

const PRODUCT_IMAGES = {
  "NOVA-G15": "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80",
  "ZEN-AIR": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
  "PIXELUX-9": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
  "MOTO-EDGE": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  "SONIC-Q7": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80",
  "BASS-POD": "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80",
  "FRAME-X2": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
  "VLOG-CAM": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80",
  "FIT-ORB": "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80",
  "TAB-STUDIO": "https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=900&q=80"
};

export default function ProductCard({ product, onOpen }) {
  const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const image = product.imageUrl || PRODUCT_IMAGES[product.sku] || PRODUCT_IMAGES["NOVA-G15"];

  return (
    <article className="product-card">
      <div className="product-image">
        <img src={image} alt={product.name} loading="lazy" />
        <div className="image-badge">{product.category?.name || "Catalog"}</div>
      </div>

      <div className="product-topline">
        <span>{product.brand}</span>
        <span className={product.inStock ? "stock good" : "stock muted"}>
          {product.inStock ? <PackageCheck size={15} /> : <PackageX size={15} />}
          {product.inStock ? "In stock" : "Out of stock"}
        </span>
      </div>

      <h2>{product.name}</h2>
      <p>{product.attributes}</p>

      {product.reason && <div className="reason">{product.reason}</div>}

      <div className="card-meta">
        <span><Star size={15} fill="currentColor" /> {product.rating}</span>
        <span>{product.stockQuantity} units</span>
      </div>

      <div className="card-bottom">
        <strong>{formatter.format(product.price)}</strong>
        <button onClick={onOpen} aria-label={`Open ${product.name}`}>
          <ArrowUpRight size={19} />
        </button>
      </div>
    </article>
  );
}
