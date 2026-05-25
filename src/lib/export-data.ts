import type { Account } from '../features/account/types'
import type { Book } from '../features/book/types'
import type { Budget } from '../features/budget/types'
import type { Category } from '../features/category/types'
import type { Transaction } from '../features/transaction/schema'

type ExportSnapshot = {
  exportedAt: string
  activeBookId: string
  books: Book[]
  accounts: Account[]
  categories: Category[]
  budgets: Budget[]
  transactions: Transaction[]
}

type CsvRow = Record<string, string | number | undefined>

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function csvEscape(value: string | number | undefined) {
  const text = value === undefined ? '' : String(value)

  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`
  }

  return text
}

function toCsv(rows: CsvRow[]) {
  if (rows.length === 0) {
    return ''
  }

  const headers = Object.keys(rows[0])
  const body = rows.map((row) =>
    headers.map((header) => csvEscape(row[header])).join(','),
  )

  return `\uFEFF${headers.join(',')}\n${body.join('\n')}`
}

function timestamp() {
  return new Date().toISOString().slice(0, 19).replaceAll(':', '-')
}

export function exportJson(snapshot: ExportSnapshot, scope: string) {
  downloadFile(
    `keep_accounts_${scope}_${timestamp()}.json`,
    JSON.stringify(snapshot, null, 2),
    'application/json;charset=utf-8',
  )
}

export function exportTransactionsCsv(
  transactions: Transaction[],
  accounts: Account[],
  categories: Category[],
  scope: string,
) {
  const rows = transactions.map((transaction) => {
    const account = accounts.find((item) => item.id === transaction.accountId)
    const targetAccount = accounts.find(
      (item) => item.id === transaction.targetAccountId,
    )
    const category = categories.find(
      (item) => item.id === transaction.categoryId,
    )

    return {
      id: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      occurredAt: transaction.occurredAt,
      account: account?.name,
      targetAccount: targetAccount?.name,
      category: category?.name,
      note: transaction.note,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    }
  })

  downloadFile(
    `keep_accounts_transactions_${scope}_${timestamp()}.csv`,
    toCsv(rows),
    'text/csv;charset=utf-8',
  )
}

export function exportBudgetsCsv(
  budgets: Budget[],
  categories: Category[],
  scope: string,
) {
  const rows = budgets.map((budget) => {
    const category = categories.find((item) => item.id === budget.categoryId)

    return {
      id: budget.id,
      month: budget.month,
      category: category?.name,
      limitAmount: budget.limitAmount,
      createdAt: budget.createdAt,
      updatedAt: budget.updatedAt,
    }
  })

  downloadFile(
    `keep_accounts_budgets_${scope}_${timestamp()}.csv`,
    toCsv(rows),
    'text/csv;charset=utf-8',
  )
}
