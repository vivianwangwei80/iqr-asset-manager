'use client'

import React, { useState, useEffect, use } from 'react'
import { Card, List, Tag, Spin, Empty, Select, Space } from 'antd'
import { LinkOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import { PHASE_LABELS, PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '@/lib/constants'
import type { Phase, ProjectStatus } from '@/generated/prisma/enums'

interface PhaseDoc {
  id: string; title: string; docmostUrl: string | null; externalUrl: string | null
  description: string | null
  project: { id: string; projectNumber: string; name: string; status: ProjectStatus }
}

export default function PhaseViewPage({ params }: { params: Promise<{ phase: string }> }) {
  const { phase } = use(params)
  const router = useRouter()
  const [documents, setDocuments] = useState<PhaseDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string | undefined>()

  useEffect(() => {
    const params = new URLSearchParams()
    if (statusFilter) params.set('status', statusFilter)

    fetch(`/api/phases/${phase}/documents?${params}`)
      .then((res) => res.json())
      .then((data) => { setDocuments(data); setLoading(false) })
  }, [phase, statusFilter])

  const phaseLabel = PHASE_LABELS[phase as Phase] || phase

  // Group documents by project
  const grouped = documents.reduce<Record<string, { project: PhaseDoc['project']; docs: PhaseDoc[] }>>(
    (acc, doc) => {
      const key = doc.project.id
      if (!acc[key]) {
        acc[key] = { project: doc.project, docs: [] }
      }
      acc[key].docs.push(doc)
      return acc
    },
    {}
  )

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />

  return (
    <div>
      <Card>
        <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
          <h2 style={{ margin: 0 }}>阶段视图：{phaseLabel}</h2>
          <Select
            placeholder="项目状态筛选"
            allowClear
            style={{ width: 140 }}
            value={statusFilter}
            onChange={setStatusFilter}
            options={Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </Space>

        {Object.keys(grouped).length === 0 ? (
          <Empty description={`暂无 "${phaseLabel}" 阶段的文档`} />
        ) : (
          Object.values(grouped).map(({ project, docs }) => (
            <Card
              key={project.id}
              type="inner"
              title={
                <a onClick={() => router.push(`/projects/${project.id}`)}>
                  {project.projectNumber} {project.name}
                </a>
              }
              extra={
                <Tag color={PROJECT_STATUS_COLORS[project.status]}>
                  {PROJECT_STATUS_LABELS[project.status]}
                </Tag>
              }
              style={{ marginBottom: 12 }}
            >
              <List
                dataSource={docs}
                renderItem={(doc) => (
                  <List.Item
                    actions={[
                      doc.docmostUrl && (
                        <a key="open" href={doc.docmostUrl} target="_blank" rel="noopener noreferrer">
                          <LinkOutlined /> Docmost
                        </a>
                      ),
                      doc.externalUrl && (
                        <a key="ext" href={doc.externalUrl} target="_blank" rel="noopener noreferrer">
                          外部链接
                        </a>
                      ),
                    ].filter(Boolean)}
                  >
                    <List.Item.Meta title={doc.title} description={doc.description} />
                  </List.Item>
                )}
              />
            </Card>
          ))
        )}
      </Card>
    </div>
  )
}
