import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { DEFAULT_ENGINEER_ORDER } from '@/lib/constants'

/**
 * GET /api/reports/personal?weekStart=2026-03-30T00:00:00.000Z
 * Get all personal reports for a given week.
 * If no weekStart, returns the latest week's reports.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const weekStartParam = searchParams.get('weekStart')

  let weekStart: Date

  if (weekStartParam) {
    weekStart = new Date(weekStartParam)
  } else {
    // Find the latest week
    const latest = await prisma.personalWeeklyReport.findFirst({
      orderBy: { weekStart: 'desc' },
      select: { weekStart: true },
    })
    if (!latest) {
      return Response.json([])
    }
    weekStart = latest.weekStart
  }

  const reports = await prisma.personalWeeklyReport.findMany({
    where: { weekStart },
  })

  // Sort: DEFAULT_ENGINEER_ORDER first (by index), then others alphabetically
  reports.sort((a, b) => {
    const ai = DEFAULT_ENGINEER_ORDER.indexOf(a.engineerName)
    const bi = DEFAULT_ENGINEER_ORDER.indexOf(b.engineerName)
    if (ai >= 0 && bi >= 0) return ai - bi
    if (ai >= 0) return -1
    if (bi >= 0) return 1
    return a.engineerName.localeCompare(b.engineerName)
  })

  return Response.json(reports)
}

/**
 * PATCH /api/reports/personal
 * Update a personal report (add/edit items, notes).
 */
export async function PATCH(request: NextRequest) {
  const body = await request.json()

  const patchSchema = z.object({
    id: z.string().min(1, '缺少报告ID'),
    lastWeekReview: z.union([z.string(), z.array(z.unknown())]).optional(),
    thisWeekPlan: z.union([z.string(), z.array(z.unknown())]).optional(),
    notes: z.string().optional(),
  })
  const validation = patchSchema.safeParse(body)
  if (!validation.success) {
    return Response.json({ error: validation.error.issues[0].message }, { status: 400 })
  }

  const { id, lastWeekReview, thisWeekPlan, notes } = validation.data

  const existing = await prisma.personalWeeklyReport.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: '报告不存在' }, { status: 404 })
  }

  const data: Record<string, unknown> = {}
  if (lastWeekReview !== undefined) data.lastWeekReview = typeof lastWeekReview === 'string' ? lastWeekReview : JSON.stringify(lastWeekReview)
  if (thisWeekPlan !== undefined) data.thisWeekPlan = typeof thisWeekPlan === 'string' ? thisWeekPlan : JSON.stringify(thisWeekPlan)
  if (notes !== undefined) data.notes = notes

  const report = await prisma.personalWeeklyReport.update({
    where: { id },
    data,
  })

  return Response.json(report)
}
