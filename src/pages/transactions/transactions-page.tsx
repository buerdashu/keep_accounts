import {
  Edit2,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { useToast } from '../../components/ui/use-toast'
import type { Transaction } from '../../features/transaction/schema'
import { centsToInputValue, parseMoneyToCents } from '../../lib/money'
import {
  formatCurrency,
  useAccountingStore,
} from '../../store/accounting-store'

type TransactionForm = {
  accountId: string
  targetAccountId: string
  categoryId: string
  type: Transaction['type']
  amount: string
  occurredAt: string
  note: string
}

type TransactionTypeFilter = Transaction['type'] | 'all'

const today = new Date().toISOString().slice(0, 10)

function getEmptyForm(accountId = '', categoryId = ''): TransactionForm {
  return {
    accountId,
    targetAccountId: '',
    categoryId,
    type: 'expense',
    amount: '',
    occurredAt: today,
    note: '',
  }
}

export function TransactionsPage() {
  const { notify } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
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
  const createTransaction = useAccountingStore((state) => state.createTransaction)
  const updateTransaction = useAccountingStore((state) => state.updateTransaction)
  const deleteTransaction = useAccountingStore((state) => state.deleteTransaction)
  const [keyword, setKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState<TransactionTypeFilter>('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [amountMin, setAmountMin] = useState('')
  const [amountMax, setAmountMax] = useState('')
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(
    searchParams.get('new') === '1',
  )
  const [form, setForm] = useState(() =>
    getEmptyForm(accounts[0]?.id, categories.find((item) => item.type === 'expense')?.id),
  )

  const availableCategories = categories.filter(
    (category) => category.type === form.type,
  )

  const filteredTransactions = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()
    const min = amountMin === '' ? null : parseMoneyToCents(amountMin)
    const max = amountMax === '' ? null : parseMoneyToCents(amountMax)

    return transactions
      .filter((transaction) => {
        const account = accounts.find((item) => item.id === transaction.accountId)
        const targetAccount = accounts.find(
          (item) => item.id === transaction.targetAccountId,
        )
        const category = categories.find(
          (item) => item.id === transaction.categoryId,
        )

        if (typeFilter !== 'all' && transaction.type !== typeFilter) {
          return false
        }

        if (
          accountFilter !== 'all' &&
          transaction.accountId !== accountFilter &&
          transaction.targetAccountId !== accountFilter
        ) {
          return false
        }

        if (
          categoryFilter !== 'all' &&
          transaction.categoryId !== categoryFilter
        ) {
          return false
        }

        if (dateFrom && transaction.occurredAt < dateFrom) {
          return false
        }

        if (dateTo && transaction.occurredAt > dateTo) {
          return false
        }

        if (min !== null && transaction.amount < min) {
          return false
        }

        if (max !== null && transaction.amount > max) {
          return false
        }

        if (!normalizedKeyword) {
          return true
        }

        return [transaction.note, account?.name, targetAccount?.name, category?.name]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(normalizedKeyword))
      })
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
  }, [
    accountFilter,
    accounts,
    amountMax,
    amountMin,
    categories,
    categoryFilter,
    dateFrom,
    dateTo,
    keyword,
    transactions,
    typeFilter,
  ])

  const hasActiveFilters =
    keyword ||
    typeFilter !== 'all' ||
    accountFilter !== 'all' ||
    categoryFilter !== 'all' ||
    dateFrom ||
    dateTo ||
    amountMin ||
    amountMax

  const startCreate = useCallback(() => {
    const expenseCategory = categories.find((item) => item.type === 'expense')
    setEditingTransaction(null)
    setIsFormOpen(true)
    setForm(getEmptyForm(accounts[0]?.id, expenseCategory?.id))
  }, [accounts, categories])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      startCreate()
      setSearchParams({})
    }
  }, [searchParams, setSearchParams, startCreate])

  function startEdit(transaction: Transaction) {
    setEditingTransaction(transaction)
    setIsFormOpen(true)
    setForm({
      accountId: transaction.accountId,
      targetAccountId: transaction.targetAccountId ?? '',
      categoryId: transaction.categoryId ?? '',
      type: transaction.type,
      amount: centsToInputValue(transaction.amount),
      occurredAt: transaction.occurredAt,
      note: transaction.note ?? '',
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const amount = parseMoneyToCents(form.amount)
    const payload = {
      accountId: form.accountId,
      targetAccountId:
        form.type === 'transfer' ? form.targetAccountId : undefined,
      categoryId: form.type === 'transfer' ? undefined : form.categoryId,
      type: form.type,
      amount,
      occurredAt: form.occurredAt,
      note: form.note.trim() || undefined,
    }

    if (!payload.accountId) {
      notify('请选择账户', 'error')
      return
    }

    if (payload.amount === null || payload.amount <= 0) {
      notify('请输入有效金额', 'error')
      return
    }

    if (payload.type === 'transfer' && !payload.targetAccountId) {
      notify('请选择转入账户', 'error')
      return
    }

    if (payload.type !== 'transfer' && !payload.categoryId) {
      notify('请选择分类', 'error')
      return
    }

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload)
      notify('账目已更新', 'success')
    } else {
      createTransaction(payload)
      notify('账目已创建', 'success')
    }

    setIsFormOpen(false)
    setEditingTransaction(null)
    setForm(getEmptyForm(accounts[0]?.id, categories[0]?.id))
  }

  function handleTypeChange(type: Transaction['type']) {
    const nextCategory = categories.find((category) => category.type === type)

    setForm((current) => ({
      ...current,
      type,
      categoryId: type === 'transfer' ? '' : nextCategory?.id ?? '',
      targetAccountId: type === 'transfer' ? accounts[1]?.id ?? '' : '',
    }))
  }

  function handleDelete(transaction: Transaction) {
    if (confirm('确定删除这条账目？')) {
      deleteTransaction(transaction.id)
      notify('账目已删除', 'success')
    }
  }

  function clearFilters() {
    setKeyword('')
    setTypeFilter('all')
    setAccountFilter('all')
    setCategoryFilter('all')
    setDateFrom('')
    setDateTo('')
    setAmountMin('')
    setAmountMax('')
  }

  return (
    <div className="grid gap-6 pb-20 xl:grid-cols-[1fr_380px] lg:pb-0">
      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-950">账目</h3>
            <p className="mt-1 text-sm text-slate-500">
              收入、支出和转账记录 · {filteredTransactions.length} 条结果
            </p>
          </div>
          <div className="flex gap-2">
            <label className="flex h-10 min-w-0 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-500">
              <Search size={18} />
              <input
                className="w-full bg-transparent outline-none placeholder:text-slate-400"
                placeholder="搜索账目"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
              />
            </label>
            <Button onClick={startCreate}>
              <Plus size={18} />
              新增
            </Button>
          </div>
        </div>

        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <SlidersHorizontal size={18} />
              筛选
            </div>
            {hasActiveFilters && (
              <Button variant="ghost" onClick={clearFilters}>
                <X size={16} />
                清空
              </Button>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            <label className="block">
              <span className="text-xs font-medium text-slate-500">类型</span>
              <select
                className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-600"
                value={typeFilter}
                onChange={(event) =>
                  setTypeFilter(event.target.value as TransactionTypeFilter)
                }
              >
                <option value="all">全部类型</option>
                <option value="expense">支出</option>
                <option value="income">收入</option>
                <option value="transfer">转账</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-500">账户</span>
              <select
                className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-600"
                value={accountFilter}
                onChange={(event) => setAccountFilter(event.target.value)}
              >
                <option value="all">全部账户</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-500">分类</span>
              <select
                className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-600"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="all">全部分类</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-500">开始日期</span>
              <input
                className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-600"
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-500">结束日期</span>
              <input
                className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-600"
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-500">最低金额</span>
                <input
                  className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-600"
                  min="0"
                  step="0.01"
                  type="number"
                  value={amountMin}
                  onChange={(event) => setAmountMin(event.target.value)}
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-500">最高金额</span>
                <input
                  className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-600"
                  min="0"
                  step="0.01"
                  type="number"
                  value={amountMax}
                  onChange={(event) => setAmountMax(event.target.value)}
                />
              </label>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[1fr_120px_120px_120px] border-b border-slate-100 px-5 py-3 text-sm font-semibold text-slate-500 md:grid">
            <span>名称</span>
            <span>账户</span>
            <span>分类</span>
            <span className="text-right">金额</span>
          </div>
          {filteredTransactions.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              暂无账目
            </div>
          ) : (
            filteredTransactions.map((transaction) => {
              const account = accounts.find(
                (item) => item.id === transaction.accountId,
              )
              const targetAccount = accounts.find(
                (item) => item.id === transaction.targetAccountId,
              )
              const category = categories.find(
                (item) => item.id === transaction.categoryId,
              )
              const sign =
                transaction.type === 'income'
                  ? '+'
                  : transaction.type === 'expense'
                    ? '-'
                    : ''

              return (
                <div
                  key={transaction.id}
                  className="grid gap-2 border-b border-slate-100 px-5 py-4 text-sm last:border-0 md:grid-cols-[1fr_120px_120px_120px]"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-950">
                      {transaction.note ||
                        (transaction.type === 'transfer' ? '账户转账' : '未命名账目')}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {transaction.occurredAt}
                    </p>
                  </div>
                  <span className="text-slate-500">
                    {transaction.type === 'transfer'
                      ? `${account?.name ?? '-'} → ${targetAccount?.name ?? '-'}`
                      : account?.name ?? '-'}
                  </span>
                  <span className="text-slate-500">
                    {transaction.type === 'transfer' ? '转账' : category?.name ?? '-'}
                  </span>
                  <div className="flex items-center justify-between gap-2 md:justify-end">
                    <span className="font-semibold text-slate-950">
                      {sign}
                      {formatCurrency(transaction.amount)}
                    </span>
                    <Button
                      aria-label="编辑账目"
                      className="h-8 w-8 px-0"
                      variant="ghost"
                      onClick={() => startEdit(transaction)}
                    >
                      <Edit2 size={15} />
                    </Button>
                    <Button
                      aria-label="删除账目"
                      className="h-8 w-8 px-0 text-rose-600 hover:bg-rose-50"
                      variant="ghost"
                      onClick={() => handleDelete(transaction)}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </Card>
      </section>

      {isFormOpen && (
        <Card className="h-fit p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-950">
              {editingTransaction ? '编辑账目' : '新增账目'}
            </h3>
            <Button variant="ghost" onClick={() => setIsFormOpen(false)}>
              关闭
            </Button>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-3 gap-2">
              {(['expense', 'income', 'transfer'] as const).map((type) => (
                <button
                  key={type}
                  className={[
                    'h-10 rounded-md border text-sm font-semibold',
                    form.type === type
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 bg-white text-slate-600',
                  ].join(' ')}
                  type="button"
                  onClick={() => handleTypeChange(type)}
                >
                  {type === 'expense' ? '支出' : type === 'income' ? '收入' : '转账'}
                </button>
              ))}
            </div>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">账户</span>
              <select
                className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
                value={form.accountId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    accountId: event.target.value,
                  }))
                }
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </label>

            {form.type === 'transfer' ? (
              <label className="block">
                <span className="text-sm font-medium text-slate-700">转入账户</span>
                <select
                  className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
                  value={form.targetAccountId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      targetAccountId: event.target.value,
                    }))
                  }
                >
                  {accounts
                    .filter((account) => account.id !== form.accountId)
                    .map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name}
                      </option>
                    ))}
                </select>
              </label>
            ) : (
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
                  {availableCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block">
              <span className="text-sm font-medium text-slate-700">金额</span>
              <input
                className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
                min="0"
                step="0.01"
                type="number"
                value={form.amount}
                onChange={(event) =>
                  setForm((current) => ({ ...current, amount: event.target.value }))
                }
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">日期</span>
              <input
                className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
                type="date"
                value={form.occurredAt}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    occurredAt: event.target.value,
                  }))
                }
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">备注</span>
              <input
                className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
                value={form.note}
                onChange={(event) =>
                  setForm((current) => ({ ...current, note: event.target.value }))
                }
              />
            </label>

            <Button className="w-full" type="submit">
              {editingTransaction ? '保存账目' : '创建账目'}
            </Button>
          </form>
        </Card>
      )}
    </div>
  )
}
