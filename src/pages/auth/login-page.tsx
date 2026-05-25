import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, LockKeyhole, WalletCards } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import {
  authFormSchema,
  type AuthFormValues,
} from '../../features/auth/schema'
import { useAuth } from '../../features/auth/use-auth'

type LocationState = {
  from?: {
    pathname?: string
  }
}

export function LoginPage() {
  const { enterDemo, isConfigured, isLoading, signIn, signUp, user } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const from =
    (location.state as LocationState | null)?.from?.pathname &&
    (location.state as LocationState).from?.pathname !== '/login'
      ? (location.state as LocationState).from?.pathname
      : '/'

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  if (!isLoading && user) {
    return <Navigate to={from ?? '/'} replace />
  }

  async function onSubmit(values: AuthFormValues) {
    setSubmitError(null)
    setSubmitMessage(null)

    try {
      if (mode === 'login') {
        await signIn(values.email, values.password)
        navigate(from ?? '/', { replace: true })
        return
      }

      await signUp(values.email, values.password)
      setSubmitMessage('注册成功，请根据 Supabase 邮箱确认设置完成登录。')
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '登录请求失败')
    }
  }

  function handleDemoEntry() {
    enterDemo()
    navigate('/', { replace: true })
  }

  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-[1fr_480px]">
      <section className="hidden border-r border-slate-200 bg-white px-12 py-10 lg:flex lg:flex-col">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-lg bg-brand-600 text-white">
            <WalletCards size={22} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Keep Accounts</p>
            <h1 className="text-xl font-bold text-slate-950">日常记账</h1>
          </div>
        </div>

        <div className="mt-auto max-w-xl">
          <p className="text-sm font-semibold text-brand-700">第一阶段</p>
          <h2 className="mt-3 text-4xl font-bold leading-tight text-slate-950">
            登录后进入你的个人账本
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            当前版本先接入邮箱密码登录，后续可以继续扩展验证码、第三方登录和多账本权限。
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md p-6">
          <div className="mb-6">
            <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <LockKeyhole size={22} />
            </div>
            <h2 className="text-2xl font-bold text-slate-950">
              {mode === 'login' ? '登录账户' : '创建账户'}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {mode === 'login'
                ? '使用邮箱和密码进入 keep_accounts'
                : '使用邮箱注册你的第一个账本账户'}
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              尚未配置 Supabase 环境变量。可以先进入本地预览，或填写
              `.env.local` 后使用真实登录。
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">邮箱</span>
              <input
                className="mt-2 h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                placeholder="you@example.com"
                type="email"
                {...register('email')}
              />
              {errors.email && (
                <span className="mt-1 block text-sm text-rose-600">
                  {errors.email.message}
                </span>
              )}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">密码</span>
              <input
                className="mt-2 h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                placeholder="至少 6 位"
                type="password"
                {...register('password')}
              />
              {errors.password && (
                <span className="mt-1 block text-sm text-rose-600">
                  {errors.password.message}
                </span>
              )}
            </label>

            {submitError && (
              <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {submitError}
              </p>
            )}
            {submitMessage && (
              <p className="rounded-md bg-brand-50 px-3 py-2 text-sm text-brand-700">
                {submitMessage}
              </p>
            )}

            <Button
              className="w-full"
              disabled={!isConfigured || isSubmitting}
              type="submit"
            >
              {isSubmitting && <Loader2 className="animate-spin" size={18} />}
              {mode === 'login' ? '登录' : '注册'}
            </Button>
          </form>

          <div className="mt-4 grid gap-2">
            {!isConfigured && (
              <Button className="w-full" variant="secondary" onClick={handleDemoEntry}>
                进入本地预览
              </Button>
            )}
            <button
              className="text-sm font-medium text-brand-700 hover:text-brand-600"
              type="button"
              onClick={() => {
                setMode((current) =>
                  current === 'login' ? 'register' : 'login',
                )
                setSubmitError(null)
                setSubmitMessage(null)
              }}
            >
              {mode === 'login' ? '没有账户，去注册' : '已有账户，去登录'}
            </button>
          </div>
        </Card>
      </section>
    </main>
  )
}
