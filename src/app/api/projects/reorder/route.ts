import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { projectIds } = body as { projectIds: string[] }

  if (!projectIds || !Array.isArray(projectIds)) {
    return Response.json({ error: '缺少项目ID列表' }, { status: 400 })
  }

  for (let i = 0; i < projectIds.length; i++) {
    await prisma.project.update({
      where: { id: projectIds[i] },
      data: { sortOrder: i },
    })
  }

  return Response.json({ success: true })
}
