import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const drivers = await prisma.hardwareDriver.findMany({
    where: { hardwareId: id },
    orderBy: { createdAt: 'desc' },
  })
  return Response.json(drivers)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()

  const name = body.name?.trim()
  const uploadedBy = body.uploadedBy?.trim()

  if (!name) {
    return Response.json({ error: '驱动名称不能为空' }, { status: 400 })
  }
  if (!uploadedBy) {
    return Response.json({ error: '请填写上传人' }, { status: 400 })
  }
  if (!body.githubUrl && !body.fileUrl) {
    return Response.json({ error: '请提供 GitHub 链接或上传驱动文件' }, { status: 400 })
  }

  const driver = await prisma.hardwareDriver.create({
    data: {
      hardwareId: id,
      name,
      description: body.description || null,
      githubUrl: body.githubUrl || null,
      fileUrl: body.fileUrl || null,
      fileName: body.fileName || null,
      fileSize: body.fileSize || null,
      version: body.version || null,
      uploadedBy,
    },
  })

  return Response.json(driver, { status: 201 })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: hardwareId } = await params
  const body = await request.json()
  const driverId = body?.id

  if (!driverId) {
    return Response.json({ error: '缺少驱动ID' }, { status: 400 })
  }

  const driver = await prisma.hardwareDriver.findUnique({ where: { id: driverId } })
  if (!driver || driver.hardwareId !== hardwareId) {
    return Response.json({ error: '驱动不存在' }, { status: 404 })
  }

  await prisma.hardwareDriver.delete({ where: { id: driverId } })
  return Response.json({ success: true })
}
