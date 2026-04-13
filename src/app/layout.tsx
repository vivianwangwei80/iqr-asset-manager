import type { Metadata } from 'next'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { AuthProvider } from '@/lib/auth-context'
import AuthAppLayout from '@/components/layout/AuthAppLayout'
import './globals.css'

export const metadata: Metadata = {
  title: 'IQR 项目共享平台',
  description: '项目文档、硬件、软件共享管理与检索平台',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <AntdRegistry>
          <AuthProvider>
            <AuthAppLayout>{children}</AuthAppLayout>
          </AuthProvider>
        </AntdRegistry>
      </body>
    </html>
  )
}
