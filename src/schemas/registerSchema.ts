import { z } from 'zod'
import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  emailField,
  nameCharactersMessage,
  namePattern,
} from './fieldRules'

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Ingresá tu nombre.')
      .max(NAME_MAX_LENGTH, `El nombre puede tener hasta ${NAME_MAX_LENGTH} caracteres.`)
      .regex(namePattern, nameCharactersMessage),
    lastName: z
      .string()
      .trim()
      .min(2, 'Ingresá tu apellido.')
      .max(NAME_MAX_LENGTH, `El apellido puede tener hasta ${NAME_MAX_LENGTH} caracteres.`)
      .regex(namePattern, nameCharactersMessage),
    email: emailField,
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres.')
      .max(PASSWORD_MAX_LENGTH, `La contraseña puede tener hasta ${PASSWORD_MAX_LENGTH} caracteres.`),
    confirmPassword: z.string().min(1, 'Repetí la contraseña.'),
    acceptTerms: z
      .boolean()
      .refine((isAccepted) => isAccepted, 'Tenés que aceptar los términos y condiciones.'),
  })
  .refine((registerData) => registerData.password === registerData.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  })

export type RegisterFormData = z.infer<typeof registerSchema>
