import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateHardwareSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const hardware = await prisma.hardware.findFirst({
    where: { id, deletedAt: null },
    include: {
      projects: {
        include: { project: true },
      },
      softwareLinks: {
        include: { softwareVersion: { include: { software: true } } },
      },
      documents: { orderBy: { createdAt: 'desc' } },
      drivers: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!hardware) {
    return Response.json({ error: '硬件不存在' }, { status: 404 })
  }

  return Response.json(hardware)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const parsed = updateHardwareSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const hardware = await prisma.hardware.update({ where: { id }, data: parsed.data })
  return Response.json(hardware)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const existing = await prisma.hardware.findUnique({
    where: { id },
    include: { _count: { select: { projects: true, softwareLinks: true } } },
  })
  if (!existing) {
    return Response.json({ error: '硬件不存在' }, { status: 404 })
  }
  await prisma.hardware.update({ where: { id }, data: { deletedAt: new Date() } })
  return Response.json({ success: true })
}
