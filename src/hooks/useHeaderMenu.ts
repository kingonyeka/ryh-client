'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A button in the header that opens a panel under it. Esc (focus goes back to the button), a
 * click outside, or moving to another page closes it.
 */
export function useHeaderMenu<Panel extends HTMLElement>() {
  const pathname = usePathname();
  // The page the menu was opened on: navigating anywhere else closes it without an effect.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const isOpen = openedOn === pathname;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<Panel>(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  /** Opens it on the page showing now, even from a toast that outlived the page it came up on. */
  const open = useCallback(() => setOpenedOn(pathnameRef.current), []);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpenedOn(null);
      buttonRef.current?.focus();
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        setOpenedOn(null);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  return {
    pathname,
    isOpen,
    buttonRef,
    panelRef,
    open,
    toggle: () => setOpenedOn(isOpen ? null : pathname),
    close: () => setOpenedOn(null),
  };
}
