import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; versionId: string }> }
) {
  const { id, versionId } = await params

  await prisma.hardwareSoftware.delete({
    where: {
      hardwareId_softwareVersionId: {
        hardwareId: id,
        softwareVersionId: versionId,
      },
    },
  })

  return Response.json({ success: true })
}
