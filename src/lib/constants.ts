import type { Phase, ProjectStatus, DocumentType, TaskPriority, RiskLevel } from '@/generated/prisma/enums'

export const COMPANY_EMAIL_DOMAIN = 'iqr-robot.com'

export const PHASE_LABELS: Record<Phase, string> = {
  REQUIREMENT: '项目需求对接和启动',
  EXECUTION: '项目执行',
  JOINT_TEST: '项目联合测试和内部验收',
  DEPLOYMENT: '现场部署和用户验收',
  SUMMARY: '总结',
}

export const PHASE_ORDER: Phase[] = [
  'REQUIREMENT',
  'EXECUTION',
  'JOINT_TEST',
  'DEPLOYMENT',
  'SUMMARY',
]

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  ACTIVE: '进行中',
  COMPLETED: '已完成',
  ARCHIVED: '已归档',
  ON_HOLD: '暂停',
}

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  ACTIVE: 'processing',
  COMPLETED: 'success',
  ARCHIVED: 'default',
  ON_HOLD: 'warning',
}

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  LINK: '链接',
  DOCUMENT: '文档',
  PPT: 'PPT',
  VIDEO: '视频',
  OTHER: '其他',
}

// ─── Task Management ───

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  URGENT: '紧急',
  HIGH: '高',
  MEDIUM: '中',
  LOW: '低',
}

export const TASK_PRIORITY_COLORS: Record<TaskPriority, string> = {
  URGENT: '#f5222d',
  HIGH: '#fa8c16',
  MEDIUM: '#1677ff',
  LOW: '#8c8c8c',
}

export const TASK_PRIORITY_TAG_COLORS: Record<TaskPriority, string> = {
  URGENT: 'red',
  HIGH: 'orange',
  MEDIUM: 'blue',
  LOW: 'default',
}

// ─── Engineer Order (fallback when no users in DB) ───

export const DEFAULT_ENGINEER_ORDER = ['张宗义', '武永禄', '姚文瑞', '刘航', '王佐杰', '黄谦', '高红雷', '李雨辰', '任鹏飞']

// ─── Risk Level ───

export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  NORMAL: '正常',
  WARNING: '警告',
  CRITICAL: '严重',
}

export const RISK_LEVEL_COLORS: Record<RiskLevel, string> = {
  NORMAL: '#52c41a',
  WARNING: '#faad14',
  CRITICAL: '#f5222d',
}
