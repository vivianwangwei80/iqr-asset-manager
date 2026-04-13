import { z } from 'zod'

const projectBaseSchema = z.object({
  projectNumber: z.string().min(1, '项目编号不能为空').max(50, '项目编号最多50个字符'),
  name: z.string().min(1, '项目名称不能为空').max(200, '项目名称最多200个字符'),
  description: z.string().optional(),
  status: z.enum(['ACTIVE', 'COMPLETED', 'ARCHIVED', 'ON_HOLD']).optional(),
  clientName: z.string().optional(),
  engineer: z.string().optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
})

const dateOrderRefine = (data: { startDate?: string | null; endDate?: string | null }) =>
  !data.startDate || !data.endDate || new Date(data.endDate) >= new Date(data.startDate)

const dateOrderMessage = { message: '结束日期不能早于开始日期', path: ['endDate'] as string[] }

export const createProjectSchema = projectBaseSchema.refine(dateOrderRefine, dateOrderMessage)

export const updateProjectSchema = projectBaseSchema.partial().refine(dateOrderRefine, dateOrderMessage)

export const createDocumentSchema = z.object({
  phase: z.enum(['REQUIREMENT', 'EXECUTION', 'JOINT_TEST', 'DEPLOYMENT', 'SUMMARY']),
  title: z.string().min(1, '文档标题不能为空'),
  docType: z.enum(['LINK', 'DOCUMENT', 'PPT', 'VIDEO', 'OTHER']).optional(),
  docmostUrl: z.string().url().optional().nullable(),
  externalUrl: z.string().url().optional().nullable(),
  fileUrl: z.string().optional().nullable(),
  fileName: z.string().optional().nullable(),
  fileSize: z.number().int().optional().nullable(),
  description: z.string().optional(),
  sortOrder: z.number().int().optional(),
})

export const createHardwareSchema = z.object({
  name: z.string().min(1, '名称不能为空').max(200, '名称最多200个字符'),
  brand: z.string().min(1, '品牌不能为空').max(100, '品牌最多100个字符'),
  model: z.string().min(1, '型号不能为空').max(100, '型号最多100个字符'),
  category: z.string().min(1, '请选择分类'),
  specifications: z.string().optional(),
  datasheetUrl: z.string().url().optional().nullable(),
  manualUrl: z.string().url().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  notes: z.string().optional(),
})

export const updateHardwareSchema = createHardwareSchema.partial()

export const createSoftwareSchema = z.object({
  name: z.string().min(1, '名称不能为空'),
  category: z.string().min(1, '请选择分类').optional(),
  description: z.string().optional(),
  githubUrl: z.string().url().optional().nullable(),
})

export const createSoftwareVersionSchema = z.object({
  version: z.string().min(1, '版本号不能为空'),
  releaseDate: z.string().datetime().optional().nullable(),
  releaseNotes: z.string().optional(),
  changelog: z.string().optional(),
  updatedBy: z.string().optional(),
  githubTag: z.string().optional(),
})

export const attachHardwareSchema = z.object({
  hardwareId: z.string().min(1),
  quantity: z.number().int().min(1).optional(),
  notes: z.string().optional(),
  purchaseDate: z.string().datetime().optional().nullable(),
})

export const batchAttachHardwareSchema = z.object({
  hardwareIds: z.array(z.string().min(1)).min(1, '请至少选择一个硬件'),
  quantity: z.number().int().min(1).optional(),
  notes: z.string().optional(),
  purchaseDate: z.string().datetime().optional().nullable(),
})

export const attachSoftwareSchema = z.object({
  softwareId: z.string().min(1),
  softwareVersionId: z.string().optional().nullable(),
  notes: z.string().optional(),
})

export const linkHardwareSoftwareSchema = z.object({
  softwareVersionId: z.string().min(1),
  compatibility: z.string().optional(),
  notes: z.string().optional(),
})

// ─── Task Management ───

const taskBaseSchema = z.object({
  projectId: z.string().min(1, '请选择项目'),
  stageId: z.string().min(1, '请选择阶段'),
  parentId: z.string().optional().nullable(),
  title: z.string().min(1, '任务标题不能为空').max(100, '任务标题最多100个字符'),
  description: z.string().optional(),
  priority: z.enum(['URGENT', 'HIGH', 'MEDIUM', 'LOW']).optional(),
  assignee: z.string().optional().nullable(),
  progress: z.number().int().min(0).max(100).optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  sortOrder: z.number().int().optional(),
})

export const createTaskSchema = taskBaseSchema.refine(dateOrderRefine, dateOrderMessage)

export const updateTaskSchema = taskBaseSchema.partial().refine(dateOrderRefine, dateOrderMessage)

export const batchUpdateTasksSchema = z.object({
  tasks: z.array(z.object({
    id: z.string().min(1),
    stageId: z.string().optional(),
    sortOrder: z.number().int().optional(),
  })),
})
