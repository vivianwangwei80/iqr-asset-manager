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
    colorBgLayout: '#ffffff',
    colorBorder: '#c8c4bc',
    colorText: '#2a2a28',
    colorTextSecondary: '#6a6a66',
    borderRadius: 0,
    fontSize: 14,
    colorSuccess: '#338855',
    colorWarning: '#cc8800',
    colorError: '#cc3344',
  },
  components: {
    Menu: {
      darkItemBg: '#1e293b',
      darkItemColor: '#94a3b8',
      darkItemHoverColor: '#fff',
      darkItemHoverBg: 'rgba(255,255,255,0.08)',
      darkItemSelectedColor: '#fff',
      darkItemSelectedBg: 'rgba(34,102,170,0.25)',
      darkSubMenuItemBg: '#172032',
    },
    Table: {
      headerBg: '#fafafa',
      headerColor: '#8a8880',
      rowHoverBg: '#f0f0f0',
      borderColor: '#c8c4bc',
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
