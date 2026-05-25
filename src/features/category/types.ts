export type CategoryType = 'income' | 'expense'

export type Category = {
  id: string
  bookId: string
  name: string
  type: CategoryType
  color: string
  createdAt: string
}
