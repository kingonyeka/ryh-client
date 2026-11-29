'use client';

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { Toast } from './Toast';

export const TOAST_DURATION_MS = 6000;

type ToastMessage = { title: string; description?: string };
type ActiveToast = ToastMessage & { id: number };

type ToastContextValue = {
  show: (message: ToastMessage) => void;
  dismiss: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Shows one toast at a time. Lives at the app root so a toast queued just before navigating
 * (e.g. "Welcome to Reclaim") still appears on the next page.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const nextId = useRef(0);

  const show = useCallback((message: ToastMessage) => {
    nextId.current += 1;
    setIsPaused(false);
    setToast({ ...message, id: nextId.current });
  }, []);
  const dismiss = useCallback(() => setToast(null), []);

  // Auto-dismiss, paused while the pointer is over the toast or it has focus.
  useEffect(() => {
    if (!toast || isPaused) return;
    const timer = setTimeout(dismiss, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, isPaused, dismiss]);

  useEffect(() => {
    if (!toast) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') dismiss();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toast, dismiss]);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext value={value}>
      {children}
      {/* The live region is always present so screen readers announce toasts added to it. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-6 top-21 z-50 lg:inset-x-auto lg:right-17 lg:w-96"
      >
        {toast && (
          <Toast
            key={toast.id}
            title={toast.title}
            description={toast.description}
            onPointerEnter={() => setIsPaused(true)}
            onPointerLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
          />
        )}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const context = use(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside <ToastProvider>.');
  }
  return context;
}
