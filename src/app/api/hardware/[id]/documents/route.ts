import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const documents = await prisma.hardwareDocument.findMany({
    where: { hardwareId: id },
    orderBy: { createdAt: 'desc' },
  })
  return Response.json(documents)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()

  const title = body.title?.trim()
  const uploadedBy = body.uploadedBy?.trim()

  if (!title) {
    return Response.json({ error: '文档标题不能为空' }, { status: 400 })
  }
  if (!uploadedBy) {
    return Response.json({ error: '请填写上传人' }, { status: 400 })
  }
  if (!body.fileUrl && !body.externalUrl) {
    return Response.json({ error: '请上传文件或提供链接' }, { status: 400 })
  }

  const document = await prisma.hardwareDocument.create({
    data: {
      hardwareId: id,
      title,
      fileUrl: body.fileUrl || null,
      fileName: body.fileName || null,
      fileSize: body.fileSize || null,
      externalUrl: body.externalUrl || null,
      uploadedBy,
    },
  })

  return Response.json(document, { status: 201 })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: hardwareId } = await params
  const body = await request.json()
  const parsed = z.object({ id: z.string().min(1) }).safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: '缺少有效ID' }, { status: 400 })
  }
  const docId = parsed.data.id

  const doc = await prisma.hardwareDocument.findUnique({ where: { id: docId } })
  if (!doc || doc.hardwareId !== hardwareId) {
    return Response.json({ error: '文档不存在' }, { status: 404 })
  }

  await prisma.hardwareDocument.delete({ where: { id: docId } })
  return Response.json({ success: true })
}
