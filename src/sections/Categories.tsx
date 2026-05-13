import { useState } from 'react';
import type { Category, Product } from '@/types';
import { Badge, EmptyState } from './Dashboard';

interface CategoriesProps {
  categories: Category[];
  products: Product[];
  addCategory: (c: Omit<Category, 'id' | 'updatedAt'>) => Category;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
}

export function Categories({ categories, products, addCategory, updateCategory, deleteCategory }: CategoriesProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setIcon('');
    setShowModal(true);
  };

  const openEdit = (id: string) => {
    const c = categories.find((x) => x.id === id);
    if (!c) return;
    setEditingId(id);
    setName(c.name);
    setIcon(c.icon || '');
    setShowModal(true);
  };

  const handleSave = () => {
    const n = name.trim();
    if (!n) { alert('يرجى إدخال اسم الفئة'); return; }
    if (editingId) {
      updateCategory(editingId, { name: n, icon: icon.trim() });
    } else {
      addCategory({ name: n, icon: icon.trim() });
    }
    setShowModal(false);
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[22px] font-bold text-[#e8eaf0]">الفئات</h2>
        <button onClick={openAdd} className="btn-primary text-sm font-semibold">
          + إضافة فئة
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5 mb-5">
        {categories.map((c) => {
          const count = products.filter((p) => p.cat === c.id).length;
          return (
            <div key={c.id} className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] p-5 flex items-center gap-3.5">
              <div className="text-[32px]">{c.icon || '📦'}</div>
              <div>
                <div className="text-base font-bold text-[#e8eaf0]">{c.name}</div>
                <div className="text-xs text-[#8b90a8]">{count} منتج</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <Th>الأيقونة</Th>
                <Th>اسم الفئة</Th>
                <Th>عدد المنتجات</Th>
                <Th>الإجراءات</Th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <EmptyState icon="🏷️" text="لا توجد فئات" />
                  </td>
                </tr>
              ) : (
                categories.map((c) => {
                  const count = products.filter((p) => p.cat === c.id).length;
                  return (
                    <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3 text-2xl">{c.icon || '📦'}</td>
                      <td className="px-4 py-3 font-bold">{c.name}</td>
                      <td className="px-4 py-3">
                        <Badge color="blue">{count} منتج</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          <button onClick={() => openEdit(c.id)} className="btn-ghost btn-sm text-xs">✏️ تعديل</button>
                          <button
                            onClick={() => { if (confirm('هل أنت متأكد من حذف هذه الفئة؟')) deleteCategory(c.id); }}
                            className="btn-danger btn-sm text-xs"
                          >
                            🗑 حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay open" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal w-[380px]">
            <div className="modal-title">{editingId ? '✏️ تعديل الفئة' : '➕ إضافة فئة جديدة'}</div>
            <div className="space-y-3.5">
              <div className="form-group">
                <label>اسم الفئة *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: إلكترونيات" />
              </div>
              <div className="form-group">
                <label>الأيقونة (إيموجي)</label>
                <input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="مثال: 📱" maxLength={4} />
              </div>
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowModal(false)} className="btn-ghost text-sm font-semibold">إلغاء</button>
              <button onClick={handleSave} className="btn-primary text-sm font-semibold">💾 حفظ</button>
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
