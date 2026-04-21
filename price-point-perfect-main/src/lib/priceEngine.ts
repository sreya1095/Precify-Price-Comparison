import type { Product } from "@/data/products";

// Simulate dynamic pricing with ±2-5% variation
export function getDynamicPrices(product: Product): Product["prices"] {
  return product.prices.map((p) => {
    const variation = 1 + (Math.random() * 0.06 - 0.03); // ±3%
    return { ...p, price: Math.round(p.price * variation) };
  });
}

// Generate mock price history (last 30 days)
export function generatePriceHistory(product: Product) {
  const days = 30;
  const now = Date.now();
  const dayMs = 86400000;
  const history: { date: string; amazon: number; flipkart: number; ajio: number }[] = [];

  const basePrices = {
    amazon: product.prices.find((p) => p.platform === "Amazon")?.price || product.price,
    flipkart: product.prices.find((p) => p.platform === "Flipkart")?.price || product.price,
    ajio: product.prices.find((p) => p.platform === "Ajio")?.price || product.price,
  };

  for (let i = days; i >= 0; i--) {
    const date = new Date(now - i * dayMs);
    const label = `${date.getDate()}/${date.getMonth() + 1}`;
    // Create a smooth random walk
    const jitter = (base: number, seed: number) => {
      const wave = Math.sin((i + seed) * 0.4) * 0.03;
      const noise = (Math.sin(i * 2.7 + seed * 17) * 0.5 + 0.5) * 0.04 - 0.02;
      return Math.round(base * (1 + wave + noise));
    };
    history.push({
      date: label,
      amazon: jitter(basePrices.amazon, 1),
      flipkart: jitter(basePrices.flipkart, 2),
      ajio: jitter(basePrices.ajio, 3),
    });
  }
  return history;
}

// Smart recommendation score
export function getRecommendationScore(product: Product): number {
  const lowestPrice = Math.min(...product.prices.map((p) => p.price));
  return (product.rating * 1000) / lowestPrice;
}

export type RecommendationTag = "best-value" | "top-rated" | "budget-pick";

export function getRecommendationTag(product: Product): RecommendationTag | null {
  const score = getRecommendationScore(product);
  const lowestPrice = Math.min(...product.prices.map((p) => p.price));

  if (product.rating >= 4.6) return "top-rated";
  if (score > 5) return "best-value";
  if (lowestPrice < 800) return "budget-pick";
  return null;
}

export const tagLabels: Record<RecommendationTag, { label: string; emoji: string }> = {
  "best-value": { label: "Best Value", emoji: "🔥" },
  "top-rated": { label: "Top Rated", emoji: "⭐" },
  "budget-pick": { label: "Budget Pick", emoji: "💰" },
};

// Price drop detection (simulated)
export function detectPriceDrop(product: Product): { platform: string; drop: number } | null {
  // Simulate: ~20% chance of a price drop
  const seed = product.id.charCodeAt(0) + product.id.charCodeAt(product.id.length - 1);
  if (seed % 5 !== 0) return null;
  const platform = product.prices[Math.floor(seed % product.prices.length)].platform;
  const drop = Math.round(product.price * (0.03 + (seed % 7) * 0.01));
  return { platform, drop };
}
