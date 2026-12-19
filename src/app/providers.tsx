'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

import { ToastProvider } from '@/components/ui/ToastProvider';
import { MaintenanceGate } from '@/features/platform';
import { retryQuery } from '@/lib/retry';

export function Providers({ children }: { children: ReactNode }) {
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
        <MaintenanceGate>{children}</MaintenanceGate>
      </ToastProvider>
    </QueryClientProvider>
  );
}
