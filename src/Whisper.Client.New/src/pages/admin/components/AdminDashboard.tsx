import { useMemo } from 'react'
import { Users, Zap, MessageSquare, Smartphone } from 'lucide-react'
import type { AdminDashboardProps } from '../types/admin.ts'
import { StatisticsCard } from './StatisticsCard.tsx'
import { RegistrationsChart } from './RegistrationsChart.tsx'
import { MessagesChart } from './MessagesChart.tsx'

export const AdminDashboard = ({ data, lastUpdated }: AdminDashboardProps) => {
  const sortedRegistrationStats = useMemo(
    () => [...data.registrationStats].reverse(),
    [data.registrationStats],
  )
  const sortedMessagesStats = useMemo(
    () => [...data.messageStats],
    [data.messageStats],
  )

  return (
    <main className="flex-1 bg-[#f9fafb] p-8 min-h-screen overflow-y-auto">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-4 bg-[#347D67]" />
            <h1 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
              Admin Control
            </h1>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            Last Update
          </p>
          <p className="text-sm font-black text-[#347D67]">
            {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
      </header>

      <section
        aria-label="Статистика панелі адміністратора"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
      >
        <StatisticsCard
          title="Total Users"
          value={data.totalUsers}
          Icon={Users}
          hexColor="#348F96"
        />
        <StatisticsCard
          title="Online Now"
          value={data.onlineNow}
          Icon={Zap}
          hexColor="#64B59D"
        />
        <StatisticsCard
          title="Messages"
          value={data.totalMessages}
          Icon={MessageSquare}
          hexColor="#2D6BA3"
        />
        <StatisticsCard
          title="Devices"
          value={data.activeDevices}
          Icon={Smartphone}
          hexColor="#f97316"
        />
      </section>

      <section
        aria-label="Графіки панелі адміністратора"
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        <RegistrationsChart stats={sortedRegistrationStats} />

        <MessagesChart stats={sortedMessagesStats} />
      </section>

      <div className="mt-12 text-center">
        <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.5em]">
          Whisper Protocol Dashboard
        </p>
      </div>
    </main>
  )
}
