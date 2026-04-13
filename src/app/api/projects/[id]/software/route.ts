import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { attachSoftwareSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const items = await prisma.projectSoftware.findMany({
    where: { projectId: id },
    include: { software: true, softwareVersion: true },
  })

  return Response.json(items)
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
  const parsed = attachSoftwareSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const item = await prisma.projectSoftware.create({
    data: {
      projectId: id,
      ...parsed.data,
    },
    include: { software: true, softwareVersion: true },
  })

  return Response.json(item, { status: 201 })
}
