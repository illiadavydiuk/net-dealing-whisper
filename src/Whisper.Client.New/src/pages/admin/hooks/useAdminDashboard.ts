import type { AdminDashboardData, AdminErrorType } from '../types/admin.ts'
import { useCallback, useEffect, useRef, useState } from 'react'
import agentService from '../../../shared/api/agent.ts'
import { isDashboardEqual } from '../helpers/adminHelpers.ts'
import { isAxiosError } from 'axios'

const POLL_INTERVAL_MS = 15_000

export function useAdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<AdminErrorType>(null)
  const [lastUpdated, setLastUpdated] = useState<Date>()

  const dataRef = useRef<AdminDashboardData | null>(null)

  const fetchStats = useCallback(async (signal?: AbortSignal) => {
    try {
      const nextData = await agentService.Admin.getDashboardData(signal)

      if (signal?.aborted) return

      setError(null)

      if (!isDashboardEqual(dataRef.current, nextData)) {
        dataRef.current = nextData
        setData(nextData)
        setLastUpdated(new Date())
      }
    } catch (err) {
      if (
        signal?.aborted ||
        (isAxiosError(err) && err.code === 'ERR_CANCELED')
      ) {
        return
      }

      if (isAxiosError(err) && err.response?.status === 403) {
        setError('forbidden')
      } else if (!dataRef.current) {
        setError('network')
      }
      console.error('Admin dashboard fetch error:', err)
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>
    let controller = new AbortController()
    let isMounted = true

    const scheduleNextPoll = () => {
      if (!isMounted || document.hidden) return
      timeoutId = setTimeout(runPoll, POLL_INTERVAL_MS)
    }

    const runPoll = async () => {
      controller.abort()
      controller = new AbortController()
      await fetchStats(controller.signal)
      scheduleNextPoll()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearTimeout(timeoutId)
        controller.abort()
      } else {
        runPoll()
      }
    }

    runPoll()
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      isMounted = false
      clearTimeout(timeoutId)
      controller.abort()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [fetchStats])

  return {
    data,
    loading,
    error,
    lastUpdated,
    refetch: () => fetchStats(),
  }
}
