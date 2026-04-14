'use client'

import React, { useState, useEffect, useCallback, use } from 'react'
import {
  Card, Tabs, Tag, Button, Modal, Form, Input, Select, Row, Col,
  InputNumber, Space, message, Spin, Empty, Popconfirm, Divider, DatePicker, Checkbox,
} from 'antd'
import {
  PlusOutlined, LinkOutlined, DeleteOutlined, ArrowLeftOutlined,
  AppstoreOutlined, EditOutlined,
  CalendarOutlined, UserOutlined, TeamOutlined, CodeOutlined, GithubOutlined,
  FileTextOutlined, CloseOutlined, UploadOutlined, VideoCameraOutlined,
  FilePptOutlined, FileOutlined, DownloadOutlined, PlayCircleOutlined,
} from '@ant-design/icons'
import { Upload } from 'antd'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'
import { PHASE_LABELS, PHASE_ORDER, PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS, DOCUMENT_TYPE_LABELS } from '@/lib/constants'
import type { Phase, ProjectStatus, DocumentType } from '@/generated/prisma/enums'

interface Document {
  id: string; phase: Phase; title: string; docType: DocumentType
  docmostUrl: string | null; externalUrl: string | null
  fileUrl: string | null; fileName: string | null; fileSize: number | null
  description: string | null
}

const DOC_TYPE_ICONS: Record<DocumentType, React.ReactNode> = {
  LINK: <LinkOutlined style={{ fontSize: 20, color: '#1677ff' }} />,
  DOCUMENT: <FileTextOutlined style={{ fontSize: 20, color: '#52c41a' }} />,
  PPT: <FilePptOutlined style={{ fontSize: 20, color: '#fa8c16' }} />,
  VIDEO: <VideoCameraOutlined style={{ fontSize: 20, color: '#eb2f96' }} />,
  OTHER: <FileOutlined style={{ fontSize: 20, color: '#8c8c8c' }} />,
}

