import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface WishlistContextType {
  wishlist: string[];
  addToWishlist: (id: string) => Promise<void>;
  removeFromWishlist: (id: string) => Promise<void>;
  isInWishlist: (id: string) => boolean;
  toggleWishlist: (id: string) => Promise<void>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextType | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Load wishlist when user changes
  useEffect(() => {
    let isMounted = true;
    
    const loadWishlist = async () => {
      if (!user) {
        if (isMounted) {
          setWishlist([]);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      
      const { data, error } = await supabase
        .from("wishlist")
        .select("product_id")
        .eq("user_id", user.id);

      if (!isMounted) return;
      
      if (error) {
        console.error("Error loading wishlist:", error);
        setWishlist([]);
      } else {
        setWishlist((data || []).map((r) => r.product_id as string));
      }
      setLoading(false);
    };

    loadWishlist();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const addToWishlist = useCallback(async (id: string) => {
    if (!user) {
      toast.error("Please login to add to wishlist");
      return;
    }

    // Check if already in wishlist
    if (wishlist.includes(id)) {
      toast.info("Product already in wishlist");
      return;
    }

    // Optimistically update UI
    setWishlist((prev) => [...prev, id]);

    const { error } = await supabase
      .from("wishlist")
      .insert({ user_id: user.id, product_id: id });

    if (error) {
      // Revert on error
      setWishlist((prev) => prev.filter((i) => i !== id));
      toast.error("Failed to add to wishlist");
      console.error("Error adding to wishlist:", error);
    } else {
      toast.success("Added to wishlist");
    }
  }, [user, wishlist]);

  const removeFromWishlist = useCallback(async (id: string) => {
    if (!user) {
      toast.error("Please login to remove from wishlist");
      return;
    }

    // Optimistically update UI
    setWishlist((prev) => prev.filter((i) => i !== id));

    const { error } = await supabase
      .from("wishlist")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", id);

    if (error) {
      // Revert on error - need to reload to get correct state
      console.error("Error removing from wishlist:", error);
      toast.error("Failed to remove from wishlist");
      // Reload wishlist to fix state
      const { data } = await supabase
        .from("wishlist")
        .select("product_id")
        .eq("user_id", user.id);
      setWishlist((data || []).map((r) => r.product_id as string));
    } else {
      toast.success("Removed from wishlist");
    }
  }, [user]);

  const toggleWishlist = useCallback(async (id: string) => {
    if (!user) {
      toast.error("Please login to add to wishlist");
      return;
    }

    const isCurrentlyInWishlist = wishlist.includes(id);
    
    if (isCurrentlyInWishlist) {
      await removeFromWishlist(id);
    } else {
      await addToWishlist(id);
    }
  }, [user, wishlist, addToWishlist, removeFromWishlist]);

  const isInWishlist = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  const value = useMemo(
    () => ({ 
      wishlist, 
      addToWishlist, 
      removeFromWishlist, 
      isInWishlist, 
      toggleWishlist,
      loading 
    }),
    [wishlist, addToWishlist, removeFromWishlist, isInWishlist, toggleWishlist, loading]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}