import { useState, useMemo, useCallback } from 'react';
import type { Product, Category, CartItem } from '@/types';
import { EmptyState } from './Dashboard';

interface POSProps {
  products: Product[];
  categories: Category[];
  cart: CartItem[];
  addToCart: (id: string) => void;
  updateCartQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  onCheckout: (data: { customer: string; disc: number }) => void;
}

export function POS({ products, categories, cart, addToCart, updateCartQty, removeFromCart, clearCart, onCheckout }: POSProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [discount, setDiscount] = useState('');
  const [customer, setCustomer] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || (p.code || '').toLowerCase().includes(q);
      const matchC = !filter || p.cat === filter;
      return matchQ && matchC;
    });
  }, [products, search, filter]);

  const { subtotal, discAmount, total } = useMemo(() => {
    const sub = cart.reduce((a, i) => a + i.price * i.qty, 0);
    const disc = Math.min(parseFloat(discount) || 0, 100);
    const discAmt = sub * disc / 100;
    return { subtotal: sub, discAmount: discAmt, total: sub - discAmt };
  }, [cart, discount]);

  const handleCheckout = useCallback(() => {
    if (!cart.length) return;
    onCheckout({ customer, disc: parseFloat(discount) || 0 });
    setDiscount('');
    setCustomer('');
  }, [cart, customer, discount, onCheckout]);

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-fade-in h-[calc(100vh-60px)]">
      <div className="grid grid-cols-[1fr_380px] gap-5 h-full max-lg:grid-cols-1 max-lg:h-auto">
        {/* Products Panel */}
        <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] flex flex-col overflow-hidden">
          {/* Search */}
          <div className="p-3.5 border-b border-[#2e3245] flex gap-2.5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 ابحث عن منتج..."
              className="flex-1 min-w-0 px-3.5 py-2 bg-[#222534] border border-[#2e3245] rounded-lg text-[#e8eaf0] text-sm outline-none focus:border-amber-500 transition-colors font-[Cairo]"
            />
          </div>

          {/* Categories */}
          <div className="px-3.5 py-2.5 flex gap-2 flex-wrap border-b border-[#2e3245]">
            <button
              onClick={() => setFilter('')}
              className={`px-3.5 py-1 rounded-full border text-[13px] transition-all cursor-pointer font-[Cairo] ${
                !filter ? 'bg-amber-500 text-black border-amber-500' : 'border-[#2e3245] text-[#8b90a8] hover:bg-[#222534] hover:text-[#e8eaf0]'
              }`}
            >
              الكل
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setFilter(c.id)}
                className={`px-3.5 py-1 rounded-full border text-[13px] transition-all cursor-pointer font-[Cairo] ${
                  filter === c.id ? 'bg-amber-500 text-black border-amber-500' : 'border-[#2e3245] text-[#8b90a8] hover:bg-[#222534] hover:text-[#e8eaf0]'
                }`}
              >
                {c.icon || '📦'} {c.name}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="flex-1 overflow-y-auto p-3.5 grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2.5 content-start">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full">
                <EmptyState icon="🔍" text="لا توجد منتجات" />
              </div>
            ) : (
              filteredProducts.map((p) => {
                const cat = categories.find((c) => c.id === p.cat);
                return (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p.id)}
                    className="bg-[#222534] border border-[#2e3245] rounded-xl p-3 text-center transition-all hover:border-amber-500 hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(245,158,11,0.15)] active:scale-[0.97] cursor-pointer"
                  >
                    {p.img ? (
                      <img src={p.img} alt={p.name} className="w-[60px] h-[60px] rounded-lg object-cover mx-auto mb-2 block" />
                    ) : (
                      <div className="w-[60px] h-[60px] rounded-lg bg-[#1a1d27] flex items-center justify-center text-[28px] mx-auto mb-2">
                        {cat?.icon || '📦'}
                      </div>
                    )}
                    <div className="text-xs font-semibold mb-1 line-clamp-2 leading-tight min-h-[2rem]">{p.name}</div>
                    <div className="text-sm font-bold text-amber-500">{(p.price || 0).toFixed(2)} ر.س</div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Cart Panel */}
        <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#2e3245] text-base font-bold flex items-center justify-between">
            <span>🛒 سلة المشتريات</span>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs font-semibold px-2.5 py-1 bg-[#222534] border border-[#2e3245] rounded-lg text-[#8b90a8] hover:bg-[#2e3245] hover:text-[#e8eaf0] transition-all cursor-pointer font-[Cairo]">
                مسح الكل
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-2.5">
            {cart.length === 0 ? (
              <EmptyState icon="🛒" text="السلة فارغة" />
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#222534] mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold truncate">{item.name}</div>
                    <div className="text-xs text-amber-500">{(item.price * item.qty).toFixed(2)} ر.س</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateCartQty(item.id, -1)}
                      className="w-[26px] h-[26px] rounded-md border border-[#2e3245] bg-[#1a1d27] text-[#e8eaf0] text-base flex items-center justify-center cursor-pointer hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all font-[Cairo]"
                    >
                      -
                    </button>
                    <span className="w-[30px] text-center text-sm font-bold">{item.qty}</span>
                    <button
                      onClick={() => updateCartQty(item.id, 1)}
                      className="w-[26px] h-[26px] rounded-md border border-[#2e3245] bg-[#1a1d27] text-[#e8eaf0] text-base flex items-center justify-center cursor-pointer hover:bg-amber-500 hover:text-black hover:border-amber-500 transition-all font-[Cairo]"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="w-[26px] h-[26px] rounded-md border border-red-500/30 bg-red-500/10 text-red-400 text-base flex items-center justify-center cursor-pointer hover:bg-red-500 hover:text-white transition-all font-[Cairo] ml-1"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer */}
          <div className="border-t border-[#2e3245] p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[13px] text-[#8b90a8]">المجموع الجزئي</span>
              <span className="text-[13px] font-semibold">{subtotal.toFixed(2)} ر.س</span>
            </div>

            <div className="flex gap-2 mb-2">
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                min={0}
                max={100}
                placeholder="خصم %"
                className="w-[100px] px-3 py-2 bg-[#222534] border border-[#2e3245] rounded-lg text-[#e8eaf0] text-sm outline-none focus:border-amber-500 transition-colors font-[Cairo]"
              />
              <input
                type="text"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="اسم العميل (اختياري)"
                className="flex-1 min-w-0 px-3 py-2 bg-[#222534] border border-[#2e3245] rounded-lg text-[#e8eaf0] text-sm outline-none focus:border-amber-500 transition-colors font-[Cairo]"
              />
            </div>

            <div className="flex justify-between items-center mb-2">
              <span className="text-[13px] text-[#8b90a8]">الخصم</span>
              <span className="text-[13px] font-semibold">{discAmount.toFixed(2)} ر.س</span>
            </div>

            <div className="flex justify-between items-center p-3 bg-[#222534] rounded-lg mb-3">
              <span className="text-[15px] font-bold">الإجمالي</span>
              <span className="text-[22px] font-black text-amber-500">{total.toFixed(2)} ر.س</span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={!cart.length}
              className="w-full py-3.5 bg-amber-500 text-black font-bold text-base rounded-xl transition-all hover:bg-[#d97706] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-[Cairo]"
            >
              ✅ إتمام البيع
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
