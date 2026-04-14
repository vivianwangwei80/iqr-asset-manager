'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Table, Input, Button, Card, Space, Modal, Form, Tag, message, Select, Popconfirm, Row, Col, ColorPicker } from 'antd'
import {
  PlusOutlined, GithubOutlined, SettingOutlined, DeleteOutlined,
  ArrowLeftOutlined, EditOutlined, AppstoreOutlined, CodeOutlined,
} from '@ant-design/icons'
import { useRouter } from 'next/navigation'

interface SoftwareItem {
  id: string; name: string; category: string; description: string | null; githubUrl: string | null
  versions: { id: string; version: string }[]
  _count: { projects: number }
}
interface CategoryItem { id: string; name: string; color: string; softwareCount?: number }

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  '驱动软件': <CodeOutlined />,
  '控制软件': <CodeOutlined />,
  '机器人中台': <AppstoreOutlined />,
  '仪器中台': <AppstoreOutlined />,
  '项目软件': <CodeOutlined />,
  'MindReal': <AppstoreOutlined />,
}

export default function SoftwarePage() {
  const router = useRouter()
  const [items, setItems] = useState<SoftwareItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryColor, setNewCategoryColor] = useState('#1677ff')
  const [editingCatId, setEditingCatId] = useState<string | null>(null)
  const [editingCatName, setEditingCatName] = useState('')
  const [editingCatColor, setEditingCatColor] = useState('')
  const [form] = Form.useForm()

  const fetchCategories = useCallback(async () => {
    const res = await fetch('/api/software-categories?counts=true')
    if (!res.ok) return
    setCategories(await res.json())
  }, [])

  const fetchData = useCallback(async () => {
    if (!selectedCategory && !search) return
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    if (selectedCategory) params.set('category', selectedCategory)
    params.set('page', String(page))
    const res = await fetch(`/api/software?${params}`)
    const data = await res.json()
    setItems(data.data)
    setTotal(data.total)
    setLoading(false)
  }, [search, selectedCategory, page])

  useEffect(() => { fetchCategories() }, [fetchCategories])
  useEffect(() => { if (selectedCategory || search) fetchData() }, [fetchData, selectedCategory, search])

  const handleCreate = async (values: Record<string, string>) => {
    const res = await fetch('/api/software', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, category: values.category || selectedCategory }),
    })
    if (res.ok) {
      message.success('软件添加成功')
      setModalOpen(false)
      form.resetFields()
      fetchData()
      fetchCategories()
    } else {
      message.error('添加失败')
    }
  }

  const handleDelete = async (swId: string) => {
    const res = await fetch(`/api/software/${swId}`, { method: 'DELETE' })
    if (res.ok) { message.success('软件已删除'); fetchData(); fetchCategories() }
    else { message.error('删除失败，可能仍有项目在使用') }
  }

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return
    const res = await fetch('/api/software-categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCategoryName.trim(), color: newCategoryColor }),
    })
    if (res.ok) { message.success('分类添加成功'); setNewCategoryName(''); setNewCategoryColor('#1677ff'); fetchCategories() }
    else { const d = await res.json(); message.error(d.error || '添加失败') }
  }

  const handleUpdateCategory = async (id: string, name: string, color: string) => {
    const res = await fetch('/api/software-categories', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, color }),
    })
    if (res.ok) { message.success('分类已更新'); setEditingCatId(null); fetchCategories() }
    else { const d = await res.json(); message.error(d.error || '更新失败') }
  }

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch('/api/software-categories', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) { message.success('分类已删除'); fetchCategories() }
    else { const d = await res.json(); message.error(d.error || '删除失败') }
  }

  const handleSearch = () => {
    setSelectedCategory(null)
    setPage(1)
  }

  const columns = [
    {
      title: '软件名称', dataIndex: 'name', key: 'name',
      render: (text: string, record: SoftwareItem) => (
        <a onClick={(e) => { e.stopPropagation(); router.push(`/software/${record.id}`) }}>{text}</a>
      ),
    },
    { title: '描述', dataIndex: 'description', key: 'desc', ellipsis: true },
    {
      title: '最新版本', key: 'version', width: 120,
      render: (_: unknown, record: SoftwareItem) =>
        record.versions[0] ? <Tag color="blue">v{record.versions[0].version}</Tag> : '-',
    },
    {
      title: '使用项目数', key: 'projects', width: 100,
      render: (_: unknown, record: SoftwareItem) => record._count.projects,
    },
    {
      title: 'GitHub', key: 'github', width: 70,
      render: (_: unknown, record: SoftwareItem) =>
        record.githubUrl ? (
          <a href={record.githubUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
            <GithubOutlined />
          </a>
        ) : null,
    },
    {
      title: '操作', key: 'action', width: 70,
      render: (_: unknown, record: SoftwareItem) => (
        <Popconfirm title="确认删除此软件？" onConfirm={(e) => { e?.stopPropagation(); handleDelete(record.id) }}
          onCancel={(e) => e?.stopPropagation()} okText="删除" cancelText="取消" okButtonProps={{ danger: true }}>
          <Button type="text" danger size="small" icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
        </Popconfirm>
      ),
    },
  ]

  // ─── 分类卡片视图（首页） ───
  if (!selectedCategory && !search) {
    return (
      <div>
        <Card>
          <Space style={{ marginBottom: 24, width: '100%', justifyContent: 'space-between' }}>
            <Input.Search
              placeholder="搜索所有软件"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onSearch={handleSearch}
              style={{ width: 340 }}
              allowClear
            />
            <Space>
              <Button icon={<SettingOutlined />} onClick={() => setCategoryModalOpen(true)}>管理分类</Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>添加软件</Button>
            </Space>
          </Space>

          <Row gutter={[16, 16]}>
            {categories.map(cat => (
              <Col key={cat.id} xs={12} sm={8} md={6}>
                <div
                  onClick={() => { setSelectedCategory(cat.name); setPage(1) }}
                  style={{
                    border: `2px solid ${cat.color}33`,
                    borderRadius: 12,
                    padding: 24,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    background: `${cat.color}08`,
                    textAlign: 'center',
                    height: '100%',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = `0 6px 16px ${cat.color}22`
                    e.currentTarget.style.borderColor = cat.color
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.borderColor = `${cat.color}33`
                  }}
                >
                  <div style={{ fontSize: 36, color: cat.color, marginBottom: 12 }}>
                    {CATEGORY_ICONS[cat.name] || <AppstoreOutlined />}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>{cat.name}</div>
                  <div style={{ color: '#999', fontSize: 13 }}>{cat.softwareCount ?? 0} 个软件</div>
                </div>
              </Col>
            ))}
            {categories.length === 0 && (
              <Col span={24}>
                <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  暂无分类，请点击"管理分类"添加
                </div>
              </Col>
            )}
          </Row>
        </Card>

        {/* 添加软件 + 管理分类 Modals */}
        {renderAddModal()}
        {renderCategoryModal()}
      </div>
    )
  }

  // ─── 软件列表视图（选中分类后） ───
  return (
    <div>
      <Card title={
        <Space>
          <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => { setSelectedCategory(null); setSearch(''); setItems([]) }} />
          <span>{search ? `搜索: "${search}"` : selectedCategory}</span>
        </Space>
      }>
        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
          <Input.Search
            placeholder="搜索软件名称"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onSearch={() => { setPage(1); fetchData() }}
            style={{ width: 300 }}
            allowClear
            onClear={() => { if (!selectedCategory) { setSearch(''); setItems([]) } }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>添加软件</Button>
        </Space>

        <Table
          dataSource={items}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ current: page, total, pageSize: 20, onChange: (p) => setPage(p), showTotal: (t) => `共 ${t} 条` }}
          onRow={(record) => ({
            onClick: () => router.push(`/software/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>

      {renderAddModal()}
      {renderCategoryModal()}
    </div>
  )

  // ─── Shared Modals ───
  function renderAddModal() {
    return (
      <Modal title="添加软件" open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        onOk={() => form.submit()} okText="添加" cancelText="取消">
        <Form form={form} layout="vertical" onFinish={handleCreate}
          initialValues={selectedCategory ? { category: selectedCategory } : undefined}>
          <Form.Item name="name" label="软件名称" rules={[{ required: true }]}>
            <Input placeholder="例如: Welder-Control" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select placeholder="请选择分类" options={categories.map(c => ({ value: c.name, label: c.name }))} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="githubUrl" label="GitHub 链接">
            <Input placeholder="https://github.com/..." />
          </Form.Item>
        </Form>
      </Modal>
    )
  }

  function renderCategoryModal() {
    return (
      <Modal title="管理软件分类" open={categoryModalOpen}
        onCancel={() => { setCategoryModalOpen(false); setEditingCatId(null) }} footer={null} width={500}>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Input placeholder="新分类名称" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)}
              onPressEnter={handleAddCategory} style={{ width: 200 }} />
            <ColorPicker value={newCategoryColor} size="small"
              onChange={(_value, hex) => setNewCategoryColor(hex)} />
            <Button type="primary" onClick={handleAddCategory}>添加</Button>
          </Space>
        </div>
        {categories.map(c => (
          <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
            {editingCatId === c.id ? (
              <Space>
                <Input size="small" value={editingCatName} onChange={(e) => setEditingCatName(e.target.value)}
                  onPressEnter={() => handleUpdateCategory(c.id, editingCatName, editingCatColor)} style={{ width: 140 }} autoFocus />
                <ColorPicker value={editingCatColor} size="small"
                  onChange={(_value, hex) => setEditingCatColor(hex)} />
                <Button size="small" type="primary" onClick={() => handleUpdateCategory(c.id, editingCatName, editingCatColor)}>保存</Button>
                <Button size="small" onClick={() => setEditingCatId(null)}>取消</Button>
              </Space>
            ) : (
              <Space>
                <Tag color={c.color}>{c.name}</Tag>
                <span style={{ color: '#999', fontSize: 12 }}>({c.softwareCount ?? 0})</span>
              </Space>
            )}
            {editingCatId !== c.id && (
              <Space>
                <Button type="link" size="small" icon={<EditOutlined />}
                  onClick={() => { setEditingCatId(c.id); setEditingCatName(c.name); setEditingCatColor(c.color) }}>编辑</Button>
                <Popconfirm title="确认删除？" onConfirm={() => handleDeleteCategory(c.id)} okText="删除" cancelText="取消">
                  <Button type="link" danger size="small">删除</Button>
                </Popconfirm>
              </Space>
            )}
          </div>
        ))}
      </Modal>
    )
  }
}
