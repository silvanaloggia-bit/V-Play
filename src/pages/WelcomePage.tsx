import { useEffect } from 'react'
import { Link } from 'react-router'
import welcomePhoto from '../assets/images/banners/bienvenida-negativos.webp'
import vplayLogo from '../assets/images/logo/vplay-logo-navbar.svg'
import { storageKey } from '../config/constants'
import './WelcomePage.css'

export default function WelcomePage() {
  useEffect(() => {
    sessionStorage.setItem(storageKey.welcomeSeen, 'true')
  }, [])

  return (
    <main className="welcome">
      <img className="welcome__photo" src={welcomePhoto} alt="" fetchPriority="high" />
      <div className="welcome__glow"></div>
      <div className="welcome__shade"></div>

      <section className="welcome__content">
        <img className="welcome__logo welcome__appear welcome__appear--first" src={vplayLogo} alt="VPlay" />
        <p className="welcome__greeting welcome__appear welcome__appear--second">Bienvenido</p>
        <h1 className="welcome__title welcome__appear welcome__appear--third">
          Pelis y series <span>sin pausa</span>
        </h1>
        <div className="welcome__actions welcome__appear welcome__appear--fourth">
          <Link to="/" className="welcome__button welcome__button--explore">
            <i className="bi bi-house-door-fill" aria-hidden="true"></i>
            Explorar
          </Link>
          <Link to="/suscripcion" className="welcome__button welcome__button--subscribe">
            Suscribite
          </Link>
        </div>
      </section>

      <p className="welcome__tagline welcome__appear welcome__appear--fifth">Un catálogo. Infinitas historias.</p>
    </main>
  )
}
