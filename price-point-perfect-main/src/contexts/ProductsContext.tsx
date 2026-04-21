import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/data/products";

type ProductsContextType = {
  products: Product[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getById: (id: string) => Product | undefined;
};

const ProductsContext = createContext<ProductsContextType | null>(null);

function getApiBaseUrl() {
  return (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:8000";
}

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/products`);
      if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
      const data = (await res.json()) as Product[];
      setProducts(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const getById = useCallback((id: string) => products.find((p) => p.id === id), [products]);

  const value = useMemo(
    () => ({ products, loading, error, refresh, getById }),
    [products, loading, error, refresh, getById]
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error("useProducts must be used within ProductsProvider");
  return ctx;
}

