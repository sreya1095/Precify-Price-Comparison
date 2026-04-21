import { Link } from "react-router-dom";
import { Heart, Clock, TrendingDown, LayoutDashboard, ShoppingBag } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import ProductCard from "@/components/ProductCard";
import { detectPriceDrop } from "@/lib/priceEngine";
import { useProducts } from "@/contexts/ProductsContext";

export default function DashboardPage() {
  const { isAuthenticated, user } = useAuth();
  const { wishlist } = useWishlist();
  const { products } = useProducts();

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <LayoutDashboard className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Login to access Dashboard</h1>
        <p className="text-muted-foreground mb-6">Track your wishlist, recent views, and price drops.</p>
        <Link to="/login" className="inline-flex px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity">
          Login
        </Link>
      </div>
    );
  }

  const wishlistItems = products.filter((p) => wishlist.includes(p.id));

  // Recently viewed from localStorage
  let recentIds: string[] = [];
  try { recentIds = JSON.parse(localStorage.getItem("precify_recently_viewed") || "[]"); } catch {}
  const recentItems = recentIds.map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 8);

  // Price drops
  const priceDrops = products
    .map((p) => ({ product: p, drop: detectPriceDrop(p) }))
    .filter((x) => x.drop !== null)
    .slice(0, 4);

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Welcome back, {user?.name} 👋
        </h1>
        <p className="text-muted-foreground mt-1">Your personalized dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        {[
          { icon: Heart, label: "Wishlist Items", value: wishlist.length, color: "text-primary" },
          { icon: Clock, label: "Recently Viewed", value: recentIds.length, color: "text-accent" },
          { icon: TrendingDown, label: "Price Alerts", value: priceDrops.length, color: "text-badge-new" },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-2xl p-5 border border-border" style={{ boxShadow: "var(--shadow-card)" }}>
            <s.icon className={`w-6 h-6 ${s.color} mb-2`} />
            <p className="text-2xl font-bold text-card-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Price Drop Alerts */}
      {priceDrops.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-badge-new" /> Price Drop Alerts 🔥
          </h2>
          <div className="space-y-3">
            {priceDrops.map(({ product, drop }) => (
              <Link
                key={product.id}
                to={`/compare/${product.id}`}
                className="flex items-center gap-4 bg-badge-new/5 border border-badge-new/20 rounded-xl p-4 hover:bg-badge-new/10 transition-colors"
              >
                <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="font-semibold text-card-foreground text-sm">{product.name}</p>
                  <p className="text-xs text-muted-foreground">{product.brand}</p>
                </div>
                <span className="text-sm font-bold text-badge-new">
                  ↓ ₹{drop!.drop.toLocaleString()} on {drop!.platform}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Wishlist */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" /> My Wishlist
          </h2>
          <Link to="/wishlist" className="text-sm text-primary font-semibold hover:underline">View All</Link>
        </div>
        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {wishlistItems.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-card rounded-2xl border border-border">
            <ShoppingBag className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No items in wishlist yet</p>
          </div>
        )}
      </section>

      {/* Recently Viewed */}
      {recentItems.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-accent" /> Recently Viewed
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recentItems.slice(0, 4).map((p) => (
              <ProductCard key={p!.id} product={p!} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
