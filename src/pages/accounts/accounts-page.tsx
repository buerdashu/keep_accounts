import { Edit2, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Account, AccountType } from '../../features/account/types'
import {
  formatCurrency,
  getAccountBalance,
  useAccountingStore,
} from '../../store/accounting-store'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { useToast } from '../../components/ui/use-toast'

const accountTypes: { label: string; value: AccountType }[] = [
  { label: '现金', value: 'cash' },
  { label: '银行卡', value: 'bank' },
  { label: '支付钱包', value: 'wallet' },
  { label: '信用卡', value: 'credit' },
]

const emptyForm = {
  name: '',
  type: 'cash' as AccountType,
  openingBalance: '0',
}

export function AccountsPage() {
  const { notify } = useToast()
  const activeBookId = useAccountingStore((state) => state.activeBookId)
  const allAccounts = useAccountingStore((state) => state.accounts)
  const allTransactions = useAccountingStore((state) => state.transactions)
  const accounts = useMemo(
    () => allAccounts.filter((account) => account.bookId === activeBookId),
    [activeBookId, allAccounts],
  )
  const transactions = useMemo(
    () =>
      allTransactions.filter(
        (transaction) => transaction.bookId === activeBookId,
      ),
    [activeBookId, allTransactions],
  )
  const createAccount = useAccountingStore((state) => state.createAccount)
  const updateAccount = useAccountingStore((state) => state.updateAccount)
  const deleteAccount = useAccountingStore((state) => state.deleteAccount)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [form, setForm] = useState(emptyForm)

  function startCreate() {
    setEditingAccount(null)
    setForm(emptyForm)
  }

  function startEdit(account: Account) {
    setEditingAccount(account)
    setForm({
      name: account.name,
      type: account.type,
      openingBalance: String(account.openingBalance),
    })
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const payload = {
      name: form.name.trim(),
      type: form.type,
      openingBalance: Number(form.openingBalance || 0),
    }

    if (!payload.name) {
      notify('请输入账户名称', 'error')
      return
    }

    if (!Number.isFinite(payload.openingBalance) || payload.openingBalance < 0) {
      notify('请输入有效的初始余额', 'error')
      return
    }

    if (editingAccount) {
      updateAccount(editingAccount.id, payload)
      notify('账户已更新', 'success')
    } else {
      createAccount(payload)
      notify('账户已创建', 'success')
    }

    startCreate()
  }

  function handleDelete(account: Account) {
    if (confirm(`删除账户「${account.name}」会同时删除关联账目，确定继续？`)) {
      deleteAccount(account.id)
      notify('账户已删除', 'success')
    }
  }

  return (
    <div className="grid gap-6 pb-20 lg:grid-cols-[1fr_360px] lg:pb-0">
      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-slate-950">账户</h3>
          <p className="mt-1 text-sm text-slate-500">管理现金、银行卡和支付账户</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((account) => (
            <Card key={account.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">
                    {accountTypes.find((item) => item.value === account.type)?.label}
                  </p>
                  <h4 className="mt-1 text-lg font-bold text-slate-950">
                    {account.name}
                  </h4>
                </div>
                <div className="flex gap-1">
                  <Button
                    aria-label="编辑账户"
                    className="h-9 w-9 px-0"
                    variant="ghost"
                    onClick={() => startEdit(account)}
                  >
                    <Edit2 size={16} />
                  </Button>
                  <Button
                    aria-label="删除账户"
                    className="h-9 w-9 px-0 text-rose-600 hover:bg-rose-50"
                    variant="ghost"
                    onClick={() => handleDelete(account)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
              <p className="mt-5 text-2xl font-bold text-slate-950">
                {formatCurrency(getAccountBalance(account, transactions))}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                初始余额 {formatCurrency(account.openingBalance)}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="h-fit p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-950">
            {editingAccount ? '编辑账户' : '新增账户'}
          </h3>
          {editingAccount && (
            <Button variant="ghost" onClick={startCreate}>
              <Plus size={16} />
              新增
            </Button>
          )}
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">账户名称</span>
            <input
              className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">账户类型</span>
            <select
              className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              value={form.type}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  type: event.target.value as AccountType,
                }))
              }
            >
              {accountTypes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">初始余额</span>
            <input
              className="mt-2 h-10 w-full rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              min="0"
              step="0.01"
              type="number"
              value={form.openingBalance}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  openingBalance: event.target.value,
                }))
              }
            />
          </label>
          <Button className="w-full" type="submit">
            {editingAccount ? '保存账户' : '创建账户'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
