import { Edit2, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { useToast } from '../../components/ui/use-toast'
import type { Budget } from '../../features/budget/types'
import { formatCurrency, useAccountingStore } from '../../store/accounting-store'

type BudgetForm = {
  categoryId: string
  month: string
  limitAmount: string
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7)
}

function emptyForm(categoryId = ''): BudgetForm {
  return {
    categoryId,
    month: currentMonth(),
    limitAmount: '',
  }
}

export function BudgetsPage() {
  const { notify } = useToast()
  const activeBookId = useAccountingStore((state) => state.activeBookId)
  const allCategories = useAccountingStore((state) => state.categories)
  const allBudgets = useAccountingStore((state) => state.budgets)
  const allTransactions = useAccountingStore((state) => state.transactions)
  const createBudget = useAccountingStore((state) => state.createBudget)
  const updateBudget = useAccountingStore((state) => state.updateBudget)
  const deleteBudget = useAccountingStore((state) => state.deleteBudget)
  const categories = useMemo(
    () =>
      allCategories.filter(
        (category) =>
          category.bookId === activeBookId && category.type === 'expense',
      ),
    [activeBookId, allCategories],
  )
  const [selectedMonth, setSelectedMonth] = useState(currentMonth())
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [form, setForm] = useState(() => emptyForm(categories[0]?.id))
  const budgets = useMemo(
    () =>
      allBudgets.filter(
        (budget) =>
          budget.bookId === activeBookId && budget.month === selectedMonth,
      ),
    [activeBookId, allBudgets, selectedMonth],
  )
  const monthTransactions = useMemo(
    () =>
      allTransactions.filter(
        (transaction) =>
          transaction.bookId === activeBookId &&
          transaction.type === 'expense' &&
          transaction.occurredAt.startsWith(selectedMonth),
      ),
    [activeBookId, allTransactions, selectedMonth],
  )
  const budgetRows = budgets
    .map((budget) => {
      const category = categories.find(
        (categoryItem) => categoryItem.id === budget.categoryId,
      )
      const used = monthTransactions
        .filter((transaction) => transaction.categoryId === budget.categoryId)
        .reduce((total, transaction) => total + transaction.amount, 0)

      return {
        ...budget,
        category,
        used,
        percent: Math.round((used / budget.limitAmount) * 100),
      }
    })
    .sort((a, b) => b.percent - a.percent)
  const totalLimit = budgetRows.reduce((total, budget) => total + budget.limitAmount, 0)
  const totalUsed = budgetRows.reduce((total, budget) => total + budget.used, 0)
  const totalPercent =
    totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0

  function resetForm() {
    setEditingBudget(null)
    setForm(emptyForm(categories[0]?.id))
  }

  function startEdit(budget: Budget) {
    setEditingBudget(budget)
    setForm({
      categoryId: budget.categoryId,
      month: budget.month,
      limitAmount: String(budget.limitAmount),
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const payload = {
      categoryId: form.categoryId,
      month: form.month,
      limitAmount: Number(form.limitAmount),
    }

    if (!payload.categoryId || !payload.month || payload.limitAmount <= 0) {
      notify('请选择分类、月份并输入有效预算金额', 'error')
      return
    }

    if (editingBudget) {
      updateBudget(editingBudget.id, payload)
      notify('预算已更新', 'success')
    } else {
      createBudget(payload)
      notify('预算已创建', 'success')
    }

    setSelectedMonth(payload.month)
    resetForm()
  }

  function handleDelete(budget: Budget) {
    const category = categories.find((item) => item.id === budget.categoryId)

    if (confirm(`删除「${category?.name ?? '该分类'}」预算，确定继续？`)) {
      deleteBudget(budget.id)
      notify('预算已删除', 'success')
    }
  }

  return (
    <div className="grid gap-6 pb-24 xl:grid-cols-[1fr_360px] lg:pb-0">
      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-950">预算</h3>
            <p className="mt-1 text-sm text-slate-500">跟踪每个分类的月度上限</p>
          </div>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">月份</span>
            <input
              className="mt-2 h-10 rounded-md border border-slate-200 bg-white px-3 outline-none focus:border-brand-600"
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            />
          </label>
        </div>

        <Card className="bg-slate-950 p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-300">本月预算使用</p>
              <p className="mt-2 text-3xl font-bold">
                {formatCurrency(totalUsed)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-300">预算总额</p>
              <p className="mt-2 text-xl font-semibold">
                {formatCurrency(totalLimit)}
              </p>
            </div>
          </div>
          <div className="mt-5 h-2 rounded-full bg-white/15">
            <div
              className={[
                'h-full rounded-full',
                totalPercent > 100 ? 'bg-rose-500' : 'bg-brand-500',
              ].join(' ')}
              style={{ width: `${Math.min(100, totalPercent)}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-300">已使用 {totalPercent}%</p>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {budgetRows.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500 md:col-span-2">
              当前月份暂无预算
            </Card>
          ) : (
            budgetRows.map((budget) => {
              const isOverLimit = budget.used > budget.limitAmount
              const percent = Math.min(100, budget.percent)

              return (
                <Card key={budget.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-3 rounded-full"
                          style={{
                            backgroundColor: budget.category?.color ?? '#94a3b8',
                          }}
                        />
                        <h4 className="truncate font-bold text-slate-950">
                          {budget.category?.name ?? '未命名分类'}
                        </h4>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">
                        {formatCurrency(budget.used)} /{' '}
                        {formatCurrency(budget.limitAmount)}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        aria-label="编辑预算"
                        className="h-9 w-9 px-0"
                        variant="ghost"
                        onClick={() => startEdit(budget)}
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        aria-label="删除预算"
                        className="h-9 w-9 px-0 text-rose-600 hover:bg-rose-50"
                        variant="ghost"
                        onClick={() => handleDelete(budget)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-slate-100">
                    <div
                      className={[
                        'h-full rounded-full',
                        isOverLimit ? 'bg-rose-500' : 'bg-amber-500',
                      ].join(' ')}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <p
                    className={[
                      'mt-3 text-sm font-medium',
                      isOverLimit ? 'text-rose-600' : 'text-slate-500',
                    ].join(' ')}
                  >
                    {isOverLimit
                      ? `已超出 ${formatCurrency(budget.used - budget.limitAmount)}`
                      : `剩余 ${formatCurrency(budget.limitAmount - budget.used)}`}
                  </p>
                </Card>
              )
            })
          )}
        </div>
      </section>

      <Card className="h-fit p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-950">
            {editingBudget ? '编辑预算' : '新增预算'}
          </h3>
          {editingBudget && (
            <Button variant="ghost" onClick={resetForm}>
              <Plus size={16} />
              新增
            </Button>
          )}
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">分类</span>
            <select
              className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              value={form.categoryId}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  categoryId: event.target.value,
                }))
              }
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">月份</span>
            <input
              className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              type="month"
              value={form.month}
              onChange={(event) =>
                setForm((current) => ({ ...current, month: event.target.value }))
              }
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">预算金额</span>
            <input
              className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              min="0"
              step="0.01"
              type="number"
              value={form.limitAmount}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  limitAmount: event.target.value,
                }))
              }
            />
          </label>
          <Button className="w-full" type="submit">
            {editingBudget ? '保存预算' : '创建预算'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
