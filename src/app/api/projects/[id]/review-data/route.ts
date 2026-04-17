import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/projects/[id]/review-data?type=THIS_WEEK|DATE_RANGE|ALL&start=...&end=...
 * 从周报中汇总生成项目回顾数据（不保存，仅返回预览）
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get('type') || 'THIS_WEEK'
  const start = searchParams.get('start')
  const end = searchParams.get('end')

  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, projectNumber: true, name: true, engineer: true },
  })
  if (!project) {
    return Response.json({ error: '项目不存在' }, { status: 404 })
  }

  // Build date filter for weekly report items
  let dateFilter: Record<string, unknown> = {}
  if (type === 'THIS_WEEK') {
    const now = new Date()
    const day = now.getDay()
    const monday = new Date(now)
    monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
    monday.setHours(0, 0, 0, 0)
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    sunday.setHours(23, 59, 59, 999)
    dateFilter = { weekStart: { gte: monday, lte: sunday } }
  } else if (type === 'DATE_RANGE' && start && end) {
    dateFilter = {
      weekStart: { gte: new Date(start) },
      weekEnd: { lte: new Date(end) },
    }
  }
  // type === 'ALL': no date filter

  // Get company weekly report items for this project
  const companyItems = await prisma.weeklyReportItem.findMany({
    where: {
      projectId: id,
      report: dateFilter,
    },
    include: {
      report: { select: { weekStart: true, weekEnd: true } },
    },
    orderBy: { report: { weekStart: 'asc' } },
  })

  // Get personal weekly reports for engineers involved in this project
  const tasks = await prisma.task.findMany({
    where: { projectId: id },
    select: { assignee: true },
  })
  const engineerNames = new Set<string>()
  tasks.forEach(t => {
    if (t.assignee) {
      t.assignee.split(/[,，、]/).map(n => n.trim()).filter(Boolean).forEach(n => engineerNames.add(n))
    }
  })
  if (project.engineer) engineerNames.add(project.engineer)

  const personalItems = engineerNames.size > 0
    ? await prisma.personalWeeklyReport.findMany({
        where: {
          engineerName: { in: [...engineerNames] },
          ...(Object.keys(dateFilter).length > 0 ? dateFilter : {}),
        },
        select: {
          id: true, engineerName: true, weekStart: true, weekEnd: true,
          lastWeekReview: true, thisWeekPlan: true, notes: true,
        },
        orderBy: { weekStart: 'asc' },
      })
    : []

  // Build structured review data
  const companyReview = companyItems.map(item => ({
    weekStart: item.report.weekStart,
    weekEnd: item.report.weekEnd,
    currentWork: parseJsonItems(item.currentWork),
    nextWeekPlan: parseJsonItems(item.nextWeekPlan),
    riskLevel: item.riskLevel,
    riskNotes: item.riskNotes,
  }))

  const personalReview = personalItems.map(item => ({
    engineerName: item.engineerName,
    weekStart: item.weekStart,
    weekEnd: item.weekEnd,
    lastWeekReview: parseJsonItems(item.lastWeekReview),
    thisWeekPlan: parseJsonItems(item.thisWeekPlan),
    notes: item.notes,
  }))

  return Response.json({
    project,
    type,
    rangeStart: start || null,
    rangeEnd: end || null,
    companyReview,
    personalReview,
    weekCount: new Set(companyItems.map(i => i.report.weekStart.toISOString())).size,
  })
}

function parseJsonItems(text: string): string[] {
  try {
    const arr = JSON.parse(text)
    if (Array.isArray(arr)) return arr.map((i: { content?: string }) => i.content || String(i)).filter(Boolean)
  } catch { /* not JSON */ }
  return text ? [text] : []
}
