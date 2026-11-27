import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

function AuthFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <Link to="/"><Logo /></Link>
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  )
}

function useSubmit(action: () => Promise<void>) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ha ocurrido un error.')
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, submit }
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { busy, error, submit } = useSubmit(async () => {
    await login(email, password)
    navigate((location.state as { from?: string } | null)?.from ?? '/', { replace: true })
  })

  return (
    <AuthFrame title="Iniciar sesión">
      <form onSubmit={submit} className="stack-sm">
        {error && <p className="alert alert-error">{error}</p>}
        <label className="field"><span>Correo electrónico</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <label className="field"><span>Contraseña</span><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
        <button className="btn btn-primary block" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/olvide-contrasena" className="link small">¿Olvidaste tu contraseña?</Link>
        <p className="small muted">¿Primera vez? <Link to="/registro" state={location.state} className="link">Crea tu cuenta</Link></p>
      </form>
    </AuthFrame>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' })
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }))
  const { busy, error, submit } = useSubmit(async () => {
    await register(form)
    navigate((location.state as { from?: string } | null)?.from ?? '/', { replace: true })
  })

  return (
    <AuthFrame title="Crear cuenta">
      <form onSubmit={submit} className="stack-sm">
        {error && <p className="alert alert-error">{error}</p>}
        <div className="form-grid">
          <label className="field"><span>Nombre</span><input required value={form.firstName} onChange={(e) => set('firstName', e.target.value)} autoComplete="given-name" /></label>
          <label className="field"><span>Apellidos</span><input required value={form.lastName} onChange={(e) => set('lastName', e.target.value)} autoComplete="family-name" /></label>
        </div>
        <label className="field"><span>Correo electrónico</span><input type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" /></label>
        <label className="field"><span>Contraseña (mínimo 8 caracteres)</span><input type="password" required minLength={8} value={form.password} onChange={(e) => set('password', e.target.value)} autoComplete="new-password" /></label>
        <button className="btn btn-primary block" disabled={busy}>{busy ? 'Creando…' : 'Crear cuenta'}</button>
        <p className="small muted">¿Ya tienes cuenta? <Link to="/login" state={location.state} className="link">Inicia sesión</Link></p>
      </form>
    </AuthFrame>
  )
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const { busy, error, submit } = useSubmit(async () => {
    const response = await api<{ message: string }>('/auth/forgot-password', { body: { email } })
    setMessage(response.message)
  })

  return (
    <AuthFrame title="Recuperar contraseña">
      <form onSubmit={submit} className="stack-sm">
        {error && <p className="alert alert-error">{error}</p>}
        {message && <p className="alert alert-ok">{message}</p>}
        <label className="field"><span>Correo electrónico</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <button className="btn btn-primary block" disabled={busy}>Enviar instrucciones</button>
        <Link to="/login" className="link small">Volver a iniciar sesión</Link>
      </form>
    </AuthFrame>
  )
}

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const { busy, error, submit } = useSubmit(async () => {
    const response = await api<{ message: string }>('/auth/reset-password', {
      body: { token: params.get('token') ?? '', password },
    })
    setMessage(response.message)
  })

  return (
    <AuthFrame title="Nueva contraseña">
      <form onSubmit={submit} className="stack-sm">
        {error && <p className="alert alert-error">{error}</p>}
        {message && <p className="alert alert-ok">{message} <Link to="/login" className="link">Iniciar sesión</Link></p>}
        <label className="field"><span>Nueva contraseña</span><input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></label>
        <button className="btn btn-primary block" disabled={busy || !!message}>Guardar contraseña</button>
      </form>
    </AuthFrame>
  )
}
