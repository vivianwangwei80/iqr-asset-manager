import type { Metadata } from 'next'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { ConfigProvider } from 'antd'
import { AuthProvider } from '@/lib/auth-context'
import AuthAppLayout from '@/components/layout/AuthAppLayout'
import './globals.css'

export const metadata: Metadata = {
  title: '项目共享平台',
  description: '项目文档、硬件、软件共享管理与检索平台',
}

const antTheme = {
  token: {
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, monospace",
    colorPrimary: '#2266aa',
    colorBgContainer: '#fff',
    colorBgLayout: '#f4f1ec',
    colorBorder: '#c8c4bc',
    colorText: '#2a2a28',
    colorTextSecondary: '#6a6a66',
    borderRadius: 2,
    fontSize: 13,
  },
  components: {
    Menu: {
      itemBg: 'transparent',
      itemColor: '#6a6a66',
      itemHoverColor: '#2266aa',
      itemSelectedColor: '#2266aa',
      itemSelectedBg: '#dde6f0',
    },
    Table: {
      headerBg: '#eae7e1',
      headerColor: '#2a2a28',
      rowHoverBg: '#f4f1ec',
    },
    Card: {
      paddingLG: 16,
    },
  },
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
          <ConfigProvider theme={antTheme}>
            <AuthProvider>
              <AuthAppLayout>{children}</AuthAppLayout>
            </AuthProvider>
          </ConfigProvider>
        </AntdRegistry>
      </body>
    </html>
  )
}
