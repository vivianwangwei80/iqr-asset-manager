import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/reports — List all weekly reports
 * Query params: ?projectNumber=2025-042 (optional, filter by project)
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const projectNumber = searchParams.get('projectNumber')

  const where: Record<string, unknown> = {}

  if (projectNumber) {
    where.items = {
      some: {
        project: {
          projectNumber: { contains: projectNumber, mode: 'insensitive' },
        },
      },
    }
  }

  const reports = await prisma.weeklyReport.findMany({
    where,
    orderBy: { weekStart: 'desc' },
    include: {
      items: {
        include: {
          project: {
            select: { id: true, projectNumber: true, name: true, engineer: true, clientName: true },
          },
        },
        orderBy: { riskLevel: 'desc' }, // CRITICAL first
      },
    },
  })

  return Response.json(reports)
}

/**
 * PATCH /api/reports — Update a report item or add a manual project
 * Body: { itemId, currentWork, nextWeekPlan, riskNotes } — update existing item
 *   OR: { reportId, projectName, currentWork, nextWeekPlan } — add manual project
 */
export async function PATCH(request: NextRequest) {
  const body = await request.json()

  // Add manual project to a report
  if (body.reportId && body.projectName) {
    const addSchema = z.object({
      reportId: z.string().min(1, 'reportId不能为空'),
      projectName: z.string().min(1, '项目名称不能为空'),
    })
    const validation = addSchema.safeParse(body)
    if (!validation.success) {
      return Response.json({ error: validation.error.issues[0].message }, { status: 400 })
    }

    const item = await prisma.weeklyReportItem.create({
      data: {
        report: { connect: { id: body.reportId } },
        projectName: body.projectName,
        currentWork: body.currentWork || '[]',
        nextWeekPlan: body.nextWeekPlan || '[]',
        riskLevel: 'NORMAL',
        statsJson: '{}',
      },
      include: {
        project: { select: { id: true, projectNumber: true, name: true, engineer: true, clientName: true } },
      },
    })
    return Response.json(item)
  }

  // Update existing item
  if (body.itemId) {
    const updateSchema = z.object({
      itemId: z.string().min(1, 'itemId不能为空'),
    })
    const validation = updateSchema.safeParse(body)
    if (!validation.success) {
      return Response.json({ error: validation.error.issues[0].message }, { status: 400 })
    }

    const data: Record<string, unknown> = {}
    if (body.currentWork !== undefined) data.currentWork = typeof body.currentWork === 'string' ? body.currentWork : JSON.stringify(body.currentWork)
    if (body.nextWeekPlan !== undefined) data.nextWeekPlan = typeof body.nextWeekPlan === 'string' ? body.nextWeekPlan : JSON.stringify(body.nextWeekPlan)
    if (body.riskNotes !== undefined) data.riskNotes = body.riskNotes
    if (body.riskLevel !== undefined) data.riskLevel = body.riskLevel

    const item = await prisma.weeklyReportItem.update({
      where: { id: body.itemId },
      data,
      include: {
        project: { select: { id: true, projectNumber: true, name: true, engineer: true, clientName: true } },
      },
    })
    return Response.json(item)
  }

  return Response.json({ error: '缺少参数' }, { status: 400 })
}
