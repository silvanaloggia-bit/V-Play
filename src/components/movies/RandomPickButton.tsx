import { useEffect, useState } from 'react'
import Modal from 'react-bootstrap/Modal'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import type { Movie } from '../../types/movie'
import { formatDate, getDateInDays } from '../../utils/formatDate'
import { formatTitleMeta } from '../../utils/movieMeta'
import './RandomPickButton.css'

const REEL_LENGTH = 20
const PICKED_POSITION = 15
const BUTTON_DELAY_IN_MILLISECONDS = 2000
const BUTTON_DURATION_IN_MILLISECONDS = 10000
const SCROLL_TO_HIDE_BUTTON = 40

interface RandomPickButtonProps {
  movies: Movie[]
}

export default function RandomPickButton({ movies }: RandomPickButtonProps) {
  const { loggedUser } = useAuth()
  const [isButtonVisible, setIsButtonVisible] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [hasRolled, setHasRolled] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)
  const [reelStartIndex, setReelStartIndex] = useState(0)
  const [rollCount, setRollCount] = useState(0)

  const planEndDate = loggedUser?.planEndDate
  const hasActivePlan = Boolean(loggedUser?.planId) && planEndDate !== undefined && planEndDate >= getDateInDays(0)

  const idleMovies = [...movies, ...movies]
  const reelMovies: Movie[] = []
  for (let reelPosition = 0; reelPosition < REEL_LENGTH; reelPosition++) {
    reelMovies.push(movies[(reelStartIndex + reelPosition) % movies.length])
  }
  const pickedMovie = reelMovies[PICKED_POSITION]
  const pickedTypeLabel = pickedMovie.type === 'serie' ? 'Serie' : 'Película'
  const pickedMeta = formatTitleMeta(pickedMovie)
  const isResultVisible = hasRolled && !isSpinning

  useEffect(() => {
    function handleShowButton(): void {
      setIsButtonVisible(window.scrollY <= SCROLL_TO_HIDE_BUTTON)
    }

    function handlePageScroll(): void {
      if (window.scrollY > SCROLL_TO_HIDE_BUTTON) {
        setIsButtonVisible(false)
      }
    }

    const showTimer = setTimeout(handleShowButton, BUTTON_DELAY_IN_MILLISECONDS)
    const hideTimer = setTimeout(
      () => setIsButtonVisible(false),
      BUTTON_DELAY_IN_MILLISECONDS + BUTTON_DURATION_IN_MILLISECONDS,
    )

    window.addEventListener('scroll', handlePageScroll)

    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
      window.removeEventListener('scroll', handlePageScroll)
    }
  }, [])

  function handleRoll(): void {
    if (isSpinning) {
      return
    }

    let nextStartIndex = Math.floor(Math.random() * movies.length)
    while (
      rollCount > 0 &&
      movies.length > 1 &&
      movies[(nextStartIndex + PICKED_POSITION) % movies.length].id === pickedMovie.id
    ) {
      nextStartIndex = Math.floor(Math.random() * movies.length)
    }

    setReelStartIndex(nextStartIndex)
    setRollCount(rollCount + 1)
    setHasRolled(true)
    setIsSpinning(true)
  }

  function handleClose(): void {
    setIsOpen(false)
    setHasRolled(false)
    setIsSpinning(false)
  }

  return (
    <>
      {isButtonVisible && (
        <div className="random-pick">
          <p className="random-pick__hint">¿No sabés qué ver?</p>
          <button
            type="button"
            className="random-pick__button"
            aria-label="¿Qué veo hoy? Elegir un título al azar"
            title="¿Qué veo hoy?"
            onClick={() => setIsOpen(true)}
          >
            <i className="bi bi-dice-5-fill" aria-hidden="true"></i>
            {!hasActivePlan && (
              <span className="random-pick__lock-badge">
                <i className="bi bi-lock-fill" aria-hidden="true"></i>
              </span>
            )}
          </button>
        </div>
      )}

      <Modal
        show={isOpen}
        onHide={handleClose}
        centered
        size="lg"
        className="random-pick__modal-frame"
        backdropClassName="random-pick__backdrop"
        contentClassName="random-pick__modal"
      >
        <Modal.Header closeButton closeVariant="white" className="random-pick__modal-header">
          <Modal.Title className="random-pick__title">
            ¿Qué veo <span>hoy?</span>
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="random-pick__body">
          {!isResultVisible && (
            <div className={hasActivePlan ? 'random-pick__window' : 'random-pick__window random-pick__window--locked'}>
              {hasRolled ? (
                <div key={rollCount} className="random-pick__reel" onAnimationEnd={() => setIsSpinning(false)}>
                  {reelMovies.map((reelMovie, reelPosition) => (
                    <img key={reelPosition} src={reelMovie.imageUrl} alt="" className="random-pick__poster" />
                  ))}
                </div>
              ) : (
                <div className="random-pick__reel random-pick__reel--idle">
                  {idleMovies.map((idleMovie, idlePosition) => (
                    <img key={idlePosition} src={idleMovie.imageUrl} alt="" className="random-pick__poster" />
                  ))}
                </div>
              )}

              {!hasActivePlan && (
                <span className="random-pick__lock">
                  <i className="bi bi-lock-fill" aria-hidden="true"></i>
                </span>
              )}
            </div>
          )}

          {hasActivePlan && isResultVisible && (
            <article className="random-pick__picked" aria-live="polite">
              <img src={pickedMovie.imageUrl} alt={pickedMovie.name} className="random-pick__picked-poster" />
              <div className="random-pick__picked-info">
                <h3 className="random-pick__name">{pickedMovie.name}</h3>
                <p className="random-pick__meta">
                  <span className="random-pick__type">{pickedTypeLabel}</span>
                  {pickedMovie.category}
                  {pickedMeta && ` · ${pickedMeta}`}
                </p>
                <p className="random-pick__synopsis">{pickedMovie.description}</p>
                <div className="random-pick__actions">
                  {pickedMovie.trailerKey && (
                    <a
                      className="random-pick__trailer"
                      href={`https://www.youtube.com/watch?v=${pickedMovie.trailerKey}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <i className="bi bi-play-fill" aria-hidden="true"></i>
                      Ver tráiler
                    </a>
                  )}
                  <button type="button" className="random-pick__dice" onClick={handleRoll}>
                    <span className="random-pick__dice-face">
                      <i className="bi bi-dice-5-fill" aria-hidden="true"></i>
                    </span>
                    Volver a lanzar
                  </button>
                </div>
              </div>
            </article>
          )}

          {hasActivePlan && !isResultVisible && (
            <div className="random-pick__result" aria-live="polite">
              <p className="random-pick__message">
                {isSpinning ? 'Rebobinando la cinta…' : 'Tocá el dado y VPLAY elige por vos.'}
              </p>
              <button
                type="button"
                className={isSpinning ? 'random-pick__dice random-pick__dice--rolling' : 'random-pick__dice'}
                onClick={handleRoll}
              >
                <span className="random-pick__dice-face">
                  <i className="bi bi-dice-5-fill" aria-hidden="true"></i>
                </span>
                Tirar el dado
              </button>
            </div>
          )}

          {!hasActivePlan && (
            <div className="random-pick__result">
              <h3 className="random-pick__locked-title">El dado es para planes pagos</h3>
              <p className="random-pick__message">
                {loggedUser?.planId && planEndDate
                  ? `Tu plan venció el ${formatDate(planEndDate)}. Renovalo y VPLAY elige qué ver por vos.`
                  : 'Con un plan activo, VPLAY decide qué ver por vos.'}
              </p>
              <Link to="/suscripcion" className="random-pick__plans" onClick={handleClose}>
                Ver planes
              </Link>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </>
  )
}
