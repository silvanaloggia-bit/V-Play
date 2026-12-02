import type { User } from '../types/user'
import { getDateInDays } from './formatDate'

export function hasActivePlan(user: User | null | undefined): boolean {
  if (!user || user.role !== 'subscriber') return false
  if (!user.planId || !user.planEndDate) return false
  return user.planEndDate >= getDateInDays(0)
}
