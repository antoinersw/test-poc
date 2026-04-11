import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'

import { createAppQueryClient } from '#/lib/query-client'

type AppProvidersProps = {
  readonly children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(() => createAppQueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {import.meta.env.DEV ? <ReactQueryDevtoolsLazy /> : null}
    </QueryClientProvider>
  )
}

function ReactQueryDevtoolsLazy() {
  const [Devtools, setDevtools] = useState<
    null | React.ComponentType<{ initialIsOpen?: boolean }>
  >(null)

  useEffect(() => {
    void import('@tanstack/react-query-devtools').then((m) => {
      setDevtools(() => m.ReactQueryDevtools)
    })
  }, [])

  if (!Devtools) {
    return null
  }
  return <Devtools initialIsOpen={false} />
}
