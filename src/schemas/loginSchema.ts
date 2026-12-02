import { z } from 'zod'
import { PASSWORD_MAX_LENGTH, emailField } from './fieldRules'

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, 'Ingresá tu contraseña.')
    .max(PASSWORD_MAX_LENGTH, `La contraseña puede tener hasta ${PASSWORD_MAX_LENGTH} caracteres.`),
})
