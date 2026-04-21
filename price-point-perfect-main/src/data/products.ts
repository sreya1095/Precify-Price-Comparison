export interface Product {
  id: string;
  name: string;
  brand: string;
  category: "men" | "women" | "kids";
  subcategory: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  prices: { platform: string; price: number; url: string }[];
  badge?: "sale" | "new";
}

export const categories = {
  men: ["Shirts", "T-Shirts", "Jeans", "Watches", "Shoes"],
  women: ["Kurtis", "Sarees", "Dresses", "Tops", "Handbags"],
  kids: ["T-Shirts", "Dresses", "Shoes", "Toys"],
};

// Products are now fetched from the backend (FastAPI → Supabase).
// Keep this file for shared types + static category lists used by the UI.
