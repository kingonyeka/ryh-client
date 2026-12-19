'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { usePlatformStatus } from '../hooks/usePlatformStatus';
import { MaintenanceScreen } from './MaintenanceScreen';

// The design system preview is a developer page; it stays open.
const ALWAYS_OPEN = ['/design-system'];

/**
 * Shows "We'll be right back" instead of any page while maintenance mode is on. The page shows
 * until the status says otherwise, so a slow or failed status check never hides the site.
 */
export function MaintenanceGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const status = usePlatformStatus();
  const maintenance = status.data?.maintenance;
  const isOpen = ALWAYS_OPEN.some((path) => pathname.startsWith(path));

  if (!maintenance?.enabled || isOpen) return children;
  return (
    <MaintenanceScreen
      message={maintenance.message}
      endsAt={maintenance.endsAt}
      isRetrying={status.isFetching}
      onRetry={() => void status.refetch()}
    />
  );
}
