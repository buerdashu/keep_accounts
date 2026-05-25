import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AppLayout } from '../components/layout/app-layout'
import { ErrorPage } from '../components/layout/error-page'
import { ProtectedRoute } from '../components/layout/protected-route'
import { AccountsPage } from '../pages/accounts/accounts-page'
import { LoginPage } from '../pages/auth/login-page'
import { BudgetsPage } from '../pages/budgets/budgets-page'
import { DashboardPage } from '../pages/dashboard/dashboard-page'
import { SettingsPage } from '../pages/settings/settings-page'
import { StatisticsPage } from '../pages/statistics/statistics-page'
import { TransactionsPage } from '../pages/transactions/transactions-page'
import { AppProviders } from './providers'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage />, errorElement: <ErrorPage /> },
  {
    path: '/',
    element: <ProtectedRoute />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'transactions', element: <TransactionsPage /> },
          { path: 'statistics', element: <StatisticsPage /> },
          { path: 'budgets', element: <BudgetsPage /> },
          { path: 'accounts', element: <AccountsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
])

export function AppRouter() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
