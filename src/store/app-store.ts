import { create } from 'zustand'

type AppState = {
  activeBookId: string | null
  setActiveBookId: (bookId: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeBookId: null,
  setActiveBookId: (activeBookId) => set({ activeBookId }),
}))
