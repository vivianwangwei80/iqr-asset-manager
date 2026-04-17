'use client'

import React, { useState, useEffect, useCallback, use } from 'react'
import {
  Card, Tabs, Tag, Button, Modal, Form, Input, Select, Row, Col,
  Space, message, Spin, Empty, DatePicker,
} from 'antd'
import {
  ArrowLeftOutlined, EditOutlined,
  CalendarOutlined, UserOutlined, TeamOutlined,
  FileTextOutlined, LinkOutlined,
  HistoryOutlined, SaveOutlined, PlusOutlined,
  DeleteOutlined, CheckCircleOutlined, WarningOutlined,
  ExclamationCircleOutlined, ClockCircleOutlined,
} from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '@/lib/constants'
import type { Phase, ProjectStatus, DocumentType } from '@/generated/prisma/enums'

import ProjectHardwareCard from '@/components/projects/ProjectHardwareCard'
import PhaseDocumentsCard from '@/components/projects/PhaseDocumentsCard'
import ProjectSoftwareCard from '@/components/projects/ProjectSoftwareCard'

interface Document {
  id: string; phase: Phase; title: string; docType: DocumentType
  docmostUrl: string | null; externalUrl: string | null
  fileUrl: string | null; fileName: string | null; fileSize: number | null
  description: string | null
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

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editForm] = Form.useForm()

  const fetchProject = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/projects/${id}`)
    if (res.ok) {
      setProject(await res.json())
    }
    setLoading(false)
  }, [id])

  useEffect(() => { fetchProject() }, [fetchProject])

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

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!project) return <Empty description="项目不存在" />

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

      {/* ─── 2. 硬件列表 ─── */}
      <ProjectHardwareCard
        projectId={id}
        hardware={project.hardware}
        onRefresh={fetchProject}
      />

      {/* ─── 3. 软件版本 ─── */}
      <ProjectSoftwareCard
        projectId={id}
        software={project.software}
        onRefresh={fetchProject}
      />

      {/* ─── 4. 项目文档（按阶段） ─── */}
      <PhaseDocumentsCard
        projectId={id}
        documents={project.phaseDocuments}
        onRefresh={fetchProject}
      />

      {/* ─── 5. 周报记录 ─── */}
      <WeeklyReportsSection projectId={id} />

      {/* ─── 6. 项目回顾 ─── */}
      <ProjectReviewSection projectId={id} />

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

  // 根据weekStart计算ISO周数
  function getWeekNumber(dateStr: string): number {
    const date = new Date(dateStr)
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  }

  function formatDateShort(dateStr: string): string {
    const d = new Date(dateStr)
    return `${d.getMonth() + 1}/${d.getDate()}`
  }

  // Group personal reports by engineer name
  const personalByEngineer = new Map<string, PersonalReport[]>()
  personalReports.forEach(pr => {
    if (!personalByEngineer.has(pr.engineerName)) personalByEngineer.set(pr.engineerName, [])
    personalByEngineer.get(pr.engineerName)!.push(pr)
  })
  // Sort each engineer's reports by weekStart descending
  personalByEngineer.forEach(prs => prs.sort((a, b) => b.weekStart.localeCompare(a.weekStart)))
  const engineerEntries = [...personalByEngineer.entries()].sort((a, b) => a[0].localeCompare(b[0]))

  const uniqueEngineers = engineerEntries.length

  if (loading) return <Card title="周报记录" style={{ marginTop: 16 }}><Spin /></Card>

  const tabItems = [
    { key: 'company', label: `公司周报 (${reports.length})` },
    { key: 'personal', label: `个人周报 (${uniqueEngineers}人)` },
  ]

  return (
    <Card title="周报记录" style={{ marginTop: 16 }}>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />

      {activeTab === 'company' ? (
        reports.length === 0 ? <Empty description="暂无公司周报" image={Empty.PRESENTED_IMAGE_SIMPLE} /> :
        <div>
          {reports.map(item => {
            const weekNum = getWeekNumber(item.report.weekStart)
            const dateRange = `${formatDateShort(item.report.weekStart)}-${formatDateShort(item.report.weekEnd)}`
            return (
              <div key={item.id}
                onClick={() => router.push(`/reports?week=${encodeURIComponent(item.report.weekStart)}&tab=company`)}
                style={{ padding: '8px 12px', borderBottom: '1px solid #f5f5f5', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'background 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#fafafa' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
              >
                <Space>
                  <CalendarOutlined style={{ color: '#1677ff', fontSize: 14 }} />
                  <span style={{ fontWeight: 500, fontSize: 14 }}>第{weekNum}周 公司周报</span>
                  <span style={{ color: '#999', fontSize: 13 }}>（{dateRange}）</span>
                  <LinkOutlined style={{ color: '#bbb', fontSize: 11 }} />
                </Space>
                <Tag color={RISK_COLORS[item.riskLevel] || '#52c41a'} style={{ margin: 0 }}>
                  {RISK_LABELS[item.riskLevel] || '正常'}
                </Tag>
              </div>
            )
          })}
        </div>
      ) : (
        engineerEntries.length === 0 ? <Empty description="暂无个人周报" image={Empty.PRESENTED_IMAGE_SIMPLE} /> :
        <div>
          {engineerEntries.map(([name, prs]) => (
            <div key={name} style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <Tag color="blue" style={{ flexShrink: 0, margin: '2px 0', padding: '2px 10px', fontWeight: 500 }}>
                  <UserOutlined style={{ marginRight: 4 }} />{name}
                </Tag>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px' }}>
                  {prs.map(pr => {
                    const weekNum = getWeekNumber(pr.weekStart)
                    const dateRange = `${formatDateShort(pr.weekStart)}-${formatDateShort(pr.weekEnd)}`
                    return (
                      <span key={pr.id}
                        onClick={() => router.push(`/reports?week=${encodeURIComponent(pr.weekStart)}&tab=personal&engineer=${encodeURIComponent(name)}`)}
                        style={{ cursor: 'pointer', fontSize: 13, color: '#1677ff', whiteSpace: 'nowrap', transition: 'color 0.2s' }}
                        onMouseEnter={e => { (e.target as HTMLElement).style.color = '#4096ff' }}
                        onMouseLeave={e => { (e.target as HTMLElement).style.color = '#1677ff' }}
                      >
                        第{weekNum}周周报（{dateRange}）
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

// ─── Note Input Helper ───
function NoteInput({ onAdd }: { onAdd: (val: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <Space.Compact style={{ width: '100%', marginTop: 4 }}>
      <Input placeholder="添加补充内容..." value={value}
        onChange={e => setValue(e.target.value)}
        onPressEnter={() => { if (value.trim()) { onAdd(value.trim()); setValue('') } }} />
      <Button icon={<PlusOutlined />} onClick={() => { if (value.trim()) { onAdd(value.trim()); setValue('') } }}>添加</Button>
    </Space.Compact>
  )
}

// ─── Project Review Section Component ───
interface ReviewWeekData {
  weekStart: string; weekEnd: string
  currentWork: string[]; nextWeekPlan: string[]
  riskLevel: string; riskNotes: string | null
}
interface ReviewPersonalData {
  engineerName: string; weekStart: string; weekEnd: string
  lastWeekReview: string[]; thisWeekPlan: string[]
  notes: string | null
}
interface ReviewData {
  project: { id: string; projectNumber: string; name: string }
  type: string; companyReview: ReviewWeekData[]; personalReview: ReviewPersonalData[]
  weekCount: number
}
interface SavedReview {
  id: string; reviewType: string; version: number; title: string
  rangeStart: string | null; rangeEnd: string | null
  content: string; generatedAt: string; updatedAt: string
}
interface ReviewContent {
  companyReview: ReviewWeekData[]; personalReview: ReviewPersonalData[]
  customNotes: string[]; weekCount: number
}

const RISK_COLORS_MAP: Record<string, string> = { NORMAL: '#52c41a', WARNING: '#faad14', CRITICAL: '#f5222d' }
const RISK_LABELS_MAP: Record<string, string> = { NORMAL: '正常', WARNING: '警告', CRITICAL: '严重' }
const RISK_ICONS: Record<string, React.ReactNode> = {
  NORMAL: <CheckCircleOutlined />, WARNING: <WarningOutlined />, CRITICAL: <ExclamationCircleOutlined />,
}
const REVIEW_TYPE_LABELS: Record<string, string> = { THIS_WEEK: '本周回顾', DATE_RANGE: '时间段回顾', ALL: '全部回顾' }

function ProjectReviewSection({ projectId }: { projectId: string }) {
  const [activeTab, setActiveTab] = useState('generate')
  const [reviewType, setReviewType] = useState<string>('THIS_WEEK')
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null])
  const [reviewData, setReviewData] = useState<ReviewData | null>(null)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [savedReviews, setSavedReviews] = useState<SavedReview[]>([])
  const [savedLoading, setSavedLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [customNotes, setCustomNotes] = useState<string[]>([])
  const [editingReview, setEditingReview] = useState<SavedReview | null>(null)
  const [editNotes, setEditNotes] = useState<string[]>([])
  const [editSaving, setEditSaving] = useState(false)

  // Load saved reviews
  useEffect(() => {
    fetch(`/api/projects/${projectId}/reviews`)
      .then(r => r.ok ? r.json() : [])
      .then(data => { setSavedReviews(data); setSavedLoading(false) })
      .catch(() => setSavedLoading(false))
  }, [projectId])

  const fetchReviewData = async () => {
    setReviewLoading(true)
    let url = `/api/projects/${projectId}/review-data?type=${reviewType}`
    if (reviewType === 'DATE_RANGE' && dateRange[0] && dateRange[1]) {
      url += `&start=${dateRange[0].toISOString()}&end=${dateRange[1].toISOString()}`
    }
    const res = await fetch(url)
    if (res.ok) {
      const data = await res.json()
      setReviewData(data)
      setCustomNotes([])
    } else {
      message.error('获取回顾数据失败')
    }
    setReviewLoading(false)
  }

  const handleSaveReview = async () => {
    if (!reviewData) return
    setSaving(true)
    const title = reviewType === 'THIS_WEEK'
      ? `本周项目回顾`
      : reviewType === 'DATE_RANGE' && dateRange[0] && dateRange[1]
        ? `项目回顾 ${dateRange[0].format('YYYY/MM/DD')} ~ ${dateRange[1].format('YYYY/MM/DD')}`
        : `项目全部回顾`

    const content: ReviewContent = {
      companyReview: reviewData.companyReview,
      personalReview: reviewData.personalReview,
      customNotes,
      weekCount: reviewData.weekCount,
    }

    const res = await fetch(`/api/projects/${projectId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewType,
        title,
        rangeStart: dateRange[0]?.toISOString() || null,
        rangeEnd: dateRange[1]?.toISOString() || null,
        content,
      }),
    })

    if (res.ok) {
      const saved = await res.json()
      setSavedReviews(prev => [saved, ...prev])
      message.success('回顾已保存')
      setReviewData(null)
      setCustomNotes([])
    } else {
      message.error('保存失败')
    }
    setSaving(false)
  }

  const handleUpdateReview = async () => {
    if (!editingReview) return
    setEditSaving(true)
    const parsed = parseReviewContent(editingReview.content)
    parsed.customNotes = editNotes

    const res = await fetch(`/api/projects/${projectId}/reviews`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewId: editingReview.id, content: parsed }),
    })

    if (res.ok) {
      const updated = await res.json()
      setSavedReviews(prev => prev.map(r => r.id === updated.id ? updated : r))
      setEditingReview(null)
      message.success('已更新')
    } else {
      message.error('更新失败')
    }
    setEditSaving(false)
  }

  const handleDeleteReview = async (reviewId: string) => {
    const res = await fetch(`/api/projects/${projectId}/reviews`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewId }),
    })
    if (res.ok) {
      setSavedReviews(prev => prev.filter(r => r.id !== reviewId))
      message.success('已删除')
    }
  }

  function parseReviewContent(content: string): ReviewContent {
    try { return JSON.parse(content) } catch { return { companyReview: [], personalReview: [], customNotes: [], weekCount: 0 } }
  }

  function formatDateShort(dateStr: string) {
    const d = new Date(dateStr)
    return `${d.getMonth() + 1}/${d.getDate()}`
  }

  function getWeekNum(dateStr: string): number {
    const date = new Date(dateStr)
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  }

  // ── Review Data Preview ──
  const renderReviewContent = (data: ReviewData, notes: string[], isEditable: boolean, onAddNote?: (note: string) => void, onRemoveNote?: (idx: number) => void) => (
    <div>
      {/* Company review */}
      {data.companyReview.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#1677ff' }}>
            <TeamOutlined style={{ marginRight: 6 }} />公司周报记录（{data.weekCount}周）
          </div>
          {data.companyReview.map((week, i) => (
            <div key={i} style={{ padding: '8px 12px', marginBottom: 8, background: '#fafafa', borderRadius: 6, borderLeft: `3px solid ${RISK_COLORS_MAP[week.riskLevel] || '#52c41a'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontWeight: 500, fontSize: 13 }}>第{getWeekNum(week.weekStart)}周（{formatDateShort(week.weekStart)}-{formatDateShort(week.weekEnd)}）</span>
                <Tag color={RISK_COLORS_MAP[week.riskLevel]} style={{ margin: 0 }} icon={RISK_ICONS[week.riskLevel]}>
                  {RISK_LABELS_MAP[week.riskLevel] || '正常'}
                </Tag>
              </div>
              {week.currentWork.length > 0 && (
                <div style={{ fontSize: 12, marginBottom: 2 }}>
                  <span style={{ color: '#1677ff', fontWeight: 500 }}>本周工作：</span>
                  {week.currentWork.map((w, j) => <span key={j} style={{ display: 'block', paddingLeft: 12, color: '#555' }}>• {w}</span>)}
                </div>
              )}
              {week.nextWeekPlan.length > 0 && (
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: '#722ed1', fontWeight: 500 }}>下周计划：</span>
                  {week.nextWeekPlan.map((w, j) => <span key={j} style={{ display: 'block', paddingLeft: 12, color: '#555' }}>• {w}</span>)}
                </div>
              )}
              {week.riskNotes && <div style={{ fontSize: 12, color: '#f5222d', marginTop: 4 }}>⚠ {week.riskNotes}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Personal review */}
      {data.personalReview.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#722ed1' }}>
            <UserOutlined style={{ marginRight: 6 }} />个人周报记录
          </div>
          {(() => {
            const byEngineer = new Map<string, ReviewPersonalData[]>()
            data.personalReview.forEach(pr => {
              if (!byEngineer.has(pr.engineerName)) byEngineer.set(pr.engineerName, [])
              byEngineer.get(pr.engineerName)!.push(pr)
            })
            return [...byEngineer.entries()].map(([name, prs]) => (
              <div key={name} style={{ marginBottom: 8, padding: '8px 12px', background: '#f6f0ff', borderRadius: 6 }}>
                <Tag color="purple" style={{ marginBottom: 6 }}><UserOutlined style={{ marginRight: 4 }} />{name}</Tag>
                {prs.map((pr, i) => (
                  <div key={i} style={{ fontSize: 12, marginBottom: 4, paddingLeft: 8 }}>
                    <span style={{ color: '#999' }}>第{getWeekNum(pr.weekStart)}周：</span>
                    {pr.lastWeekReview.length > 0 && <span style={{ color: '#555' }}>完成 {pr.lastWeekReview.join('；')}</span>}
                  </div>
                ))}
              </div>
            ))
          })()}
        </div>
      )}

      {/* Custom notes */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#fa8c16' }}>
          <EditOutlined style={{ marginRight: 6 }} />补充内容
        </div>
        {notes.map((note, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, padding: '4px 8px', background: '#fff7e6', borderRadius: 4 }}>
            <span style={{ flex: 1, fontSize: 13 }}>• {note}</span>
            {isEditable && (
              <Button type="text" size="small" danger icon={<DeleteOutlined />}
                onClick={() => onRemoveNote?.(i)} />
            )}
          </div>
        ))}
        {isEditable && <NoteInput onAdd={(val) => onAddNote?.(val)} />}
      </div>

      {data.companyReview.length === 0 && data.personalReview.length === 0 && notes.length === 0 && (
        <Empty description="暂无周报数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
    </div>
  )

  const tabItems = [
    { key: 'generate', label: '生成回顾' },
    { key: 'saved', label: `已保存 (${savedReviews.length})` },
  ]

  return (
    <Card title={<><HistoryOutlined style={{ marginRight: 8 }} />项目回顾</>} style={{ marginTop: 16 }}>
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />

      {activeTab === 'generate' ? (
        <div>
          {/* Review type selector */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
            <Select value={reviewType} onChange={v => { setReviewType(v); setReviewData(null) }}
              style={{ width: 160 }}
              options={[
                { value: 'THIS_WEEK', label: '本周回顾' },
                { value: 'DATE_RANGE', label: '自定义时间段' },
                { value: 'ALL', label: '全部回顾' },
              ]} />
            {reviewType === 'DATE_RANGE' && (
              <DatePicker.RangePicker
                value={dateRange as [dayjs.Dayjs | null, dayjs.Dayjs | null]}
                onChange={(dates) => setDateRange(dates ? [dates[0], dates[1]] : [null, null])}
              />
            )}
            <Button type="primary" icon={<HistoryOutlined />} loading={reviewLoading} onClick={fetchReviewData}
              disabled={reviewType === 'DATE_RANGE' && (!dateRange[0] || !dateRange[1])}>
              生成回顾
            </Button>
          </div>

          {/* Review result */}
          {reviewLoading ? (
            <Spin style={{ display: 'block', margin: '40px auto' }} />
          ) : reviewData ? (
            <div>
              <div style={{ padding: 16, border: '1px solid #e8e8e8', borderRadius: 8, marginBottom: 16 }}>
                {renderReviewContent(reviewData, customNotes, true,
                  (note) => setCustomNotes(prev => [...prev, note]),
                  (idx) => setCustomNotes(prev => prev.filter((_, i) => i !== idx))
                )}
              </div>

              {/* Save prompt */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Button onClick={() => { setReviewData(null); setCustomNotes([]) }}>取消</Button>
                <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={handleSaveReview}>
                  保存本次回顾
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        /* Saved reviews list */
        savedLoading ? <Spin style={{ display: 'block', margin: '40px auto' }} /> :
        savedReviews.length === 0 ? <Empty description="暂无已保存的回顾" image={Empty.PRESENTED_IMAGE_SIMPLE} /> :
        <div>
          {savedReviews.map(review => {
            const content = parseReviewContent(review.content)
            const isEditing = editingReview?.id === review.id
            return (
              <Card key={review.id} size="small" style={{ marginBottom: 12, borderLeft: '3px solid #1677ff' }}
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Space>
                      <span style={{ fontWeight: 600 }}>{review.title}</span>
                      <Tag color="blue">V{review.version}</Tag>
                      <Tag>{REVIEW_TYPE_LABELS[review.reviewType] || review.reviewType}</Tag>
                    </Space>
                    <Space size="small">
                      <span style={{ fontSize: 12, color: '#999' }}>
                        <ClockCircleOutlined style={{ marginRight: 4 }} />
                        {new Date(review.generatedAt).toLocaleString('zh-CN')}
                      </span>
                      {!isEditing && (
                        <>
                          <Button type="text" size="small" icon={<EditOutlined />}
                            onClick={() => { setEditingReview(review); setEditNotes(content.customNotes || []) }}>
                            编辑
                          </Button>
                          <Button type="text" size="small" danger icon={<DeleteOutlined />}
                            onClick={() => Modal.confirm({ title: '确认删除', content: '删除后不可恢复', onOk: () => handleDeleteReview(review.id) })}>
                            删除
                          </Button>
                        </>
                      )}
                    </Space>
                  </div>
                }
              >
                {isEditing ? (
                  <div>
                    {renderReviewContent(
                      { project: { id: '', projectNumber: '', name: '' }, type: review.reviewType, companyReview: content.companyReview || [], personalReview: content.personalReview || [], weekCount: content.weekCount || 0 },
                      editNotes, true,
                      (note) => setEditNotes(prev => [...prev, note]),
                      (idx) => setEditNotes(prev => prev.filter((_, i) => i !== idx))
                    )}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                      <Button onClick={() => setEditingReview(null)}>取消</Button>
                      <Button type="primary" icon={<SaveOutlined />} loading={editSaving} onClick={handleUpdateReview}>
                        保存修改
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    {/* Collapsed summary */}
                    <div style={{ fontSize: 13, color: '#555' }}>
                      {content.companyReview?.length > 0 && <span>公司周报 {content.weekCount || content.companyReview.length} 周 · </span>}
                      {content.personalReview?.length > 0 && <span>个人周报 {new Set(content.personalReview.map((p: ReviewPersonalData) => p.engineerName)).size} 人 · </span>}
                      {content.customNotes?.length > 0 && <span>补充内容 {content.customNotes.length} 条</span>}
                    </div>
                    {content.customNotes?.length > 0 && (
                      <div style={{ marginTop: 8 }}>
                        {content.customNotes.map((note: string, i: number) => (
                          <div key={i} style={{ fontSize: 12, color: '#fa8c16', padding: '2px 0' }}>• {note}</div>
                        ))}
                      </div>
                    )}
                    {review.updatedAt !== review.generatedAt && (
                      <div style={{ fontSize: 11, color: '#bbb', marginTop: 6 }}>
                        最后更新：{new Date(review.updatedAt).toLocaleString('zh-CN')}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </Card>
  )
}
