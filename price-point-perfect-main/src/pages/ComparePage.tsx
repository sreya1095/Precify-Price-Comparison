import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Star, ExternalLink, TrendingDown, TrendingUp } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { getRecommendationTag, tagLabels, detectPriceDrop } from "@/lib/priceEngine";
import PriceHistoryChart from "@/components/PriceHistoryChart";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/contexts/ProductsContext";

const FALLBACK_IMG = "https://via.placeholder.com/400x500?text=Product";

const platformEmoji: Record<string, string> = {
  Amazon: "🛒",
  Flipkart: "🏪",
  Ajio: "🛍️",
};

const platformColors: Record<string, string> = {
  Amazon: "#FF9900",
  Flipkart: "#2874F0",
  Ajio: "#E91E63",
};

export default function ComparePage() {
  const { id } = useParams<{ id: string }>();
  const { products, getById } = useProducts();
  const product = getById(id || "");
  const [imgError, setImgError] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [comparisonPrices, setComparisonPrices] = useState<{ platform: string; price: number; url: string }[]>([]);

  // Track recently viewed
  useEffect(() => {
    if (!id) return;
    try {
      const key = "precify_recently_viewed";
      const prev: string[] = JSON.parse(localStorage.getItem(key) || "[]");
      const next = [id, ...prev.filter((i) => i !== id)].slice(0, 12);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }, [id]);

  // Backend-driven comparison prices (mocked server-side for now)
  useEffect(() => {
    if (!id || !product) return;
    setComparisonPrices(product.prices);
    const apiBase =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:8000";
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${apiBase}/product-comparison/${id}`);
        if (!res.ok) throw new Error("Failed to load comparison");
        const data = (await res.json()) as { platform: string; price: number; url: string }[];
        if (!cancelled) setComparisonPrices(data);
      } catch {
        if (!cancelled) setComparisonPrices(product.prices);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, product?.id]);

  // Recommendations
  const recommended = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);
  }, [products, product?.id]);

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground mb-4">Product Not Found</h1>
        <Link to="/" className="text-primary hover:underline">Go Home</Link>
      </div>
    );
  }

  const sorted = [...(comparisonPrices.length ? comparisonPrices : product.prices)].sort(
    (a, b) => a.price - b.price
  );
  const lowestPrice = sorted[0].price;
  const highestPrice = sorted[sorted.length - 1].price;
  const savings = highestPrice - lowestPrice;
  const priceDrop = detectPriceDrop(product);
  const recTag = getRecommendationTag(product);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl animate-fade-in">
      <Link to={-1 as any} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="bg-card rounded-2xl overflow-hidden" style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image */}
          <div className="aspect-square md:aspect-auto relative">
            <img
              src={imgError ? FALLBACK_IMG : product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
            {recTag && (
              <span className="absolute top-4 left-4 px-3 py-1.5 bg-card/90 backdrop-blur-sm rounded-full text-xs font-bold text-foreground">
                {tagLabels[recTag].emoji} {tagLabels[recTag].label}
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-6 md:p-8 flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{product.brand}</p>
            <h1 className="text-2xl font-bold text-card-foreground mb-3">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1 bg-badge-new/10 text-badge-new px-2 py-1 rounded-lg text-sm font-semibold">
                <Star className="w-4 h-4" fill="currentColor" />
                {product.rating}
              </div>
              <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>

            {/* Price drop alert */}
            {priceDrop && (
              <div className="flex items-center gap-2 px-4 py-3 bg-accent/10 rounded-xl mb-3 animate-fade-in">
                <TrendingDown className="w-5 h-5 text-accent" />
                <span className="text-sm font-bold text-accent">
                  Price dropped ₹{priceDrop.drop.toLocaleString()} on {priceDrop.platform}! 🔥
                </span>
              </div>
            )}

            {savings > 0 && (
              <div className="flex items-center gap-2 px-4 py-3 bg-badge-new/10 rounded-xl mb-5 animate-fade-in">
                <TrendingUp className="w-5 h-5 text-badge-new" />
                <span className="text-sm font-bold text-badge-new">
                  You save up to ₹{savings.toLocaleString()}!
                </span>
              </div>
            )}

            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground mb-4">
              Price Comparison
            </h2>

            <div className="space-y-3 flex-1">
              {sorted.map((p, i) => (
                <div
                  key={p.platform}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 hover:scale-[1.01] ${
                    i === 0
                      ? "border-badge-new/40 bg-badge-new/5"
                      : "border-border"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{platformEmoji[p.platform] || "🏬"}</span>
                    <div>
                      <p className="font-semibold text-card-foreground flex items-center gap-2">
                        {p.platform}
                        <span className="w-2 h-2 rounded-full" style={{ background: platformColors[p.platform] }} />
                      </p>
                      {i === 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-badge-new bg-badge-new/10 px-2 py-0.5 rounded-full">
                          ✨ Best Deal
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className={`text-lg font-bold ${i === 0 ? "text-badge-new" : "text-card-foreground"}`}>
                        ₹{p.price.toLocaleString()}
                      </span>
                      {i > 0 && (
                        <p className="text-[10px] text-muted-foreground">
                          +₹{(p.price - lowestPrice).toLocaleString()} more
                        </p>
                      )}
                    </div>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90 transition-all duration-200 hover:scale-105"
                    >
                      View Offer <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Price History Toggle */}
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="mt-4 w-full py-2.5 border border-border rounded-xl text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
            >
              {showHistory ? "Hide" : "📈 View"} Price Trend
            </button>

            <p className="text-xs text-muted-foreground mt-4">
              * Prices updated dynamically. Last refreshed: {new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>

      {/* Price History Chart */}
      {showHistory && (
        <div className="mt-6 animate-fade-in">
          <PriceHistoryChart product={product} />
        </div>
      )}

      {/* Recommended Products */}
      {recommended.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-foreground mb-4">✨ Recommended for You</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
