import { useState, useCallback, useEffect } from 'react';
import { useDataStore } from '@/hooks/useDataStore';
import { Header } from '@/components/Header';
import { Toast } from '@/components/Toast';
import { Dashboard } from '@/sections/Dashboard';
import { POS } from '@/sections/POS';
import { Products } from '@/sections/Products';
import { Categories } from '@/sections/Categories';
import { Sales } from '@/sections/Sales';
import type { PageId, CartItem } from '@/types';
import './App.css';

interface ToastData {
  id: string;
  message: string;
  type: 'success' | 'error';
}

export default function App() {
  const [page, setPage] = useState<PageId>('dashboard');
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const store = useDataStore();

  // Toast helper
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  // Handle checkout
  const handleCheckout = useCallback((data: { customer: string; disc: number }) => {
    if (!store.cart.length) return;
    const sub = store.cart.reduce((a: number, i: CartItem) => a + i.price * i.qty, 0);
    const discAmt = sub * data.disc / 100;
    const total = sub - discAmt;

    store.addSale({
      date: new Date().toISOString(),
      customer: data.customer || 'عميل نقدي',
      items: store.cart.map((x: CartItem) => ({ ...x })),
      sub,
      disc: data.disc,
      discAmt,
      total,
    });
    showToast(`تم البيع! الإجمالي: ${total.toFixed(2)} ر.س`, 'success');
  }, [store, showToast]);

  // Handle sync
  const handleSync = useCallback(async () => {
    const ok = await store.syncWithRemote();
    if (ok) {
      showToast('تمت المزامنة بنجاح! ✅', 'success');
    } else {
      showToast('فشل الاتصال بـ data.json، يتم استخدام البيانات المحلية', 'error');
    }
  }, [store, showToast]);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent fail
      });
    }
  }, []);

  // Handle beforeinstallprompt for PWA
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      // @ts-expect-error
      window.deferredPrompt = e;
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  return (
    <div className="min-h-screen bg-[#0f1117] text-[#e8eaf0]" dir="rtl" lang="ar">
      <Header
        currentPage={page}
        onPageChange={setPage}
        onSync={handleSync}
        syncStatus={store.syncStatus}
        lastSync={store.lastSync}
      />

      <main>
        {page === 'dashboard' && <Dashboard sales={store.sales} products={store.products} />}

        {page === 'pos' && (
          <POS
            products={store.products}
            categories={store.categories}
            cart={store.cart}
            addToCart={store.addToCart}
            updateCartQty={store.updateCartQty}
            removeFromCart={store.removeFromCart}
            clearCart={store.clearCart}
            onCheckout={handleCheckout}
          />
        )}

        {page === 'products' && (
          <Products
            products={store.products}
            categories={store.categories}
            addProduct={store.addProduct}
            updateProduct={store.updateProduct}
            deleteProduct={store.deleteProduct}
            exportDataJson={store.exportDataJson}
            importDataJson={store.importDataJson}
          />
        )}

        {page === 'categories' && (
          <Categories
            categories={store.categories}
            products={store.products}
            addCategory={store.addCategory}
            updateCategory={store.updateCategory}
            deleteCategory={store.deleteCategory}
          />
        )}

        {page === 'sales' && (
          <Sales
            sales={store.sales}
            deleteSale={store.deleteSale}
            clearAllSales={store.clearAllSales}
          />
        )}
      </main>

      {/* Toast container */}
      <div className="fixed bottom-6 left-6 z-[999] flex flex-col gap-2">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))} />
        ))}
      </div>
    </div>
  );
}
