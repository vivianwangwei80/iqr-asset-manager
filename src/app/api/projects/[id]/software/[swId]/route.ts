import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; swId: string }> }
) {
  const { swId } = await params
  await prisma.projectSoftware.delete({ where: { id: swId } })
  return Response.json({ success: true })
}
