# keep_accounts

日常记账 App，采用移动优先的 React PWA 技术路线。

## 技术栈

- React 19 + TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- Zustand
- React Hook Form + Zod
- Supabase
- Recharts

## 本地开发

```bash
npm install
npm run dev
```

如需连接 Supabase，复制 `.env.example` 为 `.env.local` 并填写：

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## 目录结构

```txt
src/
  app/          # 路由和全局 Provider
  components/   # 通用 UI 和布局
  features/     # 业务模块
  lib/          # 客户端、工具函数
  pages/        # 页面入口
  store/        # Zustand 状态
```
