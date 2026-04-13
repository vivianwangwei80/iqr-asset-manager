import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/reports/personal/by-project?projectId=xxx
 * Returns personal weekly reports for all engineers involved in a project.
 */
export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get('projectId')
  if (!projectId) return Response.json({ error: '缺少项目ID' }, { status: 400 })

  // Find all engineers involved in this project's tasks
  const tasks = await prisma.task.findMany({
    where: { projectId },
    select: { assignee: true },
  })

  const engineerNames = new Set<string>()
  tasks.forEach(t => {
    if (t.assignee) {
      t.assignee.split(/[,，、]/).map(n => n.trim()).filter(Boolean).forEach(n => engineerNames.add(n))
    }
  })

  // Also include the project's sales person
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { engineer: true },
  })
  if (project?.engineer) engineerNames.add(project.engineer)

  if (engineerNames.size === 0) return Response.json([])

  // Get personal reports for these engineers
  const reports = await prisma.personalWeeklyReport.findMany({
    where: { engineerName: { in: [...engineerNames] } },
    select: { id: true, engineerName: true, weekStart: true, weekEnd: true },
    orderBy: { weekStart: 'desc' },
  })

  return Response.json(reports)
}
