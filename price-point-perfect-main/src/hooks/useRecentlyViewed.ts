import { useState, useCallback } from "react";

const KEY = "precify_recently_viewed";
const MAX = 12;

export function useRecentlyViewed() {
  const [items, setItems] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch { return []; }
  });

  const addViewed = useCallback((id: string) => {
    setItems((prev) => {
      const next = [id, ...prev.filter((i) => i !== id)].slice(0, MAX);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { recentlyViewed: items, addViewed };
}
