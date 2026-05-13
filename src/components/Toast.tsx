import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold shadow-lg animate-slide-up border ${
        type === 'success'
          ? 'border-emerald-500/50 bg-[#1a1d27] text-emerald-400'
          : 'border-red-500/50 bg-[#1a1d27] text-red-400'
      }`}
    >
      <span className="text-base">{type === 'success' ? '✅' : '❌'}</span>
      {message}
    </div>
  );
}
