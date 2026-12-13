import { AdminDashboard } from './components/AdminDashboard'
import { Loader2, ShieldAlert, WifiOff } from 'lucide-react'
import { useAdminDashboard } from './hooks/useAdminDashboard.ts'

export default function AdminPage() {
  const { data, loading, error, lastUpdated, refetch } = useAdminDashboard()

  if (loading) {
    return (
      <main
        className="h-screen w-screen flex items-center justify-center bg-[#f9fafb]"
        aria-label="Завантаження панелі адміністратора"
      >
        <Loader2 className="w-10 h-10 text-[#348F96] animate-spin" />
      </main>
    )
  }

  if (error === 'forbidden') {
    return (
      <main className="h-screen flex flex-col items-center justify-center gap-3 text-red-500">
        <ShieldAlert className="w-10 h-10" />
        <h1 className="font-bold">Access denied</h1>
      </main>
    )
  }

  if (error === 'network' || !data) {
    return (
      <main className="h-screen flex flex-col items-center justify-center gap-4 text-gray-600">
        <WifiOff className="w-10 h-10 text-gray-400" />
        <h1 className="font-bold">Could not load the data</h1>
        <button
          type="button"
          onClick={() => void refetch()}
          className="px-5 py-2.5 rounded-xl bg-[#348F96] text-white text-sm font-bold hover:opacity-90 transition-opacity"
        >
          Try again
        </button>
      </main>
    )
  }

  return <AdminDashboard data={data} lastUpdated={lastUpdated} />
}
