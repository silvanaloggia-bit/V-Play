import { plans } from '../data/initialData'
import type { User } from '../types/user'
import { getDateInDays } from './formatDate'

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24
export const PLAN_WARNING_DAYS = 7

export function hasActivePlan(user: User | null | undefined): boolean {
  if (!user || user.role !== 'subscriber') return false
  if (!user.planId || !user.planEndDate) return false
  return user.planEndDate >= getDateInDays(0)
}

export function getDaysUntilPlanEnds(planEndDate: string): number {
  const endDate = new Date(`${planEndDate}T00:00:00`)
  const today = new Date(`${getDateInDays(0)}T00:00:00`)
  return Math.round((endDate.getTime() - today.getTime()) / MILLISECONDS_PER_DAY)
}

export function hasPlanNotice(user: User | null | undefined): boolean {
  if (!user || user.role !== 'subscriber') return false
  const hasKnownPlan = plans.some((plan) => plan.id === user.planId)
  if (!hasKnownPlan) return false
  if (!hasActivePlan(user) || !user.planEndDate) return true
  return getDaysUntilPlanEnds(user.planEndDate) <= PLAN_WARNING_DAYS
}
