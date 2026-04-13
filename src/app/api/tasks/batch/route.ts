import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const taskItemSchema = z.object({
  title: z.string().min(1),
  assignee: z.string().optional().nullable(),
  priority: z.enum(['URGENT', 'HIGH', 'MEDIUM', 'LOW']).optional(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  children: z.array(z.lazy((): z.ZodTypeAny => taskItemSchema)).optional(),
})

const batchCreateSchema = z.object({
  projectId: z.string().min(1),
  stageId: z.string().min(1),
  tasks: z.array(taskItemSchema).min(1),
})

type TaskInput = z.infer<typeof taskItemSchema>

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = batchCreateSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map(i => i.message).join('; ') }, { status: 400 })
  }

  const { projectId, stageId, tasks } = parsed.data

  // Verify project and stage exist
  const [project, stage] = await Promise.all([
    prisma.project.findUnique({ where: { id: projectId } }),
    prisma.taskStage.findUnique({ where: { id: stageId } }),
  ])

  if (!project) return Response.json({ error: '项目不存在' }, { status: 404 })
  if (!stage) return Response.json({ error: '阶段不存在' }, { status: 404 })

  // Get current max sortOrder for the project
  const maxSort = await prisma.task.aggregate({
    where: { projectId, parentId: null },
    _max: { sortOrder: true },
  })
  let sortCounter = (maxSort._max.sortOrder ?? -1) + 1

  // Recursively create tasks in a transaction
  const createdIds: string[] = []

  async function createTaskTree(
    tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
    items: TaskInput[],
    parentId: string | null,
  ) {
    for (const item of items) {
      const task = await tx.task.create({
        data: {
          projectId,
          stageId,
          parentId,
          title: item.title,
          priority: item.priority || 'MEDIUM',
          assignee: item.assignee || null,
          startDate: item.startDate ? new Date(item.startDate) : null,
          endDate: item.endDate ? new Date(item.endDate) : null,
          sortOrder: sortCounter++,
        },
      })
      createdIds.push(task.id)

      if (item.children && item.children.length > 0) {
        await createTaskTree(tx, item.children as TaskInput[], task.id)
      }
    }
  }

  await prisma.$transaction(async (tx) => {
    await createTaskTree(tx, tasks as TaskInput[], null)
  })

  return Response.json({ success: true, count: createdIds.length }, { status: 201 })
}
