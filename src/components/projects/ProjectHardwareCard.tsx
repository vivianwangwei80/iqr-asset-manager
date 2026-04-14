'use client'

import React, { useState, useEffect } from 'react'
import {
  Card, Tag, Button, Modal, Form, Input, Select, Row, Col,
  InputNumber, Space, message, Empty, Popconfirm, DatePicker, Checkbox,
} from 'antd'
import {
  PlusOutlined, DeleteOutlined, EditOutlined,
  CalendarOutlined, AppstoreOutlined, CloseOutlined,
} from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'

interface HardwareItem {
  id: string; quantity: number; notes: string | null; purchaseDate: string | null
  hardware: { id: string; name: string; brand: string; model: string; category: string }
}
interface HardwareOption { id: string; name: string; brand: string; model: string; category: string }
interface CategoryItem { id: string; name: string; color: string }

const DEFAULT_CATEGORY_COLOR = '#1677ff'

interface ProjectHardwareCardProps {
  projectId: string
  hardware: HardwareItem[]
  onRefresh: () => void
}

export default function ProjectHardwareCard({ projectId, hardware, onRefresh }: ProjectHardwareCardProps) {
  const router = useRouter()
  const [hwModalOpen, setHwModalOpen] = useState(false)
  const [hwEditModalOpen, setHwEditModalOpen] = useState(false)
  const [editingPhId, setEditingPhId] = useState<string | null>(null)
  const [hardwareOptions, setHardwareOptions] = useState<HardwareOption[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedHwIds, setSelectedHwIds] = useState<string[]>([])
  const [categoryColorMap, setCategoryColorMap] = useState<Record<string, string>>({})
  const [hwForm] = Form.useForm()
  const [hwEditForm] = Form.useForm()

  useEffect(() => {
    fetch('/api/hardware-categories').then(r => r.json()).then((cats: CategoryItem[]) => {
      setCategories(cats)
      const map: Record<string, string> = {}
      cats.forEach(c => { map[c.name] = c.color })
      setCategoryColorMap(map)
    })
  }, [])

  const fetchOptions = async () => {
    const res = await fetch('/api/hardware?limit=500')
    if (res.ok) {
      const hw = await res.json()
      setHardwareOptions(hw.data)
    }
  }

  const attachHardware = async (values: { quantity?: number; notes?: string; purchaseDate?: { toISOString: () => string } }) => {
    if (selectedHwIds.length === 0) {
      message.error('请至少选择一个硬件')
      return
    }
    const res = await fetch(`/api/projects/${projectId}/hardware`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hardwareIds: selectedHwIds,
        quantity: values.quantity || 1,
        notes: values.notes,
        purchaseDate: values.purchaseDate ? values.purchaseDate.toISOString() : null,
      }),
    })
    if (res.ok) {
      const data = await res.json()
      message.success(`成功关联 ${data.added} 个硬件${data.skipped ? `，${data.skipped} 个已存在已跳过` : ''}`)
      setHwModalOpen(false)
      hwForm.resetFields()
      setSelectedHwIds([])
      setSelectedCategory(null)
      onRefresh()
    } else {
      message.error('关联失败')
    }
  }

  const openHwEditModal = (ph: HardwareItem) => {
    setEditingPhId(ph.id)
    const snMatch = ph.notes?.match(/SN:\s*([^|]+)/)
    const supplierMatch = ph.notes?.match(/供应商:\s*([^|]+)/)
    hwEditForm.setFieldsValue({
      quantity: ph.quantity,
      sn: snMatch ? snMatch[1].trim() : '',
      supplier: supplierMatch ? supplierMatch[1].trim() : '',
      purchaseDate: ph.purchaseDate ? dayjs(ph.purchaseDate) : null,
    })
    setHwEditModalOpen(true)
  }

  const handleHwEditSave = async (values: Record<string, unknown>) => {
    if (!editingPhId) return
    const parts: string[] = []
    if (values.sn && String(values.sn).trim()) parts.push('SN: ' + String(values.sn).trim())
    if (values.supplier && String(values.supplier).trim()) parts.push('供应商: ' + String(values.supplier).trim())
    const notes = parts.join(' | ') || null

    const res = await fetch(`/api/projects/${projectId}/hardware/${editingPhId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quantity: values.quantity,
        notes,
        purchaseDate: values.purchaseDate ? (values.purchaseDate as { toISOString: () => string }).toISOString() : null,
      }),
    })
    if (res.ok) {
      message.success('硬件信息已更新')
      setHwEditModalOpen(false)
      setEditingPhId(null)
      onRefresh()
    } else {
      message.error('更新失败')
    }
  }

  const updateHardwarePurchaseDate = async (phId: string, date: string | null) => {
    const res = await fetch(`/api/projects/${projectId}/hardware/${phId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ purchaseDate: date }),
    })
    if (res.ok) {
      message.success('采购时间已更新')
      onRefresh()
    }
  }

  const detachHardware = async (phId: string) => {
    await fetch(`/api/projects/${projectId}/hardware/${phId}`, { method: 'DELETE' })
    onRefresh()
  }

  return (
    <>
      <Card
        title="使用的硬件"
        style={{ marginTop: 16 }}
        extra={
          <Button size="small" icon={<PlusOutlined />} onClick={() => { fetchOptions(); setHwModalOpen(true) }}>
            关联硬件
          </Button>
        }
      >
        {hardware.length === 0 ? (
          <Empty description="暂无关联硬件" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <Row gutter={[16, 16]}>
            {hardware.map((ph) => {
              const cat = ph.hardware.category
              const color = categoryColorMap[cat] || DEFAULT_CATEGORY_COLOR
              return (
                <Col key={ph.id} xs={12} sm={8} md={6}>
                  <div
                    onClick={() => router.push(`/hardware/${ph.hardware.id}?from=${projectId}`)}
                    style={{
                      border: `1px solid ${color}33`,
                      borderRadius: 8,
                      padding: 16,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      background: `${color}08`,
                      position: 'relative',
                      height: '100%',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = `0 4px 12px ${color}22`
                      e.currentTarget.style.borderColor = color
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = 'none'
                      e.currentTarget.style.borderColor = `${color}33`
                    }}
                  >
                    <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 4 }}>
                      <EditOutlined
                        onClick={(e) => { e.stopPropagation(); openHwEditModal(ph) }}
                        style={{ color: '#1677ff', fontSize: 12, cursor: 'pointer', padding: 2 }}
                      />
                      <Popconfirm
                        title="确认移除此硬件?"
                        onConfirm={(e) => { e?.stopPropagation(); detachHardware(ph.id) }}
                      >
                        <CloseOutlined
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: '#bbb', fontSize: 12, cursor: 'pointer', padding: 2 }}
                        />
                      </Popconfirm>
                    </div>
                    <div style={{ fontSize: 28, color, marginBottom: 8 }}>
                      <AppstoreOutlined />
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3, marginBottom: 4 }}>
                      {ph.hardware.brand} {ph.hardware.model}
                    </div>
                    <div style={{ color: '#888', fontSize: 12 }}>
                      {cat}
                      {ph.quantity > 1 && <span style={{ marginLeft: 8 }}>x{ph.quantity}</span>}
                    </div>
                    {ph.notes && (() => {
                      const snMatch = ph.notes.match(/SN:\s*([^|]+)/);
                      return snMatch ? (
                        <div style={{ color: '#1677ff', fontSize: 11, marginTop: 4, wordBreak: 'break-all' }}>
                          SN: {snMatch[1].trim()}
                        </div>
                      ) : null;
                    })()}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{ marginTop: 6 }}
                    >
                      <DatePicker
                        size="small"
                        placeholder="设置采购时间"
                        value={ph.purchaseDate ? dayjs(ph.purchaseDate) : null}
                        onChange={(date) => {
                          updateHardwarePurchaseDate(ph.id, date ? date.toISOString() : null)
                        }}
                        style={{ width: '100%', fontSize: 11 }}
                        suffixIcon={<CalendarOutlined style={{ fontSize: 11 }} />}
                      />
                    </div>
                  </div>
                </Col>
              )
            })}
          </Row>
        )}
        {/* SN 统计 */}
        {hardware.some(ph => ph.notes?.includes('SN:')) && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: '#fafafa', borderRadius: 6 }}>
            <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13 }}>SN 码统计（共 {hardware.filter(ph => ph.notes?.includes('SN:')).length} 项有SN）</div>
            {hardware.filter(ph => ph.notes?.includes('SN:')).map(ph => {
              const snMatch = ph.notes!.match(/SN:\s*([^|]+)/);
              return snMatch ? (
                <div key={ph.id} style={{ fontSize: 12, padding: '2px 0', display: 'flex', gap: 8 }}>
                  <span style={{ color: '#666', minWidth: 160 }}>{ph.hardware.brand} {ph.hardware.model}</span>
                  <span style={{ color: '#1677ff' }}>{snMatch[1].trim()}</span>
                </div>
              ) : null;
            })}
          </div>
        )}
      </Card>

      {/* 关联硬件 Modal */}
      <Modal
        title="关联硬件"
        open={hwModalOpen}
        onCancel={() => { setHwModalOpen(false); hwForm.resetFields(); setSelectedHwIds([]); setSelectedCategory(null) }}
        onOk={() => hwForm.submit()}
        okText={`关联${selectedHwIds.length > 0 ? ` (${selectedHwIds.length})` : ''}`}
        cancelText="取消"
        width={640}
      >
        <Form form={hwForm} layout="vertical" onFinish={attachHardware}>
          {/* Step 1: 选择分类 */}
          <Form.Item label="选择分类">
            <Space wrap>
              {categories.map(cat => (
                <Tag
                  key={cat.id}
                  color={selectedCategory === cat.name ? cat.color : undefined}
                  onClick={() => setSelectedCategory(selectedCategory === cat.name ? null : cat.name)}
                  style={{ cursor: 'pointer', padding: '4px 12px', fontSize: 13 }}
                >
                  {cat.name}
                  <span style={{ marginLeft: 4, fontSize: 11, opacity: 0.7 }}>
                    ({hardwareOptions.filter(h => h.category === cat.name).length})
                  </span>
                </Tag>
              ))}
            </Space>
          </Form.Item>

          {/* Step 2: 选择硬件（多选） */}
          <Form.Item label={selectedCategory ? `${selectedCategory} - 选择硬件（可多选）` : '请先选择分类'}>
            {selectedCategory ? (
              <Checkbox.Group
                value={selectedHwIds}
                onChange={(vals) => setSelectedHwIds(vals as string[])}
                style={{ width: '100%' }}
              >
                <div style={{ maxHeight: 240, overflowY: 'auto', border: '1px solid #f0f0f0', borderRadius: 6, padding: 8 }}>
                  {hardwareOptions
                    .filter(hw => hw.category === selectedCategory)
                    .filter(hw => !hardware.some(ph => ph.hardware.id === hw.id))
                    .map(hw => (
                      <div key={hw.id} style={{ padding: '6px 0', borderBottom: '1px solid #fafafa' }}>
                        <Checkbox value={hw.id}>
                          <span style={{ fontWeight: 500 }}>{hw.brand}</span>{' '}
                          <span>{hw.model}</span>
                        </Checkbox>
                      </div>
                    ))}
                  {hardwareOptions.filter(hw => hw.category === selectedCategory).filter(hw => !hardware.some(ph => ph.hardware.id === hw.id)).length === 0 && (
                    <div style={{ color: '#999', textAlign: 'center', padding: 16 }}>该分类下没有可添加的硬件</div>
                  )}
                </div>
              </Checkbox.Group>
            ) : (
              <div style={{ color: '#999', padding: 16, textAlign: 'center', border: '1px dashed #d9d9d9', borderRadius: 6 }}>
                请点击上方分类标签
              </div>
            )}
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="quantity" label="数量" initialValue={1}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="purchaseDate" label="采购时间">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="notes" label="备注">
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 编辑硬件详情 Modal */}
      <Modal
        title="编辑硬件详情"
        open={hwEditModalOpen}
        onCancel={() => { setHwEditModalOpen(false); setEditingPhId(null) }}
        onOk={() => hwEditForm.submit()}
        okText="保存"
        cancelText="取消"
      >
        <Form form={hwEditForm} layout="vertical" onFinish={handleHwEditSave}>
          <Form.Item name="sn" label="SN 码（序列号）">
            <Input.TextArea rows={2} placeholder="多个SN用逗号分隔，如: PTU2131450271, PTU2131450272" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="quantity" label="数量">
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item name="purchaseDate" label="采购时间">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="supplier" label="供应商">
            <Input placeholder="供应商名称" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
