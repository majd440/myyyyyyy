import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { Product, Category } from '@/types';
import { Badge, EmptyState } from './Dashboard';

interface ProductsProps {
  products: Product[];
  categories: Category[];
  addProduct: (p: Omit<Product, 'id' | 'updatedAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  exportDataJson: () => { products: Product[] };
  importDataJson: (text: string) => boolean;
}

export function Products({ products, categories, addProduct, updateProduct, deleteProduct, exportDataJson, importDataJson }: ProductsProps) {
  const [tab, setTab] = useState<'list' | 'excel'>('list');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formCat, setFormCat] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formQty, setFormQty] = useState('');
  const [formUnit, setFormUnit] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formImg, setFormImg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Excel state
  const [excelRows, setExcelRows] = useState<Array<{ id: string; name: string; code: string; cat: string; cost: string; price: string; qty: string; desc: string }>>([]);

  // Import modal
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || (p.code || '').toLowerCase().includes(q);
      const matchC = !catFilter || p.cat === catFilter;
      return matchQ && matchC;
    });
  }, [products, search, catFilter]);

  // Reset form
  const resetForm = useCallback(() => {
    setFormName('');
    setFormCode('');
    setFormCat('');
    setFormCost('');
    setFormPrice('');
    setFormQty('');
    setFormUnit('');
    setFormDesc('');
    setFormImg('');
    setEditingId(null);
  }, []);

  // Open modal for add
  const openAdd = useCallback(() => {
    resetForm();
    setShowModal(true);
  }, [resetForm]);

  // Open modal for edit
  const openEdit = useCallback((id: string) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setEditingId(id);
    setFormName(p.name);
    setFormCode(p.code);
    setFormCat(p.cat);
    setFormCost(p.cost?.toString() || '');
    setFormPrice(p.price?.toString() || '');
    setFormQty(p.qty !== undefined && p.qty !== '' ? p.qty.toString() : '');
    setFormUnit(p.unit);
    setFormDesc(p.desc);
    setFormImg(p.img || '');
    setShowModal(true);
  }, [products]);

  // Save product
  const handleSave = useCallback(() => {
    const name = formName.trim();
    const price = parseFloat(formPrice);
    if (!name) { alert('يرجى إدخال اسم المنتج'); return; }
    if (isNaN(price)) { alert('يرجى إدخال سعر البيع'); return; }

    const data = {
      name,
      code: formCode.trim(),
      cat: formCat,
      cost: parseFloat(formCost) || 0,
      price,
      qty: formQty !== '' ? parseFloat(formQty) : ('' as const),
      unit: formUnit.trim(),
      desc: formDesc.trim(),
      img: formImg || '',
    };

    if (editingId) {
      updateProduct(editingId, data);
    } else {
      addProduct(data);
    }
    setShowModal(false);
    resetForm();
  }, [formName, formCode, formCat, formCost, formPrice, formQty, formUnit, formDesc, formImg, editingId, addProduct, updateProduct, resetForm]);

  // Image preview
  const handleImageSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setFormImg((ev.target?.result as string) || '');
    reader.readAsDataURL(file);
  }, []);

  // Export
  const handleExport = useCallback(() => {
    const d = exportDataJson();
    const blob = new Blob([JSON.stringify(d.products, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `products-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [exportDataJson]);

  // Import
  const handleImport = useCallback(() => {
    if (!importText.trim()) return;
    if (importDataJson(importText)) {
      setShowImport(false);
      setImportText('');
      alert('تم الاستيراد بنجاح!');
    } else {
      alert('خطأ في قراءة الملف');
    }
  }, [importText, importDataJson]);

  const handleImportFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImportText((ev.target?.result as string) || '');
    reader.readAsText(file);
  }, []);

  // ===== EXCEL MODE =====
  useEffect(() => {
    if (tab === 'excel' && excelRows.length === 0) {
      setExcelRows([
        { id: uid(), name: '', code: '', cat: '', cost: '', price: '', qty: '', desc: '' },
        { id: uid(), name: '', code: '', cat: '', cost: '', price: '', qty: '', desc: '' },
        { id: uid(), name: '', code: '', cat: '', cost: '', price: '', qty: '', desc: '' },
      ]);
    }
  }, [tab, excelRows.length]);

  const addExcelRow = useCallback(() => {
    setExcelRows((prev) => [...prev, { id: uid(), name: '', code: '', cat: '', cost: '', price: '', qty: '', desc: '' }]);
  }, []);

  const updateExcelRow = useCallback((id: string, field: string, value: string) => {
    setExcelRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }, []);

  const removeExcelRow = useCallback((id: string) => {
    setExcelRows((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const saveExcelRows = useCallback(() => {
    let added = 0;
    excelRows.forEach((r) => {
      const name = r.name.trim();
      const price = parseFloat(r.price);
      if (!name || isNaN(price)) return;
      addProduct({
        name,
        code: r.code.trim(),
        cat: r.cat,
        cost: parseFloat(r.cost) || 0,
        price,
        qty: r.qty !== '' ? parseFloat(r.qty) : ('' as const),
        unit: '',
        desc: r.desc.trim(),
        img: '',
      });
      added++;
    });
    if (!added) { alert('لم يتم إضافة أي منتج. تأكد من إدخال الاسم والسعر'); return; }
    setExcelRows([]);
    setTab('list');
    alert(`تم إضافة ${added} منتج!`);
  }, [excelRows, addProduct]);

  // Category options for selects
  const catOptions = categories.map((c) => (
    <option key={c.id} value={c.id}>{c.icon || '📦'} {c.name}</option>
  ));

  return (
    <div className="p-6 max-w-[1600px] mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[22px] font-bold text-[#e8eaf0]">إدارة المنتجات</h2>
        <div className="flex gap-2">
          <button onClick={() => setShowImport(true)} className="btn-ghost text-sm font-semibold">
            📥 استيراد
          </button>
          <button onClick={handleExport} className="btn-ghost text-sm font-semibold">
            📤 تصدير
          </button>
          <button onClick={openAdd} className="btn-primary text-sm font-semibold">
            + إضافة منتج
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab('list')}
          className={`btn text-sm font-semibold ${tab === 'list' ? 'btn-primary' : 'btn-ghost'}`}
        >
          📋 عرض القائمة
        </button>
        <button
          onClick={() => setTab('excel')}
          className={`btn text-sm font-semibold ${tab === 'excel' ? 'btn-primary' : 'btn-ghost'}`}
        >
          ⚡ إدخال سريع (Excel)
        </button>
      </div>

      {/* List View */}
      {tab === 'list' && (
        <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] overflow-hidden">
          <div className="flex gap-2.5 items-center p-3.5 border-b border-[#2e3245] flex-wrap">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 بحث بالاسم أو الكود..."
              className="flex-1 min-w-[200px] px-3.5 py-2 bg-[#222534] border border-[#2e3245] rounded-lg text-[#e8eaf0] text-sm outline-none focus:border-amber-500 transition-colors font-[Cairo]"
            />
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="min-w-[150px] px-3 py-2 bg-[#222534] border border-[#2e3245] rounded-lg text-[#e8eaf0] text-sm outline-none focus:border-amber-500 cursor-pointer font-[Cairo]"
            >
              <option value="">كل الفئات</option>
              {catOptions}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <Th style={{ width: 50 }}>#</Th>
                  <Th>الصورة</Th>
                  <Th>اسم المنتج</Th>
                  <Th>الكود</Th>
                  <Th>الفئة</Th>
                  <Th>سعر التكلفة</Th>
                  <Th>سعر البيع</Th>
                  <Th>الكمية</Th>
                  <Th>الإجراءات</Th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={9}>
                      <EmptyState icon="📦" text="لا توجد منتجات" />
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p, i) => {
                    const cat = categories.find((c) => c.id === p.cat);
                    const thumb = p.img ? (
                      <img src={p.img} className="w-11 h-11 rounded-lg object-cover block bg-[#222534] border border-[#2e3245]" alt={p.name} />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-[#222534] border border-[#2e3245] flex items-center justify-center text-xl">
                        {cat?.icon || '📦'}
                      </div>
                    );
                    return (
                      <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3 text-[#8b90a8] text-xs">{i + 1}</td>
                        <td className="px-4 py-3">{thumb}</td>
                        <td className="px-4 py-3">
                          <strong className="text-[#e8eaf0]">{p.name}</strong>
                          {p.desc && <div className="text-[11px] text-[#8b90a8] mt-0.5">{p.desc.substring(0, 40)}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <code className="text-xs bg-[#222534] px-1.5 py-0.5 rounded">{p.code || '-'}</code>
                        </td>
                        <td className="px-4 py-3">
                          {cat ? <Badge color="blue">{cat.icon || ''} {cat.name}</Badge> : '-'}
                        </td>
                        <td className="px-4 py-3 text-[#8b90a8]">{p.cost ? `${p.cost.toFixed(2)} ر.س` : '-'}</td>
                        <td className="px-4 py-3 font-bold text-amber-500">{(p.price || 0).toFixed(2)} ر.س</td>
                        <td className="px-4 py-3">
                          {p.qty !== undefined && p.qty !== '' ? (
                            <Badge color={typeof p.qty === 'number' && p.qty > 0 ? 'green' : 'red'}>
                              {p.qty} {p.unit || ''}
                            </Badge>
                          ) : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button onClick={() => openEdit(p.id)} className="btn-ghost btn-sm">✏️</button>
                            <button onClick={() => { if (confirm('هل أنت متأكد؟')) deleteProduct(p.id); }} className="btn-danger btn-sm">🗑</button>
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
      )}

      {/* Excel View */}
      {tab === 'excel' && (
        <div>
          <div className="flex gap-2 items-center mb-3">
            <span className="text-[13px] text-[#8b90a8]">💡 اضغط Enter أو Tab للانتقال بين الخانات</span>
            <button onClick={saveExcelRows} className="btn-success text-sm font-semibold">
              💾 حفظ الكل
            </button>
          </div>
          <div className="bg-[#1a1d27] border border-[#2e3245] rounded-[10px] overflow-hidden overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 w-10 text-center">#</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 min-w-[200px]">اسم المنتج *</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 min-w-[120px]">الكود</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 min-w-[150px]">الفئة</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 min-w-[120px]">سعر التكلفة</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 min-w-[120px]">سعر البيع *</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 min-w-[100px]">الكمية</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 min-w-[180px]">الوصف</th>
                  <th className="bg-amber-500 text-black px-3 py-2.5 text-[13px] font-bold whitespace-nowrap sticky top-0 z-10 w-12 text-center">🗑</th>
                </tr>
              </thead>
              <tbody>
                {excelRows.map((r, i) => (
                  <ExcelRow
                    key={r.id}
                    index={i}
                    row={r}
                    catOptions={catOptions}
                    onUpdate={updateExcelRow}
                    onRemove={removeExcelRow}
                    onAddRow={addExcelRow}
                  />
                ))}
              </tbody>
            </table>
            <button
              onClick={addExcelRow}
              className="w-full py-2.5 bg-transparent border-t border-[#2e3245] text-amber-500 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer hover:bg-amber-500/[0.08] transition-colors font-[Cairo]"
            >
              + إضافة صف جديد
            </button>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showModal && (
        <div className="modal-overlay open" onClick={(e) => { if (e.target === e.currentTarget) { setShowModal(false); resetForm(); } }}>
          <div className="modal w-[500px] max-w-[95vw]">
            <div className="modal-title">
              {editingId ? '✏️ تعديل المنتج' : '➕ إضافة منتج جديد'}
            </div>
            <div className="form-grid">
              <div className="form-group full">
                <label>صورة المنتج</label>
                <div
                  className="border-2 border-dashed border-[#2e3245] rounded-lg p-5 text-center cursor-pointer hover:border-amber-500 transition-colors relative overflow-hidden"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  {formImg ? (
                    <img src={formImg} className="max-w-full max-h-[120px] rounded-md mx-auto object-cover" alt="preview" />
                  ) : (
                    <div className="text-[#8b90a8] text-sm">📷 انقر لرفع صورة</div>
                  )}
                </div>
              </div>
              <div className="form-group full">
                <label>اسم المنتج *</label>
                <input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="أدخل اسم المنتج" />
              </div>
              <div className="form-group">
                <label>الكود / الباركود</label>
                <input value={formCode} onChange={(e) => setFormCode(e.target.value)} placeholder="مثال: SKU-001" />
              </div>
              <div className="form-group">
                <label>الفئة</label>
                <select value={formCat} onChange={(e) => setFormCat(e.target.value)}>
                  <option value="">بدون فئة</option>
                  {catOptions}
                </select>
              </div>
              <div className="form-group">
                <label>سعر التكلفة</label>
                <input type="number" value={formCost} onChange={(e) => setFormCost(e.target.value)} placeholder="0.00" min={0} step={0.01} />
              </div>
              <div className="form-group">
                <label>سعر البيع *</label>
                <input type="number" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} placeholder="0.00" min={0} step={0.01} />
              </div>
              <div className="form-group">
                <label>الكمية المتاحة</label>
                <input type="number" value={formQty} onChange={(e) => setFormQty(e.target.value)} placeholder="0" min={0} />
              </div>
              <div className="form-group">
                <label>الوحدة</label>
                <input value={formUnit} onChange={(e) => setFormUnit(e.target.value)} placeholder="مثال: قطعة، كجم، لتر" />
              </div>
              <div className="form-group full">
                <label>الوصف</label>
                <textarea value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="وصف اختياري للمنتج" rows={3} />
              </div>
            </div>
            <div className="modal-actions">
              <button
                onClick={() => { setShowModal(false); resetForm(); }}
                className="btn-ghost text-sm font-semibold"
              >
                إلغاء
              </button>
              <button onClick={handleSave} className="btn-primary text-sm font-semibold">
                💾 حفظ المنتج
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImport && (
        <div className="modal-overlay open" onClick={(e) => { if (e.target === e.currentTarget) setShowImport(false); }}>
          <div className="modal w-[420px]">
            <div className="modal-title">📥 استيراد منتجات (JSON)</div>
            <p className="text-[13px] text-[#8b90a8] mb-3.5">الصق بيانات JSON أو اختر ملفاً سبق تصديره</p>
            <input type="file" accept=".json" onChange={handleImportFile} className="mb-2.5 text-[13px]" />
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='[{"name":"منتج","price":10}]'
              className="h-[150px] mb-2.5"
            />
            <div className="modal-actions">
              <button onClick={() => setShowImport(false)} className="btn-ghost text-sm font-semibold">إلغاء</button>
              <button onClick={handleImport} className="btn-primary text-sm font-semibold">📥 استيراد</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function Th({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <th
      className="bg-[#222534] px-4 py-3 text-right text-xs font-bold text-[#8b90a8] uppercase tracking-wider border-b border-[#2e3245]"
      style={style}
    >
      {children}
    </th>
  );
}

// ===== EXCEL ROW COMPONENT =====
function ExcelRow({
  index,
  row,
  catOptions,
  onUpdate,
  onRemove,
  onAddRow,
}: {
  index: number;
  row: { id: string; name: string; code: string; cat: string; cost: string; price: string; qty: string; desc: string };
  catOptions: React.ReactNode;
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
  onAddRow: () => void;
}) {
  const inputsRef = useRef<Array<HTMLInputElement | HTMLSelectElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent, colIdx: number) => {
    if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      const rowEl = document.querySelectorAll('#excel-tbody tr')[index] as HTMLTableRowElement;
      if (!rowEl) return;
      const inputs = rowEl.querySelectorAll('input, select');
      if (colIdx < inputs.length - 1) {
        (inputs[colIdx + 1] as HTMLElement)?.focus();
      } else {
        const nextRow = document.querySelectorAll('#excel-tbody tr')[index + 1];
        if (nextRow) {
          (nextRow.querySelectorAll('input, select')[0] as HTMLElement)?.focus();
        } else {
          onAddRow();
        }
      }
    }
  };

  return (
    <tr data-rid={row.id} id="excel-tbody">
      <td className="text-center text-[#8b90a8] text-xs bg-[#222534] w-10">{index + 1}</td>
      <td className="p-0.5 border-b border-l border-[#2e3245]">
        <input
          ref={(el) => { inputsRef.current[0] = el; }}
          className="excel-input"
          value={row.name}
          onChange={(e) => onUpdate(row.id, 'name', e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, 0)}
          placeholder="اسم المنتج"
        />
      </td>
      <td className="p-0.5 border-b border-l border-[#2e3245]">
        <input
          className="excel-input"
          value={row.code}
          onChange={(e) => onUpdate(row.id, 'code', e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, 1)}
          placeholder="كود"
        />
      </td>
      <td className="p-0.5 border-b border-l border-[#2e3245]">
        <select
          className="excel-input"
          value={row.cat}
          onChange={(e) => onUpdate(row.id, 'cat', e.target.value)}
        >
          <option value="">-</option>
          {catOptions}
        </select>
      </td>
      <td className="p-0.5 border-b border-l border-[#2e3245]">
        <input
          className="excel-input"
          type="number"
          value={row.cost}
          onChange={(e) => onUpdate(row.id, 'cost', e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, 3)}
          placeholder="0.00"
        />
      </td>
      <td className="p-0.5 border-b border-l border-[#2e3245]">
        <input
          className="excel-input"
          type="number"
          value={row.price}
          onChange={(e) => onUpdate(row.id, 'price', e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, 4)}
          placeholder="0.00"
        />
      </td>
      <td className="p-0.5 border-b border-l border-[#2e3245]">
        <input
          className="excel-input"
          type="number"
          value={row.qty}
          onChange={(e) => onUpdate(row.id, 'qty', e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, 5)}
          placeholder="0"
        />
      </td>
      <td className="p-0.5 border-b border-l border-[#2e3245]">
        <input
          className="excel-input"
          value={row.desc}
          onChange={(e) => onUpdate(row.id, 'desc', e.target.value)}
          placeholder="وصف"
        />
      </td>
      <td className="p-0.5 border-b border-[#2e3245] text-center w-12">
        <button onClick={() => onRemove(row.id)} className="btn-danger btn-sm btn-icon">×</button>
      </td>
    </tr>
  );
}
