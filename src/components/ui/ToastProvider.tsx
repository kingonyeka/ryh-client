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

import { cn } from '@/lib/utils';

import { Toast } from './Toast';

export const TOAST_DURATION_MS = 6000;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** One follow-up the member can take from the toast, e.g. Undo. Choosing it closes the toast. */
export type ToastAction = { label: string; onClick: () => void };

type ToastMessage = { title: string; description?: string; action?: ToastAction };
type ActiveToast = ToastMessage & { id: number };

type ToastContextValue = {
  show: (message: ToastMessage) => void;
  dismiss: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function prefersReducedMotion() {
  return window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
}

/**
 * Shows one toast at a time. Lives at the app root so a toast queued just before navigating
 * (e.g. "Welcome to Reclaim") still appears on the next page.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  // True while the exit animation plays; the toast is removed when it ends.
  const [isLeaving, setIsLeaving] = useState(false);
  const nextId = useRef(0);

  const show = useCallback((message: ToastMessage) => {
    nextId.current += 1;
    setIsPaused(false);
    setIsLeaving(false);
    setToast({ ...message, id: nextId.current });
  }, []);

  const dismiss = useCallback(() => {
    // With reduced motion there is no exit animation, so remove the toast straight away.
    if (prefersReducedMotion()) {
      setToast(null);
      return;
    }
    setIsLeaving(true);
  }, []);

  function handleAnimationEnd() {
    if (!isLeaving) return;
    setIsLeaving(false);
    setToast(null);
  }

  // Auto-dismiss, paused while the pointer is over the toast or it has focus.
  useEffect(() => {
    if (!toast || isPaused || isLeaving) return;
    const timer = setTimeout(dismiss, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, isPaused, isLeaving, dismiss]);

  useEffect(() => {
    if (!toast || isLeaving) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') dismiss();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toast, isLeaving, dismiss]);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext value={value}>
      {children}
      {/* The live region is always present so screen readers announce toasts added to it. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-6 top-21 z-50 md:inset-x-auto md:right-8 md:w-96 lg:right-17"
      >
        {toast && (
          <Toast
            key={toast.id}
            title={toast.title}
            description={toast.description}
            action={
              toast.action && {
                label: toast.action.label,
                onClick: () => {
                  toast.action?.onClick();
                  dismiss();
                },
              }
            }
            className={cn(
              isLeaving ? 'animate-toast-out' : 'animate-toast-in',
              'motion-reduce:animate-none',
            )}
            onAnimationEnd={handleAnimationEnd}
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
