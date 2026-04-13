import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * POST /api/reports/personal/generate
 * Query: ?engineer=张明 (optional, generate for single engineer)
 *        &mode=overwrite|merge (default: merge)
 *
 * Auto-generate personal weekly reports based on task data.
 * lastWeekReview items: tasks that were completed or updated last week (source: 'system')
 * thisWeekPlan items: active tasks assigned to this engineer, with priority analysis
 */
export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const targetEngineer = searchParams.get('engineer')
  const mode = searchParams.get('mode') || 'merge'
  const now = new Date()

  // This week's Monday
  const day = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)

  // Last week range
  const lastMonday = new Date(monday)
  lastMonday.setDate(monday.getDate() - 7)
  const lastSunday = new Date(monday)
  lastSunday.setDate(monday.getDate() - 1)
  lastSunday.setHours(23, 59, 59, 999)

  // Get all stages, identify final stages
  const stages = await prisma.taskStage.findMany({ orderBy: { sortOrder: 'asc' } })
  const finalStageIds = new Set(stages.filter((s) => s.isFinal).map((s) => s.id))

  // Get all tasks for active projects
  const allTasks = await prisma.task.findMany({
    where: { project: { status: 'ACTIVE' } },
    include: {
      stage: true,
      project: { select: { projectNumber: true, name: true } },
    },
  })

  // Fixed engineer list + any additional from tasks/users
  const FIXED_ENGINEERS = ['张宗义', '武永禄', '姚文瑞', '刘航', '王佐杰', '黄谦', '高红雷', '李雨辰', '任鹏飞']

  const engineerNames = new Set<string>(FIXED_ENGINEERS)

  // Also include engineers from tasks
  for (const task of allTasks) {
    if (task.assignee) {
      task.assignee.split(/[,，、]/).map(n => n.trim()).filter(Boolean).forEach(n => engineerNames.add(n))
    }
  }

  // Also include registered users
  const users = await prisma.user.findMany({ select: { name: true } })
  for (const u of users) {
    if (u.name) engineerNames.add(u.name)
  }

  // If target engineer specified, only generate for that engineer
  if (targetEngineer) {
    engineerNames.clear()
    engineerNames.add(targetEngineer)
  }

  if (engineerNames.size === 0) {
    return Response.json({ error: '没有找到任何工程师' }, { status: 400 })
  }

  // Calculate engineer workload (count active tasks per engineer)
  const engineerWorkload: Record<string, number> = {}
  for (const task of allTasks) {
    if (task.assignee && !finalStageIds.has(task.stageId)) {
      engineerWorkload[task.assignee] = (engineerWorkload[task.assignee] || 0) + 1
    }
  }

  // Next week end for deadline detection
  const nextSunday = new Date(sunday)
  nextSunday.setDate(sunday.getDate() + 7)

  const results: { engineerName: string; created: boolean }[] = []

  // Helper: get collaborators for a task (other assignees besides current engineer)
  function getCollaborators(task: { assignee: string | null }, currentEngineer: string): string[] {
    if (!task.assignee) return []
    return task.assignee.split(/[,，、]/).map(n => n.trim()).filter(n => n && n !== currentEngineer)
  }

  for (const engineer of engineerNames) {
    // Match tasks where this engineer is one of the assignees
    const myTasks = allTasks.filter((t) => {
      if (!t.assignee) return false
      const names = t.assignee.split(/[,，、]/).map(n => n.trim())
      return names.includes(engineer)
    })

    // ─── Last Week Review ───
    const completedLastWeek = myTasks.filter((t) =>
      finalStageIds.has(t.stageId) &&
      new Date(t.updatedAt) >= lastMonday &&
      new Date(t.updatedAt) <= lastSunday
    )
    const updatedLastWeek = myTasks.filter((t) =>
      !finalStageIds.has(t.stageId) &&
      new Date(t.updatedAt) >= lastMonday &&
      new Date(t.updatedAt) <= lastSunday
    )

    const lastWeekItems: { content: string; source: string; completed: boolean; projectInfo: string }[] = []

    for (const task of completedLastWeek) {
      const collab = getCollaborators(task, engineer)
      const collabStr = collab.length > 0 ? `（协同：${collab.join('、')}）` : ''
      lastWeekItems.push({
        content: `${task.title}${collabStr}`,
        source: 'system',
        completed: true,
        projectInfo: `${task.project.projectNumber} ${task.project.name}`,
      })
    }
    for (const task of updatedLastWeek) {
      const collab = getCollaborators(task, engineer)
      const collabStr = collab.length > 0 ? `（协同：${collab.join('、')}）` : ''
      const progressStr = task.progress > 0 ? `（进度${task.progress}%）` : ''
      lastWeekItems.push({
        content: `${task.title}${progressStr}${collabStr}`,
        source: 'system',
        completed: false,
        projectInfo: `${task.project.projectNumber} ${task.project.name}`,
      })
    }

    // ─── This Week Plan ───
    const activeTasks = myTasks.filter((t) => !finalStageIds.has(t.stageId))

    const thisWeekItems: { content: string; source: string; priority: string; reason: string; projectInfo: string }[] = []

    for (const task of activeTasks) {
      let priority = 'normal'
      let reason = ''

      // Check: overdue 2+ weeks = critical
      if (task.endDate) {
        const daysOverdue = (now.getTime() - new Date(task.endDate).getTime()) / (1000 * 60 * 60 * 24)
        if (daysOverdue >= 14) {
          priority = 'critical'
          reason = `已逾期${Math.floor(daysOverdue)}天（超过2周）`
        } else if (daysOverdue > 0) {
          priority = 'high'
          reason = `已逾期${Math.floor(daysOverdue)}天`
        } else {
          // Due this week
          const end = new Date(task.endDate)
          if (end <= sunday) {
            priority = 'critical'
            const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            reason = `本周截止（剩余${Math.max(0, daysLeft)}天）`
          } else if (end <= nextSunday) {
            priority = 'high'
            reason = '下周截止'
          }
        }
      }

      // Check: high parallel workload
      const workload = engineerWorkload[engineer] || 0
      if (workload >= 4 && priority === 'normal') {
        priority = 'high'
        reason = `并行${workload}个任务，工作量较重`
      } else if (workload >= 4 && priority !== 'normal') {
        reason += `，且并行${workload}个任务`
      }

      const stageName = task.stage?.name || '未知'
      const collab = getCollaborators(task, engineer)
      const collabStr = collab.length > 0 ? `（协同：${collab.join('、')}）` : ''
      thisWeekItems.push({
        content: `[${stageName}] ${task.title}${collabStr}`,
        source: 'system',
        priority,
        reason,
        projectInfo: `${task.project.projectNumber} ${task.project.name}`,
      })
    }

    // Sort: critical first, then high, then normal
    const priorityOrder = { critical: 0, high: 1, normal: 2 }
    thisWeekItems.sort((a, b) => (priorityOrder[a.priority as keyof typeof priorityOrder] || 2) - (priorityOrder[b.priority as keyof typeof priorityOrder] || 2))

    // Upsert: if already exists for this week+engineer, update system items but keep manual ones
    const existing = await prisma.personalWeeklyReport.findUnique({
      where: { weekStart_engineerName: { weekStart: monday, engineerName: engineer } },
    })

    if (existing) {
      if (mode === 'overwrite') {
        // Full overwrite: replace everything with system data
        await prisma.personalWeeklyReport.update({
          where: { id: existing.id },
          data: {
            lastWeekReview: JSON.stringify(lastWeekItems),
            thisWeekPlan: JSON.stringify(thisWeekItems),
          },
        })
      } else {
        // Merge: keep manual items, replace system items
        const oldReview = JSON.parse(existing.lastWeekReview || '[]')
        const oldPlan = JSON.parse(existing.thisWeekPlan || '[]')
        const manualReview = oldReview.filter((i: { source: string }) => i.source === 'manual')
        const manualPlan = oldPlan.filter((i: { source: string }) => i.source === 'manual')

        await prisma.personalWeeklyReport.update({
          where: { id: existing.id },
          data: {
            lastWeekReview: JSON.stringify([...lastWeekItems, ...manualReview]),
            thisWeekPlan: JSON.stringify([...thisWeekItems, ...manualPlan]),
          },
        })
      }
      results.push({ engineerName: engineer, created: false })
    } else {
      await prisma.personalWeeklyReport.create({
        data: {
          weekStart: monday,
          weekEnd: sunday,
          engineerName: engineer,
          lastWeekReview: JSON.stringify(lastWeekItems),
          thisWeekPlan: JSON.stringify(thisWeekItems),
        },
      })
      results.push({ engineerName: engineer, created: true })
    }
  }

  return Response.json({ success: true, engineers: results }, { status: 201 })
}
