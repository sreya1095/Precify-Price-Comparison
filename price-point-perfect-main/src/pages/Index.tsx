import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp, Shield, Zap, Sparkles } from "lucide-react";
import heroBanner from "@/assets/hero-banner.jpg";
import ProductCard from "@/components/ProductCard";
import { getRecommendationScore } from "@/lib/priceEngine";
import { useProducts } from "@/contexts/ProductsContext";

const categoryCards = [
  { label: "Men", to: "/category/men", gradient: "from-slate-800 to-slate-600", emoji: "👔" },
  { label: "Women", to: "/category/women", gradient: "from-rose-600 to-pink-400", emoji: "👗" },
  { label: "Kids", to: "/category/kids", gradient: "from-amber-500 to-yellow-300", emoji: "🧸" },
];

const features = [
  { icon: TrendingUp, title: "Best Prices", desc: "Compare across Amazon, Flipkart & Ajio" },
  { icon: Shield, title: "Trusted Platforms", desc: "Only verified sellers and platforms" },
  { icon: Zap, title: "Real-Time Data", desc: "Dynamic pricing updated every visit" },
];

export default function Index() {
  const { products } = useProducts();
  const trending = products.filter((p) => p.rating >= 4.4).slice(0, 4);
  const recommended = [...products]
    .sort((a, b) => getRecommendationScore(b) - getRecommendationScore(a))
    .slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[480px] overflow-hidden">
        <img src={heroBanner} alt="Fashion hero" className="w-full h-full object-cover" width={1920} height={800} loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/40 to-transparent" />
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <div className="max-w-lg animate-fade-in">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/20 backdrop-blur-sm rounded-full text-primary-foreground text-xs font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5" /> Smart Price Comparison
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-4 leading-tight">
                Find the<br /><span className="text-primary">Best Deals</span>
              </h1>
              <p className="text-primary-foreground/80 text-lg mb-8">
                Compare prices across Amazon, Flipkart & Ajio — save money on every purchase.
              </p>
              <Link
                to="/category/all"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-semibold text-base hover:scale-105 transition-transform"
              >
                Explore Products <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-foreground mb-8">Shop by Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {categoryCards.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${c.gradient} p-8 h-40 flex items-end transition-all duration-300 hover:scale-[1.03] hover:shadow-xl`}
            >
              <span className="absolute top-4 right-4 text-5xl opacity-30">{c.emoji}</span>
              <div>
                <h3 className="text-2xl font-bold text-primary-foreground">{c.label}</h3>
                <p className="text-primary-foreground/70 text-sm mt-1 flex items-center gap-1">
                  View Collection <ArrowRight className="w-3.5 h-3.5" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-secondary py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/10">
                  <f.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">🔥 Trending Now</h2>
            <p className="text-sm text-muted-foreground mt-1">Most popular products this week</p>
          </div>
          <Link to="/category/all" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {trending.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Recommended */}
      <section className="container mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">✨ Best Value Picks</h2>
            <p className="text-sm text-muted-foreground mt-1">Highest rated at the lowest prices</p>
          </div>
          <Link to="/category/all" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
