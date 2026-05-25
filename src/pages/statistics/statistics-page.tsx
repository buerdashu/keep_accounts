import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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

function monthKey(date: string) {
  return date.slice(0, 7)
}

function recentMonthKeys(count: number) {
  const result: string[] = []
  const date = new Date()

  for (let index = count - 1; index >= 0; index -= 1) {
    const item = new Date(date.getFullYear(), date.getMonth() - index, 1)
    result.push(item.toISOString().slice(0, 7))
  }

  return result
}

export function StatisticsPage() {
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
  const months = recentMonthKeys(6)
  const monthlyTrend = months.map((month) => {
    const monthTransactions = transactions.filter(
      (transaction) => monthKey(transaction.occurredAt) === month,
    )

    return {
      month,
      income: monthTransactions
        .filter((transaction) => transaction.type === 'income')
        .reduce((total, transaction) => total + transaction.amount, 0),
      expense: monthTransactions
        .filter((transaction) => transaction.type === 'expense')
        .reduce((total, transaction) => total + transaction.amount, 0),
    }
  })
  const currentMonth = new Date().toISOString().slice(0, 7)
  const currentMonthTransactions = transactions.filter((transaction) =>
    transaction.occurredAt.startsWith(currentMonth),
  )
  const categoryExpenseData = categories
    .filter((category) => category.type === 'expense')
    .map((category) => ({
      id: category.id,
      name: category.name,
      color: category.color,
      value: currentMonthTransactions
        .filter(
          (transaction) =>
            transaction.type === 'expense' &&
            transaction.categoryId === category.id,
        )
        .reduce((total, transaction) => total + transaction.amount, 0),
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
  const accountBalanceData = accounts
    .map((account) => ({
      name: account.name,
      value: getAccountBalance(account, transactions),
    }))
    .filter((account) => account.value > 0)
    .sort((a, b) => b.value - a.value)
  const totalExpense = categoryExpenseData.reduce(
    (total, item) => total + item.value,
    0,
  )
  const totalIncome = currentMonthTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0)

  return (
    <div className="space-y-5 pb-24 lg:pb-0">
      <div>
        <h3 className="text-xl font-bold text-slate-950">统计</h3>
        <p className="mt-1 text-sm text-slate-500">按月份、分类和账户查看资金变化</p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-slate-500">本月收入</p>
          <p className="mt-2 text-2xl font-bold text-brand-700">
            {formatCurrency(totalIncome)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">本月支出</p>
          <p className="mt-2 text-2xl font-bold text-rose-600">
            {formatCurrency(totalExpense)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">收支差额</p>
          <p className="mt-2 text-2xl font-bold text-slate-950">
            {formatCurrency(totalIncome - totalExpense)}
          </p>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="p-4 md:p-5">
          <h4 className="text-lg font-bold text-slate-950">近 6 个月收支</h4>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyTrend}
                margin={{ bottom: 0, left: -16, right: 8, top: 8 }}
              >
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                <XAxis
                  dataKey="month"
                  tickFormatter={(value: string) => value.slice(5)}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis tickLine={false} axisLine={false} width={52} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="income" name="收入" fill="#159a7f" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="支出" fill="#e11d48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4 md:p-5">
          <h4 className="text-lg font-bold text-slate-950">本月支出占比</h4>
          <div className="mt-4 h-72">
            {categoryExpenseData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                暂无支出数据
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryExpenseData}
                    dataKey="value"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={2}
                  >
                    {categoryExpenseData.map((item) => (
                      <Cell key={item.id} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 space-y-3">
            {categoryExpenseData.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-sm text-slate-600">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-slate-950">
                  {formatCurrency(item.value)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card className="p-4 md:p-5">
        <h4 className="text-lg font-bold text-slate-950">账户余额分布</h4>
        <div className="mt-4 grid gap-4 md:grid-cols-[320px_1fr]">
          <div className="h-64">
            {accountBalanceData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                暂无账户余额
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={accountBalanceData}
                    dataKey="value"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {accountBalanceData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={['#0ea5e9', '#159a7f', '#f59e0b', '#8b5cf6'][index % 4]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="divide-y divide-slate-100">
            {accountBalanceData.map((item) => (
              <div key={item.name} className="flex justify-between gap-3 py-3">
                <span className="text-sm font-medium text-slate-700">
                  {item.name}
                </span>
                <span className="text-sm font-semibold text-slate-950">
                  {formatCurrency(item.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
