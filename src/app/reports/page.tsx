'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Card, Button, Tag, Empty, Spin, Space, Input, Timeline,
  message, Alert, Statistic, Row, Col, Segmented, Modal,
} from 'antd'
import {
  FileTextOutlined, ThunderboltOutlined, WarningOutlined,
  CheckCircleOutlined, SearchOutlined,
  ProjectOutlined, UserOutlined,
  ExclamationCircleOutlined, HistoryOutlined,
  CalendarOutlined, TeamOutlined, RiseOutlined,
  PlusOutlined, DeleteOutlined, EditOutlined,
  FireOutlined, ClockCircleOutlined,
  LeftOutlined, RightOutlined, ArrowLeftOutlined,
  SaveOutlined, SyncOutlined,
} from '@ant-design/icons'

// ─── Types ───
interface ReportProject {
  id: string; projectNumber: string; name: string; engineer: string | null; clientName: string | null
}
interface WorkItem {
  content: string; source: 'system' | 'manual'
}
interface ReportItem {
  id: string; projectId: string | null; projectName: string | null
  currentWork: string; nextWeekPlan: string
  riskLevel: 'NORMAL' | 'WARNING' | 'CRITICAL'
  riskNotes: string | null; statsJson: string | null
  project: ReportProject | null
}
interface WeeklyReport {
  id: string; weekStart: string; weekEnd: string; notes: string | null
  generatedAt: string; items: ReportItem[]
}
interface ProjectHistoryItem extends ReportItem {
  report: { id: string; weekStart: string; weekEnd: string; generatedAt: string }
}
interface ReviewItem {
  content: string; source: 'system' | 'manual'; completed: boolean; projectInfo?: string
}
interface PlanItem {
  content: string; source: 'system' | 'manual'; priority: string; reason?: string; projectInfo?: string
}
interface PersonalReport {
  id: string; weekStart: string; weekEnd: string; engineerName: string
  lastWeekReview: string; thisWeekPlan: string; notes: string | null
}

const RISK_CONFIG = {
  CRITICAL: { color: '#f5222d', bg: '#fff1f0', border: '#ffa39e', label: '严重', icon: <ExclamationCircleOutlined /> },
  WARNING: { color: '#fa8c16', bg: '#fff7e6', border: '#ffd591', label: '警告', icon: <WarningOutlined /> },
  NORMAL: { color: '#52c41a', bg: '#f6ffed', border: '#b7eb8f', label: '正常', icon: <CheckCircleOutlined /> },
}
const PRIORITY_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  critical: { color: '#f5222d', bg: '#fff1f0', label: '最高' },
  high: { color: '#fa8c16', bg: '#fff7e6', label: '高' },
  normal: { color: '#1677ff', bg: '#f0f5ff', label: '普通' },
}
// ─── Helper: get Monday of a date's week ───
function getMonday(d: Date): Date {
  const date = new Date(d)
  const day = date.getDay()
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1))
  date.setHours(0, 0, 0, 0)
  return date
}

