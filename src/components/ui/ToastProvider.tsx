'use client';

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';

import { cn } from '@/lib/utils';

import { Toast } from './Toast';

export const TOAST_DURATION_MS = 4000;
/** More than this and the oldest toast makes way. */
export const MAX_TOASTS = 3;
/** A sideways swipe this far (px) dismisses a toast on touch screens. */
const SWIPE_DISMISS_PX = 80;
/** How far a swipe fades the toast out completely (px). */
const SWIPE_FADE_PX = 240;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** One follow-up the member can take from the toast, e.g. Undo. Choosing it closes the toast. */
export type ToastAction = { label: string; onClick: () => void };

type ToastMessage = {
  title: string;
  description?: string;
  /** Instead of the green tick. */
  icon?: ReactNode;
  action?: ToastAction;
  /** Shown after `action` (C·A3: "View my plan", then Undo). */
  secondaryAction?: ToastAction;
};
type ActiveToast = ToastMessage & { id: number; isLeaving: boolean };

type ToastContextValue = {
  show: (message: ToastMessage) => void;
  /** Closes the newest toast. */
  dismiss: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

// Touch and pen swipe; everything else (mouse, or a pointer that doesn't say) hovers.
function isMouseLike(event: PointerEvent<HTMLElement>) {
  return event.pointerType !== 'touch' && event.pointerType !== 'pen';
}

function prefersReducedMotion() {
  return window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false;
}

/**
 * Shows up to three toasts, newest on top. Lives at the app root so a toast queued just before
 * navigating (e.g. "Welcome to Reclaim") still appears on the next page.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ActiveToast[]>([]);
  const nextId = useRef(0);

  const remove = useCallback((id: number) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  // Leaving toasts play their exit; with reduced motion there is none, so they go at once.
  const close = useCallback((list: ActiveToast[], id: number) => {
    if (prefersReducedMotion()) return list.filter((toast) => toast.id !== id);
    return list.map((toast) => (toast.id === id ? { ...toast, isLeaving: true } : toast));
  }, []);

  const dismissToast = useCallback(
    (id?: number) => {
      setToasts((list) => {
        const target = id ?? list.findLast((toast) => !toast.isLeaving)?.id;
        return target === undefined ? list : close(list, target);
      });
    },
    [close],
  );

  const show = useCallback(
    (message: ToastMessage) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((list) => {
        const showing = list.filter((toast) => !toast.isLeaving);
        const next = [...list, { ...message, id, isLeaving: false }];
        const oldest = showing[0];
        return showing.length >= MAX_TOASTS && oldest ? close(next, oldest.id) : next;
      });
    },
    [close],
  );

  const hasToast = toasts.some((toast) => !toast.isLeaving);
  useEffect(() => {
    if (!hasToast) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') dismissToast();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasToast, dismissToast]);

  const value = useMemo(() => ({ show, dismiss: () => dismissToast() }), [show, dismissToast]);

  return (
    <ToastContext value={value}>
      {children}
      {/* The live region is always present so screen readers announce toasts added to it. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-6 top-21 z-50 flex flex-col md:inset-x-auto md:right-8 md:w-96 lg:right-17"
      >
        {[...toasts].reverse().map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} onRemoved={remove} />
        ))}
      </div>
    </ToastContext>
  );
}

type ToastItemProps = {
  toast: ActiveToast;
  onDismiss: (id: number) => void;
  onRemoved: (id: number) => void;
};

/**
 * One toast: closes itself after TOAST_DURATION_MS, holding while hovered, focused or being
 * swiped (the time left is kept, and the progress bar holds with it).
 */
function ToastItem({ toast, onDismiss, onRemoved }: ToastItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef(0);
  const remainingMs = useRef(TOAST_DURATION_MS);
  const isPaused = isHovered || isFocused || isDragging;
  const { id, isLeaving } = toast;

  useEffect(() => {
    if (isPaused || isLeaving) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => onDismiss(id), remainingMs.current);
    return () => {
      clearTimeout(timer);
      remainingMs.current = Math.max(0, remainingMs.current - (Date.now() - startedAt));
    };
  }, [id, isLeaving, isPaused, onDismiss]);

  // Swipe sideways to dismiss: touch and pen only, so mouse users can still select text.
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (isMouseLike(event) || isLeaving) return;
    dragStart.current = event.clientX;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragX(0);
    setIsDragging(true);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setDragX(event.clientX - dragStart.current);
  }

  function handlePointerEnd() {
    if (!isDragging) return;
    setIsDragging(false);
    if (Math.abs(dragX) >= SWIPE_DISMISS_PX) {
      onDismiss(id);
      return;
    }
    setDragX(0);
  }

  // Choosing an action also closes the toast.
  const closing = (action: ToastAction | undefined) =>
    action && {
      label: action.label,
      onClick: () => {
        action.onClick();
        onDismiss(id);
      },
    };

  return (
    // Collapses its own height as it leaves, so the toasts below slide up instead of jumping.
    <div
      className={cn(
        'grid transition-[grid-template-rows,margin] duration-300 ease-out motion-reduce:transition-none',
        isLeaving ? 'mb-0 grid-rows-[0fr]' : 'mb-3 grid-rows-[1fr]',
      )}
    >
      <div className="min-h-0">
        <Toast
          title={toast.title}
          description={toast.description}
          icon={toast.icon}
          action={closing(toast.action)}
          secondaryAction={closing(toast.secondaryAction)}
          progress={{ durationMs: TOAST_DURATION_MS, isPaused: isPaused || isLeaving }}
          className={cn(
            isLeaving ? 'animate-toast-out' : 'animate-toast-in',
            'touch-pan-y motion-reduce:animate-none',
            !isDragging && 'transition-[translate,opacity] duration-200',
          )}
          style={{
            translate: dragX ? `${dragX}px 0` : undefined,
            opacity: dragX ? Math.max(0, 1 - Math.abs(dragX) / SWIPE_FADE_PX) : undefined,
          }}
          onAnimationEnd={(event) => {
            if (isLeaving && event.target === event.currentTarget) onRemoved(id);
          }}
          data-toast=""
          onPointerEnter={(event) => isMouseLike(event) && setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </div>
    </div>
  );
}

export function useToast() {
  const context = use(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside <ToastProvider>.');
  }
  return context;
}
