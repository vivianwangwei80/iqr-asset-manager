'use client'

import React, { useState } from 'react'
import { Layout, Menu, Input, Dropdown, Button, Tag } from 'antd'
import {
  ProjectOutlined,
  ToolOutlined,
  CodeOutlined,
  AppstoreOutlined,
  ScheduleOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { useRouter, usePathname } from 'next/navigation'
import { PHASE_LABELS } from '@/lib/constants'
import { useAuth } from '@/lib/auth-context'
import type { Phase } from '@/generated/prisma/enums'

const { Header, Content } = Layout

const ROLE_LABELS: Record<string, string> = {
  ADMIN: '管理员',
  EDITOR: '技术人员',
  VIEWER: '只读',
}
const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'red',
  EDITOR: 'blue',
  VIEWER: 'default',
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isAdmin } = useAuth()
  const [searchValue, setSearchValue] = useState('')

  const getSelectedKey = () => {
    if (pathname.startsWith('/admin')) return 'admin'
    if (pathname.startsWith('/reports')) return 'reports'
    if (pathname.startsWith('/progress')) return 'progress'
    if (pathname.startsWith('/projects')) return 'projects'
    if (pathname.startsWith('/hardware')) return 'hardware'
    if (pathname.startsWith('/software')) return 'software'
    if (pathname.startsWith('/phases')) return 'phases'
    return 'projects'
  }

  const phaseMenuItems = (Object.entries(PHASE_LABELS) as [Phase, string][]).map(
    ([key, label]) => ({ key: `/phases/${key}`, label })
  )

  const menuItems = [
    { key: 'projects', icon: <ProjectOutlined />, label: '项目共享', onClick: () => router.push('/projects') },
    { key: 'progress', icon: <ScheduleOutlined />, label: '进度管理', onClick: () => router.push('/progress') },
    { key: 'reports', icon: <FileTextOutlined />, label: '周报', onClick: () => router.push('/reports') },
    { key: 'hardware', icon: <ToolOutlined />, label: '硬件目录', onClick: () => router.push('/hardware') },
    { key: 'software', icon: <CodeOutlined />, label: '软件目录', onClick: () => router.push('/software') },
    { key: 'phases', icon: <AppstoreOutlined />, label: '阶段视图', children: phaseMenuItems },
    ...(isAdmin ? [{ key: 'admin', icon: <TeamOutlined />, label: '成员管理', onClick: () => router.push('/admin/users') }] : []),
  ]

  const handleSearch = (value: string) => {
    if (value.trim()) router.push(`/projects?q=${encodeURIComponent(value.trim())}`)
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const userMenuItems = [
    { key: 'role', label: <span>{user?.email} <Tag color={ROLE_COLORS[user?.role || '']}>{ROLE_LABELS[user?.role || '']}</Tag></span>, disabled: true },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px', background: '#001529' }}>
        <div
          style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', marginRight: '40px', cursor: 'pointer', whiteSpace: 'nowrap' }}
          onClick={() => router.push('/projects')}
        >
          IQR 项目共享平台
        </div>
        <Menu
          theme="dark" mode="horizontal" selectedKeys={[getSelectedKey()]} items={menuItems}
          onClick={({ key }) => { if (key.startsWith('/phases/')) router.push(key) }}
          style={{ flex: 1, minWidth: 0 }}
        />
        <Input.Search
          placeholder="搜索项目..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onSearch={handleSearch}
          style={{ width: 200, marginLeft: 16 }}
          allowClear
        />
        {user && (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button type="text" icon={<UserOutlined />} style={{ color: '#fff', marginLeft: 12 }}>
              {user.name}
            </Button>
          </Dropdown>
        )}
      </Header>
      <Content style={{ padding: '24px', background: '#f5f5f5' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>{children}</div>
      </Content>
    </Layout>
  )
}
