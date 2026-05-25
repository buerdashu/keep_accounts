export type AccountType = 'cash' | 'bank' | 'wallet' | 'credit'

export type Account = {
  id: string
  bookId: string
  name: string
  type: AccountType
  openingBalance: number
  createdAt: string
}
