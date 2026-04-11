import { QueryClient } from '@tanstack/react-query'

export type QueryClientOptions = {
  readonly retry?: boolean
  readonly gcTime?: number
  readonly staleTime?: number
}

export function createAppQueryClient(
  overrides: QueryClientOptions = {},
): QueryClient {
  const retry = overrides.retry ?? true
  const gcTime = overrides.gcTime ?? 5 * 60 * 1000
  const staleTime = overrides.staleTime ?? 5 * 60 * 1000

  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime,
        gcTime,
        retry: retry ? 1 : false,
        refetchOnWindowFocus: false,
      },
    },
  })
}

export function createTestQueryClient(): QueryClient {
  return createAppQueryClient({ retry: false, gcTime: 0, staleTime: 0 })
}
