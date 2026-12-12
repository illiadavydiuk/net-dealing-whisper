import { memo, useId, useMemo } from 'react'
import type { StatPoint } from '../types/admin.ts'
import { TrendingUp } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface RegistrationsChartProps {
  stats: StatPoint[]
}

export const RegistrationsChart = memo(({ stats }: RegistrationsChartProps) => {
  const gradientId = useId()
  const chartData = useMemo(() => [...stats].reverse(), [stats])

  return (
    <div className="p-8 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm relative overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-1">
            Analytics
          </p>
          <h4 className="text-xl font-black text-[#111] tracking-tight">
            Registrations
          </h4>
        </div>
        <TrendingUp className="w-5 h-5 text-[#348F96] opacity-20" />
      </div>

      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#348F96" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#348F96" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f1f5f9"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
              dy={10}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                borderRadius: '20px',
                border: 'none',
                boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                padding: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#348F96"
              strokeWidth={4}
              fill={`url(#${gradientId})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
})
