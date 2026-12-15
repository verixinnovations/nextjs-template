'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toast } from '@heroui/react';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  // 1. Initialize the client inside useState so it persists across renders
  // but is unique to this specific request/session.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
      <Toast.Provider />
    </QueryClientProvider>
  );
}
