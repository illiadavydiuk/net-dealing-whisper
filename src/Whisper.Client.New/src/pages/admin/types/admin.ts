import type { LucideIcon } from 'lucide-react'

export interface AdminDashboardData {
  totalUsers: number
  onlineNow: number
  totalMessages: number
  activeDevices: number
  registrationStats: StatPoint[]
  messageStats: StatPoint[]
}

export interface AdminDashboardProps {
  data: {
    totalUsers: number
    onlineNow: number
    totalMessages: number
    activeDevices: number
    registrationStats: StatPoint[]
    messageStats: StatPoint[]
  }
  lastUpdated: Date
}

export interface StatisticsCardProps {
  title: string
  value: number
  Icon: LucideIcon
  hexColor: string
}

export interface StatPoint {
  label: string
  value: number
}

export type AdminErrorType = 'forbidden' | 'network' | null
