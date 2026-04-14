import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSoftwareSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const software = await prisma.software.findFirst({
    where: { id, deletedAt: null },
    include: {
      versions: {
        orderBy: { createdAt: 'desc' },
        include: {
          projectLinks: {
            include: { project: true },
          },
          hardwareLinks: {
            include: { hardware: true },
          },
        },
      },
      projects: {
        include: { project: true, softwareVersion: true },
      },
      documents: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!software) {
    return Response.json({ error: '软件不存在' }, { status: 404 })
  }

  return Response.json(software)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const parsed = createSoftwareSchema.partial().safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const software = await prisma.software.update({
    where: { id },
    data: parsed.data,
  })

  return Response.json(software)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const existing = await prisma.software.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: '软件不存在' }, { status: 404 })
  }
  await prisma.software.update({ where: { id }, data: { deletedAt: new Date() } })
  return Response.json({ success: true })
}
