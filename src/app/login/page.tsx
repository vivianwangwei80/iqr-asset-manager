'use client'

import React, { useState } from 'react'
import { Card, Form, Input, Button, message } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = await res.json()
      if (res.ok) {
        message.success(`欢迎回来，${data.user.name}`)
        router.push('/projects')
        router.refresh()
      } else {
        message.error(data.error || '登录失败')
      }
    } catch {
      message.error('网络错误')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f4f1ec',
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      <Card style={{ width: 400, borderRadius: 2, border: '1px solid #c8c4bc', boxShadow: 'none' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src="/logo.png" alt="Logo" style={{ height: 48, marginBottom: 12 }} />
          <h1 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: '#2a2a28', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.03em' }}>项目共享平台</h1>
          <p style={{ color: '#8a8880', margin: '6px 0 0', fontSize: 12 }}>请使用公司邮箱登录</p>
        </div>

        <Form layout="vertical" onFinish={handleLogin} autoComplete="off">
          <Form.Item name="email" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入正确的邮箱' }]}>
            <Input prefix={<MailOutlined />} placeholder="邮箱" size="large" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              登录
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>
          忘记密码？请联系管理员重置
        </div>
      </Card>
    </div>
  )
}
