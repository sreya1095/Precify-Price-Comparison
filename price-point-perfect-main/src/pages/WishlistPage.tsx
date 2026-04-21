import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Loader2 } from "lucide-react";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/contexts/ProductsContext";

export default function WishlistPage() {
  const { wishlist, loading: wishlistLoading } = useWishlist();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { products } = useProducts();

  // Show loading spinner while checking auth
  if (authLoading || wishlistLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading your wishlist...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Heart className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Login to view your Wishlist</h1>
        <p className="text-muted-foreground mb-6">Save your favorite items and compare prices anytime.</p>
        <Link to="/login" className="inline-flex px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity">
          Login
        </Link>
      </div>
    );
  }

  const items = products?.filter((p) => wishlist?.includes(p.id)) || [];

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">My Wishlist</h1>
      <p className="text-sm text-muted-foreground mb-8">{items.length} items saved</p>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 animate-fade-in">
          <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Your wishlist is empty</h2>
          <p className="text-muted-foreground mb-6">Start exploring products and save your favorites!</p>
          <Link to="/category/all" className="inline-flex px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity">
            Browse Products
          </Link>
        </div>
      )}
    </div>
  );
}