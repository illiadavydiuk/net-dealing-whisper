import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import agentService from '../../../shared/api/agent.ts'
import { queryKeys } from '../../../shared/api/queryKeys.ts'
import type { AdminErrorType } from '../types/admin.ts'

const POLL_INTERVAL_MS = 15_000

export function useAdminDashboard() {
  const query = useQuery({
    queryKey: queryKeys.admin.dashboard,
    queryFn: ({ signal }) => agentService.Admin.getDashboardData(signal),
    staleTime: POLL_INTERVAL_MS,
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: 'always',
  })
  useEffect(() => {
    if (query.error) {
      console.error('Admin dashboard fetch error:', query.error)
    }
  }, [query.error])

  let error: AdminErrorType = null
  if (isAxiosError(query.error) && query.error.response?.status === 403) {
    error = 'forbidden'
  } else if (query.error && !query.data) {
    error = 'network'
  }

  return {
    data: query.data ?? null,
    loading: query.isPending,
    error,
    lastUpdated: new Date(query.dataUpdatedAt),
    refetch: query.refetch,
  }
}
