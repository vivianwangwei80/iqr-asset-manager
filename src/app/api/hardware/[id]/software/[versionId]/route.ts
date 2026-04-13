import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; versionId: string }> }
) {
  const { id, versionId } = await params

  const existing = await prisma.hardwareSoftware.findUnique({
    where: { hardwareId_softwareVersionId: { hardwareId: id, softwareVersionId: versionId } }
  })
  if (!existing) {
    return Response.json({ error: '记录不存在' }, { status: 404 })
  }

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
