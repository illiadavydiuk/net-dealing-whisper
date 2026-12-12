import type { StatPoint } from '../types/admin.ts'
import { memo } from 'react'
import { Activity } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface MessagesChartProps {
  stats: StatPoint[]
}

export const MessagesChart = memo(({ stats }: MessagesChartProps) => {
  return (
    <div className="p-8 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm relative overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-1">
            Activity
          </p>
          <h4 className="text-xl font-black text-[#111] tracking-tight">
            Messages Flow
          </h4>
        </div>
        <Activity className="w-5 h-5 text-[#64B59D] opacity-20" />
      </div>

      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats}>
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
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{
                borderRadius: '20px',
                border: 'none',
                boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
              }}
            />
            <Bar
              dataKey="value"
              fill="#64B59D"
              radius={[10, 10, 10, 10]}
              barSize={30}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
})
