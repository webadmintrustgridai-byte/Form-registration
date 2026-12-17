import React, { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'
import { Navbar } from '@/components/common/Navbar'
import { Footer } from '@/components/common/Footer'
import { BrandLogo } from '@/components/common/BrandLogo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/common/ToastProvider'
import { centralAuth, type CentralStepName } from '@/services/central-client'

const ADMIN_AUTH_SESSION_KEY = 'trustgrid_admin_authenticated_v1'

export function LoginPage() {
  const navigate = useNavigate()
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [codeStep, setCodeStep] = useState<CentralStepName | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError(null)
    setInfo(null)

    if (!email.trim() || !password) {
      setError('Enter your registered email address and password.')
      return
    }

    setSubmitting(true)
    const result = codeStep
      ? await centralAuth.verify(codeStep, code.trim())
      : await centralAuth.login(email.trim(), password, 'any')
    setSubmitting(false)

    if (result.step) {
      setCode('')
      setCodeStep(result.step)
      setInfo(result.message || 'Enter the verification code to continue.')
      return
    }

    if (!result.success || !result.user) {
      if (result.restart) setCodeStep(null)
      setError(result.message || 'The email address or password is not correct.')
      return
    }

    if (result.user.role === 'super_admin') {
      try {
        sessionStorage.setItem(ADMIN_AUTH_SESSION_KEY, 'true')
      } catch {
        // Ignore storage error
      }
      toast({
        type: 'success',
        title: 'Signed in as Super Admin',
        description: `Signed in as ${result.user.email}`,
      })
      navigate('/recruiter', { replace: true })
      return
    }

    toast({
      type: 'success',
      title: 'Signed in',
      description: `Welcome back, ${result.user.fullName || result.user.email}`,
    })
    navigate('/apply', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-background">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="glass-card w-full max-w-md rounded-3xl p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo size="lg" showWordmark={false} />
            <h1 className="font-display text-2xl font-extrabold text-foreground">
              TRUSTGRID.AI Login
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Sign in with your common TRUSTGRID.AI email and password.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && !error && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Registered Email Address</Label>
              <div className="relative">
                <Mail className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {codeStep && (
              <div className="space-y-1.5">
                <Label htmlFor="login-code">
                  {codeStep === 'totp' ? 'Authenticator Code' : 'Verification Code'}
                </Label>
                <Input
                  id="login-code"
                  inputMode="numeric"
                  required
                  autoFocus
                  autoComplete="one-time-code"
                  maxLength={10}
                  placeholder="Enter verification code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                />
              </div>
            )}

            <Button type="submit" size="lg" className="w-full gap-2" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              Login
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export function SignupPage() {
  return <Navigate to="/login" replace />
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError(null)
    setConfirmation(null)

    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid registered email address.')
      return
    }

    setSubmitting(true)
    const res = await centralAuth.forgotPassword(email.trim())
    setSubmitting(false)
    if (!res.success) {
      setError(res.message || 'Could not send reset link.')
      return
    }
    setConfirmation(
      res.message || 'If an account uses this email address, a password reset link has been sent.'
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-background">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="glass-card w-full max-w-md rounded-3xl p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo size="lg" showWordmark={false} />
            <h1 className="font-display text-2xl font-extrabold text-foreground">
              Forgot Password
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Enter your registered email address to receive a reset link.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {confirmation ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-950">
                {confirmation}
              </div>
              <Link to="/login" className="block">
                <Button type="button" size="lg" className="w-full">
                  Back to Login
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="forgot-email">Registered Email Address</Label>
                <Input
                  id="forgot-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send Reset Link'}
              </Button>
            </form>
          )}

          <div className="text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Login
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export function ResetPasswordPage() {
  const [accessToken, setAccessToken] = useState('')
  const [checked, setChecked] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1))
    const token = params.get('access_token')
    if (params.get('type') === 'recovery' && token) {
      setAccessToken(token)
      window.history.replaceState(window.history.state, '', window.location.pathname)
    }
    setChecked(true)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.')
      return
    }
    setSubmitting(true)
    const res = await centralAuth.resetPassword(accessToken, password)
    setSubmitting(false)
    if (!res.success) {
      setError(res.message || 'Could not update password.')
      return
    }
    setDone(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-background">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="glass-card w-full max-w-md rounded-3xl p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo size="lg" showWordmark={false} />
            <h1 className="font-display text-2xl font-extrabold text-foreground">
              Set New Password
            </h1>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {done ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-950">
                Your password has been updated. You can now sign in.
              </div>
              <Link to="/login" className="block">
                <Button type="button" size="lg" className="w-full">
                  Login
                </Button>
              </Link>
            </div>
          ) : checked && !accessToken ? (
            <div className="space-y-3 text-center text-xs text-muted-foreground">
              <p>This reset link is invalid or expired.</p>
              <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
                Request a new reset link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reset-password">New Password</Label>
                <div className="relative">
                  <Input
                    id="reset-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reset-confirm-password">Confirm Password</Label>
                <Input
                  id="reset-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Updating…' : 'Update Password'}
              </Button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
