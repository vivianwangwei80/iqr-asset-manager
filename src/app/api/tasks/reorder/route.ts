import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const batchSchema = z.object({
  tasks: z.array(z.object({
    id: z.string().min(1),
    stageId: z.string().optional(),
    sortOrder: z.number().int().optional(),
  })),
})

export async function PATCH(request: NextRequest) {
  const body = await request.json()
  const parsed = batchSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  await prisma.$transaction(
    parsed.data.tasks.map((t) =>
      prisma.task.update({
        where: { id: t.id },
        data: {
          ...(t.stageId !== undefined && { stageId: t.stageId }),
          ...(t.sortOrder !== undefined && { sortOrder: t.sortOrder }),
        },
      })
    )
  )

  return Response.json({ success: true })
}
