"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CartItem,
  Category,
  CustomerReview,
  Product,
  StoreSettings,
} from "@/types/store";
import { INITIAL_STORE_DATA } from "@/lib/seed";

interface IntegrationStatus {
  supabaseConfigured: boolean;
  razorpayConfigured: boolean;
  razorpayKeyId: string | null;
}

interface StoreContextValue {
  categories: Category[];
  products: Product[];
  reviews: CustomerReview[];
  settings: StoreSettings;
  integrations: IntegrationStatus;
  loadingStore: boolean;
  refreshStore: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (
    product: Product,
    variant?: string,
    qty?: number,
    customNote?: string
  ) => void;
  updateCartQty: (
    productId: string,
    variant: string,
    qty: number,
    customNote?: string
  ) => void;
  removeFromCart: (
    productId: string,
    variant: string,
    customNote?: string
  ) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;

  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(
    INITIAL_STORE_DATA.categories
  );
  const [products, setProducts] = useState<Product[]>(INITIAL_STORE_DATA.products);
  const [reviews, setReviews] = useState<CustomerReview[]>(
    INITIAL_STORE_DATA.reviews
  );
  const [settings, setSettings] = useState<StoreSettings>(
    INITIAL_STORE_DATA.settings
  );
  const [integrations, setIntegrations] = useState<IntegrationStatus>({
    supabaseConfigured: false,
    razorpayConfigured: false,
    razorpayKeyId: null,
  });
  const [loadingStore, setLoadingStore] = useState(true);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydratedStorage, setHydratedStorage] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch("/api/store", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.categories) setCategories(data.categories);
        if (data.products) setProducts(data.products);
        if (data.reviews) setReviews(data.reviews);
        if (data.settings) setSettings(data.settings);
        if (data.integrations) setIntegrations(data.integrations);
      }
    } catch {
      // Keep fallback seed data if API is momentarily unavailable
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("cf_cart");
      const savedWishlist = localStorage.getItem("cf_wishlist");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // ignore invalid storage
    }
    setHydratedStorage(true);
  }, []);

  useEffect(() => {
    if (loadingStore || !hydratedStorage || products.length === 0) return;
    const productMap = new Map(products.map((p) => [p.id, p]));
    setCart((prev) => {
      let changed = false;
      const next = prev
        .map((item) => {
          const prod = productMap.get(item.productId);
          if (!prod || !prod.isActive || prod.stock <= 0) {
            changed = true;
            return null;
          }
          if (item.quantity > prod.stock) {
            changed = true;
            return { ...item, quantity: prod.stock };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null);
      return changed ? next : prev;
    });
    setWishlist((prev) => {
      const next = prev.filter((id) => productMap.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [loadingStore, hydratedStorage, products]);

  useEffect(() => {
    if (!hydratedStorage) return;
    localStorage.setItem("cf_cart", JSON.stringify(cart));
  }, [cart, hydratedStorage]);

  useEffect(() => {
    if (!hydratedStorage) return;
    localStorage.setItem("cf_wishlist", JSON.stringify(wishlist));
  }, [wishlist, hydratedStorage]);

  const addToCart = useCallback(
    (
      product: Product,
      variant?: string,
      qty = 1,
      customNote?: string
    ) => {
      if (product.stock <= 0) {
        showToast("This product is currently out of stock");
        return;
      }
      const chosenVariant = variant || product.variants[0] || "Standard";
      const cleanNote = customNote?.trim() || "";
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.variant === chosenVariant &&
            (item.customNote || "") === cleanNote
        );
        if (idx > -1) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(
              Math.max(1, product.stock),
              next[idx].quantity + qty
            ),
          };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            variant: chosenVariant,
            quantity: qty,
            ...(cleanNote ? { customNote: cleanNote } : {}),
          },
        ];
      });
      showToast(`Added "${product.name}" to cart`);
    },
    [showToast]
  );

  const updateCartQty = useCallback(
    (productId: string, variant: string, qty: number, customNote?: string) => {
      const targetNote = customNote || "";
      if (qty <= 0) {
        setCart((prev) =>
          prev.filter(
            (i) =>
              !(
                i.productId === productId &&
                i.variant === variant &&
                (i.customNote || "") === targetNote
              )
          )
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId &&
          i.variant === variant &&
          (i.customNote || "") === targetNote
            ? { ...i, quantity: qty }
            : i
        )
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, variant: string, customNote?: string) => {
      const targetNote = customNote || "";
      setCart((prev) =>
        prev.filter(
          (i) =>
            !(
              i.productId === productId &&
              i.variant === variant &&
              (i.customNote || "") === targetNote
            )
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? "Removed from Wish List" : "Saved to Wish List");
        return exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      return sum + (prod ? prod.price * item.quantity : 0);
    }, 0);
  }, [cart, products]);

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        reviews,
        settings,
        integrations,
        loadingStore,
        refreshStore,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isAuthOpen,
        setIsAuthOpen,
        selectedProduct,
        setSelectedProduct,
        toastMessage,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-20 right-5 z-[90] bg-[#191919] text-white text-xs sm:text-sm px-4 py-3 rounded shadow-lg border border-white/10 flex items-center gap-2 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-[#F6C945]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
