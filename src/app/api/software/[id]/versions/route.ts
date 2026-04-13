import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSoftwareVersionSchema } from '@/lib/validators'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const parsed = createSoftwareVersionSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const version = await prisma.softwareVersion.create({
    data: {
      softwareId: id,
      ...parsed.data,
      releaseDate: parsed.data.releaseDate ? new Date(parsed.data.releaseDate) : null,
    },
  })

  return Response.json(version, { status: 201 })
}
