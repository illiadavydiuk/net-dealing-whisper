import { ArrowUpRight } from 'lucide-react'
import type { StatisticsCardProps } from '../types/admin.ts'
import { memo } from 'react'

export const StatisticsCard = memo(
  ({ title, value, Icon, hexColor }: StatisticsCardProps) => {
    return (
      <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 group relative overflow-hidden">
        <div
          className="absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-[0.03] group-hover:scale-150 transition-transform duration-700"
          style={{ backgroundColor: hexColor }}
        />
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div
            className="p-3 rounded-2xl"
            style={{ backgroundColor: `${hexColor}15` }}
          >
            <Icon className="w-6 h-6" style={{ color: hexColor }} />
          </div>
          <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-[#348F96] transition-colors" />
        </div>
        <div className="relative z-10">
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">
            {title}
          </p>
          <h3 className="text-4xl font-black text-[#111] tracking-tighter">
            {value}
          </h3>
        </div>
      </div>
    )
  },
)
