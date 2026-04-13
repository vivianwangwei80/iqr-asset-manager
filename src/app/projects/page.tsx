'use client'

import React, { useState, useEffect, useCallback, Suspense } from 'react'
import {
  Table, Input, Select, Button, Tag, Card, Space, Modal, Form, DatePicker, message, Spin, Row, Col, Popconfirm,
} from 'antd'
import { PlusOutlined, CalendarOutlined, SearchOutlined, DeleteOutlined } from '@ant-design/icons'
import { useRouter, useSearchParams } from 'next/navigation'
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '@/lib/constants'
import type { ProjectStatus } from '@/generated/prisma/enums'

interface ProjectItem {
  id: string
  projectNumber: string
  name: string
  clientName: string | null
  engineer: string | null
  status: ProjectStatus
  startDate: string | null
  updatedAt: string
  _count: { phaseDocuments: number; hardware: number; software: number }
}

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: currentYear - 2017 + 1 }, (_, i) => 2017 + i).reverse()

export default function ProjectsPageWrapper() {
  return (
    <Suspense fallback={<Spin size="large" style={{ display: 'block', margin: '100px auto' }} />}>
      <ProjectsPage />
    </Suspense>
  )
}

function ProjectsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [yearFilter, setYearFilter] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [yearCounts, setYearCounts] = useState<Record<number, number>>({})

  // Fetch year counts for the sidebar (single request)
  const fetchYearCounts = useCallback(async () => {
    const res = await fetch('/api/projects?yearCounts=true')
    const data = await res.json()
    setYearCounts(data.yearCounts || {})
  }, [])

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    if (statusFilter) params.set('status', statusFilter)
    if (yearFilter) params.set('year', String(yearFilter))
    params.set('page', String(page))

    const res = await fetch(`/api/projects?${params}`)
    const data = await res.json()
    setProjects(data.data)
    setTotal(data.total)
    setLoading(false)
  }, [search, statusFilter, yearFilter, page])

  useEffect(() => { fetchYearCounts() }, [fetchYearCounts])
  useEffect(() => { fetchProjects() }, [fetchProjects])

  const handleCreate = async (values: Record<string, unknown>) => {
    const body = {
      ...values,
      startDate: values.startDate ? (values.startDate as { toISOString: () => string }).toISOString() : null,
      endDate: values.endDate ? (values.endDate as { toISOString: () => string }).toISOString() : null,
    }
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      message.success('项目创建成功')
      setModalOpen(false)
      form.resetFields()
      fetchProjects()
      fetchYearCounts()
    } else {
      const err = await res.json()
      message.error(err.error?.fieldErrors?.projectNumber?.[0] || '创建失败')
    }
  }

  const handleDelete = async (projectId: string) => {
    const res = await fetch(`/api/projects/${projectId}`, { method: 'DELETE' })
    if (res.ok) {
      message.success('项目已删除')
      fetchProjects()
      fetchYearCounts()
    } else {
      message.error('删除失败')
    }
  }

  const handleSearch = () => {
    setYearFilter(null)
    setPage(1)
  }

  const handleYearClick = (y: number) => {
    if (yearFilter === y) {
      setYearFilter(null)
    } else {
      setYearFilter(y)
      setSearch('')
    }
    setPage(1)
  }

  const columns = [
    {
      title: '项目编号', dataIndex: 'projectNumber', key: 'projectNumber', width: 160,
    },
    {
      title: '项目名称', dataIndex: 'name', key: 'name',
      render: (text: string, record: ProjectItem) => (
        <a onClick={(e) => { e.stopPropagation(); router.push(`/projects/${record.id}`) }}>{text}</a>
      ),
    },
    { title: '客户', dataIndex: 'clientName', key: 'clientName', width: 150 },
    { title: '销售负责人', dataIndex: 'engineer', key: 'engineer', width: 110 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (status: ProjectStatus) => (
        <Tag color={PROJECT_STATUS_COLORS[status]}>{PROJECT_STATUS_LABELS[status]}</Tag>
      ),
    },
    {
      title: '文档', key: 'docs', width: 60,
      render: (_: unknown, record: ProjectItem) => record._count.phaseDocuments,
    },
    {
      title: '硬件', key: 'hw', width: 60,
      render: (_: unknown, record: ProjectItem) => record._count.hardware,
    },
    {
      title: '软件', key: 'sw', width: 60,
      render: (_: unknown, record: ProjectItem) => record._count.software,
    },
    {
      title: '操作', key: 'action', width: 70,
      render: (_: unknown, record: ProjectItem) => (
        <Popconfirm
          title="确认删除此项目？"
          description="删除后不可恢复，关联的硬件、软件、文档也将解除关联。"
          onConfirm={(e) => { e?.stopPropagation(); handleDelete(record.id) }}
          onCancel={(e) => e?.stopPropagation()}
          okText="确认删除"
          cancelText="取消"
          okButtonProps={{ danger: true }}
        >
          <Button
            type="text"
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={(e) => e.stopPropagation()}
          />
        </Popconfirm>
      ),
    },
  ]

  return (
    <Row gutter={16}>
      {/* ─── 左侧：年份导航 ─── */}
      <Col xs={24} sm={24} md={5} lg={4}>
        <Card
          title={<span><CalendarOutlined style={{ marginRight: 6 }} />年份</span>}
          size="small"
          style={{ marginBottom: 16 }}
          styles={{ body: { padding: 0 } }}
        >
          <div
            onClick={() => { setYearFilter(null); setPage(1) }}
            style={{
              padding: '10px 16px',
              cursor: 'pointer',
              background: yearFilter === null && !search ? '#e6f4ff' : 'transparent',
              fontWeight: yearFilter === null && !search ? 600 : 400,
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>全部项目</span>
          </div>
          {YEARS.map(y => (
            <div
              key={y}
              onClick={() => handleYearClick(y)}
              style={{
                padding: '10px 16px',
                cursor: 'pointer',
                background: yearFilter === y ? '#e6f4ff' : 'transparent',
                fontWeight: yearFilter === y ? 600 : 400,
                borderBottom: '1px solid #f0f0f0',
                display: 'flex',
                justifyContent: 'space-between',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => { if (yearFilter !== y) e.currentTarget.style.background = '#f5f5f5' }}
              onMouseLeave={e => { if (yearFilter !== y) e.currentTarget.style.background = 'transparent' }}
            >
              <span>{y} 年</span>
              <Tag style={{ marginRight: 0 }}>{yearCounts[y] ?? '-'}</Tag>
            </div>
          ))}
        </Card>
      </Col>

      {/* ─── 右侧：项目列表 ─── */}
      <Col xs={24} sm={24} md={19} lg={20}>
        <Card
          title={yearFilter ? `${yearFilter} 年项目` : search ? '搜索结果' : '全部项目'}
        >
          <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }} size="middle">
            <Space>
              <Input.Search
                placeholder="搜索项目编号/名称/客户/工程师"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onSearch={handleSearch}
                style={{ width: 340 }}
                allowClear
                onClear={() => { setSearch(''); setPage(1) }}
                enterButton={<SearchOutlined />}
              />
              <Select
                placeholder="状态筛选"
                allowClear
                style={{ width: 120 }}
                value={statusFilter}
                onChange={(v) => { setStatusFilter(v); setPage(1) }}
                options={Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
              />
            </Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
              新建项目
            </Button>
          </Space>

          <Table
            dataSource={projects}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{
              current: page,
              total,
              pageSize: 20,
              onChange: (p) => setPage(p),
              showTotal: (t) => `共 ${t} 个项目`,
            }}
            onRow={(record) => ({
              onClick: () => router.push(`/projects/${record.id}`),
              style: { cursor: 'pointer' },
            })}
          />
        </Card>
      </Col>

      {/* ─── 新建项目 Modal ─── */}
      <Modal
        title="新建项目"
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        onOk={() => form.submit()}
        okText="创建"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="projectNumber" label="项目编号" rules={[{ required: true, message: '请输入项目编号' }]}>
            <Input placeholder="例如: IQR-2025-042" />
          </Form.Item>
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input placeholder="例如: 焊接机器人 V3" />
          </Form.Item>
          <Form.Item name="clientName" label="客户名称">
            <Input placeholder="客户名称（可选）" />
          </Form.Item>
          <Form.Item name="engineer" label="销售负责人">
            <Input placeholder="销售负责人姓名（可选）" />
          </Form.Item>
          <Form.Item name="description" label="项目描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Space>
            <Form.Item name="startDate" label="开始日期">
              <DatePicker />
            </Form.Item>
            <Form.Item name="endDate" label="结束日期">
              <DatePicker />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </Row>
  )
}
