import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * POST /api/reports/generate
 * Query: ?mode=overwrite|merge (default: overwrite)
 *
 * currentWork / nextWeekPlan are stored as JSON arrays:
 *   [{ "content": "...", "source": "system"|"manual" }]
 */
export async function POST(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get('mode') || 'overwrite'
  const now = new Date()

  const day = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)

  // Check existing report
  const existing = await prisma.weeklyReport.findUnique({
    where: { weekStart: monday },
    include: { items: true },
  })

  // Build a map of existing manual items per project for merge mode
  const existingManualMap = new Map<string, { currentWork: unknown[]; nextWeekPlan: unknown[]; riskNotes: string | null }>()
  const existingManualProjects: typeof existing extends null ? never : NonNullable<typeof existing>['items'] = []
  if (existing && mode === 'merge') {
    for (const item of existing.items) {
      const key = item.projectId || item.projectName || ''
      const cw = JSON.parse(item.currentWork || '[]')
      const np = JSON.parse(item.nextWeekPlan || '[]')
      existingManualMap.set(key, {
        currentWork: cw.filter((i: { source: string }) => i.source === 'manual'),
        nextWeekPlan: np.filter((i: { source: string }) => i.source === 'manual'),
        riskNotes: item.riskNotes,
      })
      // Collect manually added projects (no projectId)
      if (!item.projectId && item.projectName) {
        existingManualProjects.push(item)
      }
    }
  }

  // Delete existing report
  if (existing) {
    await prisma.weeklyReport.delete({ where: { id: existing.id } })
  }

  // Get active projects with tasks
  const projects = await prisma.project.findMany({
    where: { status: 'ACTIVE' },
    include: {
      tasks: { include: { stage: true, children: { include: { stage: true } } } },
    },
  })

  const stages = await prisma.taskStage.findMany({ orderBy: { sortOrder: 'asc' } })
  const finalStageIds = new Set(stages.filter((s) => s.isFinal).map((s) => s.id))

  // Engineer workload
  const engineerWorkload: Record<string, number> = {}
  for (const project of projects) {
    for (const task of project.tasks) {
      if (task.assignee && !finalStageIds.has(task.stageId)) {
        engineerWorkload[task.assignee] = (engineerWorkload[task.assignee] || 0) + 1
      }
    }
  }

  const nextWeekEnd = new Date(sunday)
  nextWeekEnd.setDate(nextWeekEnd.getDate() + 7)

  type ItemData = {
    projectId: string | null
    projectName: string | null
    currentWork: string
    nextWeekPlan: string
    riskLevel: 'NORMAL' | 'WARNING' | 'CRITICAL'
    riskNotes: string | null
    statsJson: string
  }
  const reportItems: ItemData[] = []

  for (const project of projects) {
    const allTasks = project.tasks
    const topTasks = allTasks.filter((t) => !t.parentId)
    const completedTasks = topTasks.filter((t) => finalStageIds.has(t.stageId))
    const activeTasks = topTasks.filter((t) => !finalStageIds.has(t.stageId))
    const overdueTasks = activeTasks.filter((t) => t.endDate && new Date(t.endDate) < now)
    const severelyOverdue = overdueTasks.filter((t) => {
      return (now.getTime() - new Date(t.endDate!).getTime()) / 86400000 >= 14
    })
    const approachingDeadline = activeTasks.filter((t) => {
      if (!t.endDate) return false
      const end = new Date(t.endDate)
      return end >= now && end <= nextWeekEnd
    })

    // Build JSON arrays
    const currentWorkItems: { content: string; source: string }[] = []
    for (const task of activeTasks) {
      const stage = task.stage?.name || '未知'
      const assignee = task.assignee ? `（${task.assignee}）` : ''
      const progress = task.progress > 0 ? ` 进度${task.progress}%` : ''
      currentWorkItems.push({ content: `[${stage}] ${task.title}${assignee}${progress}`, source: 'system' })
    }
    if (completedTasks.length > 0) {
      currentWorkItems.push({ content: `已完成：${completedTasks.map((t) => t.title).join('、')}`, source: 'system' })
    }
    if (currentWorkItems.length === 0) {
      currentWorkItems.push({ content: '暂无任务', source: 'system' })
    }

    const nextWeekItems: { content: string; source: string }[] = []
    for (const task of approachingDeadline) {
      const endStr = new Date(task.endDate!).toLocaleDateString('zh-CN')
      const assignee = task.assignee ? `（${task.assignee}）` : ''
      nextWeekItems.push({ content: `[截止${endStr}] ${task.title}${assignee} — 需重点推进`, source: 'system' })
    }
    const otherActive = activeTasks.filter((t) => !approachingDeadline.includes(t) && !overdueTasks.includes(t))
    for (const task of otherActive.slice(0, 5)) {
      const assignee = task.assignee ? `（${task.assignee}）` : ''
      nextWeekItems.push({ content: `${task.title}${assignee} — 持续推进`, source: 'system' })
    }
    for (const task of overdueTasks) {
      const days = Math.floor((now.getTime() - new Date(task.endDate!).getTime()) / 86400000)
      const assignee = task.assignee ? `（${task.assignee}）` : ''
      nextWeekItems.push({ content: `[逾期${days}天] ${task.title}${assignee} — 需尽快完成`, source: 'system' })
    }
    if (nextWeekItems.length === 0) {
      nextWeekItems.push({ content: '按计划推进各项任务', source: 'system' })
    }

    // Merge manual items if merge mode
    const manual = existingManualMap.get(project.id)
    if (manual) {
      currentWorkItems.push(...(manual.currentWork as { content: string; source: string }[]))
      nextWeekItems.push(...(manual.nextWeekPlan as { content: string; source: string }[]))
    }

    // Risk assessment
    let riskLevel: 'NORMAL' | 'WARNING' | 'CRITICAL' = 'NORMAL'
    const riskReasons: string[] = []
    if (severelyOverdue.length > 0) {
      riskLevel = 'CRITICAL'
      for (const t of severelyOverdue) {
        const d = Math.floor((now.getTime() - new Date(t.endDate!).getTime()) / 86400000)
        riskReasons.push(`「${t.title}」已逾期${d}天（超过2周）`)
      }
    }
    for (const task of approachingDeadline) {
      if (task.assignee && (engineerWorkload[task.assignee] || 0) >= 3) {
        riskLevel = 'CRITICAL'
        riskReasons.push(`「${task.title}」即将到期，负责人${task.assignee}同时有${engineerWorkload[task.assignee]}个任务在并行`)
      }
    }
    if (riskLevel !== 'CRITICAL' && overdueTasks.length > 0) {
      riskLevel = 'WARNING'
      for (const t of overdueTasks) {
        riskReasons.push(`「${t.title}」已逾期${Math.floor((now.getTime() - new Date(t.endDate!).getTime()) / 86400000)}天`)
      }
    }
    if (riskLevel === 'NORMAL' && approachingDeadline.length > 0) {
      riskLevel = 'WARNING'
      for (const t of approachingDeadline) {
        riskReasons.push(`「${t.title}」将在${Math.ceil((new Date(t.endDate!).getTime() - now.getTime()) / 86400000)}天内到期`)
      }
    }

    const stats = {
      total: topTasks.length, completed: completedTasks.length,
      inProgress: activeTasks.length, overdue: overdueTasks.length,
      approachingDeadline: approachingDeadline.length,
      engineerWorkload: Object.fromEntries(
        Object.entries(engineerWorkload).filter(([eng]) => allTasks.some((t) => t.assignee === eng))
      ),
    }

    reportItems.push({
      projectId: project.id, projectName: null,
      currentWork: JSON.stringify(currentWorkItems),
      nextWeekPlan: JSON.stringify(nextWeekItems),
      riskLevel,
      riskNotes: riskReasons.length > 0 ? riskReasons.join('\n') : (manual?.riskNotes || null),
      statsJson: JSON.stringify(stats),
    })
  }

  // Re-add manually created projects in merge mode
  if (mode === 'merge') {
    for (const item of existingManualProjects) {
      reportItems.push({
        projectId: null,
        projectName: item.projectName,
        currentWork: item.currentWork,
        nextWeekPlan: item.nextWeekPlan,
        riskLevel: item.riskLevel as 'NORMAL' | 'WARNING' | 'CRITICAL',
        riskNotes: item.riskNotes,
        statsJson: item.statsJson || '{}',
      })
    }
  }

  const report = await prisma.weeklyReport.create({
    data: {
      weekStart: monday, weekEnd: sunday,
      items: { create: reportItems },
    },
    include: {
      items: {
        include: { project: { select: { id: true, projectNumber: true, name: true, engineer: true, clientName: true } } },
      },
    },
  })

  return Response.json(report, { status: 201 })
}
