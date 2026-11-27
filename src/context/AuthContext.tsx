/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { api, clearSession, getSession, saveSession, type AuthUser } from '../services/api'

type AuthResponse = { accessToken: string; refreshToken: string; user: AuthUser }

type RegisterInput = { firstName: string; lastName: string; email: string; password: string }

type AuthContextValue = {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => Promise<void>
  updateUser: (user: AuthUser) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getSession()?.user ?? null)

  const start = useCallback((session: AuthResponse) => {
    saveSession(session)
    setUser(session.user)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: async (email, password) => start(await api<AuthResponse>('/auth/login', { body: { email, password } })),
      register: async (input) => start(await api<AuthResponse>('/auth/register', { body: input })),
      logout: async () => {
        const refreshToken = getSession()?.refreshToken
        clearSession()
        setUser(null)
        if (refreshToken) await api('/auth/logout', { body: { refreshToken } }).catch(() => undefined)
      },
      updateUser: (updated) => {
        const session = getSession()
        if (session) saveSession({ ...session, user: updated })
        setUser(updated)
      },
    }),
    [user, start],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
