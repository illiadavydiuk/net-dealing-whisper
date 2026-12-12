import type { AdminDashboardData } from '../types/admin.ts'

export function isDashboardEqual(
  prev: AdminDashboardData | null,
  next: AdminDashboardData,
): boolean {
  if (!prev) return false

  if (
    prev.totalUsers !== next.totalUsers ||
    prev.onlineNow !== next.onlineNow ||
    prev.totalMessages !== next.totalMessages ||
    prev.activeDevices !== next.activeDevices ||
    prev.registrationStats.length !== next.registrationStats.length ||
    prev.messageStats.length !== next.messageStats.length
  ) {
    return false
  }

  for (let i = 0; i < next.registrationStats.length; i++) {
    if (
      prev.registrationStats[i].label !== next.registrationStats[i].label ||
      prev.registrationStats[i].value !== next.registrationStats[i].value
    ) {
      return false
    }
  }

  for (let i = 0; i < next.messageStats.length; i++) {
    if (
      prev.messageStats[i].label !== next.messageStats[i].label ||
      prev.messageStats[i].value !== next.messageStats[i].value
    ) {
      return false
    }
  }

  return true
}
