import { z } from 'zod'
import {
  CARD_MAX_YEARS_AHEAD,
  getCardDigits,
  isCardExpired,
  isCardExpiryTooFar,
  passesLuhnCheck,
} from '../utils/cardValidation'
import { NAME_MAX_LENGTH, nameCharactersMessage, namePattern } from './fieldRules'

export const subscriptionSchema = z.object({
  cardHolder: z
    .string()
    .trim()
    .min(3, 'Ingresá el nombre como figura en la tarjeta.')
    .max(NAME_MAX_LENGTH, `El nombre puede tener hasta ${NAME_MAX_LENGTH} caracteres.`)
    .regex(namePattern, nameCharactersMessage),
  cardNumber: z
    .string()
    .refine((cardNumber) => getCardDigits(cardNumber).length === 16, 'La tarjeta tiene 16 números.')
    .refine(passesLuhnCheck, 'El número de tarjeta no es válido.'),
  cardExpiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Usá el formato MM/AA.')
    .refine((cardExpiry) => !isCardExpired(cardExpiry), 'La tarjeta está vencida.')
    .refine(
      (cardExpiry) => !isCardExpiryTooFar(cardExpiry),
      `El vencimiento no puede superar los ${CARD_MAX_YEARS_AHEAD} años.`,
    ),
  cardCode: z.string().regex(/^\d{3}$/, 'El código tiene 3 números.'),
})