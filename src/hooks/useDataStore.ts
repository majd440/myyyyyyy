import { useState, useEffect, useCallback } from 'react';
import type { Product, Category, Sale, AppData, CartItem } from '@/types';

const STORAGE_KEYS = {
  products: 'pos_products',
  categories: 'pos_categories',
  sales: 'pos_sales',
  cart: 'pos_cart',
  lastSync: 'pos_last_sync',
};

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function now(): string {
  return new Date().toISOString();
}

// ===== LOCAL STORAGE HELPERS =====
function loadFromLocal(): AppData {
  try {
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.products) || '[]');
    const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.categories) || '[]');
    const sales = JSON.parse(localStorage.getItem(STORAGE_KEYS.sales) || '[]');
    const lastSync = localStorage.getItem(STORAGE_KEYS.lastSync) || now();
    return { version: 1, lastSync, products, categories, sales };
  } catch {
    return { version: 1, lastSync: now(), products: [], categories: [], sales: [] };
  }
}

function saveToLocal(data: AppData): void {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(data.products));
  localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(data.categories));
  localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(data.sales));
  localStorage.setItem(STORAGE_KEYS.lastSync, data.lastSync);
}

// ===== MERGE LOGIC =====
function mergeEntities<T extends { id: string; updatedAt?: string; createdAt?: string }>(
  remote: T[],
  local: T[]
): T[] {
  const map = new Map<string, T>();
  remote.forEach((item) => map.set(item.id, item));
  local.forEach((item) => {
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
    } else {
      const localTime = item.updatedAt || item.createdAt || '0';
      const remoteTime = existing.updatedAt || existing.createdAt || '0';
      if (localTime > remoteTime) {
        map.set(item.id, item);
      }
    }
  });
  return Array.from(map.values());
}

function mergeSales(remote: Sale[], local: Sale[]): Sale[] {
  const map = new Map<string, Sale>();
  [...remote, ...local].forEach((s) => {
    if (!map.has(s.id)) map.set(s.id, s);
  });
  return Array.from(map.values());
}

function mergeData(remote: AppData, local: AppData): AppData {
  const products = mergeEntities(remote.products, local.products);
  const categories = mergeEntities(remote.categories, local.categories);
  const sales = mergeSales(remote.sales, local.sales);
  return {
    version: 1,
    lastSync: now(),
    products,
    categories,
    sales,
  };
}

