import { AdminDashboard } from './components/AdminDashboard'
import { Loader2, ShieldAlert, WifiOff } from 'lucide-react'
import { useAdminDashboard } from './hooks/useAdminDashboard.ts'

export default function AdminPage() {
  const { data, loading, error, lastUpdated, refetch } = useAdminDashboard()

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#f9fafb]">
        <Loader2 className="w-10 h-10 text-[#348F96] animate-spin" />
      </div>
    )
  }

  if (error === 'forbidden') {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-3 text-red-500">
        <ShieldAlert className="w-10 h-10" />
        <p className="font-bold">Доступ заборонено</p>
      </div>
    )
  }

  if (error === 'network' || !data) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 text-gray-600">
        <WifiOff className="w-10 h-10 text-gray-400" />
        <p className="font-bold">Не вдалося завантажити дані панелі</p>
        <button
          onClick={refetch}
          className="px-5 py-2.5 rounded-xl bg-[#348F96] text-white text-sm font-bold hover:opacity-90 transition-opacity"
        >
          Спробувати ще раз
        </button>
      </div>
    )
  }

  return <AdminDashboard data={data} lastUpdated={lastUpdated} />
}
