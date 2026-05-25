import { Download, Edit2, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { useToast } from '../../components/ui/use-toast'
import type { Book } from '../../features/book/types'
import type { Category, CategoryType } from '../../features/category/types'
import {
  exportBudgetsCsv,
  exportJson,
  exportTransactionsCsv,
} from '../../lib/export-data'
import { useAccountingStore } from '../../store/accounting-store'

const emptyBookForm = {
  name: '',
  currency: 'CNY',
}

const emptyCategoryForm = {
  name: '',
  type: 'expense' as CategoryType,
  color: '#159a7f',
}

export function SettingsPage() {
  const { notify } = useToast()
  const activeBookId = useAccountingStore((state) => state.activeBookId)
  const books = useAccountingStore((state) => state.books)
  const accounts = useAccountingStore((state) => state.accounts)
  const allCategories = useAccountingStore((state) => state.categories)
  const budgets = useAccountingStore((state) => state.budgets)
  const transactions = useAccountingStore((state) => state.transactions)
  const categories = useMemo(
    () =>
      allCategories.filter((category) => category.bookId === activeBookId),
    [activeBookId, allCategories],
  )
  const createBook = useAccountingStore((state) => state.createBook)
  const updateBook = useAccountingStore((state) => state.updateBook)
  const deleteBook = useAccountingStore((state) => state.deleteBook)
  const setActiveBookId = useAccountingStore((state) => state.setActiveBookId)
  const createCategory = useAccountingStore((state) => state.createCategory)
  const updateCategory = useAccountingStore((state) => state.updateCategory)
  const deleteCategory = useAccountingStore((state) => state.deleteCategory)
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [bookForm, setBookForm] = useState(emptyBookForm)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm)
  const activeBook = books.find((book) => book.id === activeBookId) ?? books[0]
  const scopedAccounts = useMemo(
    () => accounts.filter((account) => account.bookId === activeBookId),
    [accounts, activeBookId],
  )
  const scopedBudgets = useMemo(
    () => budgets.filter((budget) => budget.bookId === activeBookId),
    [budgets, activeBookId],
  )
  const scopedTransactions = useMemo(
    () =>
      transactions.filter((transaction) => transaction.bookId === activeBookId),
    [transactions, activeBookId],
  )

  function resetBookForm() {
    setEditingBook(null)
    setBookForm(emptyBookForm)
  }

  function resetCategoryForm() {
    setEditingCategory(null)
    setCategoryForm(emptyCategoryForm)
  }

  function editBook(book: Book) {
    setEditingBook(book)
    setBookForm({ name: book.name, currency: book.currency })
  }

  function editCategory(category: Category) {
    setEditingCategory(category)
    setCategoryForm({
      name: category.name,
      type: category.type,
      color: category.color,
    })
  }

  function handleBookSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const payload = {
      name: bookForm.name.trim(),
      currency: bookForm.currency.trim() || 'CNY',
    }

    if (!payload.name) {
      notify('请输入账本名称', 'error')
      return
    }

    if (editingBook) {
      updateBook(editingBook.id, payload)
      notify('账本已更新', 'success')
    } else {
      createBook(payload)
      notify('账本已创建', 'success')
    }

    resetBookForm()
  }

  function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const payload = {
      name: categoryForm.name.trim(),
      type: categoryForm.type,
      color: categoryForm.color,
    }

    if (!payload.name) {
      notify('请输入分类名称', 'error')
      return
    }

    if (editingCategory) {
      updateCategory(editingCategory.id, payload)
      notify('分类已更新', 'success')
    } else {
      createCategory(payload)
      notify('分类已创建', 'success')
    }

    resetCategoryForm()
  }

  function handleDeleteBook(book: Book) {
    if (books.length <= 1) {
      return
    }

    if (confirm(`删除账本「${book.name}」会删除其中的账户、分类和账目，确定继续？`)) {
      deleteBook(book.id)
      notify('账本已删除', 'success')
    }
  }

  function handleDeleteCategory(category: Category) {
    if (confirm(`删除分类「${category.name}」后，关联账目会保留但不再显示分类，确定继续？`)) {
      deleteCategory(category.id)
      notify('分类已删除', 'success')
    }
  }

  function handleExportCurrentJson() {
    try {
      exportJson(
        {
          exportedAt: new Date().toISOString(),
          activeBookId,
          books: activeBook ? [activeBook] : [],
          accounts: scopedAccounts,
          categories,
          budgets: scopedBudgets,
          transactions: scopedTransactions,
        },
        activeBook?.name ?? 'current_book',
      )
      notify('当前账本 JSON 已开始下载', 'success')
    } catch {
      notify('导出失败，请稍后重试', 'error')
    }
  }

  function handleExportAllJson() {
    try {
      exportJson(
        {
          exportedAt: new Date().toISOString(),
          activeBookId,
          books,
          accounts,
          categories: allCategories,
          budgets,
          transactions,
        },
        'all_books',
      )
      notify('全部数据 JSON 已开始下载', 'success')
    } catch {
      notify('导出失败，请稍后重试', 'error')
    }
  }

  function handleExportTransactionsCsv() {
    try {
      exportTransactionsCsv(
        scopedTransactions,
        scopedAccounts,
        categories,
        activeBook?.name ?? 'current_book',
      )
      notify('账目 CSV 已开始下载', 'success')
    } catch {
      notify('导出失败，请稍后重试', 'error')
    }
  }

  function handleExportBudgetsCsv() {
    try {
      exportBudgetsCsv(
        scopedBudgets,
        categories,
        activeBook?.name ?? 'current_book',
      )
      notify('预算 CSV 已开始下载', 'success')
    } catch {
      notify('导出失败，请稍后重试', 'error')
    }
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-slate-950">数据导出</h3>
          <p className="mt-1 text-sm text-slate-500">
            导出当前账本数据，或下载完整 JSON 备份
          </p>
        </div>
        <Card className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-4">
          <Button className="justify-start" variant="secondary" onClick={handleExportTransactionsCsv}>
            <Download size={18} />
            导出账目 CSV
          </Button>
          <Button className="justify-start" variant="secondary" onClick={handleExportBudgetsCsv}>
            <Download size={18} />
            导出预算 CSV
          </Button>
          <Button className="justify-start" variant="secondary" onClick={handleExportCurrentJson}>
            <Download size={18} />
            当前账本 JSON
          </Button>
          <Button className="justify-start" variant="secondary" onClick={handleExportAllJson}>
            <Download size={18} />
            全部数据 JSON
          </Button>
        </Card>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-slate-950">账本</h3>
          <p className="mt-1 text-sm text-slate-500">创建、切换和维护账本</p>
        </div>
        <Card className="divide-y divide-slate-100">
          {books.map((book) => (
            <div
              key={book.id}
              className="flex items-center justify-between gap-3 px-5 py-4"
            >
              <button
                className="min-w-0 flex-1 text-left"
                type="button"
                onClick={() => setActiveBookId(book.id)}
              >
                <p className="font-semibold text-slate-950">{book.name}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {book.currency}
                  {book.id === activeBookId ? ' · 当前账本' : ''}
                </p>
              </button>
              <Button
                aria-label="编辑账本"
                className="h-9 w-9 px-0"
                variant="ghost"
                onClick={() => editBook(book)}
              >
                <Edit2 size={16} />
              </Button>
              <Button
                aria-label="删除账本"
                className="h-9 w-9 px-0 text-rose-600 hover:bg-rose-50"
                disabled={books.length <= 1}
                variant="ghost"
                onClick={() => handleDeleteBook(book)}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-bold text-slate-950">
              {editingBook ? '编辑账本' : '新增账本'}
            </h4>
            {editingBook && (
              <Button variant="ghost" onClick={resetBookForm}>
                <Plus size={16} />
                新增
              </Button>
            )}
          </div>
          <form className="grid gap-3 md:grid-cols-[1fr_120px_auto]" onSubmit={handleBookSubmit}>
            <input
              className="h-10 rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              placeholder="账本名称"
              value={bookForm.name}
              onChange={(event) =>
                setBookForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
            />
            <input
              className="h-10 rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              placeholder="币种"
              value={bookForm.currency}
              onChange={(event) =>
                setBookForm((current) => ({
                  ...current,
                  currency: event.target.value.toUpperCase(),
                }))
              }
            />
            <Button type="submit">{editingBook ? '保存' : '创建'}</Button>
          </form>
        </Card>
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-bold text-slate-950">分类</h3>
          <p className="mt-1 text-sm text-slate-500">维护收入和支出分类</p>
        </div>
        <Card className="divide-y divide-slate-100">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between gap-3 px-5 py-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className="size-3 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <div>
                  <p className="font-semibold text-slate-950">{category.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {category.type === 'expense' ? '支出' : '收入'}
                  </p>
                </div>
              </div>
              <Button
                aria-label="编辑分类"
                className="h-9 w-9 px-0"
                variant="ghost"
                onClick={() => editCategory(category)}
              >
                <Edit2 size={16} />
              </Button>
              <Button
                aria-label="删除分类"
                className="h-9 w-9 px-0 text-rose-600 hover:bg-rose-50"
                variant="ghost"
                onClick={() => handleDeleteCategory(category)}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-bold text-slate-950">
              {editingCategory ? '编辑分类' : '新增分类'}
            </h4>
            {editingCategory && (
              <Button variant="ghost" onClick={resetCategoryForm}>
                <Plus size={16} />
                新增
              </Button>
            )}
          </div>
          <form className="grid gap-3 md:grid-cols-[1fr_110px_64px_auto]" onSubmit={handleCategorySubmit}>
            <input
              className="h-10 rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              placeholder="分类名称"
              value={categoryForm.name}
              onChange={(event) =>
                setCategoryForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
            />
            <select
              className="h-10 rounded-md border border-slate-200 px-3 outline-none focus:border-brand-600"
              value={categoryForm.type}
              onChange={(event) =>
                setCategoryForm((current) => ({
                  ...current,
                  type: event.target.value as CategoryType,
                }))
              }
            >
              <option value="expense">支出</option>
              <option value="income">收入</option>
            </select>
            <input
              aria-label="分类颜色"
              className="h-10 rounded-md border border-slate-200 px-2"
              type="color"
              value={categoryForm.color}
              onChange={(event) =>
                setCategoryForm((current) => ({
                  ...current,
                  color: event.target.value,
                }))
              }
            />
            <Button type="submit">{editingCategory ? '保存' : '创建'}</Button>
          </form>
        </Card>
      </section>
      </div>
    </div>
  )
}
