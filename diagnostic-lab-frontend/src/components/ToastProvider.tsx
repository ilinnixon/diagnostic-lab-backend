// src/components/ToastProvider.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import './toast.css';

type Toast = { id: number; text: string; type?: 'info'|'success'|'error' };

const ToastContext = createContext<{ show: (text: string, type?: Toast['type']) => void } | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((text: string, type: Toast['type'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random()*1000);
    setToasts(t => [...t, { id, text, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="toast-root">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type || 'info'}`}>{t.text}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
