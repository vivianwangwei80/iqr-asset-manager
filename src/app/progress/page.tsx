'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core'
import { SortableContext, rectSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAuth } from '@/lib/auth-context'
import {
  Card, Select, Button, Modal, Form, Input, DatePicker, Tag, Progress,
  message, Empty, Spin, Space, Drawer, Popconfirm, Slider, Upload, Segmented,
  ColorPicker, Switch, Row, Col,
} from 'antd'
import {
  PlusOutlined, UserOutlined, PaperClipOutlined,
  DeleteOutlined, UploadOutlined, ArrowRightOutlined,
  ClockCircleOutlined, SubnodeOutlined, SettingOutlined,
  EditOutlined, ArrowUpOutlined, ArrowDownOutlined,
  ArrowLeftOutlined, ProjectOutlined, TeamOutlined,
  FileTextOutlined, CalendarOutlined, ImportOutlined,
  CheckCircleOutlined, UnorderedListOutlined,
} from '@ant-design/icons'
import {
  TASK_PRIORITY_LABELS, TASK_PRIORITY_COLORS, TASK_PRIORITY_TAG_COLORS,
  PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS,
  PHASE_LABELS, PHASE_ORDER,
} from '@/lib/constants'
import type { TaskPriority, ProjectStatus, Phase } from '@/generated/prisma/enums'

// ─── Types ───
interface Stage {
  id: string; name: string; color: string; sortOrder: number; isFinal: boolean
  _count: { tasks: number }
}

interface TaskItem {
  id: string; projectId: string; parentId: string | null
  stageId: string; title: string; description: string | null
  priority: TaskPriority; assignee: string | null; progress: number
  startDate: string | null; endDate: string | null; sortOrder: number
  project: { id: string; name: string; projectNumber: string }
  stage: { id: string; name: string; color: string }
  children: { id: string; title: string; stageId: string; priority: TaskPriority; assignee: string | null; progress: number }[]
  _count: { children: number; attachments: number }
}

interface TaskDetail extends TaskItem {
  children: (TaskItem & { stage: { id: string; name: string; color: string } })[]
  attachments: { id: string; fileName: string; fileUrl: string; fileSize: number | null }[]
}

interface ProjectOption {
  id: string; name: string; projectNumber: string; status: ProjectStatus
  currentPhase: string | null; sortOrder?: number
  engineer: string | null; clientName: string | null
  startDate: string | null; endDate: string | null
  _count: { phaseDocuments: number; hardware: number; software: number; tasks: number }
}

// ─── Sortable Card Wrapper ───
function SortableCol({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }
  return (
    <Col ref={setNodeRef} style={style} {...attributes} {...listeners} xs={24} sm={12} md={8} lg={6}>
      {children}
    </Col>
  )
}

