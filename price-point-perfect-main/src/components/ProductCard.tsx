import { Star, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import type { Product } from "@/data/products";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const FALLBACK_IMG = "https://via.placeholder.com/400x500?text=Product";

export default function ProductCard({ product }: { product: Product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const wishlisted = isInWishlist(product.id);
  const lowestPrice = Math.min(...product.prices.map((p) => p.price));
  const [imgError, setImgError] = useState(false);
  const [heartBounce, setHeartBounce] = useState(false);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please login to use wishlist");
      return;
    }
    setHeartBounce(true);
    setTimeout(() => setHeartBounce(false), 400);
    toggleWishlist(product.id);
    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <div className="product-card group animate-fade-in">
      <div className="product-card-image relative aspect-[4/5]">
        <img
          src={imgError ? FALLBACK_IMG : product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => setImgError(true)}
        />
        {product.badge && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 text-[11px] font-bold uppercase rounded-lg text-primary-foreground ${
              product.badge === "sale" ? "bg-badge-sale" : "bg-badge-new"
            }`}
          >
            {product.badge}
          </span>
        )}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full bg-card/80 backdrop-blur-sm transition-all duration-200 hover:scale-110 ${
            wishlisted ? "text-primary" : "text-muted-foreground"
          } ${heartBounce ? "scale-125" : ""}`}
        >
          <Heart className="w-4 h-4 transition-transform" fill={wishlisted ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          {product.brand}
        </p>
        <h3 className="text-sm font-medium text-card-foreground line-clamp-1 mb-2">
          {product.name}
        </h3>
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center gap-0.5 bg-badge-new/10 text-badge-new px-1.5 py-0.5 rounded text-xs font-semibold">
            <Star className="w-3 h-3" fill="currentColor" />
            {product.rating}
          </div>
          <span className="text-[11px] text-muted-foreground">({product.reviewCount})</span>
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-lg font-bold text-card-foreground">₹{lowestPrice.toLocaleString()}</span>
          {lowestPrice < product.price && (
            <span className="text-xs text-muted-foreground line-through">₹{product.price.toLocaleString()}</span>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            to={`/compare/${product.id}`}
            className="btn-compare flex-1 text-center text-xs"
          >
            Compare Prices
          </Link>
          <button onClick={handleWishlist} className={`btn-wishlist text-xs ${wishlisted ? "active" : ""}`}>
            <Heart className="w-3.5 h-3.5" fill={wishlisted ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </div>
  );
}
