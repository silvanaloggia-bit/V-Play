import { useEffect, useState } from 'react'
import Carousel from 'react-bootstrap/Carousel'
import { useMovies } from '../../hooks/useMovies'
import { formatTitleMeta } from '../../utils/movieMeta'
import { slugify } from '../../utils/slugify'
import './Hero.css'

const BADGE = 'Destacadas en VPLAY'
const SLIDE_DURATION_IN_MILLISECONDS = 7000

export default function HeroBanner() {
  const { movies } = useMovies()
  const [index, setIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [progressRestartCount, setProgressRestartCount] = useState(0)
  const [isReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  const slides = movies
    .filter((movie) => movie.isFeatured && movie.published)
    .map((movie) => ({
      id: movie.id,
      image: movie.bannerUrl || movie.imageUrl,
      posterOnly: !movie.bannerUrl,
      title: movie.name,
      description: movie.description,
      meta: formatTitleMeta(movie),
    }))

  const isAutoplayOn = !isReducedMotion && slides.length > 1

  useEffect(() => {
    if (!isAutoplayOn || isPaused) return

    const nextSlideTimer = window.setTimeout(() => {
      setIndex((currentIndex) => (currentIndex + 1) % slides.length)
    }, SLIDE_DURATION_IN_MILLISECONDS)

    return () => window.clearTimeout(nextSlideTimer)
  }, [index, isPaused, isAutoplayOn, progressRestartCount, slides.length])

  const handleSelect = (selectedIndex: number) => {
    setIndex(selectedIndex)
  }

  function handleMouseLeave(): void {
    setIsPaused(false)
    setProgressRestartCount(progressRestartCount + 1)
  }

  if (slides.length === 0) return null

  const activeIndex = Math.min(index, slides.length - 1)

  return (
    <div className="hero-banner" onMouseEnter={() => setIsPaused(true)} onMouseLeave={handleMouseLeave}>
      <Carousel
        className="hero-carousel"
        activeIndex={activeIndex}
        onSelect={handleSelect}
        interval={null}
        indicators={false}
        controls={slides.length > 1}
      >
        {slides.map((slide) => (
          <Carousel.Item key={slide.id}>
            {slide.posterOnly ? (
              <>
                <img
                  className="hero-image hero-image--poster-bg"
                  src={slide.image}
                  alt=""
                  aria-hidden="true"
                />
                <div className="hero-overlay" />
                <img className="hero-poster" src={slide.image} alt={slide.title} />
              </>
            ) : (
              <>
                <img className={`hero-image hero-image--${slugify(slide.title)}`} src={slide.image} alt={slide.title} />
                <div className="hero-overlay" />
              </>
            )}
            <Carousel.Caption className="hero-caption">
              <div className="hero-content">
                <span className="hero-badge">{BADGE}</span>
                <h2 className={`hero-title hero-title--${slugify(slide.title)}`}>{slide.title}</h2>
                {slide.meta && <span className="hero-meta">{slide.meta}</span>}
                <p className="hero-description">{slide.description}</p>
              </div>
            </Carousel.Caption>
          </Carousel.Item>
        ))}
      </Carousel>

      {slides.length > 1 && (
        <div className={isPaused ? 'hero-indicators hero-indicators--paused' : 'hero-indicators'}>
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              className={slideIndex === activeIndex ? 'hero-indicator hero-indicator--active' : 'hero-indicator'}
              aria-label={`Ver destacada ${slideIndex + 1}: ${slide.title}`}
              aria-current={slideIndex === activeIndex}
              onClick={() => setIndex(slideIndex)}
            >
              {slideIndex === activeIndex && isAutoplayOn && (
                <span
                  key={`${activeIndex}-${progressRestartCount}`}
                  className="hero-indicator__progress"
                  style={{ animationDuration: `${SLIDE_DURATION_IN_MILLISECONDS}ms` }}
                ></span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
