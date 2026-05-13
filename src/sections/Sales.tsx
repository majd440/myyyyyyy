import { useState, useMemo } from 'react';
import type { Sale } from '@/types';
import { EmptyState } from './Dashboard';

interface SalesProps {
  sales: Sale[];
  deleteSale: (id: string) => void;
  clearAllSales: () => void;
}

export function Sales({ sales, deleteSale, clearAllSales }: SalesProps) {
  const [dateFilter, setDateFilter] = useState('');
  const [detailId, setDetailId] = useState<string | null>(null);

  const filteredSales = useMemo(() => {
    let list = [...sales].reverse();
    if (dateFilter) list = list.filter((s) => s.date.startsWith(dateFilter));
    return list;
  }, [sales, dateFilter]);

  const detail = detailId ? sales.find((s) => s.id === detailId) : null;

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[22px] font-bold text-[#e8eaf0]">سجل المبيعات</h2>
        <button
          onClick={() => { if (confirm('هل أنت متأكد من حذف كل المبيعات؟')) clearAllSales(); }}
          className="btn-danger btn-sm text-xs font-semibold"
        >
          🗑 حذف الكل
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4">
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="w-[160px] px-3 py-2 bg-[#222534] border border-[#2e3245] rounded-lg text-[#e8eaf0] text-sm outline-none focus:border-amber-500 cursor-pointer font-[Cairo]"
        />
        <button
          onClick={() => setDateFilter('')}
          className="btn-ghost btn-sm text-xs font-semibold"
        >
          إعادة ضبط
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <Th>رقم الفاتورة</Th>
                <Th>العميل</Th>
                <Th>التاريخ والوقت</Th>
                <Th>المنتجات</Th>
                <Th>خصم</Th>
                <Th>الإجمالي</Th>
                <Th>التفاصيل</Th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState icon="📋" text="لا توجد مبيعات" />
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 font-bold text-amber-500">#{s.invoice}</td>
                    <td className="px-4 py-3">{s.customer}</td>
                    <td className="px-4 py-3 text-xs text-[#8b90a8]">
                      {new Date(s.date).toLocaleString('ar-SA')}
                    </td>
                    <td className="px-4 py-3">{s.items.length} منتج</td>
                    <td className="px-4 py-3">{s.disc ? `${s.disc}%` : '-'}</td>
                    <td className="px-4 py-3 font-bold text-emerald-400">{s.total.toFixed(2)} ر.س</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => setDetailId(s.id)} className="btn-ghost btn-sm text-xs">👁 عرض</button>
                        <button onClick={() => { if (confirm('هل أنت متأكد؟')) deleteSale(s.id); }} className="btn-danger btn-sm text-xs">🗑</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {detail && (
        <div className="modal-overlay open" onClick={(e) => { if (e.target === e.currentTarget) setDetailId(null); }}>
          <div className="modal w-[500px]">
            <div className="modal-title">فاتورة رقم #{detail.invoice}</div>
            <div className="text-[13px] text-[#8b90a8] mb-3.5">
              {new Date(detail.date).toLocaleString('ar-SA')} | العميل: {detail.customer}
            </div>
            <div className="space-y-1">
              {detail.items.map((i, idx) => (
                <div key={idx} className="flex justify-between py-1 text-[13px] border-b border-dashed border-[#2e3245]">
                  <span>{i.name} × {i.qty}</span>
                  <span>{(i.price * i.qty).toFixed(2)} ر.س</span>
                </div>
              ))}
            </div>
            <div className="mt-3.5 pt-3.5 border-t border-[#2e3245]">
              <div className="flex justify-between py-1 text-[13px]">
                <span>المجموع الجزئي</span>
                <span>{detail.sub.toFixed(2)} ر.س</span>
              </div>
              {detail.discAmt > 0 && (
                <div className="flex justify-between py-1 text-[13px] text-red-400">
                  <span>خصم ({detail.disc}%)</span>
                  <span>- {detail.discAmt.toFixed(2)} ر.س</span>
                </div>
              )}
              <div className="flex justify-between py-1 text-base font-bold text-amber-500 mt-1.5">
                <span>الإجمالي</span>
                <span>{detail.total.toFixed(2)} ر.س</span>
              </div>
            </div>
            <div className="modal-actions">
              <button onClick={() => setDetailId(null)} className="btn-ghost text-sm font-semibold">إغلاق</button>
            </div>
          </div>
        </div>
      )}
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
