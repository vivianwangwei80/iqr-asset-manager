'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Layout, Menu, Input, Dropdown, Button, Tag, Modal, Form, message } from 'antd'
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
  SearchOutlined,
  LockOutlined,
} from '@ant-design/icons'
import { useRouter, usePathname } from 'next/navigation'
import { PHASE_LABELS } from '@/lib/constants'
import { useAuth } from '@/lib/auth-context'
import type { Phase } from '@/generated/prisma/enums'

const { Header, Sider, Content } = Layout

interface SearchResultProject { id: string; projectNumber: string; name: string }
interface SearchResultHardware { id: string; brand: string | null; name: string }
interface SearchResultSoftware { id: string; name: string }
interface SearchResults {
  projects: SearchResultProject[]
  hardware: SearchResultHardware[]
  software: SearchResultSoftware[]
}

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
  const [searchResults, setSearchResults] = useState<SearchResults>({ projects: [], hardware: [], software: [] })
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const searchTimer = useRef<NodeJS.Timeout>(undefined)
  const searchWrapperRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setSearchValue(val)
    clearTimeout(searchTimer.current)
    if (val.trim().length < 2) {
      setDropdownOpen(false)
      return
    }
    searchTimer.current = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(val.trim())}`)
      if (res.ok) {
        const data = await res.json()
        setSearchResults(data)
        setDropdownOpen(true)
      }
    }, 300)
  }

  const navigateToResult = (path: string) => {
    setDropdownOpen(false)
    setSearchValue('')
    router.push(path)
  }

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
    setDropdownOpen(false)
    if (value.trim()) router.push(`/projects?q=${encodeURIComponent(value.trim())}`)
  }

  const [changePwdOpen, setChangePwdOpen] = useState(false)
  const [changePwdLoading, setChangePwdLoading] = useState(false)
  const [pwdForm] = Form.useForm()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const handleChangePassword = async (values: { currentPassword: string; newPassword: string }) => {
    setChangePwdLoading(true)
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    const data = await res.json()
    if (res.ok) {
      message.success('密码修改成功')
      setChangePwdOpen(false)
      pwdForm.resetFields()
    } else {
      message.error(data.error || '修改失败')
    }
    setChangePwdLoading(false)
  }

  const userMenuItems = [
    { key: 'role', label: <span>{user?.email} <Tag color={ROLE_COLORS[user?.role || '']}>{ROLE_LABELS[user?.role || '']}</Tag></span>, disabled: true },
    { type: 'divider' as const },
    { key: 'changePwd', icon: <LockOutlined />, label: '修改密码', onClick: () => setChangePwdOpen(true) },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="dark"
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
        style={{ background: '#1e293b', borderRight: '1px solid #334155' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: collapsed ? 0 : 10,
            padding: collapsed ? '16px 0' : '16px 20px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            borderBottom: '1px solid #334155',
            cursor: 'pointer',
            minHeight: 56,
          }}
          onClick={() => router.push('/projects')}
        >
          <img src="/logo.png" alt="Logo" style={{ height: collapsed ? 28 : 28, flexShrink: 0 }} />
          {!collapsed && (
            <span style={{ fontSize: 14, fontWeight: 700, color: '#fff', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>项目共享平台</span>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={menuItems}
          onClick={({ key }) => { if (key.startsWith('/phases/')) router.push(key) }}
          style={{
            background: '#1e293b',
            borderRight: 'none',
            marginTop: 8,
          }}
        />
      </Sider>
      <Layout>
        <Header style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          background: '#fff',
          borderBottom: '1px solid #c8c4bc',
          height: 48,
          lineHeight: '48px',
        }}>
          <div style={{ flex: 1 }} />
          <div ref={searchWrapperRef} style={{ position: 'relative', width: 280 }}>
            <Input
              placeholder="搜索项目、硬件、软件..."
              value={searchValue}
              onChange={handleSearchChange}
              onPressEnter={() => handleSearch(searchValue)}
              prefix={<SearchOutlined style={{ color: '#999' }} />}
              allowClear
              onClear={() => { setSearchValue(''); setDropdownOpen(false) }}
              style={{ width: '100%' }}
            />
            {dropdownOpen && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                marginTop: 4,
                background: '#fff',
                border: '1px solid #c8c4bc',
                borderRadius: 6,
                boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                zIndex: 1050,
                maxHeight: 420,
                overflowY: 'auto',
              }}>
                {searchResults.projects.length === 0 && searchResults.hardware.length === 0 && searchResults.software.length === 0 ? (
                  <div style={{ padding: '16px 12px', color: '#999', textAlign: 'center', fontSize: 13 }}>
                    未找到结果
                  </div>
                ) : (
                  <>
                    {searchResults.projects.length > 0 && (
                      <div>
                        <div style={{ padding: '8px 12px 4px', fontSize: 12, color: '#999', fontWeight: 600 }}>
                          <ProjectOutlined /> 项目 ({searchResults.projects.length})
                        </div>
                        {searchResults.projects.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => navigateToResult(`/projects/${p.id}`)}
                            style={{ padding: '6px 12px', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#f0f0f0')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          >
                            <span style={{ color: '#888', fontSize: 12, flexShrink: 0 }}>{p.projectNumber}</span>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {searchResults.hardware.length > 0 && (
                      <div>
                        <div style={{ padding: '8px 12px 4px', fontSize: 12, color: '#999', fontWeight: 600, borderTop: searchResults.projects.length > 0 ? '1px solid #f0f0f0' : 'none' }}>
                          <ToolOutlined /> 硬件 ({searchResults.hardware.length})
                        </div>
                        {searchResults.hardware.map((h) => (
                          <div
                            key={h.id}
                            onClick={() => navigateToResult(`/hardware/${h.id}`)}
                            style={{ padding: '6px 12px', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#f0f0f0')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          >
                            <span style={{ color: '#888', fontSize: 12, flexShrink: 0 }}>{h.brand}</span>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {searchResults.software.length > 0 && (
                      <div>
                        <div style={{ padding: '8px 12px 4px', fontSize: 12, color: '#999', fontWeight: 600, borderTop: (searchResults.projects.length > 0 || searchResults.hardware.length > 0) ? '1px solid #f0f0f0' : 'none' }}>
                          <CodeOutlined /> 软件 ({searchResults.software.length})
                        </div>
                        {searchResults.software.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => navigateToResult(`/software/${s.id}`)}
                            style={{ padding: '6px 12px', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#f0f0f0')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          >
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {user && (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="text" icon={<UserOutlined />} style={{ color: '#2a2a28', marginLeft: 12 }}>
                {user.name}
              </Button>
            </Dropdown>
          )}
        </Header>
        <Content style={{ padding: '24px', background: '#fff' }}>
          <div style={{ maxWidth: 1400, margin: '0 auto' }}>{children}</div>
        </Content>
      </Layout>

      <Modal
        title="修改密码"
        open={changePwdOpen}
        onCancel={() => { setChangePwdOpen(false); pwdForm.resetFields() }}
        footer={null}
      >
        <Form form={pwdForm} layout="vertical" onFinish={handleChangePassword} style={{ marginTop: 16 }}>
          <Form.Item name="currentPassword" label="当前密码" rules={[{ required: true, message: '请输入当前密码' }]}>
            <Input.Password placeholder="请输入当前密码" />
          </Form.Item>
          <Form.Item name="newPassword" label="新密码" rules={[
            { required: true, message: '请输入新密码' },
            { min: 6, message: '密码至少6个字符' },
          ]}>
            <Input.Password placeholder="请输入新密码（至少6位）" />
          </Form.Item>
          <Form.Item name="confirmPassword" label="确认新密码" dependencies={['newPassword']} rules={[
            { required: true, message: '请确认新密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) return Promise.resolve()
                return Promise.reject(new Error('两次输入的密码不一致'))
              },
            }),
          ]}>
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => { setChangePwdOpen(false); pwdForm.resetFields() }} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit" loading={changePwdLoading}>确认修改</Button>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  )
}
