import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { plans } from '../data/initialData'
import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH } from '../schemas/fieldRules'
import { registerSchema, type RegisterFormData } from '../schemas/registerSchema'
import { useAuth } from '../hooks/useAuth'
import { authService } from '../services/authService'
import type { User } from '../types/user'
import './Login.css'
import './Register.css'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const chosenPlan = plans.find((plan) => plan.id === searchParams.get('plan'))
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { acceptTerms: false },
  })

  const submitRegister = handleSubmit((registerData) => {
    const email = registerData.email

    if (authService.isEmailTaken(email)) {
      setError('email', { message: 'Ya existe una cuenta con ese email.' })
      return
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name: registerData.name.trim(),
      lastName: registerData.lastName,
      email,
      password: registerData.password,
      role: 'subscriber',
      planId: '',
      isActive: true,
      planEndDate: '',
    }

    authService.registerUser(newUser)
    login(email, registerData.password)
    navigate(chosenPlan ? `/suscripcion?plan=${chosenPlan.id}` : '/')
  })

  return (
    <main className="login-page">
      <div className="login-card register-card">
        <Link to={chosenPlan ? '/suscripcion' : '/'} className="login-close" aria-label="Cerrar">
          <i className="bi bi-x-lg" aria-hidden="true"></i>
        </Link>
        <h1 className="login-title">
          Creá tu <span className="register-title-accent">cuenta</span>
        </h1>
        <p className="register-plan-note">
          <i className="bi bi-film" aria-hidden="true"></i>
          {chosenPlan ? (
            <span>
              Elegiste el plan <strong>{chosenPlan.name}</strong>. Creá tu cuenta y seguí con el pago.
            </span>
          ) : (
            <span>
              Crear la cuenta es <strong>gratis</strong>. Después elegís tu plan para empezar a ver.
            </span>
          )}
        </p>

        <form onSubmit={submitRegister} noValidate>
          <div className="row">
            <div className="col-md-6 mb-3 mb-lg-2">
              <label htmlFor="register-name" className="form-label login-label">
                Nombre
              </label>
              <input
                id="register-name"
                type="text"
                className="form-control login-input"
                placeholder="¿Cómo te llamamos?"
                autoComplete="given-name"
                maxLength={NAME_MAX_LENGTH}
                {...register('name')}
              />
              {errors.name && <div className="login-error">{errors.name.message}</div>}
            </div>
            
            <div className="col-md-6 mb-3 mb-lg-2">
              <label htmlFor="register-last-name" className="form-label login-label">
                Apellido
              </label>
              <input
                id="register-last-name"
                type="text"
                className="form-control login-input"
                placeholder="Tu apellido"
                autoComplete="family-name"
                maxLength={NAME_MAX_LENGTH}
                {...register('lastName')}
              />
              {errors.lastName && <div className="login-error">{errors.lastName.message}</div>}
            </div>

            <div className="col-12 mb-3 mb-lg-2">
              <label htmlFor="register-email" className="form-label login-label">
                Correo electrónico
              </label>
              <input
                id="register-email"
                type="email"
                className="form-control login-input"
                placeholder="tu@email.com"
                autoComplete="email"
                maxLength={EMAIL_MAX_LENGTH}
                {...register('email')}
              />
              {errors.email && <div className="login-error">{errors.email.message}</div>}
            </div>

            <div className="col-md-6 mb-3 mb-lg-2">
              <label htmlFor="register-password" className="form-label login-label">
                Contraseña
              </label>
              <div className="login-password-field">
                <input
                  id="register-password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  className="form-control login-input"
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX_LENGTH}
                  {...register('password')}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  aria-label={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={isPasswordVisible}
                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                >
                  <i className={`bi ${isPasswordVisible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
              {errors.password && <div className="login-error">{errors.password.message}</div>}
            </div>

            <div className="col-md-6 mb-3 mb-lg-2">
              <label htmlFor="register-confirm-password" className="form-label login-label">
                Repetir contraseña
              </label>
              <div className="login-password-field">
                <input
                  id="register-confirm-password"
                  type={isConfirmPasswordVisible ? 'text' : 'password'}
                  className="form-control login-input"
                  placeholder="Repetí la contraseña"
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX_LENGTH}
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  aria-label={isConfirmPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={isConfirmPasswordVisible}
                  onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                >
                  <i className={`bi ${isConfirmPasswordVisible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
              {errors.confirmPassword && (
                <div className="login-error">{errors.confirmPassword.message}</div>
              )}
            </div>
          </div>

          <div className="mb-3 mb-lg-2">
            <div className="form-check">
              <input
                id="register-accept-terms"
                type="checkbox"
                className="form-check-input register-check"
                {...register('acceptTerms')}
              />
              <label htmlFor="register-accept-terms" className="form-check-label register-terms">
                Acepto los{' '}
                <Link to="/terminos" target="_blank" rel="noreferrer" className="register-terms-link">
                  términos y condiciones
                </Link>
              </label>
            </div>
            {errors.acceptTerms && <div className="login-error">{errors.acceptTerms.message}</div>}
          </div>

          <button type="submit" className="btn w-100 login-button">
            Crear cuenta
          </button>
        </form>

        <p className="login-register">
          ¿Ya tenés cuenta?{' '}
          <Link to={chosenPlan ? `/login?plan=${chosenPlan.id}` : '/login'}>Iniciá sesión</Link>
        </p>
      </div>
    </main>
  )
}