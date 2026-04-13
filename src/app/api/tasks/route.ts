import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createTaskSchema } from '@/lib/validators'

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams
  const projectId = sp.get('projectId')
  const stageId = sp.get('stageId')
  const priority = sp.get('priority')
  const assignee = sp.get('assignee')
  const parentId = sp.get('parentId')
  const topLevelOnly = sp.get('topLevel') === 'true'

  const where: Record<string, unknown> = {}
  if (projectId) where.projectId = projectId
  if (stageId) where.stageId = stageId
  if (priority) where.priority = priority
  if (assignee) where.assignee = assignee
  if (parentId) where.parentId = parentId
  if (topLevelOnly) where.parentId = null

  const tasks = await prisma.task.findMany({
    where,
    include: {
      project: { select: { id: true, name: true, projectNumber: true } },
      stage: true,
      children: {
        select: { id: true, title: true, stageId: true, priority: true, assignee: true, progress: true },
        orderBy: { sortOrder: 'asc' },
      },
      _count: { select: { children: true, attachments: true } },
    },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })

  return Response.json(tasks)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createTaskSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const task = await prisma.task.create({
    data: parsed.data,
    include: {
      project: { select: { id: true, name: true, projectNumber: true } },
      stage: true,
    },
  })

  return Response.json(task, { status: 201 })
}
