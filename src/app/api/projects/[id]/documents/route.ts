import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createDocumentSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) {
    return Response.json({ error: '项目不存在' }, { status: 404 })
  }

  const phase = request.nextUrl.searchParams.get('phase')

  const where: Record<string, unknown> = { projectId: id }
  if (phase) where.phase = phase

  const documents = await prisma.projectPhaseDocument.findMany({
    where,
    orderBy: [{ phase: 'asc' }, { sortOrder: 'asc' }],
  })

  return Response.json(documents)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) {
    return Response.json({ error: '项目不存在' }, { status: 404 })
  }

  const body = await request.json()
  const parsed = createDocumentSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const document = await prisma.projectPhaseDocument.create({
    data: {
      ...parsed.data,
      projectId: id,
    },
  })

  return Response.json(document, { status: 201 })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params

  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) {
    return Response.json({ error: '项目不存在' }, { status: 404 })
  }

  const body = await request.json()
  const docId = body?.id

  if (!docId || typeof docId !== 'string') {
    return Response.json({ error: '缺少文档ID' }, { status: 400 })
  }

  const doc = await prisma.projectPhaseDocument.findUnique({
    where: { id: docId },
  })

  if (!doc || doc.projectId !== projectId) {
    return Response.json({ error: '文档不存在' }, { status: 404 })
  }

  await prisma.projectPhaseDocument.delete({ where: { id: docId } })

  return Response.json({ success: true })
}
