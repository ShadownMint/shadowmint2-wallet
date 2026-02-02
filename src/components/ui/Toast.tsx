
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

type Toast = { id: number; message: string; type?: 'info' | 'success' | 'error'; duration?: number };
type ToastCtx = { show: (msg: string, type?: Toast['type'], duration?: number) => void };

const ToastContext = createContext<ToastCtx | null>(null);
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider/>');
  return ctx;
}
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const show = useCallback((message: string, type: Toast['type'] = 'success', duration = 1800) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type, duration }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), duration);
  }, []);
  const value = useMemo(() => ({ show }), [show]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="sm-toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className={`sm-toast ${t.type || 'info'}`}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
