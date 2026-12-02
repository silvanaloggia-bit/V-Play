import { z } from 'zod'

export const RELEASE_YEAR_MIN = 1888
export const RELEASE_YEAR_MAX = new Date().getFullYear() + 2
export const DESCRIPTION_MIN_LENGTH = 20
export const DESCRIPTION_MAX_LENGTH = 500
export const MOVIE_NAME_MAX_LENGTH = 100
const optionalPositiveInteger = z.string().trim().refine(
  (value) => value === '' || (/^\d+$/.test(value) && Number(value) > 0),
  { message: 'Ingresá un número entero mayor a 0.' },
)

const optionalYear = z.string().trim().refine(
  (value) =>
    value === '' ||
    (/^\d+$/.test(value) &&
      Number(value) >= RELEASE_YEAR_MIN &&
      Number(value) <= RELEASE_YEAR_MAX),
  { message: `Ingresá un año entre ${RELEASE_YEAR_MIN} y ${RELEASE_YEAR_MAX}.` },
)

const optionalRating = z.string().trim().refine(
  (value) =>
    value === '' ||
    (!Number.isNaN(Number(value)) && Number(value) >= 0 && Number(value) <= 10),
  { message: 'Tiene que estar entre 0 y 10.' },
)

export const movieSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio.')
    .max(
      MOVIE_NAME_MAX_LENGTH,
      `El nombre no puede superar los ${MOVIE_NAME_MAX_LENGTH} caracteres.`,
    ),
  description: z
    .string()
    .trim()
    .min(DESCRIPTION_MIN_LENGTH, `La descripción necesita al menos ${DESCRIPTION_MIN_LENGTH} caracteres.`)
    .max(DESCRIPTION_MAX_LENGTH, `La descripción puede tener hasta ${DESCRIPTION_MAX_LENGTH} caracteres.`),
  type: z.enum(['pelicula', 'serie']),
  category: z.string().trim().min(1, 'Elegí una categoría.'),
  imageUrl: z.string().trim().min(1, 'La imagen es obligatoria.'),
  bannerUrl: z.string().trim(),
  published: z.boolean(),
  isFeatured: z.boolean(),
  duration: optionalPositiveInteger,
  seasons: optionalPositiveInteger,
  episodes: optionalPositiveInteger,
  releaseYear: optionalYear,
  rating: optionalRating,
})

export type MovieFormValues = z.infer<typeof movieSchema>

export function getMovieFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    if (typeof field === 'string' && !errors[field]) {
      errors[field] = issue.message
    }
  }
  return errors
}
