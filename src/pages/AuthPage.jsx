import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiCheckCircle,
  FiMail,
  FiLock,
  FiLoader,
  FiAlertCircle,
  FiArrowLeft,
} from 'react-icons/fi'
import { useAuth } from '../hooks/useAuth.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Map raw supabase / network errors to friendly, human messages. */
function friendlyError(error, mode) {
  const raw = (error?.message || '').toLowerCase()

  if (!raw) return 'Something went wrong. Please try again.'
  if (raw.includes('invalid login credentials'))
    return 'That email or password doesn’t look right. Please try again.'
  if (raw.includes('email not confirmed'))
    return 'Please confirm your email address before logging in. Check your inbox.'
  if (raw.includes('user already registered') || raw.includes('already been registered'))
    return 'An account with this email already exists. Try logging in instead.'
  if (raw.includes('password') && raw.includes('at least'))
    return 'Your password is too short. Please use at least 8 characters.'
  if (raw.includes('rate limit') || raw.includes('too many'))
    return 'Too many attempts. Please wait a moment and try again.'
  if (raw.includes('network') || raw.includes('fetch') || raw.includes('failed to fetch'))
    return 'We couldn’t reach the server. Check your connection and try again.'
  if (raw.includes('unable to validate email'))
    return 'That email address doesn’t look valid. Please check it.'

  return mode === 'signup'
    ? 'We couldn’t create your account. Please try again.'
    : 'We couldn’t log you in. Please try again.'
}

export default function AuthPage() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()

  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isSignup = mode === 'signup'

  function switchMode(next) {
    setMode(next)
    setFormError('')
    setNotice('')
    setPassword('')
    setConfirmPassword('')
  }

  function validate() {
    if (!EMAIL_RE.test(email.trim())) {
      return 'Please enter a valid email address.'
    }
    if (password.length < 8) {
      return 'Your password must be at least 8 characters long.'
    }
    if (isSignup && password !== confirmPassword) {
      return 'Those passwords don’t match. Please re-enter them.'
    }
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setNotice('')

    const validationError = validate()
    if (validationError) {
      setFormError(validationError)
      return
    }

    setSubmitting(true)
    try {
      const action = isSignup ? signUp : signIn
      const { data, error } = await action(email.trim(), password)

      if (error) {
        setFormError(friendlyError(error, mode))
        return
      }

      // Sign-up may require email confirmation (no active session yet).
      if (isSignup && !data?.session) {
        setNotice(
          'Almost there! Check your inbox to confirm your email, then log in.'
        )
        return
      }

      navigate('/dashboard')
    } catch (err) {
      setFormError(friendlyError(err, mode))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-brand-600"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back home
        </Link>

        <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          {/* Logo */}
          <div className="mb-6 flex items-center justify-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
              <FiCheckCircle className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight">TaskFlow</span>
          </div>

          <h1 className="text-center text-2xl font-bold tracking-tight">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            {isSignup
              ? 'Start organizing your tasks in seconds.'
              : 'Log in to pick up where you left off.'}
          </p>

          {/* Mode toggle */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                !isSignup
                  ? 'bg-white text-brand-700 shadow-soft dark:bg-slate-900 dark:text-brand-400'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                isSignup
                  ? 'bg-white text-brand-700 shadow-soft dark:bg-slate-900 dark:text-brand-400'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Alerts */}
          {formError && (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
              <FiAlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          {notice && (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-sm text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
              <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Email
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignup ? 'At least 8 characters' : '••••••••'}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-brand-500/20"
                />
              </div>
            </div>

            {isSignup && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-brand-500/20"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <FiLoader className="h-4 w-4 animate-spin" />
                  {isSignup ? 'Creating account…' : 'Logging in…'}
                </>
              ) : isSignup ? (
                'Create Account'
              ) : (
                'Log In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {isSignup ? 'Already have an account?' : 'New to TaskFlow?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(isSignup ? 'login' : 'signup')}
              className="font-semibold text-brand-600 transition hover:text-brand-700"
            >
              {isSignup ? 'Log in' : 'Create one'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
