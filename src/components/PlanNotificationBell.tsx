import Dropdown from 'react-bootstrap/Dropdown'
import { Link } from 'react-router'
import { plans } from '../data/initialData'
import { useAuth } from '../hooks/useAuth'
import { formatDate } from '../utils/formatDate'
import { getDaysUntilPlanEnds, hasActivePlan } from '../utils/planStatus'
import './PlanNotificationBell.css'

const PLAN_WARNING_DAYS = 7

function getEndingSoonText(daysUntilPlanEnds: number): string {
  if (daysUntilPlanEnds === 0) return 'vence hoy'
  if (daysUntilPlanEnds === 1) return 'vence mañana'
  return `vence en ${daysUntilPlanEnds} días`
}

export default function PlanNotificationBell() {
  const { loggedUser } = useAuth()
  const userPlan = plans.find((plan) => plan.id === loggedUser?.planId)
  const planEndDate = loggedUser?.planEndDate
  const isPlanActive = hasActivePlan(loggedUser)
  const isPlanEndingSoon =
    isPlanActive && planEndDate !== undefined && getDaysUntilPlanEnds(planEndDate) <= PLAN_WARNING_DAYS
  const isPlanExpired = !isPlanActive && userPlan !== undefined
  const hasNotice = isPlanEndingSoon || isPlanExpired

  return (
    <Dropdown align="end" className="plan-bell">
      <Dropdown.Toggle
        className="navbar-icon-button plan-bell__toggle"
        aria-label={hasNotice ? 'Notificaciones: tenés un aviso' : 'Notificaciones'}
      >
        <i className="bi bi-bell" aria-hidden="true"></i>
        {hasNotice && <span className="plan-bell__dot" aria-hidden="true"></span>}
      </Dropdown.Toggle>

      <Dropdown.Menu className="plan-bell__menu">
        <p className="plan-bell__title">Notificaciones</p>

        {isPlanEndingSoon && userPlan && planEndDate && (
          <div className="plan-bell__notice">
            <span className="plan-bell__icon plan-bell__icon--warning">
              <i className="bi bi-clock" aria-hidden="true"></i>
            </span>
            <div>
              <p className="plan-bell__message">
                Tu plan {userPlan.name} {getEndingSoonText(getDaysUntilPlanEnds(planEndDate))}
              </p>
              <p className="plan-bell__detail">Vence el {formatDate(planEndDate)}.</p>
            </div>
          </div>
        )}

        {isPlanExpired && userPlan && (
          <div className="plan-bell__notice">
            <span className="plan-bell__icon plan-bell__icon--expired">
              <i className="bi bi-exclamation-circle" aria-hidden="true"></i>
            </span>
            <div>
              <p className="plan-bell__message">Tu plan {userPlan.name} venció</p>
              <p className="plan-bell__detail">
                {planEndDate && `Venció el ${formatDate(planEndDate)}. `}
                Mi lista y Random Play quedaron bloqueados.
              </p>
              <Dropdown.Item as={Link} to="/suscripcion" className="plan-bell__action">
                Ver planes
              </Dropdown.Item>
            </div>
          </div>
        )}

        {isPlanActive && !isPlanEndingSoon && userPlan && planEndDate && (
          <div className="plan-bell__notice">
            <span className="plan-bell__icon plan-bell__icon--ok">
              <i className="bi bi-check-lg" aria-hidden="true"></i>
            </span>
            <div>
              <p className="plan-bell__message">Todo al día</p>
              <p className="plan-bell__detail">
                Tu plan {userPlan.name} vence el {formatDate(planEndDate)}.
              </p>
            </div>
          </div>
        )}

        {!userPlan && <p className="plan-bell__detail">No tenés notificaciones.</p>}
      </Dropdown.Menu>
    </Dropdown>
  )
}
