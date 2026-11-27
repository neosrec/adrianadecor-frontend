export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export type Role = 'CUSTOMER' | 'ADMIN'

export type AuthUser = {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string | null
  role: Role
}

type Session = { accessToken: string; refreshToken: string; user: AuthUser }

const STORAGE_KEY = 'adrianadecor.auth'

export function getSession(): Session | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Session
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

let refreshing: Promise<boolean> | null = null

async function refreshSession(): Promise<boolean> {
  const session = getSession()
  if (!session) return false
  refreshing ??= fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  })
    .then(async (response) => {
      if (!response.ok) {
        clearSession()
        return false
      }
      saveSession((await response.json()) as Session)
      return true
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

async function readError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => ({}))) as { message?: string | string[] }
  const message = Array.isArray(body.message) ? body.message.join('. ') : body.message
  return new ApiError(message ?? 'Ha ocurrido un error. Inténtalo de nuevo.', response.status)
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const send = () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    const token = getSession()?.accessToken
    if (options.auth && token) headers.Authorization = `Bearer ${token}`
    return fetch(`${API_URL}${path}`, {
      method: options.method ?? (options.body ? 'POST' : 'GET'),
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    })
  }

  let response = await send()
  if (response.status === 401 && options.auth && (await refreshSession())) {
    response = await send()
  }
  if (!response.ok) throw await readError(response)
  return (await response.json()) as T
}
