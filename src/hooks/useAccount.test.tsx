import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { ACCOUNT_QUERY_KEY, getCurrentAccount } from '@/lib/auth';

import { useAccount } from './useAccount';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));

function Page() {
  const account = useAccount();
  return account.isPending ? <p role="status">Loading</p> : <h1>Signed out</h1>;
}

const page = (client: QueryClient) => (
  <QueryClientProvider client={client}>
    <Page />
  </QueryClientProvider>
);

describe('useAccount', () => {
  it("matches the server's loading page even when the answer is already here", async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    const root = document.createElement('div');
    document.body.append(root);
    root.innerHTML = renderToString(page(new QueryClient()));
    expect(screen.getByRole('status')).toBeInTheDocument();

    // The header has already asked, and knows.
    const client = new QueryClient();
    client.setQueryData(ACCOUNT_QUERY_KEY, null);
    const onRecoverableError = jest.fn();
    await act(async () => void hydrateRoot(root, page(client), { onRecoverableError }));

    expect(screen.getByRole('heading', { name: 'Signed out' })).toBeInTheDocument();
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
