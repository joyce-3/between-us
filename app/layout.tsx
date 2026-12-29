import type { Metadata } from 'next'
import './globals.css'
export const metadata: Metadata = {
  title: 'Between Us · 把回忆写成一张贺卡',
  description: '用确认的故事、照片和手绘做一张专属贺卡。在本机编辑，免费导出。',
  icons: { icon: '/favicon.svg' },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <meta name="theme-color" content="#fcf9f3" />
        <link
          rel="preload"
          href="/fonts/head.woff"
          as="font"
          type="font/woff"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
