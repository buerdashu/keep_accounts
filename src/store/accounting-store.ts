import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Account, AccountType } from '../features/account/types'
import type { Book } from '../features/book/types'
import type { Budget } from '../features/budget/types'
import type { Category, CategoryType } from '../features/category/types'
import type { Transaction } from '../features/transaction/schema'
import { formatCurrencyFromCents } from '../lib/money'

type AccountInput = {
  name: string
  type: AccountType
  openingBalance: number
}

type BookInput = {
  name: string
  currency: string
}

type CategoryInput = {
  name: string
  type: CategoryType
  color: string
}

type BudgetInput = {
  categoryId: string
  month: string
  limitAmount: number
}

type TransactionInput = {
  accountId: string
  targetAccountId?: string
  categoryId?: string
  type: Transaction['type']
  amount: number
  occurredAt: string
  note?: string
}

type AccountingState = {
  activeBookId: string
  books: Book[]
  accounts: Account[]
  categories: Category[]
  budgets: Budget[]
  transactions: Transaction[]
  setActiveBookId: (bookId: string) => void
  createBook: (input: BookInput) => string
  updateBook: (bookId: string, input: BookInput) => void
  deleteBook: (bookId: string) => void
  createAccount: (input: AccountInput) => void
  updateAccount: (accountId: string, input: AccountInput) => void
  deleteAccount: (accountId: string) => void
  createCategory: (input: CategoryInput) => void
  updateCategory: (categoryId: string, input: CategoryInput) => void
  deleteCategory: (categoryId: string) => void
  createBudget: (input: BudgetInput) => void
  updateBudget: (budgetId: string, input: BudgetInput) => void
  deleteBudget: (budgetId: string) => void
  createTransaction: (input: TransactionInput) => void
  updateTransaction: (transactionId: string, input: TransactionInput) => void
  deleteTransaction: (transactionId: string) => void
}

const defaultBookId = 'book-personal'

const now = new Date().toISOString()

function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

function currentMonthDate(day: number) {
  const date = new Date()
  date.setDate(day)
  return date.toISOString().slice(0, 10)
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7)
}

const initialBooks: Book[] = [
  {
    id: defaultBookId,
    name: '个人账本',
    currency: 'CNY',
    createdAt: now,
  },
]

const initialAccounts: Account[] = [
  {
    id: 'account-cash',
    bookId: defaultBookId,
    name: '现金',
    type: 'cash',
    openingBalance: 128000,
    createdAt: now,
  },
  {
    id: 'account-bank',
    bookId: defaultBookId,
    name: '银行卡',
    type: 'bank',
    openingBalance: 4253000,
    createdAt: now,
  },
  {
    id: 'account-alipay',
    bookId: defaultBookId,
    name: '支付宝',
    type: 'wallet',
    openingBalance: 850000,
    createdAt: now,
  },
]

const initialCategories: Category[] = [
  {
    id: 'category-food',
    bookId: defaultBookId,
    name: '餐饮',
    type: 'expense',
    color: '#ef4444',
    createdAt: now,
  },
  {
    id: 'category-traffic',
    bookId: defaultBookId,
    name: '交通',
    type: 'expense',
    color: '#0ea5e9',
    createdAt: now,
  },
  {
    id: 'category-shopping',
    bookId: defaultBookId,
    name: '购物',
    type: 'expense',
    color: '#f59e0b',
    createdAt: now,
  },
  {
    id: 'category-salary',
    bookId: defaultBookId,
    name: '工资',
    type: 'income',
    color: '#159a7f',
    createdAt: now,
  },
]

const initialBudgets: Budget[] = [
  {
    id: 'budget-food',
    bookId: defaultBookId,
    categoryId: 'category-food',
    month: currentMonth(),
    limitAmount: 220000,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'budget-traffic',
    bookId: defaultBookId,
    categoryId: 'category-traffic',
    month: currentMonth(),
    limitAmount: 60000,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'budget-shopping',
    bookId: defaultBookId,
    categoryId: 'category-shopping',
    month: currentMonth(),
    limitAmount: 200000,
    createdAt: now,
    updatedAt: now,
  },
]

const initialTransactions: Transaction[] = [
  {
    id: 'transaction-lunch',
    bookId: defaultBookId,
    accountId: 'account-alipay',
    categoryId: 'category-food',
    type: 'expense',
    amount: 3800,
    occurredAt: currentMonthDate(23),
    note: '午餐',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'transaction-subway',
    bookId: defaultBookId,
    accountId: 'account-alipay',
    categoryId: 'category-traffic',
    type: 'expense',
    amount: 700,
    occurredAt: currentMonthDate(23),
    note: '地铁通勤',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'transaction-salary',
    bookId: defaultBookId,
    accountId: 'account-bank',
    categoryId: 'category-salary',
    type: 'income',
    amount: 1200000,
    occurredAt: currentMonthDate(20),
    note: '工资',
    createdAt: now,
    updatedAt: now,
  },
]

