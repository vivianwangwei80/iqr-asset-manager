import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/projects/[id]/reviews - 获取项目所有已保存的回顾列表
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const reviews = await prisma.projectReviewSummary.findMany({
    where: { projectId: id },
    orderBy: { generatedAt: 'desc' },
  })

  return Response.json(reviews)
}

/**
 * POST /api/projects/[id]/reviews - 保存一次回顾
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) {
    return Response.json({ error: '项目不存在' }, { status: 404 })
  }

  const body = await request.json()
  const { reviewType, title, rangeStart, rangeEnd, content } = body

  if (!reviewType || !title || !content) {
    return Response.json({ error: '缺少必填字段' }, { status: 400 })
  }

  // Calculate next version number for this project
  const lastReview = await prisma.projectReviewSummary.findFirst({
    where: { projectId: id },
    orderBy: { version: 'desc' },
    select: { version: true },
  })
  const nextVersion = (lastReview?.version || 0) + 1

  const review = await prisma.projectReviewSummary.create({
    data: {
      projectId: id,
      reviewType,
      version: nextVersion,
      title,
      rangeStart: rangeStart ? new Date(rangeStart) : null,
      rangeEnd: rangeEnd ? new Date(rangeEnd) : null,
      content: typeof content === 'string' ? content : JSON.stringify(content),
    },
  })

  return Response.json(review, { status: 201 })
}

/**
 * PATCH /api/projects/[id]/reviews - 更新已保存的回顾内容
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params
  const body = await request.json()
  const { reviewId, content, title } = body

  if (!reviewId) {
    return Response.json({ error: '缺少回顾ID' }, { status: 400 })
  }

  const existing = await prisma.projectReviewSummary.findUnique({
    where: { id: reviewId },
  })
  if (!existing || existing.projectId !== projectId) {
    return Response.json({ error: '回顾不存在' }, { status: 404 })
  }

  const updated = await prisma.projectReviewSummary.update({
    where: { id: reviewId },
    data: {
      ...(content !== undefined ? { content: typeof content === 'string' ? content : JSON.stringify(content) } : {}),
      ...(title !== undefined ? { title } : {}),
    },
  })

  return Response.json(updated)
}

/**
 * DELETE /api/projects/[id]/reviews - 删除回顾
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params
  const body = await request.json()
  const { reviewId } = body

  if (!reviewId) {
    return Response.json({ error: '缺少回顾ID' }, { status: 400 })
  }

  const existing = await prisma.projectReviewSummary.findUnique({
    where: { id: reviewId },
  })
  if (!existing || existing.projectId !== projectId) {
    return Response.json({ error: '回顾不存在' }, { status: 404 })
  }

  await prisma.projectReviewSummary.delete({ where: { id: reviewId } })
  return Response.json({ success: true })
}
