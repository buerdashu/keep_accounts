import { AlertTriangle } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button } from '../ui/button'
import { Card } from '../ui/card'

function getErrorMessage(error: unknown) {
  if (isRouteErrorResponse(error)) {
    return `${error.status} ${error.statusText}`
  }

  if (error instanceof Error) {
    return error.message
  }

  return '页面加载失败'
}

export function ErrorPage() {
  const error = useRouteError()

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4">
      <Card className="w-full max-w-md p-6 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
          <AlertTriangle size={24} />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-950">页面出错了</h1>
        <p className="mt-2 text-sm text-slate-500">{getErrorMessage(error)}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="secondary" onClick={() => window.location.reload()}>
            刷新
          </Button>
          <Button onClick={() => window.location.assign('/')}>回到首页</Button>
        </div>
      </Card>
    </main>
  )
}
