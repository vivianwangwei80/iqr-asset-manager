import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateProjectSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const project = await prisma.project.findFirst({
    where: { id, deletedAt: null },
    include: {
      phaseDocuments: { orderBy: [{ phase: 'asc' }, { sortOrder: 'asc' }] },
      hardware: {
        include: { hardware: true },
      },
      software: {
        include: {
          software: true,
          softwareVersion: true,
        },
      },
    },
  })

  if (!project) {
    return Response.json({ error: '项目不存在' }, { status: 404 })
  }

  return Response.json(project)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const parsed = updateProjectSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const data: Record<string, unknown> = { ...parsed.data }
  if (parsed.data.startDate !== undefined) {
    data.startDate = parsed.data.startDate ? new Date(parsed.data.startDate) : null
  }
  if (parsed.data.endDate !== undefined) {
    data.endDate = parsed.data.endDate ? new Date(parsed.data.endDate) : null
  }

  const project = await prisma.project.update({ where: { id }, data })
  return Response.json(project)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const existing = await prisma.project.findUnique({
    where: { id },
    include: { _count: { select: { tasks: true, hardware: true, software: true } } },
  })
  if (!existing) {
    return Response.json({ error: '项目不存在' }, { status: 404 })
  }
  await prisma.project.update({ where: { id }, data: { deletedAt: new Date() } })
  return Response.json({ success: true })
}
