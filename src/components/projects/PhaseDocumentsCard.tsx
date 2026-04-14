'use client'

import React, { useState } from 'react'
import {
  Card, Tabs, Tag, Button, Modal, Form, Input, Select,
  Space, message, Empty, Popconfirm,
} from 'antd'
import { Upload } from 'antd'
import {
  PlusOutlined, LinkOutlined, DeleteOutlined,
  FileTextOutlined, UploadOutlined, VideoCameraOutlined,
  FilePptOutlined, FileOutlined, DownloadOutlined, PlayCircleOutlined,
} from '@ant-design/icons'
import { PHASE_LABELS, PHASE_ORDER, DOCUMENT_TYPE_LABELS } from '@/lib/constants'
import { useFileUpload } from '@/lib/hooks/useFileUpload'
import type { Phase, DocumentType } from '@/generated/prisma/enums'

interface Document {
  id: string; phase: Phase; title: string; docType: DocumentType
  docmostUrl: string | null; externalUrl: string | null
  fileUrl: string | null; fileName: string | null; fileSize: number | null
  description: string | null
}

const DOC_TYPE_ICONS: Record<DocumentType, React.ReactNode> = {
  LINK: <LinkOutlined style={{ fontSize: 20, color: '#1677ff' }} />,
  DOCUMENT: <FileTextOutlined style={{ fontSize: 20, color: '#52c41a' }} />,
  PPT: <FilePptOutlined style={{ fontSize: 20, color: '#fa8c16' }} />,
  VIDEO: <VideoCameraOutlined style={{ fontSize: 20, color: '#eb2f96' }} />,
  OTHER: <FileOutlined style={{ fontSize: 20, color: '#8c8c8c' }} />,
}

