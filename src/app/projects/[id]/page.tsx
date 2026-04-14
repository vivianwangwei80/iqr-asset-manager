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
