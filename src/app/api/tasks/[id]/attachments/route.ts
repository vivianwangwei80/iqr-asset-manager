import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const task = await prisma.task.findUnique({ where: { id } })
  if (!task) {
    return Response.json({ error: '任务不存在' }, { status: 404 })
  }

  const attachments = await prisma.taskAttachment.findMany({
    where: { taskId: id },
    orderBy: { createdAt: 'desc' },
  })
  return Response.json(attachments)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const { fileUrl, fileName, fileSize, phase } = body

  if (!fileUrl || !fileName) {
    return Response.json({ error: '缺少文件信息' }, { status: 400 })
  }

  // Get the task to find its projectId
  const task = await prisma.task.findUnique({
    where: { id },
    select: { projectId: true, title: true },
  })

  if (!task) {
    return Response.json({ error: '任务不存在' }, { status: 404 })
  }

  // Determine docType from file extension
  const ext = (fileName as string).split('.').pop()?.toLowerCase() || ''
  const docTypeMap: Record<string, string> = {
    pdf: 'DOCUMENT', doc: 'DOCUMENT', docx: 'DOCUMENT',
    xls: 'DOCUMENT', xlsx: 'DOCUMENT', txt: 'DOCUMENT',
    ppt: 'PPT', pptx: 'PPT',
    mp4: 'VIDEO', avi: 'VIDEO', mov: 'VIDEO', mkv: 'VIDEO',
  }
  const docType = docTypeMap[ext] || 'OTHER'

  // Auto-sync: create a ProjectPhaseDocument and link via TaskAttachment
  const result = await prisma.$transaction(async (tx) => {
    // Create document in project (auto-sync)
    const doc = await tx.projectPhaseDocument.create({
      data: {
        projectId: task.projectId,
        phase: phase || 'EXECUTION',
        title: `[任务附件] ${fileName}`,
        docType: docType as 'LINK' | 'DOCUMENT' | 'PPT' | 'VIDEO' | 'OTHER',
        fileUrl,
        fileName,
        fileSize: fileSize || null,
        description: `来自任务: ${task.title}`,
      },
    })

    // Create task attachment linked to the document
    const attachment = await tx.taskAttachment.create({
      data: {
        taskId: id,
        documentId: doc.id,
        fileUrl,
        fileName,
        fileSize: fileSize || null,
      },
    })

    return attachment
  })

  return Response.json(result, { status: 201 })
}
