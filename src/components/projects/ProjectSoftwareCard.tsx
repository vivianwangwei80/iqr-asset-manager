'use client'

import React, { useState } from 'react'
import {
  Card, Tag, Button, Modal, Form, Input, Select, Row, Col,
  Space, message, Empty, Popconfirm,
} from 'antd'
import {
  PlusOutlined, CodeOutlined, CloseOutlined,
} from '@ant-design/icons'
import { useRouter } from 'next/navigation'

interface SoftwareItem {
  id: string; notes: string | null
  software: { id: string; name: string; category?: string; githubUrl?: string | null }
  softwareVersion: { id: string; version: string } | null
}
interface SoftwareOption { id: string; name: string; versions: { id: string; version: string }[] }

interface ProjectSoftwareCardProps {
  projectId: string
  software: SoftwareItem[]
  onRefresh: () => void
}

export default function ProjectSoftwareCard({ projectId, software, onRefresh }: ProjectSoftwareCardProps) {
  const router = useRouter()
  const [swModalOpen, setSwModalOpen] = useState(false)
  const [softwareOptions, setSoftwareOptions] = useState<SoftwareOption[]>([])
  const [swForm] = Form.useForm()
  const selectedSoftwareId = Form.useWatch('softwareId', swForm)

  const fetchOptions = async () => {
    const res = await fetch('/api/software?limit=100')
    if (res.ok) {
      const sw = await res.json()
      setSoftwareOptions(sw.data)
    }
  }

  const attachSoftware = async (values: { softwareId: string; softwareVersionId?: string; notes?: string }) => {
    const res = await fetch(`/api/projects/${projectId}/software`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (res.ok) {
      message.success('软件关联成功')
      setSwModalOpen(false)
      swForm.resetFields()
      onRefresh()
    } else {
      message.error('关联失败')
    }
  }

  const detachSoftware = async (psId: string) => {
    await fetch(`/api/projects/${projectId}/software/${psId}`, { method: 'DELETE' })
    onRefresh()
  }

  const selectedSoftware = softwareOptions.find((s) => s.id === selectedSoftwareId)

  return (
    <>
      <Card
        title="软件版本"
        style={{ marginTop: 16 }}
        extra={
          <Button size="small" icon={<PlusOutlined />} onClick={() => { fetchOptions(); setSwModalOpen(true) }}>
            关联软件
          </Button>
        }
      >
        {software.length === 0 ? (
          <Empty description="暂无关联软件" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <Row gutter={[16, 16]}>
            {software.map((ps) => (
              <Col key={ps.id} xs={12} sm={8} md={6}>
                <div
                  onClick={() => router.push(`/software/${ps.software.id}?from=${projectId}`)}
                  style={{
                    border: '1px solid #d9d9d9',
                    borderRadius: 8,
                    padding: 16,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                    height: '100%',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(22,119,255,0.15)'
                    e.currentTarget.style.borderColor = '#1677ff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.borderColor = '#d9d9d9'
                  }}
                >
                  <Popconfirm
                    title="确认移除此软件?"
                    onConfirm={(e) => { e?.stopPropagation(); detachSoftware(ps.id) }}
                  >
                    <CloseOutlined
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute', top: 8, right: 8,
                        color: '#bbb', fontSize: 12, cursor: 'pointer',
                      }}
                    />
                  </Popconfirm>
                  <div style={{ fontSize: 28, color: '#1677ff', marginBottom: 8 }}>
                    <CodeOutlined />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3, marginBottom: 4 }}>
                    {ps.software.name}
                  </div>
                  <div style={{ color: '#888', fontSize: 12 }}>
                    {ps.software.category && <Tag style={{ margin: '0 4px 0 0' }}>{ps.software.category}</Tag>}
                    {ps.softwareVersion ? (
                      <Tag color="blue" style={{ margin: 0 }}>v{ps.softwareVersion.version}</Tag>
                    ) : (
                      '未指定版本'
                    )}
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Card>

      {/* 关联软件 Modal */}
      <Modal
        title="关联软件"
        open={swModalOpen}
        onCancel={() => { setSwModalOpen(false); swForm.resetFields() }}
        onOk={() => swForm.submit()}
        okText="关联"
        cancelText="取消"
      >
        <Form form={swForm} layout="vertical" onFinish={attachSoftware}>
          <Form.Item name="softwareId" label="选择软件" rules={[{ required: true, message: '请选择软件' }]}>
            <Select
              showSearch
              placeholder="搜索软件"
              optionFilterProp="label"
              options={softwareOptions.map((sw) => ({
                value: sw.id,
                label: sw.name,
              }))}
            />
          </Form.Item>
          <Form.Item name="softwareVersionId" label="版本（可选）">
            <Select
              allowClear
              placeholder="选择版本"
              options={selectedSoftware?.versions.map((v) => ({
                value: v.id,
                label: v.version,
              })) || []}
              disabled={!selectedSoftwareId}
            />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
