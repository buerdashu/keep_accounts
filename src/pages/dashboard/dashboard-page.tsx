import { useMemo } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  PiggyBank,
  Wallet,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../../components/ui/card'
import {
  formatCurrency,
  getAccountBalance,
  useAccountingStore,
} from '../../store/accounting-store'

function isCurrentMonth(date: string) {
  const now = new Date()
  const target = new Date(date)

  return (
    target.getFullYear() === now.getFullYear() &&
    target.getMonth() === now.getMonth()
  )
}

function getMonthLabel() {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

export function DashboardPage() {
  const activeBookId = useAccountingStore((state) => state.activeBookId)
  const allAccounts = useAccountingStore((state) => state.accounts)
  const allCategories = useAccountingStore((state) => state.categories)
  const allTransactions = useAccountingStore((state) => state.transactions)
  const accounts = useMemo(
    () => allAccounts.filter((account) => account.bookId === activeBookId),
    [activeBookId, allAccounts],
  )
  const categories = useMemo(
    () => allCategories.filter((category) => category.bookId === activeBookId),
    [activeBookId, allCategories],
  )
  const transactions = useMemo(
    () =>
      allTransactions.filter(
        (transaction) => transaction.bookId === activeBookId,
      ),
    [activeBookId, allTransactions],
  )
  const monthTransactions = useMemo(
    () => transactions.filter((item) => isCurrentMonth(item.occurredAt)),
    [transactions],
  )
  const monthIncome = monthTransactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + item.amount, 0)
  const monthExpense = monthTransactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + item.amount, 0)
  const netAmount = monthIncome - monthExpense
  const totalBalance = accounts.reduce(
    (total, account) => total + getAccountBalance(account, transactions),
    0,
  )
  const summary = [
    {
      label: '收入',
      value: formatCurrency(monthIncome),
      icon: ArrowUpRight,
      tone: 'text-brand-700',
    },
    {
      label: '支出',
      value: formatCurrency(monthExpense),
      icon: ArrowDownLeft,
      tone: 'text-rose-600',
    },
    {
      label: '余额',
      value: formatCurrency(totalBalance),
      icon: Wallet,
      tone: 'text-sky-700',
    },
  ]
  const trend = monthTransactions
    .reduce<{ day: string; expense: number; income: number }[]>((items, item) => {
      const existing = items.find((entry) => entry.day === item.occurredAt)

      if (existing) {
        existing.income += item.type === 'income' ? item.amount : 0
        existing.expense += item.type === 'expense' ? item.amount : 0
        return items
      }

      return [
        ...items,
        {
          day: item.occurredAt,
          income: item.type === 'income' ? item.amount : 0,
          expense: item.type === 'expense' ? item.amount : 0,
        },
      ]
    }, [])
    .sort((a, b) => a.day.localeCompare(b.day))
  const categoryExpenses = categories
    .filter((category) => category.type === 'expense')
    .map((category) => {
      const amount = monthTransactions
        .filter(
          (transaction) =>
            transaction.type === 'expense' &&
            transaction.categoryId === category.id,
        )
        .reduce((total, transaction) => total + transaction.amount, 0)

      return { ...category, amount }
    })
    .filter((category) => category.amount > 0)
    .sort((a, b) => b.amount - a.amount)
  const accountBalances = accounts
    .map((account) => ({
      ...account,
      balance: getAccountBalance(account, transactions),
    }))
    .sort((a, b) => b.balance - a.balance)
  const recent = transactions
    .slice()
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, 5)
  const maxCategoryExpense = Math.max(
    ...categoryExpenses.map((category) => category.amount),
    1,
  )

  return (
    <div className="space-y-5 pb-24 lg:pb-0">
      <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="overflow-hidden bg-brand-700 text-white">
          <div className="p-5 md:p-6">
            <div className="flex items-center gap-2 text-sm text-brand-100">
              <CalendarDays size={16} />
              {getMonthLabel()}
            </div>
            <p className="mt-5 text-sm text-brand-100">本月结余</p>
            <p className="mt-2 text-4xl font-bold md:text-5xl">
              {formatCurrency(netAmount)}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white/10 p-3">
                <p className="text-xs text-brand-100">收入</p>
                <p className="mt-1 text-lg font-semibold">
                  {formatCurrency(monthIncome)}
                </p>
              </div>
              <div className="rounded-lg bg-white/10 p-3">
                <p className="text-xs text-brand-100">支出</p>
                <p className="mt-1 text-lg font-semibold">
                  {formatCurrency(monthExpense)}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          {summary.map((item) => (
            <Card key={item.label} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-slate-500">{item.label}</p>
                <item.icon className={item.tone} size={18} />
              </div>
              <p className="mt-3 break-words text-lg font-bold text-slate-950 md:text-xl">
                {item.value}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="p-4 md:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-950">收支趋势</h3>
              <p className="mt-1 text-sm text-slate-500">按日期查看本月变化</p>
            </div>
            <PiggyBank className="text-amber-600" size={20} />
          </div>
          <div className="h-64 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend}
                margin={{ bottom: 0, left: -18, right: 8, top: 8 }}
              >
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                <XAxis
                  dataKey="day"
                  tickFormatter={(value: string) => value.slice(5)}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis tickLine={false} axisLine={false} width={52} />
                <Tooltip />
                <Area
                  dataKey="income"
                  name="收入"
                  stroke="#159a7f"
                  fill="#d8f3eb"
                  strokeWidth={2}
                />
                <Area
                  dataKey="expense"
                  name="支出"
                  stroke="#e11d48"
                  fill="#ffe4e6"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <h3 className="text-lg font-bold text-slate-950">分类支出</h3>
          <div className="mt-4 space-y-4">
            {categoryExpenses.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                本月暂无支出
              </p>
            ) : (
              categoryExpenses.slice(0, 5).map((category) => {
                const percent = Math.round(
                  (category.amount / maxCategoryExpense) * 100,
                )

                return (
                  <div key={category.id}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-3 shrink-0 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <p className="truncate text-sm font-medium text-slate-950">
                          {category.name}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-slate-950">
                        {formatCurrency(category.amount)}
                      </p>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <Card className="p-4 md:p-5">
          <h3 className="text-lg font-bold text-slate-950">账户余额</h3>
          <div className="mt-4 divide-y divide-slate-100">
            {accountBalances.map((account) => (
              <div key={account.id} className="flex items-center gap-3 py-3">
                <div className="flex size-9 items-center justify-center rounded-md bg-sky-50 text-sky-700">
                  <Wallet size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-950">
                    {account.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    初始 {formatCurrency(account.openingBalance)}
                  </p>
                </div>
                <p className="font-semibold text-slate-950">
                  {formatCurrency(account.balance)}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <h3 className="text-lg font-bold text-slate-950">最近账目</h3>
          <div className="mt-4 divide-y divide-slate-100">
            {recent.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">暂无账目</p>
            ) : (
              recent.map((item) => {
                const category = categories.find(
                  (categoryItem) => categoryItem.id === item.categoryId,
                )
                const sign =
                  item.type === 'income'
                    ? '+'
                    : item.type === 'expense'
                      ? '-'
                      : ''

                return (
                  <div key={item.id} className="flex gap-3 py-4">
                    <div
                      className="mt-1 size-9 shrink-0 rounded-md"
                      style={{
                        backgroundColor:
                          item.type === 'transfer'
                            ? '#e0f2fe'
                            : `${category?.color ?? '#e2e8f0'}22`,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-950">
                        {item.note ||
                          (item.type === 'transfer' ? '账户转账' : '未命名账目')}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.type === 'transfer'
                          ? '转账'
                          : category?.name ?? '-'}{' '}
                        · {item.occurredAt}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold text-slate-950">
                      {sign}
                      {formatCurrency(item.amount)}
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      </section>
    </div>
  )
}
