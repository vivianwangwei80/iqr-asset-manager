import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createProjectSchema } from '@/lib/validators'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const q = searchParams.get('q') || ''
  const status = searchParams.get('status')
  const year = searchParams.get('year')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const safeLimit = Math.min(Math.max(limit, 1), 100)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = { deletedAt: null }

  if (q) {
    where.OR = [
      { projectNumber: { contains: q, mode: 'insensitive' } },
      { name: { contains: q, mode: 'insensitive' } },
      { clientName: { contains: q, mode: 'insensitive' } },
      { engineer: { contains: q, mode: 'insensitive' } },
    ]
  }

  if (status) {
    where.status = status
  }

  if (year) {
    const y = parseInt(year)
    where.startDate = {
      gte: new Date(`${y}-01-01T00:00:00Z`),
      lt: new Date(`${y + 1}-01-01T00:00:00Z`),
    }
  }

  // Year counts mode: return counts per year instead of project list
  if (searchParams.get('yearCounts') === 'true') {
    const allProjects = await prisma.project.findMany({
      select: { startDate: true },
      where: { startDate: { not: null }, deletedAt: null },
    })
    const counts: Record<number, number> = {}
    for (const p of allProjects) {
      if (p.startDate) {
        const y = p.startDate.getFullYear()
        counts[y] = (counts[y] || 0) + 1
      }
    }
    // Also count projects without startDate
    const noDateCount = await prisma.project.count({ where: { startDate: null, deletedAt: null } })
    return Response.json({ yearCounts: counts, noDateCount })
  }

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * safeLimit,
      take: safeLimit,
      include: {
        _count: {
          select: {
            phaseDocuments: true,
            hardware: true,
            software: true,
            tasks: true,
          },
        },
      },
    }),
    prisma.project.count({ where }),
  ])

  return Response.json({ data: projects, total, page, limit: safeLimit })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createProjectSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const project = await prisma.project.create({
    data: {
      ...parsed.data,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
    },
  })

  return Response.json(project, { status: 201 })
}
