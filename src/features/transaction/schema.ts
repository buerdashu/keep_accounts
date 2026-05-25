import { z } from 'zod'

export const transactionTypeSchema = z.enum(['income', 'expense', 'transfer'])

export const transactionSchema = z.object({
  id: z.string().uuid().optional(),
  bookId: z.string().min(1),
  accountId: z.string().min(1),
  categoryId: z.string().min(1).optional(),
  targetAccountId: z.string().min(1).optional(),
  type: transactionTypeSchema,
  amount: z.coerce.number().positive(),
  occurredAt: z.string().min(1),
  note: z.string().max(200).optional(),
})

export type TransactionFormValues = z.infer<typeof transactionSchema>

export type Transaction = {
  id: string
  bookId: string
  accountId: string
  targetAccountId?: string
  categoryId?: string
  type: z.infer<typeof transactionTypeSchema>
  amount: number
  occurredAt: string
  note?: string
  createdAt: string
  updatedAt: string
}
