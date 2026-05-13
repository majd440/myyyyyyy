import { useMemo } from 'react';
import type { Sale, Product } from '@/types';

interface DashboardProps {
  sales: Sale[];
  products: Product[];
}

export function Dashboard({ sales, products }: DashboardProps) {
  const today = new Date().toDateString();

  const stats = useMemo(() => {
    const todaySales = sales.filter((s) => new Date(s.date).toDateString() === today);
    const todayTotal = todaySales.reduce((a, s) => a + s.total, 0);
    const allTotal = sales.reduce((a, s) => a + s.total, 0);
    return {
      todayTotal,
      invoices: sales.length,
      productCount: products.length,
      allTotal,
    };
  }, [sales, products, today]);

  const recentSales = useMemo(() => [...sales].reverse().slice(0, 8), [sales]);

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[22px] font-bold text-[#e8eaf0]">لوحة التحكم</h2>
        <div className="text-[13px] text-[#8b90a8]">
          {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4 mb-6 max-lg:grid-cols-2 max-md:grid-cols-1">
        <StatCard label="إجمالي المبيعات اليوم" value={`${stats.todayTotal.toFixed(2)} ر.س`} color="yellow" />
        <StatCard label="عدد الفواتير" value={stats.invoices.toString()} color="blue" />
        <StatCard label="عدد المنتجات" value={stats.productCount.toString()} color="green" />
        <StatCard label="إجمالي المبيعات الكل" value={`${stats.allTotal.toFixed(2)} ر.س`} color="green" />
      </div>

      {/* Recent Sales */}
      <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] overflow-hidden">
        <div className="px-4 py-3.5 text-[15px] font-bold border-b border-[#2e3245]">آخر المبيعات</div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <Th>رقم الفاتورة</Th>
                <Th>التاريخ والوقت</Th>
                <Th>المنتجات</Th>
                <Th>الإجمالي</Th>
                <Th>الحالة</Th>
              </tr>
            </thead>
            <tbody>
              {recentSales.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState icon="📋" text="لا توجد مبيعات بعد" />
                  </td>
                </tr>
              ) : (
                recentSales.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-bold text-amber-500">#{s.invoice}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#8b90a8]">
                      {new Date(s.date).toLocaleString('ar-SA')}
                    </td>
                    <td className="px-4 py-3">{s.items.length} منتج</td>
                    <td className="px-4 py-3 font-bold text-emerald-400">{s.total.toFixed(2)} ر.س</td>
                    <td className="px-4 py-3">
                      <Badge color="green">مكتمل</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colors: Record<string, string> = {
    yellow: 'text-amber-500',
    green: 'text-emerald-400',
    red: 'text-red-400',
    blue: 'text-blue-400',
  };
  return (
    <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] p-5">
      <div className="text-xs text-[#8b90a8] font-semibold uppercase tracking-wider">{label}</div>
      <div className={`text-[28px] font-black mt-1.5 ${colors[color] || 'text-[#e8eaf0]'}`}>{value}</div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="bg-[#222534] px-4 py-3 text-right text-xs font-bold text-[#8b90a8] uppercase tracking-wider border-b border-[#2e3245]">
      {children}
    </th>
  );
}

export function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  const bg: Record<string, string> = {
    yellow: 'bg-amber-500/15 text-amber-500',
    green: 'bg-emerald-500/15 text-emerald-400',
    red: 'bg-red-500/15 text-red-400',
    blue: 'bg-blue-500/15 text-blue-400',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${bg[color] || ''}`}>
      {children}
    </span>
  );
}

export function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="text-center py-14 text-[#8b90a8]">
      <div className="text-5xl mb-3">{icon}</div>
      <div className="text-[15px]">{text}</div>
    </div>
  );
}
