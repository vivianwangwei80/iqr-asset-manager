import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createHardwareSchema } from '@/lib/validators'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')

  const where: Record<string, unknown> = {}

  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { brand: { contains: q, mode: 'insensitive' } },
      { model: { contains: q, mode: 'insensitive' } },
    ]
  }

  if (category) {
    const categories = category.split(',').map(c => c.trim()).filter(Boolean)
    if (categories.length === 1) {
      where.category = categories[0]
    } else if (categories.length > 1) {
      where.category = { in: categories }
    }
  }

  const [items, total] = await Promise.all([
    prisma.hardware.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: { select: { projects: true } },
      },
    }),
    prisma.hardware.count({ where }),
  ])

  return Response.json({ data: items, total, page, limit })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createHardwareSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const hardware = await prisma.hardware.create({ data: parsed.data })
  return Response.json(hardware, { status: 201 })
}
