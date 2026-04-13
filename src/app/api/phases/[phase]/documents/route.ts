import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ phase: string }> }
) {
  const { phase } = await params
  const status = request.nextUrl.searchParams.get('status')

  const where: Record<string, unknown> = { phase }
  if (status) {
    where.project = { status }
  }

  const documents = await prisma.projectPhaseDocument.findMany({
    where,
    include: {
      project: { select: { id: true, projectNumber: true, name: true, status: true } },
    },
    orderBy: [{ project: { projectNumber: 'asc' } }, { sortOrder: 'asc' }],
  })

  return Response.json(documents)
}
