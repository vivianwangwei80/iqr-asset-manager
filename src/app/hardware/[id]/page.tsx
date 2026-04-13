'use client'

import React, { useState, useEffect, useCallback, use } from 'react'
import { Card, Descriptions, Tag, Table, Button, Space, Spin, Empty, Modal, Form, Input, Upload, Popconfirm, message, Radio, Select } from 'antd'
import { ArrowLeftOutlined, LinkOutlined, PlusOutlined, UploadOutlined, GithubOutlined, DeleteOutlined, DownloadOutlined, FileTextOutlined, EditOutlined } from '@ant-design/icons'
import { useRouter, useSearchParams } from 'next/navigation'
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '@/lib/constants'
import type { ProjectStatus } from '@/generated/prisma/enums'

interface HwDoc {
  id: string; title: string; fileUrl: string | null; fileName: string | null
  fileSize: number | null; externalUrl: string | null; uploadedBy: string; createdAt: string
}
interface HwDriver {
  id: string; name: string; description: string | null; githubUrl: string | null
  fileUrl: string | null; fileName: string | null; fileSize: number | null
  version: string | null; uploadedBy: string; createdAt: string
}
interface HardwareDetail {
  id: string; name: string; brand: string; model: string; category: string
  specifications: string | null; datasheetUrl: string | null; manualUrl: string | null
  notes: string | null
  documents: HwDoc[]
  drivers: HwDriver[]
  projects: {
    id: string; quantity: number; notes: string | null
    project: { id: string; projectNumber: string; name: string; status: ProjectStatus }
  }[]
  softwareLinks: {
    id: string; compatibility: string | null
    softwareVersion: { id: string; version: string; software: { id: string; name: string } }
  }[]
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

export default function HardwareDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const fromProjectId = searchParams.get('from')
  const [hardware, setHardware] = useState<HardwareDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [docModalOpen, setDocModalOpen] = useState(false)
  const [driverModalOpen, setDriverModalOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<{ fileUrl: string; fileName: string; fileSize: number } | null>(null)
  const [driverUploadedFile, setDriverUploadedFile] = useState<{ fileUrl: string; fileName: string; fileSize: number } | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editForm] = Form.useForm()
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [docForm] = Form.useForm()
  const [driverForm] = Form.useForm()
  const docMode = Form.useWatch('mode', docForm) || 'file'
  const driverMode = Form.useWatch('mode', driverForm) || 'github'

  const fetchHardware = useCallback(async () => {
    const res = await fetch(`/api/hardware/${id}`)
    if (res.ok) {
      setHardware(await res.json())
    }
    setLoading(false)
  }, [id])

  useEffect(() => { fetchHardware() }, [fetchHardware])
  useEffect(() => {
    fetch('/api/hardware-categories').then(r => r.json()).then(setCategories)
  }, [])

  // ─── Edit handler ───
  const openEditModal = () => {
    if (!hardware) return
    editForm.setFieldsValue({
      name: hardware.name,
      brand: hardware.brand,
      model: hardware.model,
      category: hardware.category,
      specifications: hardware.specifications,
      notes: hardware.notes,
    })
    setEditModalOpen(true)
  }

  const handleUpdate = async (values: Record<string, string>) => {
    const res = await fetch(`/api/hardware/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (res.ok) {
      message.success('硬件信息已更新')
      setEditModalOpen(false)
      fetchHardware()
    } else {
      message.error('更新失败')
    }
  }

  // ─── Document handlers ───
  const handleFileUpload = async (file: File, target: 'doc' | 'driver') => {
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (res.ok) {
        const data = await res.json()
        const fileInfo = { fileUrl: data.fileUrl, fileName: data.fileName, fileSize: data.fileSize }
        if (target === 'doc') setUploadedFile(fileInfo)
        else setDriverUploadedFile(fileInfo)
      } else {
        message.error('上传失败')
      }
    } catch { message.error('上传失败') }
    setUploading(false)
  }

  const handleAddDoc = async (values: Record<string, string>) => {
    const payload: Record<string, unknown> = {
      title: values.title,
      uploadedBy: values.uploadedBy,
    }
    if (values.mode === 'link') {
      payload.externalUrl = values.externalUrl
    } else if (uploadedFile) {
      payload.fileUrl = uploadedFile.fileUrl
      payload.fileName = uploadedFile.fileName
      payload.fileSize = uploadedFile.fileSize
    } else {
      message.error('请先上传文件')
      return
    }

    const res = await fetch(`/api/hardware/${id}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      message.success('文档添加成功')
      setDocModalOpen(false)
      docForm.resetFields()
      setUploadedFile(null)
      fetchHardware()
    } else {
      const data = await res.json()
      message.error(data.error || '添加失败')
    }
  }

