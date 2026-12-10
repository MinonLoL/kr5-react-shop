import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { PRODUCTS_MAP } from '../data/products';

const ShopContext = createContext(null);

const CART_KEY = 'hk_cart';
const WISHLIST_KEY = 'hk_wishlist';
const LAST_ORDER_KEY = 'hk_last_order';
const COMPARE_KEY = 'hk_compare';
const MAX_COMPARE_ITEMS = 3;

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const stored = readStorage(CART_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const stored = readStorage(WISHLIST_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [lastOrder, setLastOrder] = useState(() => readStorage(LAST_ORDER_KEY, null));
  const [compareIds, setCompareIds] = useState(() => {
    const stored = readStorage(COMPARE_KEY, []);
    return Array.isArray(stored) ? stored.slice(0, MAX_COMPARE_ITEMS) : [];
  });
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [quickViewId, setQuickViewId] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });
  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Игнорируем ограничения квоты хранилища
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Игнорируем ограничения квоты хранилища
    }
  }, [wishlist]);

  useEffect(() => {
    if (!lastOrder) return;
    try {
      localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(lastOrder));
    } catch {
      // Игнорируем
    }
  }, [lastOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
    } catch {
      // Игнорируем
    }
  }, [compareIds]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToast({ message, visible: true });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, []);

  const toggleWishlist = useCallback(
    (productId, customName) => {
      const product = PRODUCTS_MAP[productId];
      const title = customName || product?.title || 'Настольная игра';
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(exists ? `«${title}» удалён из избранного` : `«${title}» добавлен в избранное ❤️`);
        return next;
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback((productId) => wishlist.includes(productId), [wishlist]);

  const addToCart = useCallback(
    (productId, qty = 1, bundle = 'standard') => {
      const product = PRODUCTS_MAP[productId];
      if (!product) return false;
      const edition = bundle === 'extended' ? 'extended' : 'standard';
      const addQty = Math.max(1, Number(qty || 1));
      const maxQty = Number(product.maxQty || 20);

      setCart((prev) => {
        const idx = prev.findIndex((it) => it.id === productId && it.bundle === edition);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            qty: Math.min(maxQty, Number(updated[idx].qty || 1) + addQty)
          };
          return updated;
        }
        return [...prev, { id: productId, bundle: edition, qty: Math.min(maxQty, addQty) }];
      });

      const editionLabel = edition === 'extended' ? ` (${product.extendedName || 'с доп.'})` : '';
      showToast(`«${product.title}»${editionLabel} добавлена в корзину`);
      return true;
    },
    [showToast]
  );

  const updateCartItemQty = useCallback((index, delta) => {
    setCart((prev) => {
      const item = prev[index];
      if (!item) return prev;
      const product = PRODUCTS_MAP[item.id];
      const maxQty = Number(product?.maxQty || 20);
      const nextQty = Number(item.qty || 1) + Number(delta || 0);
      if (nextQty <= 0) {
        return prev.filter((_, i) => i !== index);
      }
      return prev.map((it, i) => (i === index ? { ...it, qty: Math.min(maxQty, nextQty) } : it));
    });
  }, []);

  const removeCartItem = useCallback((index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getItemUnitPrice = useCallback((item) => {
    const product = PRODUCTS_MAP[item.id];
    if (!product) return 0;
    return Number(product.price || 0) + (item.bundle === 'extended' ? Number(product.extendedAdd || 0) : 0);
  }, []);

  const isInCompare = useCallback((productId) => compareIds.includes(productId), [compareIds]);

  const toggleCompare = useCallback(
    (productId, customName) => {
      const product = PRODUCTS_MAP[productId];
      const title = customName || product?.title || 'Настольная игра';
      if (compareIds.includes(productId)) {
        setCompareIds((prev) => prev.filter((id) => id !== productId));
        showToast(`«${title}» убрана из сравнения`);
        return;
      }
      if (compareIds.length >= MAX_COMPARE_ITEMS) {
        showToast(`Можно сравнивать не более ${MAX_COMPARE_ITEMS} игр одновременно`);
        return;
      }
      setCompareIds((prev) => (prev.includes(productId) || prev.length >= MAX_COMPARE_ITEMS ? prev : [...prev, productId]));
      showToast(`«${title}» добавлена к сравнению`);
    },
    [compareIds, showToast]
  );

  const removeFromCompare = useCallback((productId) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    setIsCompareOpen(false);
  }, []);

  const openQuickView = useCallback((productId) => {
    if (PRODUCTS_MAP[productId]) {
      setQuickViewId(productId);
    }
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewId(null);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, it) => sum + Number(it.qty || 1), 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      wishlist,
      wishlistCount: wishlist.length,
      lastOrder,
      setLastOrder,
      compareIds,
      isCompareOpen,
      openCompare: () => setIsCompareOpen(true),
      closeCompare: () => setIsCompareOpen(false),
      toggleCompare,
      removeFromCompare,
      clearCompare,
      isInCompare,
      quickViewId,
      openQuickView,
      closeQuickView,
      isSearchOpen,
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      isProfileOpen,
      openProfile: () => setIsProfileOpen(true),
      closeProfile: () => setIsProfileOpen(false),
      toast,
      showToast,
      toggleWishlist,
      isInWishlist,
      addToCart,
      updateCartItemQty,
      removeCartItem,
      clearCart,
      getItemUnitPrice
    }),
    [
      cart,
      cartCount,
      wishlist,
      lastOrder,
      compareIds,
      isCompareOpen,
      toggleCompare,
      removeFromCompare,
      clearCompare,
      isInCompare,
      quickViewId,
      openQuickView,
      closeQuickView,
      isSearchOpen,
      isProfileOpen,
      toast,
      showToast,
      toggleWishlist,
      isInWishlist,
      addToCart,
      updateCartItemQty,
      removeCartItem,
      clearCart,
      getItemUnitPrice
    ]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
}
