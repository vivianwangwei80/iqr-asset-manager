import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = z.object({ projectIds: z.array(z.string().min(1)) }).safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: '无效的项目ID列表' }, { status: 400 })
  }
  const { projectIds } = parsed.data

  for (let i = 0; i < projectIds.length; i++) {
    await prisma.project.update({
      where: { id: projectIds[i] },
      data: { sortOrder: i },
    })
  }

  return Response.json({ success: true })
}