// ─── Helper: generate weeks for a quarter (13 weeks) centered on current week ───
function generateWeeks(centerDate: Date): { monday: Date; sunday: Date; weekNum: number }[] {
  // Start from 6 weeks before center, show 13 weeks total
  const centerMonday = getMonday(centerDate)
  const startMonday = new Date(centerMonday)
  startMonday.setDate(startMonday.getDate() - 6 * 7)

  const weeks: { monday: Date; sunday: Date; weekNum: number }[] = []
  for (let i = 0; i < 13; i++) {
    const mon = new Date(startMonday)
    mon.setDate(startMonday.getDate() + i * 7)
    const sun = new Date(mon)
    sun.setDate(mon.getDate() + 6)
    // ISO week number
    const temp = new Date(mon)
    temp.setDate(temp.getDate() + 3)
    const yearStart = new Date(temp.getFullYear(), 0, 1)
    const weekNum = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
    weeks.push({ monday: mon, sunday: sun, weekNum })
  }
  return weeks
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function formatDate(d: Date): string {
  return `${d.getMonth() + 1}/${d.getDate()}`
}

// ═══════════════════════════════════════
// ─── Week Calendar (Card Grid) ───
// ═══════════════════════════════════════
const WEEK_COLORS = ['#1677ff', '#52c41a', '#722ed1', '#fa8c16', '#eb2f96', '#13c2c2', '#2f54eb', '#faad14', '#f5222d', '#a0d911', '#1890ff', '#9254de', '#ff7a45']

function WeekCalendar({ reportWeeks, onSelectWeek }: {
  reportWeeks: Set<string>
  onSelectWeek: (monday: Date) => void
}) {
  const [centerDate, setCenterDate] = useState(new Date())
  const weeks = generateWeeks(centerDate)
  const todayMonday = getMonday(new Date())

  const shiftWeeks = (direction: number) => {
    const newCenter = new Date(centerDate)
    newCenter.setDate(newCenter.getDate() + direction * 7 * 13)
    setCenterDate(newCenter)
  }

  return (
    <div>
      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Button icon={<LeftOutlined />} onClick={() => shiftWeeks(-1)}>更早</Button>
        <Button type="link" onClick={() => setCenterDate(new Date())} style={{ fontWeight: 600, fontSize: 15 }}>
          回到本周
        </Button>
        <Button onClick={() => shiftWeeks(1)}>更晚 <RightOutlined /></Button>
      </div>

      {/* Week card grid */}
      <Row gutter={[16, 16]}>
        {weeks.map((week, idx) => {
          const isCurrentWeek = isSameDay(week.monday, todayMonday)
          const weekKey = week.monday.toISOString()
          const hasReport = reportWeeks.has(weekKey)
          const isPast = week.sunday < new Date() && !isCurrentWeek
          const color = WEEK_COLORS[idx % WEEK_COLORS.length]

          return (
            <Col key={weekKey} xs={12} sm={8} md={6} lg={4}>
              <div
                onClick={() => onSelectWeek(week.monday)}
                style={{
                  borderRadius: 12, cursor: 'pointer', overflow: 'hidden',
                  background: '#fff', transition: 'all 0.25s',
                  boxShadow: isCurrentWeek ? `0 4px 16px ${color}40` : '0 2px 8px rgba(0,0,0,0.06)',
                  border: isCurrentWeek ? `2px solid ${color}` : '2px solid transparent',
                  opacity: isPast && !hasReport ? 0.55 : 1,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 6px 20px rgba(0,0,0,0.12)` }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = isCurrentWeek ? `0 4px 16px ${color}40` : '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                {/* Top color bar */}
                <div style={{ height: 4, background: isCurrentWeek ? color : hasReport ? '#52c41a' : '#e8e8e8' }} />

                <div style={{ padding: '16px 12px', textAlign: 'center' }}>
                  {/* Week number */}
                  <div style={{
                    fontSize: 22, fontWeight: 700,
                    color: isCurrentWeek ? color : '#333',
                    lineHeight: 1.2,
                  }}>
                    第{week.weekNum}周
                  </div>

                  {/* Date range */}
                  <div style={{
                    fontSize: 13, color: '#888', marginTop: 6,
                  }}>
                    {formatDate(week.monday)} ~ {formatDate(week.sunday)}
                  </div>

                  {/* Status tag */}
                  <div style={{ marginTop: 10 }}>
                    {isCurrentWeek ? (
                      <Tag color="blue" style={{ margin: 0 }}>本周</Tag>
                    ) : hasReport ? (
                      <Tag color="green" style={{ margin: 0 }}>已生成</Tag>
                    ) : (
                      <Tag style={{ margin: 0, color: '#ccc', borderColor: '#e8e8e8' }}>未生成</Tag>
                    )}
                  </div>
                </div>
              </div>
            </Col>
          )
        })}
      </Row>
    </div>
  )
}

// ─── Helper: parse work items (supports both JSON array and legacy plain text) ───
function parseWorkItems(raw: string): WorkItem[] {
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed
  } catch { /* not JSON, treat as plain text */ }
  // Legacy plain text: split by newline, treat all as system
  return raw.split('\n').filter((l) => l.trim()).map((content) => ({ content, source: 'system' as const }))
}

// ═══════════════════════════════════════
// ─── Editable Company Report Item Card ───
// ═══════════════════════════════════════
function CompanyReportItemCard({ item, onUpdate }: { item: ReportItem; onUpdate: () => void }) {
  const risk = RISK_CONFIG[item.riskLevel]
  const stats = item.statsJson ? JSON.parse(item.statsJson) : null

  const [localCurrent, setLocalCurrent] = useState<WorkItem[]>(parseWorkItems(item.currentWork))
  const [localPlan, setLocalPlan] = useState<WorkItem[]>(parseWorkItems(item.nextWeekPlan))
  const [newCurrent, setNewCurrent] = useState('')
  const [newPlan, setNewPlan] = useState('')
  const [editIdx, setEditIdx] = useState<{ field: string; idx: number } | null>(null)
  const [editValue, setEditValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  // Sync local state when item prop changes
  useEffect(() => {
    setLocalCurrent(parseWorkItems(item.currentWork))
    setLocalPlan(parseWorkItems(item.nextWeekPlan))
    setDirty(false)
  }, [item.currentWork, item.nextWeekPlan])

  const projectTitle = item.project
    ? `${item.project.projectNumber}: ${item.project.name}`
    : (item.projectName || '未命名项目')

  // ─── Save all changes ───
  const handleSave = async () => {
    setSaving(true)
    await fetch('/api/reports', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: item.id, currentWork: localCurrent, nextWeekPlan: localPlan }),
    })
    setSaving(false); setDirty(false)
    message.success(`${projectTitle} 已保存`)
    onUpdate()
  }

  // ─── Local editing (no auto-save) ───
  const addItem = (field: string) => {
    const val = field === 'currentWork' ? newCurrent : newPlan
    if (!val.trim()) return
    if (field === 'currentWork') {
      setLocalCurrent([...localCurrent, { content: val.trim(), source: 'manual' }])
      setNewCurrent('')
    } else {
      setLocalPlan([...localPlan, { content: val.trim(), source: 'manual' }])
      setNewPlan('')
    }
    setDirty(true)
  }

  const removeItem = (field: string, idx: number) => {
    if (field === 'currentWork') setLocalCurrent(localCurrent.filter((_, i) => i !== idx))
    else setLocalPlan(localPlan.filter((_, i) => i !== idx))
    setDirty(true)
  }

  const startEdit = (field: string, idx: number, content: string) => {
    setEditIdx({ field, idx }); setEditValue(content)
  }

  const confirmEdit = () => {
    if (!editIdx || !editValue.trim()) { setEditIdx(null); return }
    if (editIdx.field === 'currentWork') {
      const items = [...localCurrent]; items[editIdx.idx] = { ...items[editIdx.idx], content: editValue.trim() }
      setLocalCurrent(items)
    } else {
      const items = [...localPlan]; items[editIdx.idx] = { ...items[editIdx.idx], content: editValue.trim() }
      setLocalPlan(items)
    }
    setEditIdx(null); setDirty(true)
  }

  const renderItemList = (field: string, items: WorkItem[], placeholder: string, newVal: string, setNewVal: (v: string) => void) => (
    <div>
      {items.map((wi, idx) => {
        const isEditing = editIdx?.field === field && editIdx?.idx === idx
        return (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, padding: '3px 0' }}>
            {isEditing ? (
              <>
                <Input size="small" value={editValue} onChange={(e) => setEditValue(e.target.value)}
                  onPressEnter={confirmEdit} onBlur={confirmEdit} autoFocus style={{ flex: 1, fontSize: 12 }} />
                <Button size="small" type="link" onClick={confirmEdit}>确定</Button>
              </>
            ) : (
              <>
                <span style={{ flex: 1, fontSize: 13 }}>{wi.content}</span>
                <Tag color={wi.source === 'system' ? 'blue' : 'green'} style={{ fontSize: 10, margin: 0 }}>
                  {wi.source === 'system' ? '系统' : '手动'}
                </Tag>
                <Button type="text" size="small" icon={<EditOutlined />}
                  onClick={() => startEdit(field, idx, wi.content)} style={{ opacity: 0.4 }} />
                <Button type="text" size="small" icon={<DeleteOutlined />} danger
                  onClick={() => removeItem(field, idx)} style={{ opacity: 0.4 }} />
              </>
            )}
          </div>
        )
      })}
      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
        <Input size="small" placeholder={placeholder} value={newVal}
          onChange={(e) => setNewVal(e.target.value)}
          onPressEnter={() => addItem(field)} style={{ fontSize: 12 }} />
        <Button size="small" type="dashed" icon={<PlusOutlined />} onClick={() => addItem(field)}>添加</Button>
      </div>
    </div>
  )

  return (
    <Card size="small" style={{ marginBottom: 12, borderLeft: `4px solid ${risk.color}` }}
      title={
        <Space>
          <ProjectOutlined />
          <span style={{ fontWeight: 600 }}>{projectTitle}</span>
          <Tag color={risk.color} icon={risk.icon}>{risk.label}</Tag>
          {item.project?.engineer && <Tag icon={<UserOutlined />} color="blue">{item.project.engineer}</Tag>}
          {saving && <Spin size="small" />}
          {dirty && <Tag color="orange" style={{ fontSize: 10, margin: 0 }}>未保存</Tag>}
        </Space>
      }>
      {stats && stats.total > 0 && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}><Statistic title="总任务" value={stats.total} valueStyle={{ fontSize: 20 }} /></Col>
          <Col span={6}><Statistic title="已完成" value={stats.completed} valueStyle={{ fontSize: 20, color: '#52c41a' }} /></Col>
          <Col span={6}><Statistic title="进行中" value={stats.inProgress} valueStyle={{ fontSize: 20, color: '#1677ff' }} /></Col>
          <Col span={6}><Statistic title="逾期" value={stats.overdue} valueStyle={{ fontSize: 20, color: stats.overdue > 0 ? '#f5222d' : '#52c41a' }} /></Col>
        </Row>
      )}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#1677ff', marginBottom: 6 }}><RiseOutlined /> 本周工作</div>
        <div style={{ padding: '6px 12px', background: '#f9f9f9', borderRadius: 6 }}>
          {renderItemList('currentWork', localCurrent, '补充本周工作内容...', newCurrent, setNewCurrent)}
        </div>
      </div>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#722ed1', marginBottom: 6 }}><CalendarOutlined /> 下周重点</div>
        <div style={{ padding: '6px 12px', background: '#f5f0ff', borderRadius: 6 }}>
          {renderItemList('nextWeekPlan', localPlan, '补充下周工作计划...', newPlan, setNewPlan)}
        </div>
      </div>
      {item.riskNotes && (
        <Alert type={item.riskLevel === 'CRITICAL' ? 'error' : 'warning'} showIcon
          message={item.riskLevel === 'CRITICAL' ? '严重预警' : '风险提示'}
          description={<div style={{ whiteSpace: 'pre-wrap', fontSize: 13 }}>{item.riskNotes}</div>} />
      )}
      {stats?.engineerWorkload && Object.keys(stats.engineerWorkload).length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}><TeamOutlined /> 工程师工作量</div>
          <Space wrap>
            {Object.entries(stats.engineerWorkload).map(([eng, count]) => (
              <Tag key={eng} color={(count as number) >= 4 ? 'red' : (count as number) >= 3 ? 'orange' : 'blue'}>{eng}: {count as number}个任务</Tag>
            ))}
          </Space>
        </div>
      )}
      {/* Save button */}
      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={handleSave}>
          保存
        </Button>
      </div>
    </Card>
  )
}

// ═══════════════════════════════════════
// ─── Personal Report Table Row ───
// ═══════════════════════════════════════
function PersonalReportRow({ report, onUpdate, isCurrentWeek }: { report: PersonalReport; onUpdate: () => void; isCurrentWeek: boolean }) {
  const [localReview, setLocalReview] = useState<ReviewItem[]>(JSON.parse(report.lastWeekReview || '[]'))
  const [localPlan, setLocalPlan] = useState<PlanItem[]>(JSON.parse(report.thisWeekPlan || '[]'))
  const [newReview, setNewReview] = useState('')
  const [newPlan, setNewPlan] = useState('')
  const [notes, setNotes] = useState(report.notes || '')
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [regenModalOpen, setRegenModalOpen] = useState(false)
  const [dirty, setDirty] = useState(false)

  // Sync local state when report prop changes (e.g. after regenerate)
  useEffect(() => {
    setLocalReview(JSON.parse(report.lastWeekReview || '[]'))
    setLocalPlan(JSON.parse(report.thisWeekPlan || '[]'))
    setNotes(report.notes || '')
    setDirty(false)
  }, [report.lastWeekReview, report.thisWeekPlan, report.notes])

  // ─── Local editing (no auto-save) ───
  const addReviewItem = () => {
    if (!newReview.trim()) return
    setLocalReview([...localReview, { content: newReview.trim(), source: 'manual', completed: true }])
    setNewReview(''); setDirty(true)
  }
  const addPlanItem = () => {
    if (!newPlan.trim()) return
    setLocalPlan([...localPlan, { content: newPlan.trim(), source: 'manual', priority: 'normal' }])
    setNewPlan(''); setDirty(true)
  }
  const removeReviewItem = (index: number) => {
    setLocalReview(localReview.filter((_, i) => i !== index)); setDirty(true)
  }
  const removePlanItem = (index: number) => {
    setLocalPlan(localPlan.filter((_, i) => i !== index)); setDirty(true)
  }

  // ─── Save all ───
  const handleSave = async () => {
    setSaving(true)
    await fetch('/api/reports/personal', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: report.id,
        lastWeekReview: localReview,
        thisWeekPlan: localPlan,
        notes,
      }),
    })
    setSaving(false); setDirty(false)
    message.success(`${report.engineerName} 的周报已保存`)
    onUpdate()
  }

  // ─── Per-person auto-generate ───
  const handleGenerate = async (mode: string) => {
    setGenerating(true); setRegenModalOpen(false)
    const res = await fetch(`/api/reports/personal/generate?engineer=${encodeURIComponent(report.engineerName)}&mode=${mode}`, { method: 'POST' })
    if (res.ok) {
      message.success(mode === 'merge' ? `${report.engineerName} 的系统数据已更新（保留手动内容）` : `${report.engineerName} 的周报已重新生成`)
      onUpdate()
    } else { message.error('生成失败') }
    setGenerating(false)
  }
  const handleClickGenerate = () => {
    // If there's any content (system or manual), ask confirmation
    if (localReview.length > 0 || localPlan.length > 0) {
      setRegenModalOpen(true)
    } else {
      handleGenerate('overwrite')
    }
  }

  return (
    <div style={{ marginBottom: 2 }}>
      <div style={{
        background: '#1677ff', color: '#fff', padding: '10px 16px',
        fontWeight: 700, fontSize: 15, borderRadius: '8px 8px 0 0',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Space>
          <UserOutlined /> {report.engineerName}
          {saving && <Spin size="small" />}
          {dirty && <Tag color="orange" style={{ fontSize: 10, margin: 0 }}>未保存</Tag>}
        </Space>
        {isCurrentWeek && (
          <Button size="small" icon={<SyncOutlined />} loading={generating} onClick={handleClickGenerate}
            style={{ color: '#1677ff', borderColor: '#fff', background: 'rgba(255,255,255,0.9)' }}>
            自动生成
          </Button>
        )}
      </div>
      <div style={{ border: '1px solid #e8e8e8', borderTop: 'none', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
        {/* Last Week Review */}
        <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ width: 130, flexShrink: 0, background: '#fafafa', padding: '12px 16px', fontWeight: 600, fontSize: 13, borderRight: '1px solid #f0f0f0', display: 'flex', alignItems: 'flex-start' }}>
            <HistoryOutlined style={{ marginRight: 6 }} /> 上周回顾
          </div>
          <div style={{ flex: 1, padding: '8px 16px' }}>
            {localReview.length === 0 && <span style={{ color: '#bbb', fontSize: 13 }}>暂无记录</span>}
            {localReview.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, padding: '4px 0' }}>
                {item.completed ? <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 14 }} /> : <ClockCircleOutlined style={{ color: '#fa8c16', fontSize: 14 }} />}
                <span style={{ flex: 1, fontSize: 13 }}>{item.content}</span>
                {item.projectInfo && <Tag color="default" style={{ fontSize: 11, margin: 0 }}>{item.projectInfo}</Tag>}
                <Tag color={item.source === 'system' ? 'blue' : 'green'} style={{ fontSize: 10, margin: 0 }}>{item.source === 'system' ? '系统识别' : '手动添加'}</Tag>
                <Button type="text" size="small" icon={<DeleteOutlined />} danger onClick={() => removeReviewItem(idx)} style={{ opacity: 0.5 }} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <Input size="small" placeholder="补充上周完成的工作..." value={newReview} onChange={(e) => setNewReview(e.target.value)} onPressEnter={addReviewItem} style={{ fontSize: 12 }} />
              <Button size="small" type="dashed" icon={<PlusOutlined />} onClick={addReviewItem}>添加</Button>
            </div>
          </div>
        </div>
        {/* This Week Plan */}
        <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ width: 130, flexShrink: 0, background: '#fafafa', padding: '12px 16px', fontWeight: 600, fontSize: 13, borderRight: '1px solid #f0f0f0', display: 'flex', alignItems: 'flex-start' }}>
            <CalendarOutlined style={{ marginRight: 6 }} /> 本周计划
          </div>
          <div style={{ flex: 1, padding: '8px 16px' }}>
            {localPlan.length === 0 && <span style={{ color: '#bbb', fontSize: 13 }}>暂无计划</span>}
            {localPlan.map((item, idx) => {
              const ps = PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.normal
              return (
                <div key={idx} style={{
                  display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, padding: '4px 8px',
                  background: item.priority !== 'normal' ? ps.bg : 'transparent',
                  borderRadius: 4, borderLeft: item.priority !== 'normal' ? `3px solid ${ps.color}` : 'none',
                }}>
                  {item.priority === 'critical' && <FireOutlined style={{ color: ps.color, fontSize: 14 }} />}
                  {item.priority === 'high' && <WarningOutlined style={{ color: ps.color, fontSize: 14 }} />}
                  <span style={{ flex: 1, fontSize: 13, fontWeight: item.priority === 'critical' ? 600 : 400 }}>{item.content}</span>
                  {item.projectInfo && <Tag color="default" style={{ fontSize: 11, margin: 0 }}>{item.projectInfo}</Tag>}
                  {item.reason && <Tag color={ps.color} style={{ fontSize: 10, margin: 0 }}>{item.reason}</Tag>}
                  <Tag color={item.source === 'system' ? 'blue' : 'green'} style={{ fontSize: 10, margin: 0 }}>{item.source === 'system' ? '系统' : '手动'}</Tag>
                  <Button type="text" size="small" icon={<DeleteOutlined />} danger onClick={() => removePlanItem(idx)} style={{ opacity: 0.5 }} />
                </div>
              )
            })}
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <Input size="small" placeholder="补充本周工作计划..." value={newPlan} onChange={(e) => setNewPlan(e.target.value)} onPressEnter={addPlanItem} style={{ fontSize: 12 }} />
              <Button size="small" type="dashed" icon={<PlusOutlined />} onClick={addPlanItem}>添加</Button>
            </div>
          </div>
        </div>
        {/* Notes */}
        <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ width: 130, flexShrink: 0, background: '#fafafa', padding: '12px 16px', fontWeight: 600, fontSize: 13, borderRight: '1px solid #f0f0f0', display: 'flex', alignItems: 'flex-start' }}>
            <EditOutlined style={{ marginRight: 6 }} /> 备注
          </div>
          <div style={{ flex: 1, padding: '8px 16px' }}>
            <Input.TextArea size="small" rows={2} placeholder="其他需要说明的事项..." value={notes}
              onChange={(e) => { setNotes(e.target.value); setDirty(true) }} style={{ fontSize: 12 }} />
          </div>
        </div>
        {/* Save button bar */}
        <div style={{ padding: '10px 16px', background: '#fafafa', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={handleSave}>
            保存
          </Button>
        </div>
      </div>

      {/* Regenerate confirmation modal */}
      <Modal title={`重新生成 ${report.engineerName} 的周报`} open={regenModalOpen}
        onCancel={() => setRegenModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setRegenModalOpen(false)}>取消</Button>,
          <Button key="overwrite" danger onClick={() => handleGenerate('overwrite')}>全部覆盖</Button>,
          <Button key="merge" type="primary" onClick={() => handleGenerate('merge')}>保留手动内容</Button>,
        ]}>
        <div style={{ fontSize: 14, lineHeight: 2 }}>
          <p>当前已有周报内容。请选择重新生成的方式：</p>
          <div style={{ background: '#f6ffed', padding: '12px 16px', borderRadius: 8, marginBottom: 8, border: '1px solid #b7eb8f' }}>
            <strong style={{ color: '#52c41a' }}>保留手动内容</strong>
            <div style={{ fontSize: 13, color: '#666' }}>重新生成系统数据，保留手动添加的内容</div>
          </div>
          <div style={{ background: '#fff1f0', padding: '12px 16px', borderRadius: 8, border: '1px solid #ffa39e' }}>
            <strong style={{ color: '#f5222d' }}>全部覆盖</strong>
            <div style={{ fontSize: 13, color: '#666' }}>删除所有现有内容，完全重新生成</div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

// ═══════════════════════════════════════
// ─── Main Page ───
// ═══════════════════════════════════════
export default function ReportsPage() {
  const searchParams = useSearchParams()
  const urlWeek = searchParams.get('week')
  const urlTab = searchParams.get('tab')
  const urlEngineer = searchParams.get('engineer')

  // Selected week: null = calendar view, Date = report view for that week
  const [selectedWeek, setSelectedWeek] = useState<Date | null>(null)
  const [reportType, setReportType] = useState<string>('company')

  // Track target engineer for auto-scroll
  const targetEngineerRef = useRef<string | null>(null)
  const engineerScrolledRef = useRef(false)

  // Sync state from URL params (runs on every navigation)
  useEffect(() => {
    if (urlWeek) {
      const d = new Date(urlWeek)
      if (!isNaN(d.getTime())) setSelectedWeek(getMonday(d))
    }
    if (urlTab === 'personal' || urlTab === 'company' || urlTab === 'history') {
      setReportType(urlTab)
    }
    if (urlEngineer) {
      targetEngineerRef.current = urlEngineer
      engineerScrolledRef.current = false
    }
  }, [urlWeek, urlTab, urlEngineer])

  // Company reports (all)
  const [allReports, setAllReports] = useState<WeeklyReport[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  // Personal reports for selected week
  const [personalReports, setPersonalReports] = useState<PersonalReport[]>([])
  const [personalLoading, setPersonalLoading] = useState(false)

  // Add manual project
  const [addProjectOpen, setAddProjectOpen] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [addingProject, setAddingProject] = useState(false)

  // Regenerate confirmation
  const [regenModalOpen, setRegenModalOpen] = useState(false)

  // Project history
  const [projectNumber, setProjectNumber] = useState('')
  const [historyProject, setHistoryProject] = useState<ReportProject | null>(null)
  const [historyItems, setHistoryItems] = useState<ProjectHistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)

  // Fetch all company reports (for calendar indicators)
  const fetchAllReports = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/reports')
    if (res.ok) setAllReports(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { fetchAllReports() }, [fetchAllReports])

  // Weeks that have company reports
  const reportWeeks = new Set(allReports.map((r) => new Date(r.weekStart).toISOString()))

  // Current week's company report
  const selectedWeekReport = selectedWeek
    ? allReports.find((r) => {
        const rStart = new Date(r.weekStart)
        return rStart.getFullYear() === selectedWeek.getFullYear() &&
          rStart.getMonth() === selectedWeek.getMonth() &&
          rStart.getDate() === selectedWeek.getDate()
      })
    : null

  // Fetch personal reports for selected week
  const fetchPersonalReports = useCallback(async (weekStart: Date) => {
    setPersonalLoading(true)
    const res = await fetch(`/api/reports/personal?weekStart=${weekStart.toISOString()}`)
    if (res.ok) setPersonalReports(await res.json())
    else setPersonalReports([])
    setPersonalLoading(false)
  }, [])

  // When selected week changes, fetch personal reports
  useEffect(() => {
    if (selectedWeek) fetchPersonalReports(selectedWeek)
  }, [selectedWeek, fetchPersonalReports])

  // Handlers
  const handleSelectWeek = (monday: Date) => {
    setSelectedWeek(monday)
    setReportType('company') // default to company
  }

  const handleBack = () => {
    setSelectedWeek(null)
    setReportType('company')
  }

  const handleGenerateCompany = async (mode: string = 'overwrite') => {
    setGenerating(true)
    setRegenModalOpen(false)
    const res = await fetch(`/api/reports/generate?mode=${mode}`, { method: 'POST' })
    if (res.ok) { message.success(mode === 'merge' ? '已重新生成（保留手动内容）' : '公司周报已生成'); fetchAllReports() }
    else message.error('生成失败')
    setGenerating(false)
  }

  const handleClickGenerate = () => {
    if (selectedWeekReport) {
      // Report already exists, ask overwrite vs merge
      setRegenModalOpen(true)
    } else {
      handleGenerateCompany('overwrite')
    }
  }

  const handleAddProject = async () => {
    if (!newProjectName.trim() || !selectedWeekReport) return
    setAddingProject(true)
    const res = await fetch('/api/reports', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reportId: selectedWeekReport.id,
        projectName: newProjectName.trim(),
        currentWork: '[]',
        nextWeekPlan: '[]',
      }),
    })
    if (res.ok) {
      message.success('项目已添加')
      setNewProjectName('')
      setAddProjectOpen(false)
      fetchAllReports()
    } else {
      message.error('添加失败')
    }
    setAddingProject(false)
  }

  const handleGeneratePersonal = async () => {
    setGenerating(true)
    const res = await fetch('/api/reports/personal/generate', { method: 'POST' })
    if (res.ok) {
      const data = await res.json()
      message.success(`已生成 ${data.engineers.length} 位工程师的个人周报`)
      if (selectedWeek) fetchPersonalReports(selectedWeek)
    } else {
      const err = await res.json().catch(() => ({}))
      message.error(err.error || '生成失败')
    }
    setGenerating(false)
  }

  const searchProjectHistory = async () => {
    if (!projectNumber.trim()) { message.warning('请输入项目编号或名称'); return }
    setHistoryLoading(true)
    const res = await fetch(`/api/reports/project?keyword=${encodeURIComponent(projectNumber.trim())}`)
    if (res.ok) {
      const data = await res.json()
      setHistoryProject(data.project); setHistoryItems(data.items)
      if (data.items.length === 0) message.info('该项目暂无周报记录')
    } else {
      const err = await res.json().catch(() => ({}))
      message.error(err.error || '查询失败')
      setHistoryProject(null); setHistoryItems([])
    }
    setHistoryLoading(false)
  }

  const formatWeek = (start: string, end: string) => {
    const s = new Date(start), e = new Date(end)
    return `${s.getFullYear()}/${s.getMonth() + 1}/${s.getDate()} ~ ${e.getMonth() + 1}/${e.getDate()}`
  }

  const formatWeekFromDate = (monday: Date) => {
    const sun = new Date(monday); sun.setDate(monday.getDate() + 6)
    return `${monday.getFullYear()}/${monday.getMonth() + 1}/${monday.getDate()} ~ ${sun.getMonth() + 1}/${sun.getDate()}`
  }

  const countRisks = (items: ReportItem[]) => {
    let critical = 0, warning = 0, normal = 0
    for (const item of items) {
      if (item.riskLevel === 'CRITICAL') critical++
      else if (item.riskLevel === 'WARNING') warning++
      else normal++
    }
    return { critical, warning, normal }
  }

  const isCurrentWeek = selectedWeek && isSameDay(selectedWeek, getMonday(new Date()))

  // ═══════════════════════════════════════
  // ─── Calendar View (no week selected) ───
  // ═══════════════════════════════════════
  if (!selectedWeek) {
    return (
      <div>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <FileTextOutlined style={{ marginRight: 8 }} />项目周报
          </h2>
          <p style={{ color: '#888', margin: '4px 0 0' }}>选择一周，查看或编写周报</p>
        </div>

        {/* Quick actions */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          <Button type="primary" icon={<ThunderboltOutlined />} loading={generating} onClick={() => { handleGenerateCompany('overwrite'); handleGeneratePersonal() }}>
            一键生成本周周报
          </Button>
          <Button icon={<HistoryOutlined />} onClick={() => { setSelectedWeek(getMonday(new Date())); setReportType('history') }}>
            项目回顾
          </Button>
        </div>

        {loading ? (
          <Spin size="large" style={{ display: 'block', margin: '60px auto' }} />
        ) : (
          <Card>
            <WeekCalendar reportWeeks={reportWeeks} onSelectWeek={handleSelectWeek} />
          </Card>
        )}
      </div>
    )
  }

  // ═══════════════════════════════════════
  // ─── Report View (week selected) ───
  // ═══════════════════════════════════════
  return (
    <div>
      {/* Header with back button */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <Space size="middle">
            <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>返回日历</Button>
            <span style={{ fontWeight: 600, fontSize: 16 }}>
              <CalendarOutlined style={{ marginRight: 6 }} />
              周报 {formatWeekFromDate(selectedWeek)}
            </span>
            {isCurrentWeek && <Tag color="blue">本周</Tag>}
          </Space>
          <Space>
            <Segmented value={reportType} onChange={(v) => setReportType(v as string)}
              options={[
                { value: 'company', label: '公司周报', icon: <TeamOutlined /> },
                { value: 'personal', label: '个人周报', icon: <UserOutlined /> },
                { value: 'history', label: '项目回顾', icon: <HistoryOutlined /> },
              ]} />
            {reportType === 'company' && isCurrentWeek && (
              <Button type="primary" icon={<ThunderboltOutlined />} loading={generating} onClick={handleClickGenerate}>
                {selectedWeekReport ? '重新生成' : '生成公司周报'}
              </Button>
            )}
            {reportType === 'personal' && isCurrentWeek && (
              <Button type="primary" icon={<ThunderboltOutlined />} loading={generating} onClick={handleGeneratePersonal}>
                {personalReports.length > 0 ? '刷新系统数据' : '生成个人周报'}
              </Button>
            )}
          </Space>
        </div>
      </Card>

      {/* ═══ Company Report ═══ */}
      {reportType === 'company' && (
        selectedWeekReport ? (
          <div>
            {(() => {
              const risks = countRisks(selectedWeekReport.items)
              return (
                <>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                    {risks.critical > 0 && <Tag color="red" icon={<ExclamationCircleOutlined />}>{risks.critical} 严重</Tag>}
                    {risks.warning > 0 && <Tag color="orange" icon={<WarningOutlined />}>{risks.warning} 警告</Tag>}
                    <Tag color="green" icon={<CheckCircleOutlined />}>{risks.normal} 正常</Tag>
                    <Tag>共 {selectedWeekReport.items.length} 个项目</Tag>
                    <Tag color="default">生成于 {new Date(selectedWeekReport.generatedAt).toLocaleString('zh-CN')}</Tag>
                  </div>
                  {risks.critical > 0 && (
                    <Alert type="error" showIcon message={`${risks.critical} 个项目存在严重风险，请重点关注`} style={{ marginBottom: 16 }} />
                  )}
                </>
              )
            })()}
            {selectedWeekReport.items.map((item) => <CompanyReportItemCard key={item.id} item={item} onUpdate={fetchAllReports} />)}

            {/* Add manual project button */}
            <Button type="dashed" icon={<PlusOutlined />} block
              style={{ height: 48, fontSize: 15, marginTop: 8 }}
              onClick={() => setAddProjectOpen(true)}>
              添加项目
            </Button>

            {/* Add project modal */}
            <Modal title="添加项目" open={addProjectOpen} onCancel={() => setAddProjectOpen(false)}
              onOk={handleAddProject} confirmLoading={addingProject}
              okText="添加" cancelText="取消" okButtonProps={{ disabled: !newProjectName.trim() }}>
              <div style={{ marginBottom: 8, color: '#666', fontSize: 13 }}>
                输入项目名称，添加一个手动项目到本周公司周报中
              </div>
              <Input placeholder="例如：其他行政事务、部门协调工作" value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)} onPressEnter={handleAddProject}
                autoFocus size="large" />
            </Modal>

            {/* Regenerate confirmation modal */}
            <Modal title="重新生成公司周报" open={regenModalOpen} onCancel={() => setRegenModalOpen(false)}
              footer={[
                <Button key="cancel" onClick={() => setRegenModalOpen(false)}>取消</Button>,
                <Button key="overwrite" danger onClick={() => handleGenerateCompany('overwrite')}>全部覆盖</Button>,
                <Button key="merge" type="primary" onClick={() => handleGenerateCompany('merge')}>保留手动内容</Button>,
              ]}>
              <div style={{ fontSize: 14, lineHeight: 2 }}>
                <p>当前周报已有内容。请选择重新生成的方式：</p>
                <div style={{ background: '#f6ffed', padding: '12px 16px', borderRadius: 8, marginBottom: 8, border: '1px solid #b7eb8f' }}>
                  <strong style={{ color: '#52c41a' }}>保留手动内容</strong>
                  <div style={{ fontSize: 13, color: '#666' }}>重新生成系统数据，保留您手动添加/修改的内容和手动项目</div>
                </div>
                <div style={{ background: '#fff1f0', padding: '12px 16px', borderRadius: 8, border: '1px solid #ffa39e' }}>
                  <strong style={{ color: '#f5222d' }}>全部覆盖</strong>
                  <div style={{ fontSize: 13, color: '#666' }}>删除所有现有内容，完全重新生成（手动添加的内容将丢失）</div>
                </div>
              </div>
            </Modal>
          </div>
        ) : (
          <Empty description={isCurrentWeek ? '本周公司周报尚未生成' : '该周没有公司周报记录'} style={{ marginTop: 60 }}>
            {isCurrentWeek && (
              <Button type="primary" icon={<ThunderboltOutlined />} onClick={() => handleGenerateCompany('overwrite')} loading={generating}>
                生成公司周报
              </Button>
            )}
          </Empty>
        )
      )}

      {/* ═══ Personal Reports ═══ */}
      {reportType === 'personal' && (
        personalLoading ? (
          <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />
        ) : personalReports.length === 0 ? (
          <Empty description={isCurrentWeek ? '本周个人周报尚未生成' : '该周没有个人周报记录'} style={{ marginTop: 60 }}>
            {isCurrentWeek && (
              <Button type="primary" icon={<ThunderboltOutlined />} onClick={handleGeneratePersonal} loading={generating}>
                生成个人周报
              </Button>
            )}
          </Empty>
        ) : (
          <div>
            <div style={{ marginBottom: 12, color: '#888', fontSize: 13 }}>
              所有工程师在同一表格中填写，互相可见 · 共 {personalReports.length} 位工程师
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {personalReports.map((report) => (
                <div key={report.id} id={`personal-report-${report.engineerName}`}
                  style={targetEngineerRef.current === report.engineerName && !engineerScrolledRef.current ? { outline: '2px solid #1677ff', outlineOffset: 4, borderRadius: 8, transition: 'outline 2s ease-out' } : undefined}
                  ref={el => {
                    if (el && targetEngineerRef.current === report.engineerName && !engineerScrolledRef.current) {
                      engineerScrolledRef.current = true
                      setTimeout(() => {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        setTimeout(() => { el.style.outline = 'none' }, 3000)
                      }, 300)
                    }
                  }}>
                  <PersonalReportRow report={report} isCurrentWeek={!!isCurrentWeek}
                    onUpdate={() => { if (selectedWeek) fetchPersonalReports(selectedWeek) }} />
                </div>
              ))}
            </div>
          </div>
        )
      )}

      {/* ═══ Project History ═══ */}
      {reportType === 'history' && (
        <div>
          <Card style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}><SearchOutlined /> 搜索项目：</span>
              <Input placeholder="输入项目编号或名称，如：9417、清华大学" value={projectNumber}
                onChange={(e) => setProjectNumber(e.target.value)} onPressEnter={searchProjectHistory}
                style={{ maxWidth: 300 }} allowClear />
              <Button type="primary" icon={<SearchOutlined />} onClick={searchProjectHistory} loading={historyLoading}>查询</Button>
            </div>
          </Card>
          {historyLoading ? (
            <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />
          ) : historyProject ? (
            <div>
              <Card style={{ marginBottom: 20 }}>
                <Row gutter={24}>
                  <Col span={12}>
                    <h3 style={{ margin: 0, fontSize: 18 }}>
                      <ProjectOutlined style={{ marginRight: 8 }} />
                      {historyProject.projectNumber}: {(historyProject as ReportProject & { name?: string }).name || ''}
                    </h3>
                  </Col>
                  <Col span={12} style={{ textAlign: 'right' }}>
                    {historyProject.engineer && <Tag icon={<UserOutlined />} color="blue">{historyProject.engineer}</Tag>}
                    {historyProject.clientName && <Tag icon={<TeamOutlined />}>{historyProject.clientName}</Tag>}
                    <Tag>{historyItems.length} 份周报记录</Tag>
                  </Col>
                </Row>
              </Card>
              {historyItems.length === 0 ? (
                <Empty description="该项目暂无周报记录" style={{ marginTop: 60 }} />
              ) : (
                <Timeline mode="left"
                  items={historyItems.map((item) => {
                    const risk = RISK_CONFIG[item.riskLevel]
                    const stats = item.statsJson ? JSON.parse(item.statsJson) : null
                    return {
                      key: item.id, color: risk.color,
                      label: <span style={{ fontWeight: 600, fontSize: 13 }}>{formatWeek(item.report.weekStart, item.report.weekEnd)}</span>,
                      children: (
                        <Card size="small" style={{ borderLeft: `3px solid ${risk.color}` }}>
                          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                            <Tag color={risk.color} icon={risk.icon}>{risk.label}</Tag>
                            {stats && <span style={{ fontSize: 12, color: '#888' }}>总{stats.total} / 完成{stats.completed} / 进行中{stats.inProgress} / 逾期{stats.overdue}</span>}
                          </div>
                          <div style={{ marginBottom: 8 }}>
                            <div style={{ fontWeight: 600, fontSize: 12, color: '#1677ff', marginBottom: 4 }}>本周工作</div>
                            <div style={{ whiteSpace: 'pre-wrap', fontSize: 12, lineHeight: 1.8, color: '#555' }}>{item.currentWork}</div>
                          </div>
                          <div style={{ marginBottom: 8 }}>
                            <div style={{ fontWeight: 600, fontSize: 12, color: '#722ed1', marginBottom: 4 }}>下周重点</div>
                            <div style={{ whiteSpace: 'pre-wrap', fontSize: 12, lineHeight: 1.8, color: '#555' }}>{item.nextWeekPlan}</div>
                          </div>
                          {item.riskNotes && (
                            <Alert type={item.riskLevel === 'CRITICAL' ? 'error' : 'warning'} showIcon
                              message={<span style={{ fontSize: 12 }}>{item.riskNotes}</span>} style={{ marginTop: 4 }} />
                          )}
                        </Card>
                      ),
                    }
                  })}
                />
              )}
            </div>
          ) : (
            <Empty image={<HistoryOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />}
              description="输入项目编号或名称，回顾项目历史周报和风险记录" style={{ marginTop: 60 }} />
          )}
        </div>
      )}
    </div>
  )
}
