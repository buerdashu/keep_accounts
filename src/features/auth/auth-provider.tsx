import type { Session } from '@supabase/supabase-js'
import type { PropsWithChildren } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { AuthContext, type AuthUser } from './auth-context'

const demoUser: AuthUser = {
  id: 'demo-user',
  email: 'demo@keep-accounts.local',
}

function toAuthUser(session: Session | null): AuthUser | null {
  const user = session?.user

  if (!user?.email) {
    return null
  }

  return {
    id: user.id,
    email: user.email,
  }
}

function hasDemoSession() {
  return localStorage.getItem('keep_accounts_demo_session') === 'true'
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    supabase ? null : hasDemoSession() ? demoUser : null,
  )
  const [isLoading, setIsLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false)
      return
    }

    let isMounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setUser(toAuthUser(data.session))
        setIsLoading(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toAuthUser(session))
      setIsLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(
    () => ({
      isConfigured: Boolean(supabase),
      isLoading,
      user,
      async signIn(email: string, password: string) {
        if (!supabase) {
          throw new Error('Supabase 尚未配置')
        }

        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          throw error
        }
      },
      async signUp(email: string, password: string) {
        if (!supabase) {
          throw new Error('Supabase 尚未配置')
        }

        const { error } = await supabase.auth.signUp({
          email,
          password,
        })

        if (error) {
          throw error
        }
      },
      async signOut() {
        if (supabase) {
          await supabase.auth.signOut()
        }

        localStorage.removeItem('keep_accounts_demo_session')
        setUser(null)
      },
      enterDemo() {
        localStorage.setItem('keep_accounts_demo_session', 'true')
        setUser(demoUser)
      },
    }),
    [isLoading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
