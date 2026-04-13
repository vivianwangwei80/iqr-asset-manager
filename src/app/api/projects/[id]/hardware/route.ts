import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { attachHardwareSchema, batchAttachHardwareSchema } from '@/lib/validators'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const items = await prisma.projectHardware.findMany({
    where: { projectId: id },
    include: { hardware: true },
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

  // Try batch format first
  const batchParsed = batchAttachHardwareSchema.safeParse(body)
  if (batchParsed.success) {
    const { hardwareIds, quantity, notes, purchaseDate } = batchParsed.data
    const results = []
    let skipped = 0

    for (const hardwareId of hardwareIds) {
      try {
        const item = await prisma.projectHardware.create({
          data: {
            projectId: id,
            hardwareId,
            quantity: quantity || 1,
            notes: notes || null,
            purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
          },
          include: { hardware: true },
        })
        results.push(item)
      } catch {
        skipped++ // already linked
      }
    }

    return Response.json({ items: results, added: results.length, skipped }, { status: 201 })
  }

  // Fallback to single format
  const parsed = attachHardwareSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const item = await prisma.projectHardware.create({
    data: {
      projectId: id,
      hardwareId: parsed.data.hardwareId,
      quantity: parsed.data.quantity || 1,
      notes: parsed.data.notes || null,
      purchaseDate: parsed.data.purchaseDate ? new Date(parsed.data.purchaseDate) : null,
    },
    include: { hardware: true },
  })

  return Response.json(item, { status: 201 })
}
