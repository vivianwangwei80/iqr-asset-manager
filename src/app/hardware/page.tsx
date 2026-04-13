'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Table, Input, Button, Tag, Card, Space, Modal, Form, message, Checkbox, Upload, Popconfirm, Select } from 'antd'
import { PlusOutlined, UploadOutlined, SettingOutlined, DeleteOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'

interface HardwareItem {
  id: string; name: string; brand: string; model: string
  category: string; datasheetUrl: string | null
  _count: { projects: number }
}

interface CategoryItem {
  id: string; name: string; color: string; sortOrder: number
}

export default function HardwarePage() {
  const router = useRouter()
  const [items, setItems] = useState<HardwareItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [importing, setImporting] = useState(false)
  const [form] = Form.useForm()

  const fetchCategories = useCallback(async () => {
    const res = await fetch('/api/hardware-categories')
    const data = await res.json()
    setCategories(data)
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    if (categoryFilter.length > 0) params.set('category', categoryFilter.join(','))
    params.set('page', String(page))

    const res = await fetch(`/api/hardware?${params}`)
    const data = await res.json()
    setItems(data.data)
    setTotal(data.total)
    setLoading(false)
  }, [search, categoryFilter, page])

  useEffect(() => { fetchCategories() }, [fetchCategories])
  useEffect(() => { fetchData() }, [fetchData])

  const handleCreate = async (values: Record<string, string>) => {
    const res = await fetch('/api/hardware', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (res.ok) {
      message.success('硬件添加成功')
      setModalOpen(false)
      form.resetFields()
      fetchData()
    } else {
      message.error('添加失败，品牌+型号可能已存在')
    }
  }

  const handleImport = async (file: File) => {
    setImporting(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/hardware/import', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok) {
        message.success(`导入完成：共 ${data.total} 条，新增分类: ${data.newCategories?.length || 0} 个`)
        setImportModalOpen(false)
        fetchData()
        fetchCategories()
      } else {
        message.error(data.error || '导入失败')
      }
    } catch {
      message.error('导入失败')
    }
    setImporting(false)
  }

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return
    const res = await fetch('/api/hardware-categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCategoryName.trim() }),
    })
    if (res.ok) {
      message.success('分类添加成功')
      setNewCategoryName('')
      fetchCategories()
    } else {
      const data = await res.json()
      message.error(data.error || '添加失败')
    }
  }

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch('/api/hardware-categories', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) {
      message.success('分类已删除')
      fetchCategories()
    } else {
      const data = await res.json()
      message.error(data.error || '删除失败')
    }
  }

  const handleDelete = async (hwId: string) => {
    const res = await fetch(`/api/hardware/${hwId}`, { method: 'DELETE' })
    if (res.ok) {
      message.success('硬件已删除')
      fetchData()
    } else {
      const data = await res.json()
      message.error(data.error || '删除失败，可能仍有项目在使用')
    }
  }

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '品牌', dataIndex: 'brand', key: 'brand', width: 120 },
    { title: '型号', dataIndex: 'model', key: 'model', width: 150 },
    {
      title: '分类', dataIndex: 'category', key: 'category', width: 120,
      render: (cat: string) => <Tag>{cat}</Tag>,
    },
    {
      title: '使用项目数', key: 'projects', width: 100,
      render: (_: unknown, record: HardwareItem) => record._count.projects,
    },
    {
      title: '操作', key: 'action', width: 70,
      render: (_: unknown, record: HardwareItem) => (
        <Popconfirm
          title="确认删除此硬件？"
          description={record._count.projects > 0 ? `该硬件正被 ${record._count.projects} 个项目使用，删除将失败。` : undefined}
          onConfirm={(e) => { e?.stopPropagation(); handleDelete(record.id) }}
          onCancel={(e) => e?.stopPropagation()}
          okText="删除"
          cancelText="取消"
          okButtonProps={{ danger: true }}
        >
          <Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
        </Popconfirm>
      ),
    },
  ]

  return (
    <div>
      <Card>
        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
          <Space>
            <Input.Search
              placeholder="搜索名称/品牌/型号"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onSearch={() => { setPage(1); fetchData() }}
              style={{ width: 300 }}
              allowClear
            />
          </Space>
          <Space>
            <Button icon={<UploadOutlined />} onClick={() => setImportModalOpen(true)}>
              导入 Excel
            </Button>
            <Button icon={<SettingOutlined />} onClick={() => setCategoryModalOpen(true)}>
              管理分类
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
              添加硬件
            </Button>
          </Space>
        </Space>

        {categories.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <span style={{ marginRight: 8, color: '#666' }}>分类筛选：</span>
            <Checkbox.Group
              value={categoryFilter}
              onChange={(values) => { setCategoryFilter(values as string[]); setPage(1) }}
              options={categories.map(c => ({ label: c.name, value: c.name }))}
            />
            {categoryFilter.length > 0 && (
              <Button type="link" size="small" onClick={() => { setCategoryFilter([]); setPage(1) }}>
                清除筛选
              </Button>
            )}
          </div>
        )}

        <Table
          dataSource={items}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ current: page, total, pageSize: 20, onChange: (p) => setPage(p), showTotal: (t) => `共 ${t} 条` }}
          onRow={(record) => ({
            onClick: () => router.push(`/hardware/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>

      {/* 添加硬件 Modal */}
      <Modal
        title="添加硬件"
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        onOk={() => form.submit()}
        okText="添加"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input placeholder="例如: SICK TiM781 激光雷达" />
          </Form.Item>
          <Space>
            <Form.Item name="brand" label="品牌" rules={[{ required: true }]}>
              <Input placeholder="例如: SICK" />
            </Form.Item>
            <Form.Item name="model" label="型号" rules={[{ required: true }]}>
              <Input placeholder="例如: TiM781" />
            </Form.Item>
          </Space>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select
              placeholder="请选择分类"
              options={categories.map(c => ({ value: c.name, label: c.name }))}
            />
          </Form.Item>
          <Form.Item name="specifications" label="规格参数">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="datasheetUrl" label="Datasheet 链接">
            <Input />
          </Form.Item>
          <Form.Item name="manualUrl" label="说明书链接">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      {/* 导入 Excel Modal */}
      <Modal
        title="导入 Excel"
        open={importModalOpen}
        onCancel={() => setImportModalOpen(false)}
        footer={null}
      >
        <p style={{ marginBottom: 16, color: '#666' }}>
          请上传包含 &quot;物料价格表&quot; sheet 的 Excel 文件。需要包含列：物料类型、供应商、物料型号。
        </p>
        <Upload
          accept=".xlsx,.xls"
          showUploadList={false}
          beforeUpload={(file) => { handleImport(file as unknown as File); return false }}
        >
          <Button icon={<UploadOutlined />} loading={importing} type="primary">
            {importing ? '导入中...' : '选择文件并导入'}
          </Button>
        </Upload>
      </Modal>

      {/* 管理分类 Modal */}
      <Modal
        title="管理硬件分类"
        open={categoryModalOpen}
        onCancel={() => setCategoryModalOpen(false)}
        footer={null}
        width={480}
      >
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Input
              placeholder="新分类名称"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onPressEnter={handleAddCategory}
              style={{ width: 200 }}
            />
            <Button type="primary" onClick={handleAddCategory}>添加</Button>
          </Space>
        </div>
        <div>
          {categories.map(c => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
              <Tag>{c.name}</Tag>
              <Popconfirm title="确认删除此分类？" onConfirm={() => handleDeleteCategory(c.id)} okText="删除" cancelText="取消">
                <Button type="link" danger size="small">删除</Button>
              </Popconfirm>
            </div>
          ))}
          {categories.length === 0 && <p style={{ color: '#999', textAlign: 'center' }}>暂无分类，请添加或导入 Excel 自动创建</p>}
        </div>
      </Modal>
    </div>
  )
}
