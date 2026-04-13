import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; hwId: string }> }
) {
  const { id, hwId } = await params
  const record = await prisma.projectHardware.findUnique({ where: { id: hwId } })
  if (!record || record.projectId !== id) {
    return Response.json({ error: '记录不存在' }, { status: 404 })
  }

  const body = await request.json()

  const data: Record<string, unknown> = {}
  if ('purchaseDate' in body) {
    data.purchaseDate = body.purchaseDate ? new Date(body.purchaseDate) : null
  }
  if ('quantity' in body) {
    data.quantity = body.quantity
  }
  if ('notes' in body) {
    data.notes = body.notes
  }

  const item = await prisma.projectHardware.update({
    where: { id: hwId },
    data,
    include: { hardware: true },
  })

  return Response.json(item)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; hwId: string }> }
) {
  const { id, hwId } = await params
  const record = await prisma.projectHardware.findUnique({ where: { id: hwId } })
  if (!record || record.projectId !== id) {
    return Response.json({ error: '记录不存在' }, { status: 404 })
  }

  await prisma.projectHardware.delete({ where: { id: hwId } })
  return Response.json({ success: true })
}
