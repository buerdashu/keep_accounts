import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Plus,
  ReceiptText,
  Settings,
  WalletCards,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/use-auth'
import { useOnlineStatus } from '../../lib/use-online-status'
import { useAccountingStore } from '../../store/accounting-store'
import { Button } from '../ui/button'

const navItems = [
  { to: '/', label: '总览', icon: LayoutDashboard },
  { to: '/transactions', label: '账目', icon: ReceiptText },
  { to: '/statistics', label: '统计', icon: BarChart3 },
  { to: '/budgets', label: '预算', icon: PiggyBank },
  { to: '/accounts', label: '账户', icon: WalletCards },
  { to: '/settings', label: '设置', icon: Settings },
]

export function AppLayout() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const isOnline = useOnlineStatus()
  const activeBookId = useAccountingStore((state) => state.activeBookId)
  const activeBook =
    useAccountingStore((state) =>
      state.books.find((book) => book.id === activeBookId),
    ) ?? useAccountingStore.getState().books[0]

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <div className="flex items-center gap-3 px-2">
          <div className="flex size-10 items-center justify-center rounded-lg bg-brand-600 text-white">
            <CreditCard size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Keep Accounts</p>
            <h1 className="text-lg font-bold">日常记账</h1>
          </div>
        </div>

        <nav className="mt-8 space-y-1">
          {navItems.map((item) => (
            <NavLink
              end={item.to === '/'}
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase text-slate-500">
                keep_accounts
              </p>
              <h2 className="truncate text-lg font-bold text-slate-950 md:text-2xl">
                {activeBook?.name ?? '个人账本'}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden text-right md:block">
                <p className="text-sm font-medium text-slate-950">{user?.email}</p>
                <p className="text-xs text-slate-500">已登录</p>
              </div>
              <Button
                className="hidden sm:inline-flex"
                onClick={() => navigate('/transactions?new=1')}
              >
                <Plus size={18} />
                记一笔
              </Button>
              <Button
                aria-label="退出登录"
                className="h-10 w-10 px-0"
                variant="secondary"
                onClick={handleSignOut}
              >
                <LogOut size={18} />
              </Button>
            </div>
          </div>
          {!isOnline && (
            <div className="mx-auto mt-3 max-w-6xl rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
              当前处于离线状态，本地数据仍可查看和编辑。
            </div>
          )}
        </header>

        <main className="mx-auto max-w-6xl px-4 py-4 md:px-8 md:py-6">
          <Outlet />
        </main>

        <button
          aria-label="记一笔"
          className="bottom-liquid-fab sm:hidden"
          type="button"
          onClick={() => navigate('/transactions?new=1')}
        >
          <Plus size={24} />
        </button>

        <nav className="bottom-liquid-nav lg:hidden">
          {navItems.map((item) => (
            <NavLink
              end={item.to === '/'}
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'bottom-liquid-item',
                  isActive ? 'bottom-liquid-item-active' : '',
                ].join(' ')
              }
            >
              <span className="bottom-liquid-icon">
                <item.icon size={19} />
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