const DOC_TYPE_TAG_COLORS: Record<DocumentType, string> = {
  LINK: 'blue', DOCUMENT: 'green', PPT: 'orange', VIDEO: 'magenta', OTHER: 'default',
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`
}

interface PhaseDocumentsCardProps {
  projectId: string
  documents: Document[]
  onRefresh: () => void
}

export default function PhaseDocumentsCard({ projectId, documents, onRefresh }: PhaseDocumentsCardProps) {
  const [activePhase, setActivePhase] = useState<Phase>('REQUIREMENT')
  const [docModalOpen, setDocModalOpen] = useState(false)
  const [docForm] = Form.useForm()
  const { uploading, uploadedFile, handleUpload, clearUpload } = useFileUpload()
  const docAddMode = Form.useWatch('addMode', docForm) || 'link'

  const phaseDocs = documents.filter((d) => d.phase === activePhase)

  const handleFileUpload = async (file: File) => {
    const result = await handleUpload(file)
    if (result) {
      docForm.setFieldsValue({ title: docForm.getFieldValue('title') || file.name.replace(/\.[^.]+$/, '') })
      message.success('文件上传成功')
    }
    return false
  }

  const addDocument = async (values: Record<string, string>) => {
    const { addMode, ...rest } = values
    const payload: Record<string, unknown> = { ...rest, phase: activePhase }
    if (uploadedFile) {
      payload.fileUrl = uploadedFile.fileUrl
      payload.fileName = uploadedFile.fileName
      payload.fileSize = uploadedFile.fileSize
      payload.docType = uploadedFile.docType
    } else if (!values.docmostUrl && !values.externalUrl) {
      payload.docType = 'LINK'
    }
    const res = await fetch(`/api/projects/${projectId}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      message.success('文档添加成功')
      setDocModalOpen(false)
      docForm.resetFields()
      clearUpload()
      onRefresh()
    } else {
      message.error('添加失败')
    }
  }

  const deleteDocument = async (docId: string) => {
    await fetch(`/api/projects/${projectId}/documents`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: docId }),
    })
    onRefresh()
  }

  return (
    <>
      <Card style={{ marginTop: 16 }} title="项目文档">
        <Tabs
          activeKey={activePhase}
          onChange={(key) => setActivePhase(key as Phase)}
          items={PHASE_ORDER.map((phase) => {
            const count = documents.filter((d) => d.phase === phase).length
            return {
              key: phase,
              label: `${PHASE_LABELS[phase]}${count ? ` (${count})` : ''}`,
            }
          })}
        />
        {phaseDocs.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', color: '#8a8880' }}>暂无文档</div>
        ) : (
          <div>
            {phaseDocs.map((doc) => (
              <div key={doc.id} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #c8c4bc' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
                  <span style={{ fontSize: 18, lineHeight: '24px' }}>{DOC_TYPE_ICONS[doc.docType] || DOC_TYPE_ICONS.LINK}</span>
                  <div>
                    <Space>
                      {doc.title}
                      <Tag color={DOC_TYPE_TAG_COLORS[doc.docType]} style={{ fontSize: 11 }}>
                        {DOCUMENT_TYPE_LABELS[doc.docType]}
                      </Tag>
                      {doc.fileSize && (
                        <span style={{ color: '#999', fontSize: 12 }}>{formatFileSize(doc.fileSize)}</span>
                      )}
                    </Space>
                    {(doc.description || doc.fileName) && (
                      <div style={{ color: '#6a6a66', fontSize: 12, marginTop: 4 }}>{doc.description || doc.fileName}</div>
                    )}
                  </div>
                </div>
                <Space size="small">
                  {doc.fileUrl && <a href={doc.fileUrl} download={doc.fileName || true}><DownloadOutlined /> 下载</a>}
                  {doc.fileUrl && doc.docType === 'VIDEO' && <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"><PlayCircleOutlined /> 播放</a>}
                  {doc.docmostUrl && <a href={doc.docmostUrl} target="_blank" rel="noopener noreferrer"><LinkOutlined /> 打开</a>}
                  {doc.externalUrl && <a href={doc.externalUrl} target="_blank" rel="noopener noreferrer">外部链接</a>}
                  <Popconfirm title="确认删除?" onConfirm={() => deleteDocument(doc.id)}>
                    <Button type="text" danger icon={<DeleteOutlined />} size="small" />
                  </Popconfirm>
                </Space>
              </div>
            ))}
          </div>
        )}
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={() => setDocModalOpen(true)}
          style={{ marginTop: 8 }}
          block
        >
          添加文档
        </Button>
      </Card>

      {/* 添加文档 Modal */}
      <Modal
        title={`添加文档 - ${PHASE_LABELS[activePhase]}`}
        open={docModalOpen}
        onCancel={() => { setDocModalOpen(false); docForm.resetFields(); clearUpload() }}
        onOk={() => docForm.submit()}
        okText="添加"
        cancelText="取消"
        confirmLoading={uploading}
      >
        <Form form={docForm} layout="vertical" onFinish={addDocument} initialValues={{ addMode: 'link' }}>
          <Form.Item name="addMode" label="添加方式">
            <Select
              options={[
                { value: 'link', label: '链接（Docmost / 外部链接）' },
                { value: 'upload', label: '上传文件（视频、文档、PPT 等）' },
              ]}
              onChange={() => clearUpload()}
            />
          </Form.Item>
          <Form.Item name="title" label="文档标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder={docAddMode === 'upload' ? '上传文件后自动填充，也可手动修改' : '输入文档标题'} />
          </Form.Item>

          {docAddMode === 'link' && (
            <>
              <Form.Item name="docmostUrl" label="Docmost 链接">
                <Input placeholder="粘贴 Docmost 页面链接" />
              </Form.Item>
              <Form.Item name="externalUrl" label="外部链接">
                <Input placeholder="其他链接（可选）" />
              </Form.Item>
            </>
          )}

          {docAddMode === 'upload' && (
            <Form.Item label="选择文件">
              <Upload.Dragger
                beforeUpload={(file) => { handleFileUpload(file); return false }}
                showUploadList={false}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.ppt,.pptx,.mp4,.avi,.mov,.mkv,.wmv,.zip,.rar,.7z,.png,.jpg,.jpeg,.gif"
              >
                {uploadedFile ? (
                  <div>
                    <p style={{ color: '#52c41a', fontSize: 16, marginBottom: 4 }}>
                      {uploadedFile.docType === 'VIDEO' ? <VideoCameraOutlined /> :
                       uploadedFile.docType === 'PPT' ? <FilePptOutlined /> :
                       uploadedFile.docType === 'DOCUMENT' ? <FileTextOutlined /> :
                       <FileOutlined />}
                      {' '}{uploadedFile.fileName}
                    </p>
                    <p style={{ color: '#999', margin: 0 }}>
                      {formatFileSize(uploadedFile.fileSize)} · 点击重新选择
                    </p>
                  </div>
                ) : (
                  <div>
                    <p style={{ fontSize: 32, color: '#999' }}><UploadOutlined /></p>
                    <p>点击或拖拽文件到此处上传</p>
                    <p style={{ color: '#999', fontSize: 12 }}>
                      支持：视频(MP4/AVI/MOV)、文档(PDF/Word/Excel)、PPT，最大 200MB
                    </p>
                  </div>
                )}
              </Upload.Dragger>
            </Form.Item>
          )}

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