const DOC_TYPE_TAG_COLORS: Record<DocumentType, string> = {
  LINK: 'blue', DOCUMENT: 'green', PPT: 'orange', VIDEO: 'magenta', OTHER: 'default',
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`
}
interface HardwareItem {
  id: string; quantity: number; notes: string | null; purchaseDate: string | null
  hardware: { id: string; name: string; brand: string; model: string; category: string }
}
interface SoftwareItem {
  id: string; notes: string | null
  software: { id: string; name: string; category?: string; githubUrl?: string | null }
  softwareVersion: { id: string; version: string } | null
}
interface Project {
  id: string; projectNumber: string; name: string; description: string | null
  status: ProjectStatus; clientName: string | null; engineer: string | null
  startDate: string | null; endDate: string | null
  phaseDocuments: Document[]; hardware: HardwareItem[]; software: SoftwareItem[]
}
interface HardwareOption { id: string; name: string; brand: string; model: string; category: string }
interface SoftwareOption { id: string; name: string; versions: { id: string; version: string }[] }
interface CategoryItem { id: string; name: string; color: string }

const DEFAULT_CATEGORY_COLOR = '#1677ff'

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [activePhase, setActivePhase] = useState<Phase>('REQUIREMENT')
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editForm] = Form.useForm()
  const [hwEditModalOpen, setHwEditModalOpen] = useState(false)
  const [hwEditForm] = Form.useForm()
  const [editingPhId, setEditingPhId] = useState<string | null>(null)
  const [docModalOpen, setDocModalOpen] = useState(false)
  const [hwModalOpen, setHwModalOpen] = useState(false)
  const [swModalOpen, setSwModalOpen] = useState(false)
  const [hardwareOptions, setHardwareOptions] = useState<HardwareOption[]>([])
  const [softwareOptions, setSoftwareOptions] = useState<SoftwareOption[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedHwIds, setSelectedHwIds] = useState<string[]>([])
  const [docForm] = Form.useForm()
  const [hwForm] = Form.useForm()
  const [swForm] = Form.useForm()
  const selectedSoftwareId = Form.useWatch('softwareId', swForm)
  const [uploading, setUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<{ fileUrl: string; fileName: string; fileSize: number; docType: string } | null>(null)
  const docAddMode = Form.useWatch('addMode', docForm) || 'link'
  const [categoryColorMap, setCategoryColorMap] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch('/api/hardware-categories').then(r => r.json()).then((cats: CategoryItem[]) => {
      setCategories(cats)
      const map: Record<string, string> = {}
      cats.forEach(c => { map[c.name] = c.color })
      setCategoryColorMap(map)
    })
  }, [])

  const fetchProject = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/projects/${id}`)
    if (res.ok) {
      setProject(await res.json())
    }
    setLoading(false)
  }, [id])

  useEffect(() => { fetchProject() }, [fetchProject])

  const fetchOptions = async () => {
    const [hwRes, swRes] = await Promise.all([
      fetch('/api/hardware?limit=500'),
      fetch('/api/software?limit=100'),
    ])
    if (hwRes.ok) {
      const hw = await hwRes.json()
      setHardwareOptions(hw.data)
    }
    if (swRes.ok) {
      const sw = await swRes.json()
      setSoftwareOptions(sw.data)
    }
  }

  const handleFileUpload = async (file: File) => {
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (res.ok) {
        const data = await res.json()
        setUploadedFile(data)
        docForm.setFieldsValue({ title: docForm.getFieldValue('title') || file.name.replace(/\.[^.]+$/, '') })
        message.success('文件上传成功')
      } else {
        const err = await res.json()
        message.error(err.error || '上传失败')
      }
    } catch {
      message.error('上传失败')
    }
    setUploading(false)
    return false
  }

  const addDocument = async (values: Record<string, string>) => {
    const { addMode, ...rest } = values
    const payload: Record<string, unknown> = { ...rest, phase: activePhase }
    if (uploadedFile) {
      payload.fileUrl = uploadedFile.fileUrl
      payload.fileName = uploadedFile.fileName
      payload.fileSize = uploadedFile.fileSize
      payload.docType = uploadedFile.docType
    } else if (!values.docmostUrl && !values.externalUrl) {
      payload.docType = 'LINK'
    }
    const res = await fetch(`/api/projects/${id}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      message.success('文档添加成功')
      setDocModalOpen(false)
      docForm.resetFields()
      setUploadedFile(null)
      fetchProject()
    } else {
      message.error('添加失败')
    }
  }

  const deleteDocument = async (docId: string) => {
    await fetch(`/api/projects/${id}/documents`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: docId }),
    })
    fetchProject()
  }

  const attachHardware = async (values: { quantity?: number; notes?: string; purchaseDate?: { toISOString: () => string } }) => {
    if (selectedHwIds.length === 0) {
      message.error('请至少选择一个硬件')
      return
    }
    const res = await fetch(`/api/projects/${id}/hardware`, {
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
      fetchProject()
    } else {
      message.error('关联失败')
    }
  }

  const openHwEditModal = (ph: HardwareItem) => {
    setEditingPhId(ph.id)
    // Extract SN from notes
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
    // Build notes from SN + supplier
    const parts: string[] = []
    if (values.sn && String(values.sn).trim()) parts.push('SN: ' + String(values.sn).trim())
    if (values.supplier && String(values.supplier).trim()) parts.push('供应商: ' + String(values.supplier).trim())
    const notes = parts.join(' | ') || null

    const res = await fetch(`/api/projects/${id}/hardware/${editingPhId}`, {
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
      fetchProject()
    } else {
      message.error('更新失败')
    }
  }

  const updateHardwarePurchaseDate = async (phId: string, date: string | null) => {
    const res = await fetch(`/api/projects/${id}/hardware/${phId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ purchaseDate: date }),
    })
    if (res.ok) {
      message.success('采购时间已更新')
      fetchProject()
    }
  }

  const detachHardware = async (phId: string) => {
    await fetch(`/api/projects/${id}/hardware/${phId}`, { method: 'DELETE' })
    fetchProject()
  }

  const attachSoftware = async (values: { softwareId: string; softwareVersionId?: string; notes?: string }) => {
    const res = await fetch(`/api/projects/${id}/software`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (res.ok) {
      message.success('软件关联成功')
      setSwModalOpen(false)
      swForm.resetFields()
      fetchProject()
    } else {
      message.error('关联失败')
    }
  }

  const openEditModal = () => {
    if (!project) return
    editForm.setFieldsValue({
      projectNumber: project.projectNumber,
      name: project.name,
      status: project.status,
      startDate: project.startDate ? dayjs(project.startDate) : null,
      endDate: project.endDate ? dayjs(project.endDate) : null,
    })
    setEditModalOpen(true)
  }

  const handleUpdateProject = async (values: Record<string, unknown>) => {
    const body = {
      projectNumber: values.projectNumber,
      name: values.name,
      status: values.status,
      startDate: values.startDate ? (values.startDate as { toISOString: () => string }).toISOString() : null,
      endDate: values.endDate ? (values.endDate as { toISOString: () => string }).toISOString() : null,
    }
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      message.success('项目信息已更新')
      setEditModalOpen(false)
      fetchProject()
    } else {
      message.error('更新失败')
    }
  }

  const detachSoftware = async (psId: string) => {
    await fetch(`/api/projects/${id}/software/${psId}`, { method: 'DELETE' })
    fetchProject()
  }

  const selectedSoftware = softwareOptions.find((s) => s.id === selectedSoftwareId)

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!project) return <Empty description="项目不存在" />

  const phaseDocs = project.phaseDocuments.filter((d) => d.phase === activePhase)

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/projects')} style={{ marginBottom: 16 }}>
        返回项目列表
      </Button>

      {/* ─── 1. 项目信息 ─── */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22 }}>{project.projectNumber}: {project.name}</h2>
            {project.description && (
              <p style={{ color: '#666', margin: '8px 0 0', maxWidth: 700 }}>{project.description}</p>
            )}
          </div>
          <Space>
            <Button size="small" icon={<EditOutlined />} onClick={openEditModal}>编辑</Button>
            <Tag color={PROJECT_STATUS_COLORS[project.status]} style={{ fontSize: 14, padding: '4px 12px' }}>
              {PROJECT_STATUS_LABELS[project.status]}
            </Tag>
          </Space>
        </div>

        <Row gutter={24}>
          <Col span={6}>
            <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>
              <CalendarOutlined /> 项目时间
            </div>
            <div style={{ fontWeight: 500 }}>
              {project.startDate ? new Date(project.startDate).toLocaleDateString('zh-CN') : '未设定'}
              {' ~ '}
              {project.endDate ? new Date(project.endDate).toLocaleDateString('zh-CN') : '至今'}
            </div>
          </Col>
          <Col span={6}>
            <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>
              <TeamOutlined /> 客户
            </div>
            <div style={{ fontWeight: 500 }}>{project.clientName || '—'}</div>
          </Col>
          <Col span={6}>
            <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>
              <UserOutlined /> 销售负责人
            </div>
            <div style={{ fontWeight: 500 }}>{project.engineer || '—'}</div>
          </Col>
          <Col span={6}>
            <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>
              <FileTextOutlined /> 文档数
            </div>
            <div style={{ fontWeight: 500 }}>{project.phaseDocuments.length} 个文档</div>
          </Col>
        </Row>
      </Card>

      {/* ─── 2. 硬件列表（可视化卡片） ─── */}
      <Card
        title="使用的硬件"
        style={{ marginTop: 16 }}
        extra={
          <Button size="small" icon={<PlusOutlined />} onClick={() => { fetchOptions(); setHwModalOpen(true) }}>
            关联硬件
          </Button>
        }
      >
        {project.hardware.length === 0 ? (
          <Empty description="暂无关联硬件" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <Row gutter={[16, 16]}>
            {project.hardware.map((ph) => {
              const cat = ph.hardware.category
              const color = categoryColorMap[cat] || DEFAULT_CATEGORY_COLOR
              return (
                <Col key={ph.id} xs={12} sm={8} md={6}>
                  <div
                    onClick={() => router.push(`/hardware/${ph.hardware.id}?from=${id}`)}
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
        {project.hardware.some(ph => ph.notes?.includes('SN:')) && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: '#fafafa', borderRadius: 6 }}>
            <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13 }}>SN 码统计（共 {project.hardware.filter(ph => ph.notes?.includes('SN:')).length} 项有SN）</div>
            {project.hardware.filter(ph => ph.notes?.includes('SN:')).map(ph => {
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

      {/* ─── 3. 软件版本 ─── */}
      <Card
        title="软件版本"
        style={{ marginTop: 16 }}
        extra={
          <Button size="small" icon={<PlusOutlined />} onClick={() => { fetchOptions(); setSwModalOpen(true) }}>
            关联软件
          </Button>
        }
      >
        {project.software.length === 0 ? (
          <Empty description="暂无关联软件" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <Row gutter={[16, 16]}>
            {project.software.map((ps) => (
              <Col key={ps.id} xs={12} sm={8} md={6}>
                <div
                  onClick={() => router.push(`/software/${ps.software.id}?from=${id}`)}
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

      {/* ─── 4. 项目文档（按阶段） ─── */}
      <Card style={{ marginTop: 16 }} title="项目文档">
        <Tabs
          activeKey={activePhase}
          onChange={(key) => setActivePhase(key as Phase)}
          items={PHASE_ORDER.map((phase) => {
            const count = project.phaseDocuments.filter((d) => d.phase === phase).length
            return {
              key: phase,
              label: `${PHASE_LABELS[phase]}${count ? ` (${count})` : ''}`,
            }
          })}
        />
        {phaseDocs.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: '#8a8880' }}>暂无文档</div>
        ) : (
          <div>
            {phaseDocs.map((doc) => (
              <div key={doc.id} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #c8c4bc' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
                  <span style={{ fontSize: 18, lineHeight: '24px' }}>{DOC_TYPE_ICONS[doc.docType] || DOC_TYPE_ICONS.LINK}</span>
                  <div>
                    <Space>
                      {doc.title}
                      <Tag color={DOC_TYPE_TAG_COLORS[doc.docType]} style={{ fontSize: 11 }}>
                        {DOCUMENT_TYPE_LABELS[doc.docType]}
                      </Tag>
                      {doc.fileSize && (
                        <span style={{ color: '#999', fontSize: 12 }}>{formatFileSize(doc.fileSize)}</span>
                      )}
                    </Space>
                    {(doc.description || doc.fileName) && (
                      <div style={{ color: '#6a6a66', fontSize: 12, marginTop: 4 }}>{doc.description || doc.fileName}</div>
                    )}
                  </div>
                </div>
                <Space size="small">
                  {doc.fileUrl && <a href={doc.fileUrl} download={doc.fileName || true}><DownloadOutlined /> 下载</a>}
                  {doc.fileUrl && doc.docType === 'VIDEO' && <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"><PlayCircleOutlined /> 播放</a>}
                  {doc.docmostUrl && <a href={doc.docmostUrl} target="_blank" rel="noopener noreferrer"><LinkOutlined /> 打开</a>}
                  {doc.externalUrl && <a href={doc.externalUrl} target="_blank" rel="noopener noreferrer">外部链接</a>}
                  <Popconfirm title="确认删除?" onConfirm={() => deleteDocument(doc.id)}>
                    <Button type="text" danger icon={<DeleteOutlined />} size="small" />
                  </Popconfirm>
                </Space>
              </div>
            ))}
          </div>
        )}
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={() => setDocModalOpen(true)}
          style={{ marginTop: 8 }}
          block
        >
          添加文档
        </Button>
      </Card>

      {/* ─── Modals ─── */}
      <Modal
        title={`添加文档 - ${PHASE_LABELS[activePhase]}`}
        open={docModalOpen}
        onCancel={() => { setDocModalOpen(false); docForm.resetFields(); setUploadedFile(null) }}
        onOk={() => docForm.submit()}
        okText="添加"
        cancelText="取消"
        confirmLoading={uploading}
      >
        <Form form={docForm} layout="vertical" onFinish={addDocument} initialValues={{ addMode: 'link' }}>
          <Form.Item name="addMode" label="添加方式">
            <Select
              options={[
                { value: 'link', label: '链接（Docmost / 外部链接）' },
                { value: 'upload', label: '上传文件（视频、文档、PPT 等）' },
              ]}
              onChange={() => setUploadedFile(null)}
            />
          </Form.Item>
          <Form.Item name="title" label="文档标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder={docAddMode === 'upload' ? '上传文件后自动填充，也可手动修改' : '输入文档标题'} />
          </Form.Item>

          {docAddMode === 'link' && (
            <>
              <Form.Item name="docmostUrl" label="Docmost 链接">
                <Input placeholder="粘贴 Docmost 页面链接" />
              </Form.Item>
              <Form.Item name="externalUrl" label="外部链接">
                <Input placeholder="其他链接（可选）" />
              </Form.Item>
            </>
          )}

          {docAddMode === 'upload' && (
            <Form.Item label="选择文件">
              <Upload.Dragger
                beforeUpload={(file) => { handleFileUpload(file); return false }}
                showUploadList={false}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.ppt,.pptx,.mp4,.avi,.mov,.mkv,.wmv,.zip,.rar,.7z,.png,.jpg,.jpeg,.gif"
              >
                {uploadedFile ? (
                  <div>
                    <p style={{ color: '#52c41a', fontSize: 16, marginBottom: 4 }}>
                      {uploadedFile.docType === 'VIDEO' ? <VideoCameraOutlined /> :
                       uploadedFile.docType === 'PPT' ? <FilePptOutlined /> :
                       uploadedFile.docType === 'DOCUMENT' ? <FileTextOutlined /> :
                       <FileOutlined />}
                      {' '}{uploadedFile.fileName}
                    </p>
                    <p style={{ color: '#999', margin: 0 }}>
                      {formatFileSize(uploadedFile.fileSize)} · 点击重新选择
                    </p>
                  </div>
                ) : (
                  <div>
                    <p style={{ fontSize: 32, color: '#999' }}><UploadOutlined /></p>
                    <p>点击或拖拽文件到此处上传</p>
                    <p style={{ color: '#999', fontSize: 12 }}>
                      支持：视频(MP4/AVI/MOV)、文档(PDF/Word/Excel)、PPT，最大 200MB
                    </p>
                  </div>
                )}
              </Upload.Dragger>
            </Form.Item>
          )}

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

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
                    .filter(hw => !project?.hardware.some(ph => ph.hardware.id === hw.id))
                    .map(hw => (
                      <div key={hw.id} style={{ padding: '6px 0', borderBottom: '1px solid #fafafa' }}>
                        <Checkbox value={hw.id}>
                          <span style={{ fontWeight: 500 }}>{hw.brand}</span>{' '}
                          <span>{hw.model}</span>
                        </Checkbox>
                      </div>
                    ))}
                  {hardwareOptions.filter(hw => hw.category === selectedCategory).filter(hw => !project?.hardware.some(ph => ph.hardware.id === hw.id)).length === 0 && (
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
      {/* ─── 5. 周报记录 ─── */}
      <WeeklyReportsSection projectId={id} />

      {/* ─── 编辑硬件详情 Modal ─── */}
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

      {/* ─── 编辑项目信息 Modal ─── */}
      <Modal
        title="编辑项目信息"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={() => editForm.submit()}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateProject}>
          <Form.Item name="projectNumber" label="项目编号" rules={[{ required: true, message: '请输入项目编号' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="status" label="项目状态">
            <Select
              options={Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
            />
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
    </div>
  )
}

// ─── Weekly Reports Section Component ───
function WeeklyReportsSection({ projectId }: { projectId: string }) {
  const router = useRouter()
  interface ReportItem {
    id: string; reportId: string; currentWork: string; nextWeekPlan: string
    riskLevel: string; riskNotes: string | null
    report: { weekStart: string; weekEnd: string }
  }
  interface PersonalReport {
    id: string; engineerName: string; weekStart: string; weekEnd: string
  }
  const [reports, setReports] = useState<ReportItem[]>([])
  const [personalReports, setPersonalReports] = useState<PersonalReport[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('company')

  useEffect(() => {
    Promise.all([
      fetch(`/api/reports/project?projectId=${projectId}`).then(r => r.ok ? r.json() : { items: [] }),
      fetch(`/api/reports/personal/by-project?projectId=${projectId}`).then(r => r.ok ? r.json() : []),
    ]).then(([companyData, personalData]) => {
      setReports(companyData.items || [])
      setPersonalReports(personalData)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [projectId])

  const RISK_COLORS: Record<string, string> = { NORMAL: '#52c41a', WARNING: '#faad14', CRITICAL: '#f5222d' }
  const RISK_LABELS: Record<string, string> = { NORMAL: '正常', WARNING: '警告', CRITICAL: '严重' }

  function formatWeek(ws: string, we: string) {
    return `${new Date(ws).toLocaleDateString('zh-CN')} ~ ${new Date(we).toLocaleDateString('zh-CN')}`
  }

  function parseWorkItems(text: string): string[] {
    try {
      const arr = JSON.parse(text)
      if (Array.isArray(arr)) return arr.map((i: { content?: string }) => i.content || String(i)).filter(Boolean)
    } catch { /* not JSON */ }
    return text ? [text] : []
  }

  // Group personal reports by week
  const personalByWeek = new Map<string, PersonalReport[]>()
  personalReports.forEach(pr => {
    const key = pr.weekStart
    if (!personalByWeek.has(key)) personalByWeek.set(key, [])
    personalByWeek.get(key)!.push(pr)
  })
  const personalWeeks = [...personalByWeek.entries()].sort((a, b) => b[0].localeCompare(a[0]))

  if (loading) return <Card title="周报记录" style={{ marginTop: 16 }}><Spin /></Card>

  const tabItems = [
    { key: 'company', label: `公司周报 (${reports.length})` },
    { key: 'personal', label: `个人周报 (${personalWeeks.length}周)` },
  ]

  return (
    <Card title="周报记录" style={{ marginTop: 16 }}>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />

      {activeTab === 'company' ? (
        reports.length === 0 ? <Empty description="暂无公司周报" image={Empty.PRESENTED_IMAGE_SIMPLE} /> :
        reports.map(item => (
          <div key={item.id}
            onClick={() => router.push(`/reports?week=${encodeURIComponent(item.report.weekStart)}`)}
            style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0', cursor: 'pointer', transition: 'background 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fafafa' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <Space>
                <span style={{ fontWeight: 500, fontSize: 13 }}>{formatWeek(item.report.weekStart, item.report.weekEnd)}</span>
                <LinkOutlined style={{ color: '#1677ff', fontSize: 11 }} />
              </Space>
              <Tag color={RISK_COLORS[item.riskLevel] || '#52c41a'} style={{ margin: 0 }}>
                {RISK_LABELS[item.riskLevel] || '正常'}
              </Tag>
            </div>
            <div style={{ fontSize: 12 }}>
              <div style={{ color: '#333', marginBottom: 4 }}>
                <strong>本周工作：</strong>
                {parseWorkItems(item.currentWork).map((w, i) => <span key={i} style={{ display: 'block', paddingLeft: 12 }}>- {w}</span>)}
              </div>
              <div style={{ color: '#666' }}>
                <strong>下周计划：</strong>
                {parseWorkItems(item.nextWeekPlan).map((w, i) => <span key={i} style={{ display: 'block', paddingLeft: 12 }}>- {w}</span>)}
              </div>
            </div>
          </div>
        ))
      ) : (
        personalWeeks.length === 0 ? <Empty description="暂无个人周报" image={Empty.PRESENTED_IMAGE_SIMPLE} /> :
        personalWeeks.map(([weekStart, prs]) => (
          <div key={weekStart} style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 8 }}>
              {formatWeek(weekStart, prs[0].weekEnd)}
            </div>
            <Space wrap>
              {prs.map(pr => (
                <Tag key={pr.id} color="blue" style={{ cursor: 'pointer', padding: '4px 10px' }}
                  onClick={() => router.push(`/reports?week=${encodeURIComponent(weekStart)}&tab=personal`)}>
                  {pr.engineerName}
                </Tag>
              ))}
            </Space>
          </div>
        ))
      )}
    </Card>
  )
}