export const useAccountingStore = create<AccountingState>()(
  persist(
    (set) => ({
      activeBookId: defaultBookId,
      books: initialBooks,
      accounts: initialAccounts,
      categories: initialCategories,
      budgets: initialBudgets,
      transactions: initialTransactions,
      setActiveBookId: (activeBookId) => set({ activeBookId }),
      createBook: (input) => {
        const id = createId('book')
        const book: Book = {
          id,
          name: input.name,
          currency: input.currency,
          createdAt: new Date().toISOString(),
        }

        set((state) => ({
          books: [...state.books, book],
          activeBookId: id,
        }))

        return id
      },
      updateBook: (bookId, input) =>
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId ? { ...book, ...input } : book,
          ),
        })),
      deleteBook: (bookId) =>
        set((state) => {
          if (state.books.length <= 1) {
            return state
          }

          const books = state.books.filter((book) => book.id !== bookId)
          const nextActiveBookId =
            state.activeBookId === bookId ? books[0].id : state.activeBookId

          return {
            books,
            activeBookId: nextActiveBookId,
            accounts: state.accounts.filter((item) => item.bookId !== bookId),
            categories: state.categories.filter((item) => item.bookId !== bookId),
            budgets: state.budgets.filter((item) => item.bookId !== bookId),
            transactions: state.transactions.filter(
              (item) => item.bookId !== bookId,
            ),
          }
        }),
      createAccount: (input) =>
        set((state) => ({
          accounts: [
            ...state.accounts,
            {
              id: createId('account'),
              bookId: state.activeBookId,
              ...input,
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      updateAccount: (accountId, input) =>
        set((state) => ({
          accounts: state.accounts.map((account) =>
            account.id === accountId ? { ...account, ...input } : account,
          ),
        })),
      deleteAccount: (accountId) =>
        set((state) => ({
          accounts: state.accounts.filter((account) => account.id !== accountId),
          transactions: state.transactions.filter(
            (transaction) =>
              transaction.accountId !== accountId &&
              transaction.targetAccountId !== accountId,
          ),
        })),
      createCategory: (input) =>
        set((state) => ({
          categories: [
            ...state.categories,
            {
              id: createId('category'),
              bookId: state.activeBookId,
              ...input,
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      updateCategory: (categoryId, input) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId ? { ...category, ...input } : category,
          ),
        })),
      deleteCategory: (categoryId) =>
        set((state) => ({
          categories: state.categories.filter(
            (category) => category.id !== categoryId,
          ),
          budgets: state.budgets.filter(
            (budget) => budget.categoryId !== categoryId,
          ),
          transactions: state.transactions.map((transaction) =>
            transaction.categoryId === categoryId
              ? { ...transaction, categoryId: undefined }
              : transaction,
          ),
        })),
      createBudget: (input) =>
        set((state) => ({
          budgets: [
            ...state.budgets.filter(
              (budget) =>
                !(
                  budget.bookId === state.activeBookId &&
                  budget.categoryId === input.categoryId &&
                  budget.month === input.month
                ),
            ),
            {
              id: createId('budget'),
              bookId: state.activeBookId,
              ...input,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),
      updateBudget: (budgetId, input) =>
        set((state) => ({
          budgets: state.budgets.map((budget) =>
            budget.id === budgetId
              ? {
                  ...budget,
                  ...input,
                  updatedAt: new Date().toISOString(),
                }
              : budget,
          ),
        })),
      deleteBudget: (budgetId) =>
        set((state) => ({
          budgets: state.budgets.filter((budget) => budget.id !== budgetId),
        })),
      createTransaction: (input) =>
        set((state) => ({
          transactions: [
            {
              id: createId('transaction'),
              bookId: state.activeBookId,
              ...input,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            ...state.transactions,
          ],
        })),
      updateTransaction: (transactionId, input) =>
        set((state) => ({
          transactions: state.transactions.map((transaction) =>
            transaction.id === transactionId
              ? {
                  ...transaction,
                  ...input,
                  updatedAt: new Date().toISOString(),
                }
              : transaction,
          ),
        })),
      deleteTransaction: (transactionId) =>
        set((state) => ({
          transactions: state.transactions.filter(
            (transaction) => transaction.id !== transactionId,
          ),
        })),
    }),
    {
      name: 'keep_accounts_accounting',
      version: 3,
      migrate: (persistedState, version) => {
        const state = persistedState as Partial<AccountingState>
        // v3 switched money fields from yuan to integer cents. Do not infer
        // this from amount magnitude — small cent values would be multiplied again.
        const needsYuanToCents = version < 3

        return {
          ...state,
          accounts:
            needsYuanToCents && state.accounts
              ? state.accounts.map((account) => ({
                  ...account,
                  openingBalance: Math.round(account.openingBalance * 100),
                }))
              : state.accounts,
          budgets:
            needsYuanToCents && state.budgets
              ? state.budgets.map((budget) => ({
                  ...budget,
                  limitAmount: Math.round(budget.limitAmount * 100),
                }))
              : (state.budgets ?? initialBudgets),
          transactions:
            needsYuanToCents && state.transactions
              ? state.transactions.map((transaction) => ({
                  ...transaction,
                  amount: Math.round(transaction.amount * 100),
                }))
              : state.transactions,
        }
      },
    },
  ),
)

export function selectActiveBook(state: AccountingState) {
  return (
    state.books.find((book) => book.id === state.activeBookId) ?? state.books[0]
  )
}

export function selectActiveBookAccounts(state: AccountingState) {
  return state.accounts.filter((account) => account.bookId === state.activeBookId)
}

export function selectActiveBookCategories(state: AccountingState) {
  return state.categories.filter(
    (category) => category.bookId === state.activeBookId,
  )
}

export function selectActiveBookTransactions(state: AccountingState) {
  return state.transactions.filter(
    (transaction) => transaction.bookId === state.activeBookId,
  )
}

export function getAccountBalance(
  account: Account,
  transactions: Transaction[],
) {
  return transactions.reduce((balance, transaction) => {
    if (transaction.type === 'income' && transaction.accountId === account.id) {
      return balance + transaction.amount
    }

    if (transaction.type === 'expense' && transaction.accountId === account.id) {
      return balance - transaction.amount
    }

    if (transaction.type === 'transfer') {
      if (transaction.accountId === account.id) {
        return balance - transaction.amount
      }

      if (transaction.targetAccountId === account.id) {
        return balance + transaction.amount
      }
    }

    return balance
  }, account.openingBalance)
}

export function formatCurrency(amount: number) {
  return formatCurrencyFromCents(amount)
}
