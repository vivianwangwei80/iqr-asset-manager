import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; swId: string }> }
) {
  const { id, swId } = await params
  const record = await prisma.projectSoftware.findUnique({ where: { id: swId } })
  if (!record || record.projectId !== id) {
    return Response.json({ error: '记录不存在' }, { status: 404 })
  }

  await prisma.projectSoftware.delete({ where: { id: swId } })
  return Response.json({ success: true })
}
