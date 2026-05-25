import { createContext } from 'react'

export type AuthUser = {
  id: string
  email: string
}

export type AuthContextValue = {
  isConfigured: boolean
  isLoading: boolean
  user: AuthUser | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  enterDemo: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
