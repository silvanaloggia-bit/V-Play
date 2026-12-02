import { z } from 'zod'

export const NAME_MAX_LENGTH = 40
export const EMAIL_MAX_LENGTH = 100
export const PASSWORD_MAX_LENGTH = 32

export const namePattern = /^[\p{L}\p{M}]+(?:[ '’-][\p{L}\p{M}]+)*$/u
export const nameCharactersMessage = 'Solo se permiten letras, espacios, apóstrofes y guiones.'

export const emailField = z
  .string()
  .trim()
  .min(1, 'Ingresá tu correo electrónico.')
  .max(EMAIL_MAX_LENGTH, `El correo electrónico puede tener hasta ${EMAIL_MAX_LENGTH} caracteres.`)
  .toLowerCase()
  .pipe(z.email('Ingresá un correo electrónico válido.'))
