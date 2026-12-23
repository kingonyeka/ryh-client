'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

import { ToastProvider } from '@/components/ui/ToastProvider';
import { ChelseaProvider } from '@/features/chelsea';
import { MaintenanceGate } from '@/features/platform';
import { useRecordPageHistory } from '@/hooks/usePageHistory';
import { retryQuery } from '@/lib/retry';

export function Providers({ children }: { children: ReactNode }) {
  // Back links return to where the member came from.
  useRecordPageHistory();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60_000, retry: retryQuery, refetchOnWindowFocus: false },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        {/* Above the layouts, so a chat with Chelsea carries on from page to page. */}
        <ChelseaProvider>
          <MaintenanceGate>{children}</MaintenanceGate>
        </ChelseaProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
