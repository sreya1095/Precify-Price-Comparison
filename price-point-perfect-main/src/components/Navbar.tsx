import { Link, useNavigate } from "react-router-dom";
import { Search, Heart, Sun, Moon, Menu, X, LogOut, User, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useState, useMemo, useRef, useEffect } from "react";
import { useProducts } from "@/contexts/ProductsContext";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const { wishlist } = useWishlist();
  const { products } = useProducts();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Auto-suggestions
  const suggestions = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    return products
      .filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [products, searchQuery]);

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/category/all?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setShowSuggestions(false);
    }
  };

  const navLinks = [
    { label: "Men", to: "/category/men" },
    { label: "Women", to: "/category/women" },
    { label: "Kids", to: "/category/kids" },
  ];

  return (
    <nav className="navbar-glass sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-tight font-[Space_Grotesk]">
              <span className="text-primary">PRE</span>
              <span className="text-foreground">CIFY</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="text-sm font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Search with auto-suggestions */}
          <div ref={searchRef} className="hidden md:block relative">
            <form onSubmit={handleSearch} className="flex items-center bg-secondary rounded-lg px-3 py-2 w-72">
              <Search className="w-4 h-4 text-muted-foreground mr-2" />
              <input
                type="text"
                placeholder="Search products..."
                className="bg-transparent text-sm text-foreground outline-none w-full placeholder:text-muted-foreground"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                onFocus={() => setShowSuggestions(true)}
              />
            </form>
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50 animate-fade-in">
                {suggestions.map((p) => (
                  <Link
                    key={p.id}
                    to={`/compare/${p.id}`}
                    onClick={() => { setSearchQuery(""); setShowSuggestions(false); }}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-secondary transition-colors"
                  >
                    <img src={p.image} alt={p.name} className="w-8 h-8 rounded object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground truncate">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">{p.brand} • ₹{Math.min(...p.prices.map((pr) => pr.price)).toLocaleString()}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              {isDark ? <Sun className="w-5 h-5 text-foreground" /> : <Moon className="w-5 h-5 text-foreground" />}
            </button>
            <Link to="/wishlist" className="p-2 rounded-lg hover:bg-secondary transition-colors relative">
              <Heart className="w-5 h-5 text-foreground" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link to="/dashboard" className="hidden md:flex p-2 rounded-lg hover:bg-secondary transition-colors" title="Dashboard">
                  <LayoutDashboard className="w-5 h-5 text-foreground" />
                </Link>
                <span className="hidden md:inline text-sm font-medium text-foreground">
                  {user?.name}
                </span>
                <button onClick={logout} className="p-2 rounded-lg hover:bg-secondary transition-colors">
                  <LogOut className="w-5 h-5 text-foreground" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden md:flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                <User className="w-4 h-4" />
                Login
              </Link>
            )}
            <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 animate-fade-in">
            <form onSubmit={handleSearch} className="flex items-center bg-secondary rounded-lg px-3 py-2 mb-3">
              <Search className="w-4 h-4 text-muted-foreground mr-2" />
              <input
                type="text"
                placeholder="Search products..."
                className="bg-transparent text-sm text-foreground outline-none w-full placeholder:text-muted-foreground"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors"
              >
                {l.label}
              </Link>
            ))}
            {isAuthenticated && (
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block py-2.5 text-sm font-semibold text-foreground">
                Dashboard
              </Link>
            )}
            {!isAuthenticated && (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="block py-2.5 text-sm font-semibold text-primary">
                Login / Signup
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
