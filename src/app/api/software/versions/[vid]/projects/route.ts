import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ vid: string }> }
) {
  const { vid } = await params

  const links = await prisma.projectSoftware.findMany({
    where: { softwareVersionId: vid },
    include: { project: true, software: true },
  })

  return Response.json(links)
}
