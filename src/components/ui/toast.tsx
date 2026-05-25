import { CheckCircle2, Info, XCircle } from 'lucide-react'
import {
  useCallback,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { cn } from '../../lib/utils'
import { ToastContext, type ToastTone } from './toast-context'

type Toast = {
  id: string
  message: string
  tone: ToastTone
}

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const notify = useCallback((message: string, tone: ToastTone = 'info') => {
    const id = crypto.randomUUID()
    setToasts((current) => [...current, { id, message, tone }])

    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3200)
  }, [])

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-50 grid w-[calc(100%-2rem)] max-w-sm gap-2">
        {toasts.map((toast) => {
          const Icon = icons[toast.tone]

          return (
            <div
              key={toast.id}
              className={cn(
                'flex items-start gap-3 rounded-lg border bg-white px-4 py-3 text-sm shadow-panel',
                toast.tone === 'success' && 'border-brand-100 text-brand-700',
                toast.tone === 'error' && 'border-rose-100 text-rose-700',
                toast.tone === 'info' && 'border-slate-200 text-slate-700',
              )}
            >
              <Icon className="mt-0.5 shrink-0" size={18} />
              <p className="font-medium">{toast.message}</p>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