// ===== MAIN HOOK =====
export function useDataStore() {
  const [data, setData] = useState<AppData>(() => loadFromLocal());
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || '[]'); }
    catch { return []; }
  });
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load on mount - try to fetch data.json
  useEffect(() => {
    async function init() {
      try {
        const local = loadFromLocal();

        // If local has data, use it
        if (local.products.length > 0) {
          setData(local);
          setIsLoaded(true);

          // Background sync attempt
          try {
            const res = await fetch('./data.json', { cache: 'no-cache' });
            if (res.ok) {
              const remote: AppData = await res.json();
              const merged = mergeData(remote, local);
              setData(merged);
              saveToLocal(merged);
            }
          } catch {
            // Silent fail - use local data
          }
        } else {
          // No local data - fetch from data.json
          try {
            const res = await fetch('./data.json');
            if (res.ok) {
              const remote: AppData = await res.json();
              setData(remote);
              saveToLocal(remote);
            }
          } catch {
            // Use empty data
          }
          setIsLoaded(true);
        }
      } catch {
        setIsLoaded(true);
      }
    }
    init();
  }, []);

  // Persist cart
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  // ===== SYNC: Export data.json =====
  const exportDataJson = useCallback(() => {
    const payload: AppData = {
      ...data,
      lastSync: now(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return payload;
  }, [data]);

  // ===== SYNC: Import data.json =====
  const importDataJson = useCallback((jsonText: string): boolean => {
    try {
      const imported: AppData = JSON.parse(jsonText);
      if (!imported.products || !Array.isArray(imported.products)) return false;

      const merged = mergeData(imported, data);
      merged.lastSync = now();
      setData(merged);
      saveToLocal(merged);
      return true;
    } catch {
      return false;
    }
  }, [data]);

  // ===== SYNC: Sync with remote data.json =====
  const syncWithRemote = useCallback(async (): Promise<boolean> => {
    setSyncStatus('syncing');
    try {
      const res = await fetch('./data.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error('Failed to fetch');
      const remote: AppData = await res.json();
      const merged = mergeData(remote, data);
      merged.lastSync = now();
      setData(merged);
      saveToLocal(merged);
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 2000);
      return true;
    } catch {
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 3000);
      return false;
    }
  }, [data]);

  // ===== PRODUCTS =====
  const addProduct = useCallback((product: Omit<Product, 'id' | 'updatedAt'>): Product => {
    const newProduct: Product = { ...product, id: uid(), updatedAt: now() };
    setData((prev) => {
      const next = { ...prev, products: [...prev.products, newProduct], lastSync: now() };
      saveToLocal(next);
      return next;
    });
    return newProduct;
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setData((prev) => {
      const products = prev.products.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: now() } : p
      );
      const next = { ...prev, products, lastSync: now() };
      saveToLocal(next);
      return next;
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setData((prev) => {
      const next = { ...prev, products: prev.products.filter((p) => p.id !== id), lastSync: now() };
      saveToLocal(next);
      return next;
    });
  }, []);

  // ===== CATEGORIES =====
  const addCategory = useCallback((cat: Omit<Category, 'id' | 'updatedAt'>): Category => {
    const newCat: Category = { ...cat, id: uid(), updatedAt: now() };
    setData((prev) => {
      const next = { ...prev, categories: [...prev.categories, newCat], lastSync: now() };
      saveToLocal(next);
      return next;
    });
    return newCat;
  }, []);

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    setData((prev) => {
      const categories = prev.categories.map((c) =>
        c.id === id ? { ...c, ...updates, updatedAt: now() } : c
      );
      const next = { ...prev, categories, lastSync: now() };
      saveToLocal(next);
      return next;
    });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setData((prev) => {
      const next = {
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
        products: prev.products.map((p) => (p.cat === id ? { ...p, cat: '' } : p)),
        lastSync: now(),
      };
      saveToLocal(next);
      return next;
    });
  }, []);

  // ===== SALES =====
  const addSale = useCallback((saleData: Omit<Sale, 'id' | 'invoice' | 'createdAt'>): Sale => {
    const invoice = (data.sales.length + 1).toString().padStart(4, '0');
    const newSale: Sale = { ...saleData, id: uid(), invoice, createdAt: now() };
    setData((prev) => {
      // Deduct quantities
      const products = prev.products.map((p) => {
        const sold = saleData.items.find((i) => i.id === p.id);
        if (sold && typeof p.qty === 'number') {
          return { ...p, qty: Math.max(0, p.qty - sold.qty), updatedAt: now() };
        }
        return p;
      });
      const next = { ...prev, products, sales: [...prev.sales, newSale], lastSync: now() };
      saveToLocal(next);
      return next;
    });
    setCart([]);
    return newSale;
  }, [data.sales.length]);

  const deleteSale = useCallback((id: string) => {
    setData((prev) => {
      const next = { ...prev, sales: prev.sales.filter((s) => s.id !== id), lastSync: now() };
      saveToLocal(next);
      return next;
    });
  }, []);

  const clearAllSales = useCallback(() => {
    setData((prev) => {
      const next = { ...prev, sales: [], lastSync: now() };
      saveToLocal(next);
      return next;
    });
  }, []);

  // ===== CART =====
  const addToCart = useCallback((productId: string) => {
    setCart((prev) => {
      const product = data.products.find((p) => p.id === productId);
      if (!product) return prev;
      const existing = prev.find((i) => i.id === productId);
      if (existing) {
        return prev.map((i) => (i.id === productId ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, qty: 1 }];
    });
  }, [data.products]);

  const updateCartQty = useCallback((productId: string, delta: number) => {
    setCart((prev) => {
      const item = prev.find((i) => i.id === productId);
      if (!item) return prev;
      const newQty = item.qty + delta;
      if (newQty <= 0) return prev.filter((i) => i.id !== productId);
      return prev.map((i) => (i.id === productId ? { ...i, qty: newQty } : i));
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  return {
    // Data
    products: data.products,
    categories: data.categories,
    sales: data.sales,
    cart,
    lastSync: data.lastSync,
    isLoaded,
    syncStatus,

    // Sync
    exportDataJson,
    importDataJson,
    syncWithRemote,

    // Products
    addProduct,
    updateProduct,
    deleteProduct,

    // Categories
    addCategory,
    updateCategory,
    deleteCategory,

    // Sales
    addSale,
    deleteSale,
    clearAllSales,

    // Cart
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
  };
}