// ─── Simple Gantt ───
function SimpleGantt({ tasks }: { tasks: TaskItem[] }) {
  const tasksWithDates = tasks.filter((t) => t.startDate && t.endDate)
  if (tasksWithDates.length === 0) {
    return <Empty description="暂无设置了时间的任务，无法生成甘特图" style={{ padding: 40 }} />
  }
  const allDates = tasksWithDates.flatMap((t) => [new Date(t.startDate!), new Date(t.endDate!)])
  const minDate = new Date(Math.min(...allDates.map((d) => d.getTime())))
  const maxDate = new Date(Math.max(...allDates.map((d) => d.getTime())))
  const totalDays = Math.max(1, (maxDate.getTime() - minDate.getTime()) / 86400000)
  // Week markers
  const sgWeeks: { label: string; left: number; isMonthStart: boolean }[] = []
  const sgCursor = new Date(minDate)
  sgCursor.setDate(sgCursor.getDate() - ((sgCursor.getDay() + 6) % 7))
  while (sgCursor <= maxDate) {
    const off = (sgCursor.getTime() - minDate.getTime()) / 86400000
    const isMS = sgCursor.getDate() <= 7
    const mo = sgCursor.getMonth() + 1, da = sgCursor.getDate()
    sgWeeks.push({ label: isMS ? `${sgCursor.getFullYear()}/${mo}/${da}` : `${mo}/${da}`, left: (off / totalDays) * 100, isMonthStart: isMS })
    sgCursor.setDate(sgCursor.getDate() + 7)
  }
  const sgWidth = Math.max(600, sgWeeks.length * 60)
  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ position: 'relative', height: 36, borderBottom: '1px solid #e8e8e8', marginBottom: 4, minWidth: sgWidth }}>
        {sgWeeks.map((w, i) => (
          <div key={i} style={{
            position: 'absolute', left: `${Math.max(0, w.left)}%`,
            fontSize: w.isMonthStart ? 11 : 10, fontWeight: w.isMonthStart ? 600 : 400,
            color: w.isMonthStart ? '#333' : '#bbb', whiteSpace: 'nowrap',
            borderLeft: `1px ${w.isMonthStart ? 'solid #ddd' : 'dashed #f0f0f0'}`,
            paddingLeft: 3, height: '100%',
          }}>{w.label}</div>
        ))}
      </div>
      {tasksWithDates.map((task) => {
        const start = new Date(task.startDate!), end = new Date(task.endDate!)
        const startOff = (start.getTime() - minDate.getTime()) / 86400000
        const dur = Math.max(1, (end.getTime() - start.getTime()) / 86400000)
        const leftPct = (startOff / totalDays) * 100, widthPct = (dur / totalDays) * 100
        const barColor = task.stage?.color || TASK_PRIORITY_COLORS[task.priority]
        return (
          <div key={task.id} style={{ display: 'flex', alignItems: 'center', height: 36, minWidth: sgWidth }}>
            <div style={{ width: 160, flexShrink: 0, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>{task.title}</div>
            <div style={{ flex: 1, position: 'relative', height: 22 }}>
              <div style={{ position: 'absolute', left: `${leftPct}%`, width: `${widthPct}%`, height: '100%', background: `${barColor}22`, border: `1px solid ${barColor}66`, borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${task.progress}%`, height: '100%', background: barColor, opacity: 0.6, borderRadius: 3 }} />
              </div>
              <span style={{ position: 'absolute', left: `${leftPct + widthPct / 2}%`, top: '50%', transform: 'translate(-50%, -50%)', fontSize: 10, color: '#333', fontWeight: 500, whiteSpace: 'nowrap', pointerEvents: 'none' }}>{task.progress}%</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── All Projects Gantt (overview) ───
function AllProjectsGantt({ tasks, projects }: { tasks: { startDate?: string | null; endDate?: string | null; title: string; progress: number; project?: { projectNumber: string; name: string } }[]; projects: { projectNumber: string; name: string; startDate?: string | null; endDate?: string | null }[] }) {
  // Group tasks by project and show project-level bars
  const projectBars = projects.map(p => {
    const pTasks = tasks.filter(t => t.project?.projectNumber === p.projectNumber && t.startDate && t.endDate)
    if (pTasks.length === 0 && p.startDate) {
      return { label: `${p.projectNumber} ${p.name}`, start: new Date(p.startDate), end: p.endDate ? new Date(p.endDate) : new Date(), progress: 0, taskCount: 0 }
    }
    if (pTasks.length === 0) return null
    const dates = pTasks.flatMap(t => [new Date(t.startDate!), new Date(t.endDate!)])
    const start = new Date(Math.min(...dates.map(d => d.getTime())))
    const end = new Date(Math.max(...dates.map(d => d.getTime())))
    const avgProgress = Math.round(pTasks.reduce((s, t) => s + t.progress, 0) / pTasks.length)
    return { label: `${p.projectNumber} ${p.name}`, start, end, progress: avgProgress, taskCount: pTasks.length }
  }).filter(Boolean) as { label: string; start: Date; end: Date; progress: number; taskCount: number }[]

  if (projectBars.length === 0) return <Empty description="暂无设置了时间的项目" />

  const allDates = projectBars.flatMap(b => [b.start, b.end])
  const minDate = new Date(Math.min(...allDates.map(d => d.getTime())))
  const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())))
  const totalDays = Math.max(1, (maxDate.getTime() - minDate.getTime()) / 86400000)

  // Generate week markers
  const weeks: { label: string; left: number; isMonthStart: boolean }[] = []
  const wCursor = new Date(minDate)
  // Align to Monday
  wCursor.setDate(wCursor.getDate() - ((wCursor.getDay() + 6) % 7))
  while (wCursor <= maxDate) {
    const off = (wCursor.getTime() - minDate.getTime()) / 86400000
    const isMonthStart = wCursor.getDate() <= 7
    const m = wCursor.getMonth() + 1
    const d = wCursor.getDate()
    weeks.push({
      label: isMonthStart ? `${wCursor.getFullYear()}/${m}/${d}` : `${m}/${d}`,
      left: (off / totalDays) * 100,
      isMonthStart,
    })
    wCursor.setDate(wCursor.getDate() + 7)
  }

  const totalWeeks = weeks.length
  const chartWidth = Math.max(800, totalWeeks * 60)
  const colors = ['#1677ff', '#52c41a', '#722ed1', '#fa8c16', '#eb2f96', '#13c2c2', '#2f54eb', '#faad14']

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ position: 'relative', height: 36, borderBottom: '1px solid #e8e8e8', marginBottom: 8, minWidth: chartWidth }}>
        {weeks.map((w, i) => (
          <div key={i} style={{
            position: 'absolute', left: `${Math.max(0, w.left)}%`,
            fontSize: w.isMonthStart ? 11 : 10,
            fontWeight: w.isMonthStart ? 600 : 400,
            color: w.isMonthStart ? '#333' : '#bbb',
            whiteSpace: 'nowrap',
            borderLeft: `1px ${w.isMonthStart ? 'solid #ddd' : 'dashed #f0f0f0'}`,
            paddingLeft: 3, height: '100%',
          }}>{w.label}</div>
        ))}
      </div>
      {projectBars.map((bar, idx) => {
        const startOff = (bar.start.getTime() - minDate.getTime()) / 86400000
        const dur = Math.max(1, (bar.end.getTime() - bar.start.getTime()) / 86400000)
        const leftPct = (startOff / totalDays) * 100
        const widthPct = (dur / totalDays) * 100
        const color = colors[idx % colors.length]
        return (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', height: 40, minWidth: chartWidth }}>
            <div style={{ width: 220, flexShrink: 0, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>{bar.label}</div>
            <div style={{ flex: 1, position: 'relative', height: 26 }}>
              <div style={{ position: 'absolute', left: `${leftPct}%`, width: `${widthPct}%`, height: '100%', background: `${color}22`, border: `1px solid ${color}66`, borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${bar.progress}%`, height: '100%', background: color, opacity: 0.6, borderRadius: 3 }} />
              </div>
              <span style={{ position: 'absolute', left: `${leftPct + widthPct / 2}%`, top: '50%', transform: 'translate(-50%, -50%)', fontSize: 10, color: '#333', fontWeight: 500, whiteSpace: 'nowrap', pointerEvents: 'none' }}>
                {bar.progress}% ({bar.taskCount}个任务)
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Engineer Timeline ───
function EngineerTimeline({ tasks }: { tasks: { startDate?: string | null; endDate?: string | null; assignee?: string | null; title: string; project?: { projectNumber: string; name: string } }[] }) {
  // Group by engineer
  const engineers = new Map<string, { project: string; title: string; start: Date; end: Date }[]>()
  tasks.forEach(t => {
    if (!t.assignee || !t.startDate || !t.endDate) return
    // Handle multiple assignees (comma separated)
    const names = t.assignee.split(/[,，、]/).map(n => n.trim()).filter(Boolean)
    names.forEach(name => {
      if (!engineers.has(name)) engineers.set(name, [])
      engineers.get(name)!.push({
        project: t.project ? `${t.project.projectNumber}` : '未知',
        title: t.title,
        start: new Date(t.startDate!),
        end: new Date(t.endDate!),
      })
    })
  })

  if (engineers.size === 0) return <Empty description="暂无设置了负责人和时间的任务" />

  const allDates = [...engineers.values()].flat().flatMap(t => [t.start, t.end])
  const minDate = new Date(Math.min(...allDates.map(d => d.getTime())))
  const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())))
  const totalDays = Math.max(1, (maxDate.getTime() - minDate.getTime()) / 86400000)

  // Week markers
  const weeks: { label: string; left: number; isMonthStart: boolean }[] = []
  const wCursor2 = new Date(minDate)
  wCursor2.setDate(wCursor2.getDate() - ((wCursor2.getDay() + 6) % 7))
  while (wCursor2 <= maxDate) {
    const off = (wCursor2.getTime() - minDate.getTime()) / 86400000
    const isMonthStart = wCursor2.getDate() <= 7
    const m = wCursor2.getMonth() + 1, d = wCursor2.getDate()
    weeks.push({ label: isMonthStart ? `${wCursor2.getFullYear()}/${m}/${d}` : `${m}/${d}`, left: (off / totalDays) * 100, isMonthStart })
    wCursor2.setDate(wCursor2.getDate() + 7)
  }
  const engChartWidth = Math.max(800, weeks.length * 60)

  const projectColors = new Map<string, string>()
  const colorPalette = ['#1677ff', '#52c41a', '#722ed1', '#fa8c16', '#eb2f96', '#13c2c2', '#2f54eb', '#faad14', '#f5222d', '#a0d911']
  let colorIdx = 0

  const getColor = (project: string) => {
    if (!projectColors.has(project)) {
      projectColors.set(project, colorPalette[colorIdx % colorPalette.length])
      colorIdx++
    }
    return projectColors.get(project)!
  }

  const sortedEngineers = [...engineers.entries()].sort((a, b) => a[0].localeCompare(b[0]))

  return (
    <div style={{ overflowX: 'auto' }}>
      {/* Legend */}
      <div style={{ marginBottom: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {[...new Set(tasks.filter(t => t.project).map(t => t.project!.projectNumber))].map(pn => (
          <span key={pn} style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: getColor(pn), display: 'inline-block' }} />
            {pn}
          </span>
        ))}
      </div>
      {/* Timeline header - weekly */}
      <div style={{ position: 'relative', height: 36, borderBottom: '1px solid #e8e8e8', marginBottom: 8, minWidth: engChartWidth }}>
        {weeks.map((w, i) => (
          <div key={i} style={{
            position: 'absolute', left: `${Math.max(0, w.left)}%`,
            fontSize: w.isMonthStart ? 11 : 10,
            fontWeight: w.isMonthStart ? 600 : 400,
            color: w.isMonthStart ? '#333' : '#bbb',
            whiteSpace: 'nowrap',
            borderLeft: `1px ${w.isMonthStart ? 'solid #ddd' : 'dashed #f0f0f0'}`,
            paddingLeft: 3, height: '100%',
          }}>{w.label}</div>
        ))}
      </div>
      {/* Engineer rows */}
      {sortedEngineers.map(([name, items]) => (
        <div key={name} style={{ marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', minHeight: 32, minWidth: engChartWidth }}>
            <div style={{ width: 80, flexShrink: 0, fontSize: 13, fontWeight: 500, paddingRight: 8 }}>{name}</div>
            <div style={{ flex: 1, position: 'relative', height: 28 }}>
              {items.map((item, i) => {
                const startOff = (item.start.getTime() - minDate.getTime()) / 86400000
                const dur = Math.max(1, (item.end.getTime() - item.start.getTime()) / 86400000)
                const leftPct = (startOff / totalDays) * 100
                const widthPct = (dur / totalDays) * 100
                const color = getColor(item.project)
                return (
                  <div key={i} title={`${item.project}: ${item.title}\n${item.start.toLocaleDateString('zh-CN')} ~ ${item.end.toLocaleDateString('zh-CN')}`}
                    style={{
                      position: 'absolute', left: `${leftPct}%`, width: `${Math.max(widthPct, 0.5)}%`,
                      height: 20, top: 4, background: color, opacity: 0.7, borderRadius: 3,
                      cursor: 'pointer', fontSize: 9, color: '#fff', overflow: 'hidden',
                      paddingLeft: 2, lineHeight: '20px', whiteSpace: 'nowrap',
                    }}>
                    {widthPct > 3 ? item.project : ''}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Project Card Colors ───
const PROJECT_CARD_COLORS = ['#1677ff', '#52c41a', '#722ed1', '#fa8c16', '#eb2f96', '#13c2c2', '#2f54eb', '#faad14']

// ─── Text Import Parser ───
interface ParsedTask {
  title: string
  assignee: string | null
  startDate: string | null
  endDate: string | null
  depth: number
  checked: boolean
  children: ParsedTask[]
}

function parseTaskText(text: string): ParsedTask[] {
  const lines = text.split('\n').filter((l) => l.trim())
  const currentYear = new Date().getFullYear()

  const parseLine = (line: string): { title: string; assignee: string | null; startDate: string | null; endDate: string | null; depth: number } => {
    // Detect indent depth: tab = 1 level, 2+ spaces = 1 level
    const stripped = line.replace(/\t/g, '  ')
    const leadingSpaces = stripped.match(/^(\s*)/)?.[1].length || 0
    const depth = Math.floor(leadingSpaces / 2)
    let content = line.trim()

    // Remove list markers like "- ", "* ", "1. ", "1) "
    content = content.replace(/^[-*·•]\s+/, '').replace(/^\d+[.)]\s+/, '')

    // Extract @assignee
    let assignee: string | null = null
    const assigneeMatch = content.match(/@(\S+)/)
    if (assigneeMatch) {
      assignee = assigneeMatch[1]
      content = content.replace(/@\S+/, '').trim()
    }

    // Extract date range: M/D-M/D or M.D-M.D or YYYY/M/D-M/D
    let startDate: string | null = null
    let endDate: string | null = null

    // Full date range: M/D-M/D or M.D-M.D
    const rangeMatch = content.match(/(\d{1,4})[/.·](\d{1,2})[/.·]?(\d{1,2})?[\s]*[-~—–至到][\s]*(\d{1,4})[/.·](\d{1,2})[/.·]?(\d{1,2})?/)
    if (rangeMatch) {
      const [full, a, b, c, d, e, f] = rangeMatch
      let sy: number, sm: number, sd: number, ey: number, em: number, ed: number
      if (c) {
        // Y/M/D or M/D/? format — if a > 31 it's year
        if (parseInt(a) > 31) { sy = parseInt(a); sm = parseInt(b); sd = parseInt(c) }
        else { sy = currentYear; sm = parseInt(a); sd = parseInt(b) }
      } else {
        sy = currentYear; sm = parseInt(a); sd = parseInt(b)
      }
      if (f) {
        if (parseInt(d) > 31) { ey = parseInt(d); em = parseInt(e); ed = parseInt(f) }
        else { ey = currentYear; em = parseInt(d); ed = parseInt(e) }
      } else {
        ey = currentYear; em = parseInt(d); ed = parseInt(e)
      }
      // If end month < start month, it spans year boundary
      if (em < sm || (em === sm && ed < sd)) ey = sy + 1
      startDate = new Date(sy, sm - 1, sd).toISOString()
      endDate = new Date(ey, em - 1, ed).toISOString()
      content = content.replace(rangeMatch[0], '').trim()
    } else {
      // Single date: M/D or M.D
      const singleMatch = content.match(/(\d{1,4})[/.·](\d{1,2})[/.·]?(\d{1,2})?(?!\s*[-~—–至到])/)
      if (singleMatch) {
        const [full, a, b, c] = singleMatch
        let y: number, m: number, d: number
        if (c && parseInt(a) > 31) { y = parseInt(a); m = parseInt(b); d = parseInt(c) }
        else if (c) { y = currentYear; m = parseInt(a); d = parseInt(b) }
        else { y = currentYear; m = parseInt(a); d = parseInt(b) }
        startDate = new Date(y, m - 1, d).toISOString()
        content = content.replace(singleMatch[0], '').trim()
      }
    }

    // Clean up trailing/leading separators
    content = content.replace(/^[\s,;，；:：]+|[\s,;，；:：]+$/g, '').trim()

    return { title: content, assignee, startDate, endDate, depth }
  }

  // Parse all lines
  const flatItems = lines.map((line) => ({ ...parseLine(line), checked: true, children: [] as ParsedTask[] }))

  // Build tree based on indentation
  const roots: ParsedTask[] = []
  const stack: { task: ParsedTask; depth: number }[] = []

  for (const item of flatItems) {
    if (!item.title) continue
    while (stack.length > 0 && stack[stack.length - 1].depth >= item.depth) {
      stack.pop()
    }
    if (stack.length === 0) {
      roots.push(item)
    } else {
      stack[stack.length - 1].task.children.push(item)
    }
    stack.push({ task: item, depth: item.depth })
  }

  return roots
}

function countTasks(tasks: ParsedTask[]): { total: number; parents: number; children: number } {
  let parents = 0, children = 0
  for (const t of tasks) {
    if (t.checked) {
      if (t.children.some((c) => c.checked)) parents++
      else parents++
      for (const c of t.children) {
        if (c.checked) children++
      }
    }
  }
  // Recount properly
  let total = 0
  const count = (items: ParsedTask[], isChild: boolean) => {
    for (const item of items) {
      if (item.checked) { total++; count(item.children, true) }
    }
  }
  count(tasks, false)
  const topLevel = tasks.filter((t) => t.checked).length
  return { total, parents: topLevel, children: total - topLevel }
}

// ─── Main Page ───
export default function ProgressPage() {
  const [projects, setProjects] = useState<ProjectOption[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState<ProjectOption | null>(null)
  const [stages, setStages] = useState<Stage[]>([])
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState<string>('kanban')

  // Stage management
  const [stageModalOpen, setStageModalOpen] = useState(false)
  const [stageForm] = Form.useForm()
  const [editingStage, setEditingStage] = useState<Stage | null>(null)
  const [addStageOpen, setAddStageOpen] = useState(false)

  // Create task
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm] = Form.useForm()
  const [createStageId, setCreateStageId] = useState<string>('')

  // Task detail drawer
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<TaskDetail | null>(null)
  const [editForm] = Form.useForm()
  const [uploading, setUploading] = useState(false)
  const [subTaskTitle, setSubTaskTitle] = useState('')

  // Text import
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [parsedTasks, setParsedTasks] = useState<ParsedTask[]>([])
  const [importStep, setImportStep] = useState<'input' | 'preview'>('input')
  const [importStageId, setImportStageId] = useState<string>('')
  const [importPriority, setImportPriority] = useState<string>('MEDIUM')
  const [importing, setImporting] = useState(false)

  // Overview mode
  const [overviewMode, setOverviewMode] = useState<string>('cards')
  const [allTasks, setAllTasks] = useState<(TaskItem & { project?: { projectNumber: string; name: string } })[]>([])
  const [allTasksLoading, setAllTasksLoading] = useState(false)

  // Add/link project
  const [addProjectOpen, setAddProjectOpen] = useState(false)
  const [addProjectMode, setAddProjectMode] = useState<'link' | 'new'>('link')
  const [allProjects, setAllProjects] = useState<ProjectOption[]>([])
  const [addProjectForm] = Form.useForm()
  const { isAdmin } = useAuth()

  // Fetch all tasks across active projects for overview views
  const fetchAllTasks = useCallback(async () => {
    if (projects.length === 0) return
    setAllTasksLoading(true)
    const results: (TaskItem & { project?: { projectNumber: string; name: string } })[] = []
    for (const p of projects) {
      const res = await fetch(`/api/tasks?projectId=${p.id}&topLevel=true`)
      if (res.ok) {
        const tasks = await res.json()
        tasks.forEach((t: TaskItem) => { results.push({ ...t, project: { id: p.id, projectNumber: p.projectNumber, name: p.name } }) })
      }
    }
    setAllTasks(results)
    setAllTasksLoading(false)
  }, [projects])

  useEffect(() => {
    if (overviewMode !== 'cards' && allTasks.length === 0 && projects.length > 0) fetchAllTasks()
  }, [overviewMode, projects, fetchAllTasks, allTasks.length])

  // Fetch all projects for linking
  const fetchAllProjects = async () => {
    const res = await fetch('/api/projects?limit=500')
    if (res.ok) {
      const data = await res.json()
      setAllProjects(data.data || [])
    }
  }

  const handleAddProject = async (values: Record<string, unknown>) => {
    if (addProjectMode === 'link') {
      // Set existing project to ACTIVE
      const projectId = values.projectId as string
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ACTIVE' }),
      })
      if (res.ok) {
        message.success('项目已添加到进度管理')
        setAddProjectOpen(false)
        addProjectForm.resetFields()
        // Refresh projects
        fetch('/api/projects?limit=100').then(r => r.json()).then(data => {
          setProjects((data.data || []).filter((p: ProjectOption) => p.status === 'ACTIVE'))
        })
      } else {
        message.error('添加失败')
      }
    } else {
      // Create new project
      const body = {
        projectNumber: values.projectNumber,
        name: values.name,
        clientName: values.clientName,
        engineer: values.engineer,
        startDate: values.startDate ? (values.startDate as { toISOString: () => string }).toISOString() : null,
      }
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        message.success('新项目已创建并添加到进度管理')
        setAddProjectOpen(false)
        addProjectForm.resetFields()
        fetch('/api/projects?limit=100').then(r => r.json()).then(data => {
          setProjects((data.data || []).filter((p: ProjectOption) => p.status === 'ACTIVE'))
        })
      } else {
        const d = await res.json()
        message.error(d.error?.fieldErrors?.projectNumber?.[0] || '创建失败')
      }
    }
  }

  const handleRemoveProject = async (projectId: string) => {
    const res = await fetch(`/api/projects/${projectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'COMPLETED' }),
    })
    if (res.ok) {
      message.success('项目已从进度管理中移除')
      setProjects(prev => prev.filter(p => p.id !== projectId))
    }
  }

  const handlePhaseChange = async (projectId: string, phase: string | null) => {
    await fetch(`/api/projects/${projectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPhase: phase }),
    })
    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, currentPhase: phase } : p))
    message.success('项目阶段已更新')
  }

  const handleCardStatusChange = async (projectId: string, newStatus: string) => {
    if (newStatus === 'COMPLETED' || newStatus === 'ARCHIVED') {
      // Check for unfinished tasks
      const tasksRes = await fetch(`/api/tasks?projectId=${projectId}&topLevel=true`)
      const tasksData = tasksRes.ok ? await tasksRes.json() : []
      const finalStageIds = stages.filter(s => s.isFinal).map(s => s.id)
      const unfinished = (tasksData as { stageId: string; title: string }[]).filter(t => !finalStageIds.includes(t.stageId))

      if (unfinished.length > 0) {
        Modal.confirm({
          title: `该项目还有 ${unfinished.length} 个未完成的任务`,
          content: (
            <div>
              <p>以下任务尚未完成，建议先更新任务状态：</p>
              <ul style={{ maxHeight: 200, overflow: 'auto', paddingLeft: 20 }}>
                {unfinished.slice(0, 10).map((t: { title: string }, i: number) => <li key={i}>{t.title}</li>)}
                {unfinished.length > 10 && <li>...还有 {unfinished.length - 10} 个</li>}
              </ul>
              <p>确定要{newStatus === 'ARCHIVED' ? '归档' : '标记完成'}吗？</p>
            </div>
          ),
          okText: newStatus === 'ARCHIVED' ? '仍然归档' : '仍然完成',
          cancelText: '返回修改',
          onOk: async () => {
            await fetch(`/api/projects/${projectId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: newStatus }),
            })
            message.success(newStatus === 'ARCHIVED' ? '项目已归档' : '项目已完成')
            setProjects(prev => prev.filter(p => p.id !== projectId))
          },
        })
        return
      }

      if (newStatus === 'ARCHIVED') {
        Modal.confirm({
          title: '确认归档？',
          content: '归档后项目仅在项目共享中可见，周报将自动关联。',
          okText: '确认归档',
          cancelText: '取消',
          onOk: async () => {
            await fetch(`/api/projects/${projectId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'ARCHIVED' }),
            })
            message.success('项目已归档')
            setProjects(prev => prev.filter(p => p.id !== projectId))
          },
        })
        return
      }
    }

    // Direct update for other statuses
    await fetch(`/api/projects/${projectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })

    if (newStatus === 'COMPLETED') {
      message.success('项目已完成')
      setProjects(prev => prev.filter(p => p.id !== projectId))
    } else {
      message.success('状态已更新')
      // Update local state
      setProjects(prev => prev.map(p => p.id === projectId ? { ...p, status: newStatus as ProjectOption['status'] } : p))
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    if (!selectedProject) return
    if (newStatus === 'ARCHIVED') {
      Modal.confirm({
        title: '确认归档项目？',
        content: '归档后项目将从进度管理中移除，仅在项目共享中可见。项目执行期间的周报将自动关联到项目文档中。',
        okText: '确认归档',
        cancelText: '取消',
        onOk: async () => {
          const res = await fetch(`/api/projects/${selectedProject.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'ARCHIVED' }),
          })
          if (res.ok) {
            message.success('项目已归档')
            setSelectedProject(null)
            setTasks([])
            setProjects(prev => prev.filter(p => p.id !== selectedProject.id))
          }
        },
      })
    } else if (newStatus === 'COMPLETED') {
      Modal.confirm({
        title: '确认完成项目？',
        content: '标记为已完成后，是否同时归档？归档后仅在项目共享中可见。',
        okText: '完成并归档',
        cancelText: '仅标记完成',
        onOk: async () => {
          await fetch(`/api/projects/${selectedProject.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'ARCHIVED' }),
          })
          message.success('项目已完成并归档')
          setSelectedProject(null)
          setTasks([])
          setProjects(prev => prev.filter(p => p.id !== selectedProject.id))
        },
        onCancel: async () => {
          await fetch(`/api/projects/${selectedProject.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'COMPLETED' }),
          })
          message.success('项目已标记为完成')
          setSelectedProject(null)
          setTasks([])
          setProjects(prev => prev.filter(p => p.id !== selectedProject.id))
        },
      })
    } else {
      await fetch(`/api/projects/${selectedProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      message.success('状态已更新')
      refreshProjects()
    }
  }

  // Fetch projects
  useEffect(() => {
    setProjectsLoading(true)
    fetch('/api/projects?limit=100')
      .then((res) => res.json())
      .then((data) => {
        const active = (data.data || []).filter((p: ProjectOption) => ['ACTIVE', 'ON_HOLD'].includes(p.status)).sort((a: ProjectOption, b: ProjectOption) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        setProjects(active)
        setProjectsLoading(false)
      })
      .catch(() => setProjectsLoading(false))
  }, [])

  // Fetch stages
  const fetchStages = useCallback(async () => {
    const res = await fetch('/api/stages')
    if (res.ok) setStages(await res.json())
  }, [])
  useEffect(() => { fetchStages() }, [fetchStages])

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    if (!selectedProject) return
    setLoading(true)
    const res = await fetch(`/api/tasks?projectId=${selectedProject.id}&topLevel=true`)
    if (res.ok) setTasks(await res.json())
    setLoading(false)
  }, [selectedProject])
  useEffect(() => { fetchTasks() }, [fetchTasks])

  // Re-fetch project counts after task changes
  const refreshProjects = () => {
    fetch('/api/projects?limit=100')
      .then((res) => res.json())
      .then((data) => {
        const active = (data.data || []).filter((p: ProjectOption) => ['ACTIVE', 'ON_HOLD'].includes(p.status)).sort((a: ProjectOption, b: ProjectOption) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        setProjects(active)
        if (selectedProject) {
          const updated = active.find((p: ProjectOption) => p.id === selectedProject.id)
          if (updated) setSelectedProject(updated)
        }
      })
  }

  // ─── Stage Management ───
  const addStage = async (values: { name: string; color: string; isFinal?: boolean }) => {
    const color = typeof values.color === 'string' ? values.color : (values.color as unknown as { toHexString: () => string })?.toHexString?.() || '#1677ff'
    const res = await fetch('/api/stages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, color }),
    })
    if (res.ok) { message.success('阶段已添加'); stageForm.resetFields(); setAddStageOpen(false); fetchStages() }
  }

  const updateStage = async (id: string, data: Record<string, unknown>) => {
    if (data.color && typeof data.color !== 'string') data.color = (data.color as { toHexString: () => string }).toHexString?.() || '#1677ff'
    await fetch('/api/stages', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...data }) })
    fetchStages()
  }

  const deleteStage = async (id: string) => {
    const res = await fetch('/api/stages', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    if (res.ok) { message.success('阶段已删除'); fetchStages() }
    else { const err = await res.json(); message.error(err.error || '删除失败') }
  }

  const moveStageOrder = async (index: number, direction: 'up' | 'down') => {
    const newStages = [...stages]
    const swapIdx = direction === 'up' ? index - 1 : index + 1
    if (swapIdx < 0 || swapIdx >= newStages.length) return
    const temp = newStages[index].sortOrder
    newStages[index] = { ...newStages[index], sortOrder: newStages[swapIdx].sortOrder }
    newStages[swapIdx] = { ...newStages[swapIdx], sortOrder: temp }
    await fetch('/api/stages', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stages: newStages.map((s) => ({ id: s.id, sortOrder: s.sortOrder })) }) })
    fetchStages()
  }

  // ─── Task Operations ───
  const handleCreate = async (values: Record<string, unknown>) => {
    const payload = {
      ...values, projectId: selectedProject!.id, stageId: createStageId,
      startDate: values.startDate ? (values.startDate as { toISOString: () => string }).toISOString() : undefined,
      endDate: values.endDate ? (values.endDate as { toISOString: () => string }).toISOString() : undefined,
    }
    const res = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (res.ok) { message.success('任务创建成功'); setCreateOpen(false); createForm.resetFields(); fetchTasks(); refreshProjects() }
    else message.error('创建失败')
  }

  const handleUpdate = async (taskId: string, data: Record<string, unknown>) => {
    const res = await fetch(`/api/tasks/${taskId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    if (res.ok) { message.success('更新成功'); fetchTasks(); const updated = await fetch(`/api/tasks/${taskId}`); if (updated.ok) setSelectedTask(await updated.json()) }
  }

  const handleDelete = async (taskId: string) => {
    await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
    message.success('任务已删除'); setDrawerOpen(false); setSelectedTask(null); fetchTasks(); refreshProjects()
  }

  const moveTask = async (taskId: string, newStageId: string) => {
    await fetch('/api/tasks/reorder', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tasks: [{ id: taskId, stageId: newStageId }] }) })
    fetchTasks()
  }

  const openTask = async (task: TaskItem) => {
    const res = await fetch(`/api/tasks/${task.id}`)
    if (res.ok) {
      const detail = await res.json(); setSelectedTask(detail)
      editForm.setFieldsValue({ title: detail.title, description: detail.description, priority: detail.priority, assignee: detail.assignee, progress: detail.progress })
      setDrawerOpen(true)
    }
  }

  const addSubTask = async () => {
    if (!subTaskTitle.trim() || !selectedTask || stages.length === 0) return
    const res = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId: selectedProject!.id, parentId: selectedTask.id, title: subTaskTitle.trim(), stageId: stages[0].id }) })
    if (res.ok) { setSubTaskTitle(''); message.success('子任务已添加'); const updated = await fetch(`/api/tasks/${selectedTask.id}`); if (updated.ok) setSelectedTask(await updated.json()); fetchTasks() }
  }

  const handleUpload = async (file: File) => {
    if (!selectedTask) return false
    setUploading(true)
    const formData = new FormData(); formData.append('file', file)
    const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
    if (uploadRes.ok) {
      const { fileUrl, fileName, fileSize } = await uploadRes.json()
      const attachRes = await fetch(`/api/tasks/${selectedTask.id}/attachments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileUrl, fileName, fileSize }) })
      if (attachRes.ok) { message.success('附件上传成功，已同步到项目文档'); const updated = await fetch(`/api/tasks/${selectedTask.id}`); if (updated.ok) setSelectedTask(await updated.json()); fetchTasks() }
    } else message.error('上传失败')
    setUploading(false); return false
  }

  // ─── Text Import ───
  const handleParsePreview = () => {
    if (!importText.trim()) { message.warning('请输入任务内容'); return }
    const parsed = parseTaskText(importText)
    if (parsed.length === 0) { message.warning('未解析到有效任务'); return }
    setParsedTasks(parsed)
    setImportStep('preview')
  }

  const toggleTaskChecked = (tasks: ParsedTask[], path: number[]): ParsedTask[] => {
    return tasks.map((t, i) => {
      if (path[0] === i) {
        if (path.length === 1) return { ...t, checked: !t.checked }
        return { ...t, children: toggleTaskChecked(t.children, path.slice(1)) }
      }
      return t
    })
  }

  const handleBatchImport = async () => {
    if (!selectedProject || !importStageId) return
    setImporting(true)

    // Build payload from checked tasks
    const buildPayload = (items: ParsedTask[]): Record<string, unknown>[] => {
      return items.filter((t) => t.checked).map((t) => ({
        title: t.title,
        assignee: t.assignee,
        priority: importPriority,
        startDate: t.startDate,
        endDate: t.endDate,
        children: t.children.length > 0 ? buildPayload(t.children) : undefined,
      }))
    }

    const payload = { projectId: selectedProject.id, stageId: importStageId, tasks: buildPayload(parsedTasks) }
    const res = await fetch('/api/tasks/batch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (res.ok) {
      const data = await res.json()
      message.success(`成功创建 ${data.count} 个任务`)
      setImportOpen(false); setImportText(''); setParsedTasks([]); setImportStep('input')
      fetchTasks(); refreshProjects()
    } else {
      const err = await res.json()
      message.error(err.error || '导入失败')
    }
    setImporting(false)
  }

  // ─── Task Card ───
  const TaskCard = ({ task }: { task: TaskItem }) => {
    const stageIdx = stages.findIndex((s) => s.id === task.stageId)
    const nextStage = stageIdx < stages.length - 1 ? stages[stageIdx + 1] : null
    return (
      <div onClick={() => openTask(task)} style={{ background: '#fff', borderRadius: 8, padding: 12, marginBottom: 8, cursor: 'pointer', borderLeft: `3px solid ${TASK_PRIORITY_COLORS[task.priority]}`, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', transition: 'box-shadow 0.2s' }}
        onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)' }}
        onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.08)' }}>
        <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 6 }}>{task.title}</div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
          <Tag color={TASK_PRIORITY_TAG_COLORS[task.priority]} style={{ margin: 0, fontSize: 11 }}>{TASK_PRIORITY_LABELS[task.priority]}</Tag>
          {task._count.children > 0 && <Tag icon={<SubnodeOutlined />} style={{ margin: 0, fontSize: 11 }}>{task._count.children} 子任务</Tag>}
          {task._count.attachments > 0 && <Tag icon={<PaperClipOutlined />} style={{ margin: 0, fontSize: 11 }}>{task._count.attachments}</Tag>}
        </div>
        {task.progress > 0 && <Progress percent={task.progress} size="small" style={{ marginBottom: 6 }} />}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: '#888' }}>{task.assignee && <span><UserOutlined /> {task.assignee}</span>}</div>
          {nextStage && <Button size="small" type="text" icon={<ArrowRightOutlined />} onClick={(e) => { e.stopPropagation(); moveTask(task.id, nextStage.id) }} style={{ fontSize: 11, color: nextStage.color }}>{nextStage.name}</Button>}
        </div>
        {(task.startDate || task.endDate) && (
          <div style={{ fontSize: 11, color: '#aaa', marginTop: 4 }}>
            <ClockCircleOutlined />{' '}{task.startDate ? new Date(task.startDate).toLocaleDateString('zh-CN') : '?'}{' ~ '}{task.endDate ? new Date(task.endDate).toLocaleDateString('zh-CN') : '?'}
          </div>
        )}
      </div>
    )
  }

  // ─── Kanban Column ───
  const KanbanColumn = ({ stage }: { stage: Stage }) => {
    const columnTasks = tasks.filter((t) => t.stageId === stage.id)
    return (
      <div style={{ flex: 1, minWidth: 240, background: '#fafafa', borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Space>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: stage.color }} />
            <span style={{ fontWeight: 600, fontSize: 14 }}>{stage.name}</span>
            <span style={{ color: '#999', fontSize: 12 }}>{columnTasks.length}</span>
          </Space>
          <Button size="small" type="text" icon={<PlusOutlined />} onClick={() => { setCreateStageId(stage.id); setCreateOpen(true) }} />
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>{columnTasks.map((task) => <TaskCard key={task.id} task={task} />)}</div>
      </div>
    )
  }

  // ══════════════════════════════════════════
  // ─── Drag and Drop ───
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = projects.findIndex(p => p.id === active.id)
    const newIndex = projects.findIndex(p => p.id === over.id)
    if (oldIndex < 0 || newIndex < 0) return

    const newProjects = [...projects]
    const [moved] = newProjects.splice(oldIndex, 1)
    newProjects.splice(newIndex, 0, moved)
    setProjects(newProjects)

    // Save order to backend
    await fetch('/api/projects/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectIds: newProjects.map(p => p.id) }),
    })
  }

  // ─── RENDER ───
  // ══════════════════════════════════════════

  // ─── 项目选择界面 ───
  if (!selectedProject) {
    return (
      <div>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
            <ProjectOutlined style={{ marginRight: 8 }} />
            进度管理
          </h2>
          <p style={{ color: '#888', margin: '8px 0 0' }}>选择一个进行中的项目，进入任务看板管理进度</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Segmented
            value={overviewMode}
            onChange={(v) => setOverviewMode(v as string)}
            options={[
              { value: 'cards', label: '项目卡片' },
              { value: 'gantt', label: '全局甘特图' },
              { value: 'engineer', label: '工程师时间' },
            ]}
          />
          {isAdmin && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setAddProjectOpen(true); fetchAllProjects() }}>
              添加项目
            </Button>
          )}
        </div>

        {projectsLoading ? (
          <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
        ) : projects.length === 0 ? (
          <Empty description="暂无进行中的项目" style={{ marginTop: 80 }} />
        ) : overviewMode === 'gantt' ? (
          <Card title="全局项目甘特图">
            {allTasksLoading ? <Spin style={{ display: 'block', margin: '40px auto' }} /> : <AllProjectsGantt tasks={allTasks} projects={projects} />}
          </Card>
        ) : overviewMode === 'engineer' ? (
          <Card title="工程师时间分配">
            {allTasksLoading ? <Spin style={{ display: 'block', margin: '40px auto' }} /> : <EngineerTimeline tasks={allTasks} />}
          </Card>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={projects.map(p => p.id)} strategy={rectSortingStrategy}>
          <Row gutter={[20, 20]}>
            {projects.map((project, idx) => {
              const color = PROJECT_CARD_COLORS[idx % PROJECT_CARD_COLORS.length]
              return (
                <SortableCol key={project.id} id={project.id}>
                  <div
                    onClick={() => setSelectedProject(project)}
                    style={{
                      borderRadius: 12, cursor: 'grab', overflow: 'hidden',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)', transition: 'box-shadow 0.25s',
                      background: '#fff', height: '100%', display: 'flex', flexDirection: 'column',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 8px 24px ${color}30` }}
                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)' }}
                  >
                    {/* Color header bar + remove button */}
                    <div style={{ height: 6, background: color, position: 'relative' }}>
                      {isAdmin && (
                        <Popconfirm
                          title="从进度管理中移除此项目？"
                          description="项目不会被删除，只是标记为已完成。"
                          onConfirm={(e) => { e?.stopPropagation(); handleRemoveProject(project.id) }}
                          onCancel={(e) => e?.stopPropagation()}
                          okText="移除" cancelText="取消"
                        >
                          <DeleteOutlined
                            onClick={(e) => e.stopPropagation()}
                            style={{ position: 'absolute', top: 12, right: 12, color: '#bbb', fontSize: 13, cursor: 'pointer', zIndex: 1 }}
                          />
                        </Popconfirm>
                      )}
                    </div>

                    <div style={{ padding: '16px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      {/* Project number & status */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 12, color: '#999', fontFamily: 'monospace' }}>{project.projectNumber}</span>
                        <Select
                          size="small"
                          value={project.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(v) => handleCardStatusChange(project.id, v)}
                          style={{ width: 90, fontSize: 11 }}
                          options={[
                            { value: 'ACTIVE', label: '进行中' },
                            { value: 'ON_HOLD', label: '中断' },
                            { value: 'COMPLETED', label: '完成' },
                            { value: 'ARCHIVED', label: '归档' },
                          ]}
                        />
                      </div>

                      {/* Project name */}
                      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, lineHeight: 1.4 }}>
                        {project.name}
                      </div>

                      {/* Info rows */}
                      <div style={{ flex: 1 }}>
                        {project.engineer && (
                          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                            <UserOutlined style={{ marginRight: 4 }} />{project.engineer}
                          </div>
                        )}
                        {project.clientName && (
                          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                            <TeamOutlined style={{ marginRight: 4 }} />{project.clientName}
                          </div>
                        )}
                        {(project.startDate || project.endDate) && (
                          <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                            <CalendarOutlined style={{ marginRight: 4 }} />
                            {project.startDate ? new Date(project.startDate).toLocaleDateString('zh-CN') : '?'}
                            {' ~ '}
                            {project.endDate ? new Date(project.endDate).toLocaleDateString('zh-CN') : '至今'}
                          </div>
                        )}
                      </div>

                      {/* Phase selector */}
                      <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 8 }}>
                        <Select
                          size="small"
                          placeholder="选择阶段"
                          value={project.currentPhase || undefined}
                          onChange={(v) => handlePhaseChange(project.id, v || null)}
                          allowClear
                          style={{ width: '100%', fontSize: 11 }}
                          options={PHASE_ORDER.map(p => ({ value: p, label: PHASE_LABELS[p] }))}
                        />
                      </div>

                      {/* Stats bar */}
                      <div style={{
                        display: 'flex', justifyContent: 'space-between', marginTop: 12,
                        paddingTop: 12, borderTop: '1px solid #f0f0f0',
                      }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 600, color }}>{project._count.tasks}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>任务</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 600, color: '#52c41a' }}>{project._count.phaseDocuments}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>文档</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 600, color: '#fa8c16' }}>{project._count.hardware}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>硬件</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 600, color: '#722ed1' }}>{project._count.software}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>软件</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </SortableCol>
              )
            })}
          </Row>
          </SortableContext>
          </DndContext>
        )}

        {/* 添加项目 Modal */}
        <Modal
          title="添加项目到进度管理"
          open={addProjectOpen}
          onCancel={() => { setAddProjectOpen(false); addProjectForm.resetFields(); setAddProjectMode('link') }}
          onOk={() => addProjectForm.submit()}
          okText={addProjectMode === 'link' ? '关联' : '创建并添加'}
          cancelText="取消"
          width={520}
        >
          <div style={{ marginBottom: 16 }}>
            <Segmented
              value={addProjectMode}
              onChange={(v) => { setAddProjectMode(v as 'link' | 'new'); addProjectForm.resetFields() }}
              options={[
                { label: '关联已有项目', value: 'link' },
                { label: '新建项目', value: 'new' },
              ]}
              block
            />
          </div>
          <Form form={addProjectForm} layout="vertical" onFinish={handleAddProject}>
            {addProjectMode === 'link' ? (
              <Form.Item name="projectId" label="选择项目" rules={[{ required: true, message: '请选择项目' }]}>
                <Select
                  showSearch
                  placeholder="搜索项目编号或名称"
                  optionFilterProp="label"
                  options={allProjects
                    .filter(p => p.status !== 'ACTIVE')
                    .map(p => ({ value: p.id, label: `${p.projectNumber} - ${p.name}` }))}
                />
              </Form.Item>
            ) : (
              <>
                <Form.Item name="projectNumber" label="项目编号" rules={[{ required: true }]}>
                  <Input placeholder="例如: IQR-2026-001" />
                </Form.Item>
                <Form.Item name="name" label="项目名称" rules={[{ required: true }]}>
                  <Input placeholder="项目名称" />
                </Form.Item>
                <Form.Item name="clientName" label="客户名称">
                  <Input placeholder="客户名称（可选）" />
                </Form.Item>
                <Form.Item name="engineer" label="销售负责人">
                  <Input placeholder="销售负责人（可选）" />
                </Form.Item>
                <Form.Item name="startDate" label="开始日期">
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </>
            )}
          </Form>
        </Modal>
      </div>
    )
  }

  // ─── 看板/甘特图界面 ───
  return (
    <div>
      {/* Header */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <Space size="middle">
            <Button icon={<ArrowLeftOutlined />} onClick={() => { setSelectedProject(null); setTasks([]) }}>
              返回项目列表
            </Button>
            <span style={{ fontWeight: 600, fontSize: 16 }}>
              {selectedProject.projectNumber}: {selectedProject.name}
            </span>
            {isAdmin && (
              <Select
                size="small"
                value={selectedProject.status}
                onChange={handleStatusChange}
                style={{ width: 110 }}
                options={[
                  { value: 'ACTIVE', label: '进行中' },
                  { value: 'ON_HOLD', label: '暂停' },
                  { value: 'COMPLETED', label: '已完成' },
                  { value: 'ARCHIVED', label: '归档' },
                ]}
              />
            )}
            <Segmented value={viewMode} onChange={(v) => setViewMode(v as string)}
              options={[{ value: 'kanban', label: '看板' }, { value: 'gantt', label: '甘特图' }]} />
          </Space>
          <Space>
            <Button icon={<SettingOutlined />} onClick={() => setStageModalOpen(true)}>管理阶段</Button>
            <Button icon={<ImportOutlined />}
              onClick={() => { if (stages.length > 0) { setImportStageId(stages[0].id); setImportOpen(true) } }}
              disabled={stages.length === 0}>
              从文本导入
            </Button>
            <Button type="primary" icon={<PlusOutlined />}
              onClick={() => { if (stages.length > 0) { setCreateStageId(stages[0].id); setCreateOpen(true) } }}
              disabled={stages.length === 0}>
              新建任务
            </Button>
          </Space>
        </div>
      </Card>

      {/* Content */}
      {loading ? (
        <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
      ) : viewMode === 'kanban' ? (
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', minHeight: 400 }}>
          {stages.map((stage) => <KanbanColumn key={stage.id} stage={stage} />)}
        </div>
      ) : (
        <Card title="甘特图"><SimpleGantt tasks={tasks} /></Card>
      )}

      {/* ─── Stage Management Modal ─── */}
      <Modal title="管理任务阶段" open={stageModalOpen} onCancel={() => setStageModalOpen(false)} footer={null} width={560}>
        <p style={{ color: '#888', marginBottom: 16 }}>自定义任务看板的阶段列，可以添加、编辑、排序和删除。</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {stages.map((stage, idx) => (
            <div key={stage.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: '#fafafa', borderRadius: 8, border: `1px solid ${stage.color}33` }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: stage.color, flexShrink: 0 }} />
              {editingStage?.id === stage.id ? (
                <Input size="small" defaultValue={stage.name} style={{ width: 120 }}
                  onPressEnter={(e) => { updateStage(stage.id, { name: (e.target as HTMLInputElement).value }); setEditingStage(null) }}
                  onBlur={(e) => { updateStage(stage.id, { name: e.target.value }); setEditingStage(null) }}
                  autoFocus />
              ) : (
                <span style={{ fontWeight: 500, flex: 1 }}>{stage.name}</span>
              )}
              {stage.isFinal && <Tag color="green" style={{ fontSize: 11, margin: 0 }}>完成阶段</Tag>}
              <span style={{ color: '#999', fontSize: 12 }}>{stage._count.tasks} 任务</span>
              <Space size={4}>
                <Button size="small" type="text" icon={<ArrowUpOutlined />} disabled={idx === 0} onClick={() => moveStageOrder(idx, 'up')} />
                <Button size="small" type="text" icon={<ArrowDownOutlined />} disabled={idx === stages.length - 1} onClick={() => moveStageOrder(idx, 'down')} />
                <Button size="small" type="text" icon={<EditOutlined />} onClick={() => setEditingStage(stage)} />
                <ColorPicker size="small" value={stage.color} onChange={(c) => updateStage(stage.id, { color: c.toHexString() })} />
                <Popconfirm title={`确认删除「${stage.name}」？`} description={stage._count.tasks > 0 ? `该阶段下有 ${stage._count.tasks} 个任务，需先移动` : undefined} onConfirm={() => deleteStage(stage.id)}>
                  <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            </div>
          ))}
        </div>
        {addStageOpen ? (
          <Form form={stageForm} layout="inline" onFinish={addStage} style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Form.Item name="name" rules={[{ required: true, message: '输入名称' }]} style={{ flex: 1, marginBottom: 0 }}>
              <Input placeholder="阶段名称，如：设计、开发、验收..." />
            </Form.Item>
            <Form.Item name="color" initialValue="#1677ff" style={{ marginBottom: 0 }}><ColorPicker size="small" /></Form.Item>
            <Form.Item name="isFinal" valuePropName="checked" style={{ marginBottom: 0 }}><Switch checkedChildren="完成" unCheckedChildren="进行" size="small" /></Form.Item>
            <Button type="primary" htmlType="submit" size="small">添加</Button>
            <Button size="small" onClick={() => { setAddStageOpen(false); stageForm.resetFields() }}>取消</Button>
          </Form>
        ) : (
          <Button type="dashed" icon={<PlusOutlined />} block style={{ marginTop: 12 }} onClick={() => setAddStageOpen(true)}>添加新阶段</Button>
        )}
      </Modal>

      {/* ─── Create Task Modal ─── */}
      <Modal title={`新建任务 - ${stages.find((s) => s.id === createStageId)?.name || ''}`} open={createOpen}
        onCancel={() => { setCreateOpen(false); createForm.resetFields() }} onOk={() => createForm.submit()} okText="创建" cancelText="取消" width={520}>
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="title" label="任务标题" rules={[{ required: true, message: '请输入任务标题' }]}><Input placeholder="输入任务标题" /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={3} placeholder="任务详细描述" /></Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="priority" label="优先级" initialValue="MEDIUM" style={{ flex: 1 }}>
              <Select options={Object.entries(TASK_PRIORITY_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
            </Form.Item>
            <Form.Item name="assignee" label="负责人" style={{ flex: 1 }}><Input placeholder="负责人姓名" /></Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="startDate" label="开始日期" style={{ flex: 1 }}><DatePicker style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="endDate" label="截止日期" style={{ flex: 1 }}><DatePicker style={{ width: '100%' }} /></Form.Item>
          </div>
        </Form>
      </Modal>

      {/* ─── Task Detail Drawer ─── */}
      <Drawer title={selectedTask?.title || '任务详情'} open={drawerOpen} onClose={() => { setDrawerOpen(false); setSelectedTask(null) }} width={520}
        extra={<Popconfirm title="确认删除此任务？" onConfirm={() => selectedTask && handleDelete(selectedTask.id)}><Button danger icon={<DeleteOutlined />} size="small">删除</Button></Popconfirm>}>
        {selectedTask && (
          <div>
            <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
              <Select value={selectedTask.stageId} style={{ width: 140 }} onChange={(v) => handleUpdate(selectedTask.id, { stageId: v })}
                options={stages.map((s) => ({ value: s.id, label: <Space><div style={{ width: 10, height: 10, borderRadius: '50%', background: s.color }} />{s.name}</Space> }))} />
              <Select value={selectedTask.priority} style={{ width: 100 }} onChange={(v) => handleUpdate(selectedTask.id, { priority: v })}
                options={Object.entries(TASK_PRIORITY_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
            </div>
            <Form form={editForm} layout="vertical" onValuesChange={(changed) => {
              clearTimeout((window as unknown as Record<string, ReturnType<typeof setTimeout>>).__editTimer)
              ;(window as unknown as Record<string, ReturnType<typeof setTimeout>>).__editTimer = setTimeout(() => { handleUpdate(selectedTask.id, changed) }, 800)
            }}>
              <Form.Item name="title" label="标题"><Input /></Form.Item>
              <Form.Item name="description" label="描述"><Input.TextArea rows={3} /></Form.Item>
              <div style={{ display: 'flex', gap: 16 }}>
                <Form.Item name="assignee" label="负责人" style={{ flex: 1 }}><Input prefix={<UserOutlined />} /></Form.Item>
                <Form.Item name="progress" label="进度" style={{ flex: 1 }}><Slider min={0} max={100} step={5} /></Form.Item>
              </div>
            </Form>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}><SubnodeOutlined /> 子任务 ({selectedTask.children?.length || 0})</div>
              {selectedTask.children?.map((child) => (
                <div key={child.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px', background: '#fafafa', borderRadius: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 13 }}>
                    <Tag style={{ background: child.stage?.color || '#ddd', color: '#fff', border: 'none', fontSize: 11 }}>{child.stage?.name || '?'}</Tag>{child.title}
                  </span>
                  <Progress percent={child.progress} size="small" style={{ width: 80 }} />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <Input size="small" placeholder="添加子任务..." value={subTaskTitle} onChange={(e) => setSubTaskTitle(e.target.value)} onPressEnter={addSubTask} />
                <Button size="small" type="primary" icon={<PlusOutlined />} onClick={addSubTask}>添加</Button>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>
                <PaperClipOutlined /> 附件 ({selectedTask.attachments?.length || 0})
                <span style={{ fontWeight: 'normal', color: '#999', fontSize: 12, marginLeft: 8 }}>上传的文件会自动同步到项目文档</span>
              </div>
              {selectedTask.attachments?.map((att) => (
                <div key={att.id} style={{ display: 'flex', alignItems: 'center', padding: '4px 8px', background: '#fafafa', borderRadius: 6, marginBottom: 4 }}>
                  <a href={att.fileUrl} download={att.fileName} style={{ fontSize: 13 }}>
                    <PaperClipOutlined /> {att.fileName}
                    {att.fileSize && <span style={{ color: '#999', marginLeft: 8 }}>{att.fileSize < 1024 * 1024 ? `${(att.fileSize / 1024).toFixed(0)} KB` : `${(att.fileSize / 1024 / 1024).toFixed(1)} MB`}</span>}
                  </a>
                </div>
              ))}
              <Upload beforeUpload={(file) => { handleUpload(file); return false }} showUploadList={false}>
                <Button size="small" icon={<UploadOutlined />} loading={uploading} style={{ marginTop: 4 }}>上传附件</Button>
              </Upload>
            </div>
          </div>
        )}
      </Drawer>

      {/* ─── Text Import Modal ─── */}
      <Modal
        title="从文本批量导入任务"
        open={importOpen}
        onCancel={() => { setImportOpen(false); setImportText(''); setParsedTasks([]); setImportStep('input') }}
        width="90vw"
        style={{ maxWidth: 720 }}
        footer={importStep === 'input' ? [
          <Button key="cancel" onClick={() => setImportOpen(false)}>取消</Button>,
          <Button key="parse" type="primary" icon={<UnorderedListOutlined />} onClick={handleParsePreview}>解析预览</Button>,
        ] : [
          <Button key="back" onClick={() => setImportStep('input')}>返回编辑</Button>,
          <Button key="import" type="primary" icon={<CheckCircleOutlined />} loading={importing}
            onClick={handleBatchImport}>
            批量创建 {countTasks(parsedTasks).total} 个任务
          </Button>,
        ]}
      >
        {importStep === 'input' ? (
          <div>
            <p style={{ color: '#666', marginBottom: 12 }}>
              每行一个任务，用缩进（Tab 或空格）表示子任务。支持自动识别 <code>@负责人</code> 和 <code>日期范围</code>。
            </p>
            <div style={{ background: '#f6f8fa', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 12, color: '#888', lineHeight: 1.8 }}>
              <div style={{ fontWeight: 600, color: '#333', marginBottom: 4 }}>格式示例：</div>
              <code style={{ whiteSpace: 'pre', display: 'block', fontFamily: 'monospace' }}>
{`机械结构设计 @王芳 4/10-4/20
  底座框架设计 @李明 4/10-4/12
  关节模块选型 @张伟 4/13-4/15
电气系统开发 @赵强 4/15-5/10
  主控板硬件设计 4/15-4/25
  驱动电路设计 @赵强 4/25-5/5
软件开发 5/1-6/1
联调测试 @全体 6/1-6/15`}
              </code>
            </div>
            <Input.TextArea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={12}
              placeholder={`请输入任务列表，每行一个任务，缩进表示子任务...\n\n例如：\n机械结构设计 @王芳 4/10-4/20\n  底座框架设计 @李明 4/10-4/12\n  关节模块选型 4/13-4/15\n电气系统开发 @赵强 4/15-5/10`}
              style={{ fontFamily: 'monospace', fontSize: 13 }}
            />
            <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 12, color: '#666', marginRight: 8 }}>默认阶段：</span>
                <Select size="small" value={importStageId} onChange={setImportStageId} style={{ width: 140 }}
                  options={stages.map((s) => ({ value: s.id, label: s.name }))} />
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 12, color: '#666', marginRight: 8 }}>默认优先级：</span>
                <Select size="small" value={importPriority} onChange={setImportPriority} style={{ width: 100 }}
                  options={Object.entries(TASK_PRIORITY_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: 12, padding: '8px 12px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
              <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
              解析结果：<strong>{countTasks(parsedTasks).parents}</strong> 个主任务，<strong>{countTasks(parsedTasks).children}</strong> 个子任务
            </div>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {parsedTasks.map((task, i) => (
                <div key={i}>
                  {/* Parent task row */}
                  <div
                    onClick={() => setParsedTasks(toggleTaskChecked(parsedTasks, [i]))}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                      background: task.checked ? '#fff' : '#fafafa', borderRadius: 6, marginBottom: 2,
                      cursor: 'pointer', opacity: task.checked ? 1 : 0.5,
                      border: '1px solid #f0f0f0',
                    }}
                  >
                    <input type="checkbox" checked={task.checked} readOnly style={{ marginRight: 4 }} />
                    <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{task.title}</span>
                    {task.assignee && <Tag icon={<UserOutlined />} color="blue" style={{ margin: 0, fontSize: 11 }}>{task.assignee}</Tag>}
                    {(task.startDate || task.endDate) && (
                      <Tag icon={<CalendarOutlined />} color="cyan" style={{ margin: 0, fontSize: 11 }}>
                        {task.startDate ? new Date(task.startDate).toLocaleDateString('zh-CN') : '?'}
                        {task.endDate ? ` ~ ${new Date(task.endDate).toLocaleDateString('zh-CN')}` : ''}
                      </Tag>
                    )}
                  </div>
                  {/* Children task rows */}
                  {task.children.map((child, j) => (
                    <div
                      key={j}
                      onClick={() => setParsedTasks(toggleTaskChecked(parsedTasks, [i, j]))}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px 6px 36px',
                        background: child.checked ? '#fff' : '#fafafa', borderRadius: 6, marginBottom: 2,
                        cursor: 'pointer', opacity: child.checked ? 1 : 0.5,
                        border: '1px solid #f5f5f5',
                      }}
                    >
                      <input type="checkbox" checked={child.checked} readOnly style={{ marginRight: 4 }} />
                      <SubnodeOutlined style={{ color: '#bbb', fontSize: 12 }} />
                      <span style={{ flex: 1, fontSize: 13 }}>{child.title}</span>
                      {child.assignee && <Tag icon={<UserOutlined />} color="blue" style={{ margin: 0, fontSize: 11 }}>{child.assignee}</Tag>}
                      {(child.startDate || child.endDate) && (
                        <Tag icon={<CalendarOutlined />} color="cyan" style={{ margin: 0, fontSize: 11 }}>
                          {child.startDate ? new Date(child.startDate).toLocaleDateString('zh-CN') : '?'}
                          {child.endDate ? ` ~ ${new Date(child.endDate).toLocaleDateString('zh-CN')}` : ''}
                        </Tag>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
