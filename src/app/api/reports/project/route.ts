import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/reports/project?projectNumber=IQR-2025-042
 * Get all weekly report items for a specific project, for historical review.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const projectNumber = searchParams.get('projectNumber')
  const projectId = searchParams.get('projectId')

  if (!projectNumber && !projectId) {
    return Response.json({ error: '请提供项目编号或项目ID' }, { status: 400 })
  }

  // Find project
  const project = projectId
    ? await prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true, projectNumber: true, name: true, status: true, engineer: true, clientName: true, startDate: true, endDate: true },
      })
    : await prisma.project.findFirst({
        where: { projectNumber: { contains: projectNumber!, mode: 'insensitive' } },
        select: { id: true, projectNumber: true, name: true, status: true, engineer: true, clientName: true, startDate: true, endDate: true },
      })

  if (!project) {
    return Response.json({ error: '未找到匹配的项目' }, { status: 404 })
  }

  // Get all report items for this project with their parent report dates
  const items = await prisma.weeklyReportItem.findMany({
    where: { projectId: project.id },
    include: {
      report: { select: { id: true, weekStart: true, weekEnd: true, generatedAt: true } },
    },
    orderBy: { report: { weekStart: 'desc' } },
  })

  return Response.json({ project, items })
}
