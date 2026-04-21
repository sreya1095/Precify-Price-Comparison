import { useParams, useSearchParams } from "react-router-dom";
import { useState, useMemo } from "react";
import { Filter, ChevronDown, ChevronUp, Search, X, Star } from "lucide-react";
import { categories } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import { Slider } from "@/components/ui/slider";
import { useProducts } from "@/contexts/ProductsContext";

type SortOption = "price-asc" | "price-desc" | "rating";

export default function CategoryPage() {
  const { category } = useParams<{ category: string }>();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const { products } = useProducts();

  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("price-asc");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [brandOpen, setBrandOpen] = useState(true);
  const [categoryOpen, setCategoryOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [ratingOpen, setRatingOpen] = useState(true);
  const [brandSearch, setBrandSearch] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 20000]);
  const [minRating, setMinRating] = useState(0);
  const perPage = 8;

  const subcategories = category && category !== "all"
    ? categories[category as keyof typeof categories] || []
    : [];

  // Fuzzy search helper
  const fuzzyMatch = (text: string, query: string) => {
    const t = text.toLowerCase();
    const q = query.toLowerCase();
    if (t.includes(q)) return true;
    // Simple fuzzy: check if removing one char still matches
    const synonyms: Record<string, string[]> = {
      shirt: ["tshirt", "t-shirt", "tee"],
      tshirt: ["shirt", "t-shirt", "tee"],
      "t-shirt": ["shirt", "tshirt", "tee"],
      tee: ["shirt", "tshirt", "t-shirt"],
      jeans: ["denim", "pants"],
      denim: ["jeans", "pants"],
      kurti: ["kurta"],
      kurta: ["kurti"],
      dress: ["frock", "gown"],
      frock: ["dress"],
      sneakers: ["shoes", "trainers"],
      shoes: ["sneakers", "footwear"],
    };
    const syns = synonyms[q] || [];
    return syns.some((s) => t.includes(s));
  };

  const filtered = useMemo(() => {
    let items = [...products];
    if (category && category !== "all") {
      items = items.filter((p) => p.category === category);
    }
    if (selectedSubcategory) {
      items = items.filter((p) => p.subcategory === selectedSubcategory);
    }
    if (selectedBrands.length > 0) {
      items = items.filter((p) => selectedBrands.includes(p.brand));
    }
    // Price range filter
    items = items.filter((p) => {
      const lowest = Math.min(...p.prices.map((pr) => pr.price));
      return lowest >= priceRange[0] && lowest <= priceRange[1];
    });
    // Rating filter
    if (minRating > 0) {
      items = items.filter((p) => p.rating >= minRating);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (p) =>
          fuzzyMatch(p.name, q) ||
          fuzzyMatch(p.brand, q) ||
          fuzzyMatch(p.subcategory, q)
      );
    }
    if (sort === "price-asc") items.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") items.sort((a, b) => b.price - a.price);
    else items.sort((a, b) => b.rating - a.rating);
    return items;
  }, [products, category, selectedSubcategory, selectedBrands, sort, searchQuery, priceRange, minRating]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const availableBrands = useMemo(() => {
    const catProducts = category && category !== "all"
      ? products.filter((p) => p.category === category)
      : products;
    return [...new Set(catProducts.map((p) => p.brand))].sort();
  }, [products, category]);

  const filteredBrands = availableBrands.filter((b) =>
    b.toLowerCase().includes(brandSearch.toLowerCase())
  );

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
    setPage(1);
  };

  const clearFilters = () => {
    setSelectedBrands([]);
    setSelectedSubcategory("");
    setBrandSearch("");
    setPriceRange([0, 20000]);
    setMinRating(0);
    setPage(1);
  };

  const title = category === "all"
    ? searchQuery ? `Results for "${searchQuery}"` : "All Products"
    : `${(category || "").charAt(0).toUpperCase() + (category || "").slice(1)}'s Collection`;

  const hasActiveFilters = selectedBrands.length > 0 || selectedSubcategory || priceRange[0] > 0 || priceRange[1] < 20000 || minRating > 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-4 animate-fade-in">
          {selectedSubcategory && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-semibold">
              {selectedSubcategory}
              <button onClick={() => { setSelectedSubcategory(""); setPage(1); }} className="hover:bg-primary/20 rounded-full p-0.5">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {selectedBrands.map((b) => (
            <span key={b} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-semibold">
              {b}
              <button onClick={() => toggleBrand(b)} className="hover:bg-primary/20 rounded-full p-0.5">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {(priceRange[0] > 0 || priceRange[1] < 20000) && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-semibold">
              ₹{priceRange[0]} – ₹{priceRange[1]}
              <button onClick={() => { setPriceRange([0, 20000]); setPage(1); }} className="hover:bg-primary/20 rounded-full p-0.5">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {minRating > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-semibold">
              ≥ {minRating}★
              <button onClick={() => { setMinRating(0); setPage(1); }} className="hover:bg-primary/20 rounded-full p-0.5">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          <button onClick={clearFilters} className="text-xs text-muted-foreground hover:text-primary font-medium underline">
            Clear All
          </button>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} products found</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="md:hidden flex items-center gap-1.5 px-3 py-2 border border-border rounded-xl text-sm font-medium text-foreground"
          >
            <Filter className="w-4 h-4" /> Filters
            {hasActiveFilters && <span className="w-2 h-2 bg-primary rounded-full" />}
          </button>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value as SortOption); setPage(1); }}
              className="appearance-none bg-card border border-border rounded-xl px-4 py-2.5 pr-8 text-sm font-medium text-foreground cursor-pointer"
            >
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="rating">Best Rating</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className={`${filtersOpen ? "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:relative md:inset-auto md:z-auto md:bg-transparent md:backdrop-blur-none" : "hidden"} md:block`}>
          <div className={`${filtersOpen ? "absolute right-0 top-0 h-full w-72 bg-card p-4 shadow-2xl overflow-y-auto md:relative md:shadow-none md:p-0 md:w-56" : "w-56"} shrink-0`}>
            {filtersOpen && (
              <div className="flex items-center justify-between mb-4 md:hidden">
                <h2 className="text-lg font-bold text-foreground">Filters</h2>
                <button onClick={() => setFiltersOpen(false)} className="p-1.5 rounded-lg hover:bg-secondary">
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>
            )}

            {/* Category accordion */}
            {subcategories.length > 0 && (
              <div className="mb-4">
                <button
                  onClick={() => setCategoryOpen(!categoryOpen)}
                  className="flex items-center justify-between w-full text-sm font-bold uppercase tracking-wider text-foreground mb-3 py-1"
                >
                  Category
                  {categoryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${categoryOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
                  <div className="space-y-1">
                    <button
                      onClick={() => { setSelectedSubcategory(""); setPage(1); }}
                      className={`block text-sm w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        !selectedSubcategory ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      }`}
                    >
                      All
                    </button>
                    {subcategories.map((s) => (
                      <button
                        key={s}
                        onClick={() => { setSelectedSubcategory(s); setPage(1); }}
                        className={`block text-sm w-full text-left px-3 py-2 rounded-lg transition-colors ${
                          selectedSubcategory === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Brand accordion with search */}
            <div className="mb-4">
              <button
                onClick={() => setBrandOpen(!brandOpen)}
                className="flex items-center justify-between w-full text-sm font-bold uppercase tracking-wider text-foreground mb-3 py-1"
              >
                Brand
                {brandOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${brandOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}>
                <div className="relative mb-3">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search brands..."
                    value={brandSearch}
                    onChange={(e) => setBrandSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs bg-secondary rounded-lg text-foreground outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {filteredBrands.map((b) => (
                    <label
                      key={b}
                      className={`flex items-center gap-2.5 text-sm px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                        selectedBrands.includes(b) ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(b)}
                        onChange={() => toggleBrand(b)}
                        className="rounded border-border text-primary focus:ring-primary w-3.5 h-3.5"
                      />
                      {b}
                    </label>
                  ))}
                  {filteredBrands.length === 0 && (
                    <p className="text-xs text-muted-foreground px-3 py-2">No brands found</p>
                  )}
                </div>
              </div>
            </div>

            {/* Price Range Filter */}
            <div className="mb-4">
              <button
                onClick={() => setPriceOpen(!priceOpen)}
                className="flex items-center justify-between w-full text-sm font-bold uppercase tracking-wider text-foreground mb-3 py-1"
              >
                Price Range
                {priceOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${priceOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>
                <div className="px-1">
                  <Slider
                    min={0}
                    max={20000}
                    step={100}
                    value={priceRange}
                    onValueChange={(val) => { setPriceRange(val as [number, number]); setPage(1); }}
                    className="mb-3"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>₹{priceRange[0].toLocaleString()}</span>
                    <span>₹{priceRange[1].toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rating Filter */}
            <div className="mb-4">
              <button
                onClick={() => setRatingOpen(!ratingOpen)}
                className="flex items-center justify-between w-full text-sm font-bold uppercase tracking-wider text-foreground mb-3 py-1"
              >
                Rating
                {ratingOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${ratingOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}>
                <div className="space-y-1">
                  {[4, 3, 2, 0].map((r) => (
                    <button
                      key={r}
                      onClick={() => { setMinRating(r); setPage(1); }}
                      className={`flex items-center gap-2 w-full text-sm px-3 py-2 rounded-lg transition-colors ${
                        minRating === r ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      }`}
                    >
                      {r > 0 ? (
                        <>
                          <Star className="w-3.5 h-3.5" fill="currentColor" />
                          {r}+ & above
                        </>
                      ) : "All Ratings"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="w-full px-4 py-2.5 text-sm font-semibold text-primary border border-primary/30 rounded-xl hover:bg-primary/5 transition-colors"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {paginated.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {paginated.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-lg text-muted-foreground mb-2">No products found</p>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-primary font-semibold hover:underline text-sm">
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => { if (page > 1) { setPage(page - 1); window.scrollTo({ top: 0, behavior: "smooth" }); } }}
                disabled={page === 1}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-secondary text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    p === page ? "bg-primary text-primary-foreground scale-110" : "bg-secondary text-foreground hover:bg-muted"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => { if (page < totalPages) { setPage(page + 1); window.scrollTo({ top: 0, behavior: "smooth" }); } }}
                disabled={page === totalPages}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-secondary text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
