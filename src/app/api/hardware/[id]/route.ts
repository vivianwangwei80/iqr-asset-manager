import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateHardwareSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const hardware = await prisma.hardware.findUnique({
    where: { id },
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
    return Response.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const hardware = await prisma.hardware.update({ where: { id }, data: parsed.data })
  return Response.json(hardware)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await prisma.hardware.delete({ where: { id } })
  return Response.json({ success: true })
}