  const handleDeleteDoc = async (docId: string) => {
    const res = await fetch(`/api/hardware/${id}/documents`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: docId }),
    })
    if (res.ok) {
      message.success('文档已删除')
      fetchHardware()
    }
  }

  // ─── Driver handlers ───
  const handleAddDriver = async (values: Record<string, string>) => {
    const payload: Record<string, unknown> = {
      name: values.name,
      description: values.description,
      version: values.version,
      uploadedBy: values.uploadedBy,
    }
    if (values.mode === 'github') {
      payload.githubUrl = values.githubUrl
    } else if (driverUploadedFile) {
      payload.fileUrl = driverUploadedFile.fileUrl
      payload.fileName = driverUploadedFile.fileName
      payload.fileSize = driverUploadedFile.fileSize
    } else {
      message.error('请先上传文件')
      return
    }

    const res = await fetch(`/api/hardware/${id}/drivers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      message.success('驱动添加成功')
      setDriverModalOpen(false)
      driverForm.resetFields()
      setDriverUploadedFile(null)
      fetchHardware()
    } else {
      const data = await res.json()
      message.error(data.error || '添加失败')
    }
  }

  const handleDeleteDriver = async (driverId: string) => {
    const res = await fetch(`/api/hardware/${id}/drivers`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: driverId }),
    })
    if (res.ok) {
      message.success('驱动已删除')
      fetchHardware()
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!hardware) return <Empty description="硬件不存在" />

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/hardware')}>
          返回硬件目录
        </Button>
        {fromProjectId && (
          <Button onClick={() => router.push(`/projects/${fromProjectId}`)}>
            返回项目
          </Button>
        )}
      </Space>

      {/* ─── 基本信息 ─── */}
      <Card>
        <Descriptions title={hardware.name} column={2} extra={<Button size="small" icon={<EditOutlined />} onClick={openEditModal}>编辑</Button>}>
          <Descriptions.Item label="品牌">{hardware.brand}</Descriptions.Item>
          <Descriptions.Item label="型号">{hardware.model}</Descriptions.Item>
          <Descriptions.Item label="分类">
            <Tag>{hardware.category}</Tag>
          </Descriptions.Item>
          {hardware.specifications && (
            <Descriptions.Item label="规格参数" span={2}>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{hardware.specifications}</pre>
            </Descriptions.Item>
          )}
          {hardware.notes && <Descriptions.Item label="备注" span={2}>{hardware.notes}</Descriptions.Item>}
        </Descriptions>
        <Space style={{ marginTop: 8 }}>
          {hardware.datasheetUrl && (
            <Button href={hardware.datasheetUrl} target="_blank" icon={<LinkOutlined />}>Datasheet</Button>
          )}
          {hardware.manualUrl && (
            <Button href={hardware.manualUrl} target="_blank" icon={<LinkOutlined />}>说明书</Button>
          )}
        </Space>
      </Card>

      {/* ─── 技术文档 ─── */}
      <Card
        title="技术文档"
        style={{ marginTop: 16 }}
        extra={<Button size="small" icon={<PlusOutlined />} onClick={() => setDocModalOpen(true)}>添加文档</Button>}
      >
        {hardware.documents.length === 0 ? (
          <Empty description="暂无文档" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <div>
            {hardware.documents.map(doc => (
              <div key={doc.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 0', borderBottom: '1px solid #f0f0f0',
              }}>
                <Space>
                  <FileTextOutlined style={{ fontSize: 18, color: '#1677ff' }} />
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      {doc.fileUrl ? (
                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">{doc.title}</a>
                      ) : doc.externalUrl ? (
                        <a href={doc.externalUrl} target="_blank" rel="noopener noreferrer">{doc.title} <LinkOutlined /></a>
                      ) : doc.title}
                    </div>
                    <div style={{ fontSize: 12, color: '#999' }}>
                      {doc.uploadedBy} 上传于 {formatTime(doc.createdAt)}
                      {doc.fileSize && <span style={{ marginLeft: 8 }}>{formatFileSize(doc.fileSize)}</span>}
                    </div>
                  </div>
                </Space>
                <Space>
                  {doc.fileUrl && (
                    <Button size="small" icon={<DownloadOutlined />} href={doc.fileUrl} target="_blank">下载</Button>
                  )}
                  <Popconfirm title="确认删除此文档？" onConfirm={() => handleDeleteDoc(doc.id)}>
                    <Button size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ─── 驱动软件 ─── */}
      <Card
        title="驱动软件"
        style={{ marginTop: 16 }}
        extra={<Button size="small" icon={<PlusOutlined />} onClick={() => setDriverModalOpen(true)}>添加驱动</Button>}
      >
        {hardware.drivers.length === 0 ? (
          <Empty description="暂无驱动" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <div>
            {hardware.drivers.map(drv => (
              <div key={drv.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 0', borderBottom: '1px solid #f0f0f0',
              }}>
                <Space>
                  {drv.githubUrl ? (
                    <GithubOutlined style={{ fontSize: 18 }} />
                  ) : (
                    <UploadOutlined style={{ fontSize: 18, color: '#52c41a' }} />
                  )}
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      {drv.name}
                      {drv.version && <Tag style={{ marginLeft: 8 }}>v{drv.version}</Tag>}
                    </div>
                    {drv.description && <div style={{ fontSize: 12, color: '#666' }}>{drv.description}</div>}
                    <div style={{ fontSize: 12, color: '#999' }}>
                      {drv.uploadedBy} 上传于 {formatTime(drv.createdAt)}
                      {drv.fileSize && <span style={{ marginLeft: 8 }}>{formatFileSize(drv.fileSize)}</span>}
                    </div>
                  </div>
                </Space>
                <Space>
                  {drv.githubUrl && (
                    <Button size="small" icon={<GithubOutlined />} href={drv.githubUrl} target="_blank">GitHub</Button>
                  )}
                  {drv.fileUrl && (
                    <Button size="small" icon={<DownloadOutlined />} href={drv.fileUrl} target="_blank">下载</Button>
                  )}
                  <Popconfirm title="确认删除此驱动？" onConfirm={() => handleDeleteDriver(drv.id)}>
                    <Button size="small" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ─── 关联软件版本 ─── */}
      <Card title="关联软件版本" style={{ marginTop: 16 }}>
        {hardware.softwareLinks.length === 0 ? (
          <Empty description="暂无关联软件" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <Space wrap>
            {hardware.softwareLinks.map((link) => (
              <Tag
                key={link.id}
                color="blue"
                style={{ cursor: 'pointer', padding: '4px 8px' }}
                onClick={() => router.push(`/software/${link.softwareVersion.software.id}`)}
              >
                {link.softwareVersion.software.name} v{link.softwareVersion.version}
                {link.compatibility ? ` (${link.compatibility})` : ''}
              </Tag>
            ))}
          </Space>
        )}
      </Card>

      {/* ─── 使用此硬件的项目 ─── */}
      <Card title="使用此硬件的项目" style={{ marginTop: 16 }}>
        <Table
          dataSource={hardware.projects}
          rowKey="id"
          pagination={false}
          onRow={(record) => ({
            onClick: () => router.push(`/projects/${record.project.id}`),
            style: { cursor: 'pointer' },
          })}
          columns={[
            { title: '项目编号', key: 'num', render: (_: unknown, r: HardwareDetail['projects'][0]) => r.project.projectNumber, width: 140 },
            { title: '项目名称', key: 'name', render: (_: unknown, r: HardwareDetail['projects'][0]) => r.project.name },
            { title: '数量', dataIndex: 'quantity', key: 'qty', width: 60 },
            {
              title: 'SN码', key: 'sn', width: 200,
              render: (_: unknown, r: HardwareDetail['projects'][0]) => {
                if (!r.notes) return '—'
                const snMatch = r.notes.match(/SN:\s*([^|]+)/)
                return snMatch ? <span style={{ color: '#1677ff', fontSize: 12, wordBreak: 'break-all' }}>{snMatch[1].trim()}</span> : '—'
              },
            },
            {
              title: '状态', key: 'status', width: 90,
              render: (_: unknown, r: HardwareDetail['projects'][0]) => (
                <Tag color={PROJECT_STATUS_COLORS[r.project.status]}>
                  {PROJECT_STATUS_LABELS[r.project.status]}
                </Tag>
              ),
            },
          ]}
        />
      </Card>

      {/* ─── 添加文档 Modal ─── */}
      <Modal
        title="添加技术文档"
        open={docModalOpen}
        onCancel={() => { setDocModalOpen(false); docForm.resetFields(); setUploadedFile(null) }}
        onOk={() => docForm.submit()}
        okText="添加"
        cancelText="取消"
      >
        <Form form={docForm} layout="vertical" onFinish={handleAddDoc} initialValues={{ mode: 'file' }}>
          <Form.Item name="title" label="文档标题" rules={[{ required: true, message: '请填写标题' }]}>
            <Input placeholder="例如: OS0-32 用户手册" />
          </Form.Item>
          <Form.Item name="uploadedBy" label="上传人" rules={[{ required: true, message: '请填写上传人' }]}>
            <Input placeholder="你的名字" />
          </Form.Item>
          <Form.Item name="mode" label="添加方式">
            <Radio.Group>
              <Radio value="file">上传文件</Radio>
              <Radio value="link">外部链接</Radio>
            </Radio.Group>
          </Form.Item>
          {docMode === 'file' ? (
            <Form.Item label="选择文件">
              <Upload
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.7z,.png,.jpg,.jpeg"
                showUploadList={false}
                beforeUpload={(file) => { handleFileUpload(file as unknown as File, 'doc'); return false }}
              >
                <Button icon={<UploadOutlined />} loading={uploading}>
                  {uploadedFile ? `已上传: ${uploadedFile.fileName}` : '选择文件'}
                </Button>
              </Upload>
            </Form.Item>
          ) : (
            <Form.Item name="externalUrl" label="链接地址" rules={[{ required: true, message: '请填写链接' }]}>
              <Input placeholder="https://..." />
            </Form.Item>
          )}
        </Form>
      </Modal>

      {/* ─── 添加驱动 Modal ─── */}
      <Modal
        title="添加驱动软件"
        open={driverModalOpen}
        onCancel={() => { setDriverModalOpen(false); driverForm.resetFields(); setDriverUploadedFile(null) }}
        onOk={() => driverForm.submit()}
        okText="添加"
        cancelText="取消"
      >
        <Form form={driverForm} layout="vertical" onFinish={handleAddDriver} initialValues={{ mode: 'github' }}>
          <Form.Item name="name" label="驱动名称" rules={[{ required: true, message: '请填写名称' }]}>
            <Input placeholder="例如: OUSTER SDK" />
          </Form.Item>
          <Form.Item name="version" label="版本号">
            <Input placeholder="例如: 1.2.0" />
          </Form.Item>
          <Form.Item name="uploadedBy" label="上传人" rules={[{ required: true, message: '请填写上传人' }]}>
            <Input placeholder="你的名字" />
          </Form.Item>
          <Form.Item name="mode" label="来源方式">
            <Radio.Group>
              <Radio value="github">GitHub 链接</Radio>
              <Radio value="file">上传文件</Radio>
            </Radio.Group>
          </Form.Item>
          {driverMode === 'github' ? (
            <Form.Item name="githubUrl" label="GitHub 仓库链接" rules={[{ required: true, message: '请填写链接' }]}>
              <Input placeholder="https://github.com/..." />
            </Form.Item>
          ) : (
            <Form.Item label="选择文件">
              <Upload
                accept=".zip,.rar,.7z,.tar,.gz,.deb,.rpm,.exe,.msi,.dmg,.pkg,.bin,.so,.dll"
                showUploadList={false}
                beforeUpload={(file) => { handleFileUpload(file as unknown as File, 'driver'); return false }}
              >
                <Button icon={<UploadOutlined />} loading={uploading}>
                  {driverUploadedFile ? `已上传: ${driverUploadedFile.fileName}` : '选择文件'}
                </Button>
              </Upload>
            </Form.Item>
          )}
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} placeholder="驱动说明..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* ─── 编辑硬件信息 Modal ─── */}
      <Modal
        title="编辑硬件信息"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={() => editForm.submit()}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdate}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Space>
            <Form.Item name="brand" label="品牌" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="model" label="型号" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Space>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select options={categories.map(c => ({ value: c.name, label: c.name }))} />
          </Form.Item>
          <Form.Item name="specifications" label="规格参数">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
