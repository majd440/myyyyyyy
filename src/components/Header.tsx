import { useState, useRef, useEffect } from 'react';
import type { PageId } from '@/types';

interface HeaderProps {
  currentPage: PageId;
  onPageChange: (page: PageId) => void;
  onSync: () => void;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
  lastSync: string;
}

const pages: { id: PageId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'الرئيسية', icon: '📊' },
  { id: 'pos', label: 'نقطة البيع', icon: '🛒' },
  { id: 'products', label: 'المنتجات', icon: '📦' },
  { id: 'categories', label: 'الفئات', icon: '🏷️' },
  { id: 'sales', label: 'المبيعات', icon: '📋' },
];

export function Header({ currentPage, onPageChange, onSync, syncStatus, lastSync }: HeaderProps) {
  const [showHelp, setShowHelp] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const helpRef = useRef<HTMLDivElement>(null);

  // Close help on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) {
        setShowHelp(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Check install availability
  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setShowInstall(!isStandalone && !isIOS);
  }, []);

  const syncIcon = syncStatus === 'syncing' ? '🔄' : syncStatus === 'success' ? '✅' : syncStatus === 'error' ? '⚠️' : '🔄';
  const syncLabel = syncStatus === 'syncing' ? 'جاري...' : syncStatus === 'success' ? 'تم!' : syncStatus === 'error' ? 'خطأ' : 'مزامنة';

  return (
    <header className="bg-[#1a1d27] border-b-2 border-amber-500 px-6 h-[60px] flex items-center justify-between sticky top-0 z-50">
      <div className="text-xl font-black text-amber-500 tracking-tight">
        نظام <span className="text-[#e8eaf0]">المبيعات</span>
      </div>

      <nav className="flex items-center gap-1">
        {pages.map((p) => (
          <button
            key={p.id}
            onClick={() => onPageChange(p.id)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              currentPage === p.id
                ? 'bg-amber-500 text-black'
                : 'text-[#8b90a8] hover:bg-[#222534] hover:text-[#e8eaf0]'
            }`}
          >
            {p.icon} {p.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        {/* Install PWA button */}
        {showInstall && (
          <button
            onClick={() => {
              // @ts-expect-error
              if (window.deferredPrompt) {
                // @ts-expect-error
                window.deferredPrompt.prompt();
              }
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#222534] text-[#8b90a8] hover:bg-[#2e3245] hover:text-[#e8eaf0] border border-[#2e3245] transition-all"
            title="تثبيت التطبيق"
          >
            📲 تثبيت
          </button>
        )}

        {/* Sync button */}
        <button
          onClick={onSync}
          disabled={syncStatus === 'syncing'}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
            syncStatus === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : syncStatus === 'error'
              ? 'bg-red-500/10 text-red-400 border-red-500/30'
              : 'bg-[#222534] text-[#8b90a8] border-[#2e3245] hover:bg-amber-500/10 hover:text-amber-400 hover:border-amber-500/30'
          }`}
          title={`آخر مزامنة: ${new Date(lastSync).toLocaleString('ar-SA')}`}
        >
          {syncIcon} {syncLabel}
        </button>

        {/* Help dropdown */}
        <div className="relative" ref={helpRef}>
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#222534] text-[#8b90a8] border border-[#2e3245] hover:bg-[#2e3245] hover:text-[#e8eaf0] transition-all"
          >
            ❓ مساعدة
          </button>
          {showHelp && (
            <div className="absolute left-0 top-full mt-2 w-80 bg-[#1a1d27] border border-[#2e3245] rounded-xl p-4 shadow-2xl z-50">
              <h3 className="text-amber-500 font-bold mb-2">📌 كيفية المزامنة</h3>
              <div className="text-xs text-[#8b90a8] space-y-2 leading-relaxed">
                <p><strong className="text-[#e8eaf0]">1.</strong> اضغط زر <strong className="text-amber-500">"مزامنة"</strong> لتحميل أحدث بيانات من data.json</p>
                <p><strong className="text-[#e8eaf0]">2.</strong> بعد كل تعديل، اضغط <strong className="text-amber-500">"تصدير"</strong> لتحميل data.json المُحدّث</p>
                <p><strong className="text-[#e8eaf0]">3.</strong> استبدل ملف data.json في GitHub بالملف الجديد</p>
                <p><strong className="text-[#e8eaf0]">4.</strong> على الجهاز الآخر، اضغط <strong className="text-amber-500">"مزامنة"</strong> لتحميل البيانات الجديدة</p>
                <div className="border-t border-[#2e3245] pt-2 mt-2">
                  <p className="text-emerald-400">✅ يعمل بدون إنترنت بعد التحميل الأول</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
