import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateTaskSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true, projectNumber: true } },
      stage: true,
      parent: { select: { id: true, title: true } },
      children: {
        orderBy: { sortOrder: 'asc' },
        include: { stage: true, _count: { select: { children: true } } },
      },
      predecessors: {
        include: { predecessor: { select: { id: true, title: true, stageId: true } } },
      },
      successors: {
        include: { successor: { select: { id: true, title: true, stageId: true } } },
      },
      attachments: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!task) {
    return Response.json({ error: '任务不存在' }, { status: 404 })
  }

  return Response.json(task)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const parsed = updateTaskSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const task = await prisma.task.update({
    where: { id },
    data: parsed.data,
    include: {
      project: { select: { id: true, name: true, projectNumber: true } },
      stage: true,
    },
  })

  return Response.json(task)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const existing = await prisma.task.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: '任务不存在' }, { status: 404 })
  }
  await prisma.task.delete({ where: { id } })
  return Response.json({ success: true })
}
