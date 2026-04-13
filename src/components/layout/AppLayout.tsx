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
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { useRouter, usePathname } from 'next/navigation'
import { PHASE_LABELS } from '@/lib/constants'
import { useAuth } from '@/lib/auth-context'
import type { Phase } from '@/generated/prisma/enums'

const { Header, Sider, Content } = Layout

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
  const [collapsed, setCollapsed] = useState(false)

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
      <Sider
        theme="light"
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={200}
        style={{ background: '#eae7e1', borderRight: '1px solid #c8c4bc' }}
      >
        <div style={{ padding: collapsed ? '16px 8px 8px' : '16px 16px 8px', textAlign: 'center', cursor: 'pointer' }} onClick={() => router.push('/projects')}>
          <img src="/logo.png" alt="Logo" style={{ height: 36 }} />
          {!collapsed && (
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#6a6a66', marginTop: 4, letterSpacing: '0.05em' }}>项目共享平台</div>
          )}
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={menuItems}
          onClick={({ key }) => { if (key.startsWith('/phases/')) router.push(key) }}
          style={{
            background: '#eae7e1',
            color: '#6a6a66',
            borderRight: 'none',
          }}
        />
        <style>{`
          .ant-layout-sider-trigger { background: #ddd9d1 !important; color: #6a6a66 !important; }
          .ant-menu-light .ant-menu-item-selected { background: #dde6f0 !important; color: #2266aa !important; }
          .ant-menu-light .ant-menu-item:hover { background: #dde6f0 !important; }
          .ant-menu-light .ant-menu-submenu-selected > .ant-menu-submenu-title { color: #2266aa !important; }
        `}</style>
      </Sider>
      <Layout>
        <Header style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          background: '#eae7e1',
          borderBottom: '1px solid #c8c4bc',
          height: 48,
          lineHeight: '48px',
        }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, color: '#6a6a66', marginRight: 16 }}
          />
          <div style={{ flex: 1 }} />
          <Input.Search
            placeholder="搜索项目..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onSearch={handleSearch}
            style={{ width: 200 }}
            styles={{ input: { background: '#f4f1ec', border: '1px solid #c8c4bc' } }}
            allowClear
          />
          {user && (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="text" icon={<UserOutlined />} style={{ color: '#2a2a28', marginLeft: 12 }}>
                {user.name}
              </Button>
            </Dropdown>
          )}
        </Header>
        <Content style={{ padding: '24px', background: '#f4f1ec' }}>
          <div style={{ maxWidth: 1400, margin: '0 auto' }}>{children}</div>
        </Content>
      </Layout>
    </Layout>
  )
}
