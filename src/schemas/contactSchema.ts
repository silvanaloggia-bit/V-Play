import { z } from 'zod'
import { emailField, nameCharactersMessage, namePattern } from './fieldRules'

export const contactSchema = z.object({
  reason: z.enum(['plan', 'baja', 'tecnico', 'otro']),
  name: z
    .string()
    .trim()
    .min(2, 'Ingresá tu nombre.')
    .max(60, 'El nombre puede tener hasta 60 caracteres.')
    .regex(namePattern, nameCharactersMessage),
  email: emailField,
  message: z
    .string()
    .trim()
    .min(10, 'Contanos un poco más: el mensaje necesita al menos 10 caracteres.')
    .max(500, 'El mensaje puede tener hasta 500 caracteres.'),
})