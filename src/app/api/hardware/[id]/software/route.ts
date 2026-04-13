import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { linkHardwareSoftwareSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const links = await prisma.hardwareSoftware.findMany({
    where: { hardwareId: id },
    include: { softwareVersion: { include: { software: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return Response.json(links)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const parsed = linkHardwareSoftwareSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const link = await prisma.hardwareSoftware.create({
    data: {
      hardwareId: id,
      ...parsed.data,
    },
    include: { softwareVersion: { include: { software: true } } },
  })

  return Response.json(link, { status: 201 })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { softwareVersionId } = await request.json()

  if (!softwareVersionId || typeof softwareVersionId !== 'string') {
    return Response.json({ error: '缺少软件版本ID' }, { status: 400 })
  }

  await prisma.hardwareSoftware.delete({
    where: {
      hardwareId_softwareVersionId: {
        hardwareId: id,
        softwareVersionId,
      },
    },
  })

  return Response.json({ success: true })
}
