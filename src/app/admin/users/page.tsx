'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, Table, Button, Modal, Form, Input, Select, Tag, Space, message, Popconfirm } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'

interface UserItem {
  id: string; email: string; name: string; role: string; createdAt: string
}

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: '管理员' },
  { value: 'EDITOR', label: '技术人员' },
  { value: 'VIEWER', label: '只读' },
]
const ROLE_LABELS: Record<string, string> = { ADMIN: '管理员', EDITOR: '技术人员', VIEWER: '只读' }
const ROLE_COLORS: Record<string, string> = { ADMIN: 'red', EDITOR: 'blue', VIEWER: 'default' }

export default function UsersPage() {
  const { isAdmin } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [resetUserId, setResetUserId] = useState<string | null>(null)
  const [form] = Form.useForm()
  const [resetForm] = Form.useForm()

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/users')
    if (res.ok) setUsers(await res.json())
    else if (res.status === 403) router.push('/projects')
    setLoading(false)
  }, [router])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  if (!isAdmin) {
    return <Card><p>权限不足，仅管理员可访问</p></Card>
  }

  const handleCreate = async (values: Record<string, string>) => {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (res.ok) {
      message.success('成员添加成功')
      setModalOpen(false)
      form.resetFields()
      fetchUsers()
    } else {
      const d = await res.json()
      message.error(d.error || '添加失败')
    }
  }

  const handleChangeRole = async (userId: string, role: string) => {
    const res = await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    })
    if (res.ok) { message.success('角色已更新'); fetchUsers() }
  }

  const handleResetPassword = async (values: { password: string }) => {
    if (!resetUserId) return
    const res = await fetch(`/api/users/${resetUserId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: values.password }),
    })
    if (res.ok) {
      message.success('密码已重置')
      setResetModalOpen(false)
      resetForm.resetFields()
      setResetUserId(null)
    } else {
      const d = await res.json()
      message.error(d.error || '重置失败')
    }
  }

  const handleDelete = async (userId: string) => {
    const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' })
    if (res.ok) { message.success('成员已删除'); fetchUsers() }
    else { const d = await res.json(); message.error(d.error || '删除失败') }
  }

  const columns = [
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '角色', key: 'role', width: 150,
      render: (_: unknown, record: UserItem) => (
        <Select size="small" value={record.role} style={{ width: 120 }}
          options={ROLE_OPTIONS} onChange={(v) => handleChangeRole(record.id, v)} />
      ),
    },
    {
      title: '加入时间', key: 'createdAt', width: 120,
      render: (_: unknown, record: UserItem) => new Date(record.createdAt).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作', key: 'action', width: 160,
      render: (_: unknown, record: UserItem) => (
        <Space>
          <Button size="small" onClick={() => { setResetUserId(record.id); setResetModalOpen(true) }}>重置密码</Button>
          <Popconfirm title="确认删除此成员？" onConfirm={() => handleDelete(record.id)} okText="删除" cancelText="取消">
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card title="成员管理" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>添加成员</Button>}>
      <Table dataSource={users} columns={columns} rowKey="id" loading={loading} pagination={false} />

      <Modal title="添加成员" open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        onOk={() => form.submit()} okText="添加" cancelText="取消">
        <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{ role: 'EDITOR' }}>
          <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
            <Input placeholder="姓名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true }, { type: 'email' }]}>
            <Input placeholder="name@iqr-robot.com" suffix="@iqr-robot.com" />
          </Form.Item>
          <Form.Item name="password" label="初始密码" rules={[{ required: true }, { min: 6, message: '至少6位' }]}>
            <Input.Password placeholder="至少6位" />
          </Form.Item>
          <Form.Item name="role" label="角色">
            <Select options={ROLE_OPTIONS} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="重置密码" open={resetModalOpen}
        onCancel={() => { setResetModalOpen(false); resetForm.resetFields(); setResetUserId(null) }}
        onOk={() => resetForm.submit()} okText="重置" cancelText="取消">
        <Form form={resetForm} layout="vertical" onFinish={handleResetPassword}>
          <Form.Item name="password" label="新密码" rules={[{ required: true }, { min: 6, message: '至少6位' }]}>
            <Input.Password placeholder="至少6位" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
