import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createStageSchema = z.object({
  name: z.string().min(1, '阶段名称不能为空'),
  color: z.string().optional(),
  isFinal: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
})

const updateStageSchema = createStageSchema.partial()

// Default stages to seed if none exist
const DEFAULT_STAGES = [
  { name: '待办', color: '#8c8c8c', sortOrder: 0, isFinal: false },
  { name: '进行中', color: '#1677ff', sortOrder: 1, isFinal: false },
  { name: '测试中', color: '#faad14', sortOrder: 2, isFinal: false },
  { name: '已完成', color: '#52c41a', sortOrder: 3, isFinal: true },
]

export async function GET() {
  let stages = await prisma.taskStage.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { tasks: true } } },
  })

  // Auto-seed defaults if empty
  if (stages.length === 0) {
    await prisma.taskStage.createMany({ data: DEFAULT_STAGES })
    stages = await prisma.taskStage.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { tasks: true } } },
    })
  }

  return Response.json(stages)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createStageSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  // Get max sortOrder
  const maxStage = await prisma.taskStage.findFirst({
    orderBy: { sortOrder: 'desc' },
    select: { sortOrder: true },
  })
  const sortOrder = parsed.data.sortOrder ?? ((maxStage?.sortOrder ?? -1) + 1)

  const stage = await prisma.taskStage.create({
    data: { ...parsed.data, sortOrder },
  })

  return Response.json(stage, { status: 201 })
}

export async function PATCH(request: NextRequest) {
  // Batch update for reordering
  const body = await request.json()
  const { stages } = body as { stages: { id: string; sortOrder: number }[] }

  if (!stages || !Array.isArray(stages)) {
    return Response.json({ error: '参数错误' }, { status: 400 })
  }

  await prisma.$transaction(
    stages.map((s) =>
      prisma.taskStage.update({
        where: { id: s.id },
        data: { sortOrder: s.sortOrder },
      })
    )
  )

  return Response.json({ success: true })
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const { id, ...data } = body

  if (!id) {
    return Response.json({ error: '缺少 id' }, { status: 400 })
  }

  const parsed = updateStageSchema.safeParse(data)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const stage = await prisma.taskStage.update({
    where: { id },
    data: parsed.data,
  })

  return Response.json(stage)
}

export async function DELETE(request: NextRequest) {
  const body = await request.json()
  const parsed = z.object({ id: z.string().min(1) }).safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: '缺少有效ID' }, { status: 400 })
  }
  const { id } = parsed.data

  // Check if stage has tasks
  const count = await prisma.task.count({ where: { stageId: id } })
  if (count > 0) {
    return Response.json({ error: `该阶段下还有 ${count} 个任务，请先移动任务后再删除` }, { status: 400 })
  }

  await prisma.taskStage.delete({ where: { id } })
  return Response.json({ success: true })
}
