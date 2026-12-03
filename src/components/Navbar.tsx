import { useEffect, useRef, useState } from 'react'
import Button from 'react-bootstrap/Button'
import Container from 'react-bootstrap/Container'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import NavDropdown from 'react-bootstrap/NavDropdown'
import { Link, useLocation, useNavigate } from 'react-router'
import { plans } from '../data/initialData'
import { useAuth } from '../hooks/useAuth'
import { useCategories } from '../hooks/useCategories'
import { hasActivePlan, hasPlanNotice } from '../utils/planStatus'
import { slugify } from '../utils/slugify'
import SearchBar from './movies/SearchBar'
import PlanNotificationBell from './PlanNotificationBell'
import vplayLogo from '../assets/images/logo/vplay-logo-navbar.svg'
import './Navbar.css'
const SCROLL_TO_DARKEN_NAVBAR = 40
const roleLabels = {
admin: 'Administrador',
editor: 'Editor',
subscriber: 'Suscriptor',
}
function AppNavbar() {
const navigate = useNavigate()
const { loggedUser, logout } = useAuth()
const { categories } = useCategories()
const isStaff = loggedUser?.role === 'admin' || loggedUser?.role === 'editor'
const isSubscriber = loggedUser?.role === 'subscriber'
const userPlan = plans.find((plan) => plan.id === loggedUser?.planId)
const isPlanActive = hasActivePlan(loggedUser)
const isShowingPlanNotice = hasPlanNotice(loggedUser)
const { pathname, hash } = useLocation()
const [isPageScrolled, setIsPageScrolled] = useState(window.scrollY > SCROLL_TO_DARKEN_NAVBAR)
const [isMenuOpen, setIsMenuOpen] = useState(false)
const isGoingToSection = useRef(false)
const isOpeningSearch = useRef(false)
const isOverHero = pathname === '/' && !isPageScrolled

useEffect(() => {
  function handlePageScroll(): void {
    setIsPageScrolled(window.scrollY > SCROLL_TO_DARKEN_NAVBAR)
  }

  window.addEventListener('scroll', handlePageScroll)
  return () => window.removeEventListener('scroll', handlePageScroll)
}, [])

function handleLogout(): void {
logout()
navigate('/')
}

function getPlanLabel(): string {
  if (!loggedUser) return ''
  if (!isSubscriber) return roleLabels[loggedUser.role]
  if (!userPlan) return 'Plan Free'
  return isPlanActive ? `Plan ${userPlan.name}` : 'Plan vencido'
}

function handleLinkClick(): void {
  isGoingToSection.current = isMenuOpen
  setIsMenuOpen(false)
}

function focusSearchInput(): void {
  document.getElementById('navbar-search-input')?.focus()
}

function handleSearchButtonClick(): void {
  if (isMenuOpen) {
    focusSearchInput()
    return
  }
  isOpeningSearch.current = true
  setIsMenuOpen(true)
}

function handleMenuOpened(): void {
  if (!isOpeningSearch.current) return
  isOpeningSearch.current = false
  focusSearchInput()
}

function handleMenuClosed(): void {
  if (!isGoingToSection.current) return
  isGoingToSection.current = false

  const section = hash ? document.getElementById(hash.slice(1)) : null
  section?.scrollIntoView({ behavior: 'instant' })
}
return (
<Navbar expand="xl" sticky="top" expanded={isMenuOpen} onToggle={setIsMenuOpen} className={isOverHero ? 'main-navbar main-navbar--over-hero' : 'main-navbar'}>
<Container fluid>
<Navbar.Brand as={Link} to="/">
<img src={vplayLogo} alt="VPLAY" className="navbar-logo" />
</Navbar.Brand>
        <div className="navbar-mobile-actions d-flex d-xl-none">
          {!isStaff && !isPlanActive && (
            <Link to="/suscripcion" className="navbar-subscribe-pill" onClick={handleLinkClick}>
              Suscribite
            </Link>
          )}
          <Button
            className="navbar-icon-button"
            aria-label="Buscar película o serie"
            onClick={handleSearchButtonClick}
          >
            <i className="bi bi-search" aria-hidden="true"></i>
          </Button>
          {loggedUser ? (
            <button
              type="button"
              className="navbar-avatar navbar-avatar-button"
              aria-label="Abrir el menú de tu cuenta"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {loggedUser.name.charAt(0)}
            </button>
          ) : (
            <Button
              className="navbar-icon-button"
              aria-label="Iniciar sesión"
              onClick={() => navigate('/login')}
            >
              <i className="bi bi-person-fill" aria-hidden="true"></i>
            </Button>
          )}
        </div>
        <Navbar.Toggle
          aria-controls="mainNavbar"
          label={isShowingPlanNotice ? 'Abrir el menú: tenés un aviso de tu plan' : 'Abrir el menú'}
          className="navbar-menu-toggle"
        >
          <span className="navbar-toggler-icon"></span>
          {isShowingPlanNotice && <span className="navbar-menu-dot" aria-hidden="true"></span>}
        </Navbar.Toggle>

        <Navbar.Collapse id="mainNavbar" onEntered={handleMenuOpened} onExited={handleMenuClosed}>
          <Nav className="mx-auto my-2 my-xl-0">
            <Nav.Link as={Link} to="/" onClick={handleLinkClick}>
              Inicio
            </Nav.Link>

            <Nav.Link as={Link} to="/#categoria-top-5-peliculas" className="navbar-top-link" onClick={handleLinkClick}>
              <i className="bi bi-trophy me-1" aria-hidden="true"></i>
              Top V-Play
            </Nav.Link>
            {isPlanActive && (
              <Nav.Link as={Link} to="/mi-lista" onClick={handleLinkClick}>
                <i className="bi bi-bookmark-heart me-1" aria-hidden="true"></i>
                Mi lista
              </Nav.Link>
            )}


            <NavDropdown title="Categorías" id="navbarCategoriesDropdown">
              {categories.map((category) => (
                <NavDropdown.Item
                  key={category.id}
                  as={Link}
                  to={`/#categoria-${slugify(category.name)}`}
                  onClick={handleLinkClick}
                >
                  {category.name}
                </NavDropdown.Item>
              ))}
            </NavDropdown>
          </Nav>

          <div className="d-flex flex-column flex-xl-row align-items-xl-center gap-3">
           <SearchBar />

            <div className={loggedUser ? 'navbar-session' : 'navbar-session d-none d-xl-flex'}>
              {(!loggedUser || isSubscriber) && (
                <Button
                  className={
                    isPlanActive
                      ? 'navbar-subscribe-button flex-grow-1 flex-xl-grow-0'
                      : 'navbar-subscribe-button flex-grow-1 flex-xl-grow-0 d-none d-xl-inline-block'
                  }
                  onClick={() => navigate('/suscripcion')}
                >
                  Suscripción
                </Button>
              )}

              {isStaff && (
                <Button
                  className="navbar-admin-button flex-grow-1 flex-xl-grow-0"
                  onClick={() => navigate('/admin')}
                >
                  <i className="bi bi-gear-fill" aria-hidden="true"></i>
                  Administrar
                </Button>
              )}

              {loggedUser ? (
                <div className="navbar-user">
                  <span className="navbar-avatar" aria-hidden="true">
                    {loggedUser.name.charAt(0)}
                  </span>
                  <div className="navbar-user-text">
                    <span className="navbar-user-name">Hola, {loggedUser.name}</span>
                    <span className="navbar-user-plan">
                    {getPlanLabel()}
                    </span>
                  </div>
                  {isSubscriber && <PlanNotificationBell />}
                  <Button
                    className="navbar-icon-button"
                    aria-label="Cerrar sesión"
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                  </Button>
                </div>
              ) : (
                <Button
                  className="navbar-icon-button d-none d-xl-flex"
                  aria-label="Iniciar sesión"
                  onClick={() => navigate('/login')}
                >
                  <i className="bi bi-person-fill" aria-hidden="true"></i>
                </Button>
              )}
            </div>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
)
}
export default AppNavbar
