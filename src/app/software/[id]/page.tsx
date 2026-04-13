'use client'

import React, { useState, useEffect, useCallback, use } from 'react'
import {
  Card, Descriptions, Tag, Button, Space, Spin, Empty, Modal, Form, Input, DatePicker, message,
  Select, Upload, Radio, Popconfirm,
} from 'antd'
import {
  ArrowLeftOutlined, GithubOutlined, PlusOutlined, EditOutlined,
  UploadOutlined, LinkOutlined, DeleteOutlined, DownloadOutlined, FileTextOutlined,
} from '@ant-design/icons'
import { useRouter, useSearchParams } from 'next/navigation'
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '@/lib/constants'
import type { ProjectStatus } from '@/generated/prisma/enums'

interface SwDoc {
  id: string; title: string; fileUrl: string | null; fileName: string | null
  fileSize: number | null; externalUrl: string | null; uploadedBy: string; createdAt: string
}
interface VersionDetail {
  id: string; version: string; releaseDate: string | null
  releaseNotes: string | null; changelog: string | null; updatedBy: string | null; githubTag: string | null
  projectLinks: { id: string; project: { id: string; projectNumber: string; name: string; status: ProjectStatus } }[]
  hardwareLinks: { id: string; hardware: { id: string; name: string; brand: string; model: string } }[]
}
interface SoftwareDetail {
  id: string; name: string; category: string; description: string | null; githubUrl: string | null
  versions: VersionDetail[]
  documents: SwDoc[]
  projects: { id: string; project: { id: string; projectNumber: string; name: string }; softwareVersion: { version: string } | null }[]
}
interface CategoryItem { id: string; name: string }

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

export default function SoftwareDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const fromProjectId = searchParams.get('from')
  const [software, setSoftware] = useState<SoftwareDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [docModalOpen, setDocModalOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<{ fileUrl: string; fileName: string; fileSize: number } | null>(null)
  const [form] = Form.useForm()
  const [editForm] = Form.useForm()
  const [docForm] = Form.useForm()
  const docMode = Form.useWatch('mode', docForm) || 'file'

  const fetchData = useCallback(() => {
    fetch(`/api/software/${id}`)
      .then((res) => res.ok ? res.json() : null)
      .then((data) => { setSoftware(data); setLoading(false) })
  }, [id])

  useEffect(() => { fetchData() }, [fetchData])
  useEffect(() => { fetch('/api/software-categories').then(r => r.json()).then(setCategories) }, [])

  // ─── Version ───
  const addVersion = async (values: Record<string, unknown>) => {
    const body = {
      ...values,
      releaseDate: values.releaseDate ? (values.releaseDate as { toISOString: () => string }).toISOString() : null,
    }
    const res = await fetch(`/api/software/${id}/versions`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
    if (res.ok) { message.success('版本添加成功'); setModalOpen(false); form.resetFields(); fetchData() }
    else { message.error('添加失败，版本号可能已存在') }
  }

  // ─── Edit info ───
  const openEditModal = () => {
    if (!software) return
    editForm.setFieldsValue({ name: software.name, category: software.category, description: software.description, githubUrl: software.githubUrl })
    setEditModalOpen(true)
  }
  const handleUpdate = async (values: Record<string, string>) => {
    const res = await fetch(`/api/software/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values),
    })
    if (res.ok) { message.success('信息已更新'); setEditModalOpen(false); fetchData() }
    else { message.error('更新失败') }
  }

  // ─── Document ───
  const handleFileUpload = async (file: File) => {
    setUploading(true)
    const formData = new FormData(); formData.append('file', file)
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (res.ok) { const d = await res.json(); setUploadedFile({ fileUrl: d.fileUrl, fileName: d.fileName, fileSize: d.fileSize }) }
      else { message.error('上传失败') }
    } catch { message.error('上传失败') }
    setUploading(false)
  }

  const handleAddDoc = async (values: Record<string, string>) => {
    const payload: Record<string, unknown> = { title: values.title, uploadedBy: values.uploadedBy }
    if (values.mode === 'link') { payload.externalUrl = values.externalUrl }
    else if (uploadedFile) { payload.fileUrl = uploadedFile.fileUrl; payload.fileName = uploadedFile.fileName; payload.fileSize = uploadedFile.fileSize }
    else { message.error('请先上传文件'); return }

    const res = await fetch(`/api/software/${id}/documents`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    })
    if (res.ok) { message.success('文档添加成功'); setDocModalOpen(false); docForm.resetFields(); setUploadedFile(null); fetchData() }
    else { const d = await res.json(); message.error(d.error || '添加失败') }
  }

  const handleDeleteDoc = async (docId: string) => {
    const res = await fetch(`/api/software/${id}/documents`, {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: docId }),
    })
    if (res.ok) { message.success('文档已删除'); fetchData() }
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!software) return <Empty description="软件不存在" />

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/software')}>返回软件目录</Button>
        {fromProjectId && <Button onClick={() => router.push(`/projects/${fromProjectId}`)}>返回项目</Button>}
      </Space>

      {/* ─── 基本信息 ─── */}
      <Card>
        <Descriptions
          title={software.name}
          extra={
            <Space>
              <Button size="small" icon={<EditOutlined />} onClick={openEditModal}>编辑</Button>
              {software.githubUrl && <Button href={software.githubUrl} target="_blank" icon={<GithubOutlined />}>GitHub</Button>}
            </Space>
          }
        >
          <Descriptions.Item label="分类"><Tag>{software.category}</Tag></Descriptions.Item>
          {software.description && <Descriptions.Item label="描述" span={2}>{software.description}</Descriptions.Item>}
        </Descriptions>
      </Card>

      {/* ─── 技术文档 ─── */}
      <Card title="技术文档" style={{ marginTop: 16 }}
        extra={<Button size="small" icon={<PlusOutlined />} onClick={() => setDocModalOpen(true)}>添加文档</Button>}>
        {software.documents.length === 0 ? (
          <Empty description="暂无文档" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          software.documents.map(doc => (
            <div key={doc.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
              <Space>
                <FileTextOutlined style={{ fontSize: 18, color: '#1677ff' }} />
                <div>
                  <div style={{ fontWeight: 500 }}>
                    {doc.fileUrl ? <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">{doc.title}</a>
                      : doc.externalUrl ? <a href={doc.externalUrl} target="_blank" rel="noopener noreferrer">{doc.title} <LinkOutlined /></a>
                      : doc.title}
                  </div>
                  <div style={{ fontSize: 12, color: '#999' }}>
                    {doc.uploadedBy} 上传于 {formatTime(doc.createdAt)}
                    {doc.fileSize && <span style={{ marginLeft: 8 }}>{formatFileSize(doc.fileSize)}</span>}
                  </div>
                </div>
              </Space>
              <Space>
                {doc.fileUrl && <Button size="small" icon={<DownloadOutlined />} href={doc.fileUrl} target="_blank">下载</Button>}
                <Popconfirm title="确认删除？" onConfirm={() => handleDeleteDoc(doc.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            </div>
          ))
        )}
      </Card>

      {/* ─── 版本历史 ─── */}
      <Card title="版本历史" style={{ marginTop: 16 }}
        extra={<Button icon={<PlusOutlined />} onClick={() => setModalOpen(true)} size="small">添加版本</Button>}>
        {software.versions.length === 0 ? (
          <Empty description="暂无版本" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          software.versions.map((ver) => (
            <Card key={ver.id} type="inner" title={`v${ver.version}`}
              extra={<Space size="small">
                {ver.updatedBy && <span style={{ color: '#999', fontSize: 12 }}>{ver.updatedBy}</span>}
                {ver.releaseDate && <span style={{ color: '#999', fontSize: 12 }}>{new Date(ver.releaseDate).toLocaleDateString('zh-CN')}</span>}
              </Space>}
              style={{ marginBottom: 12 }}>
              {ver.releaseNotes && <p style={{ color: '#666' }}>{ver.releaseNotes}</p>}
              {ver.changelog && (
                <div style={{ background: '#fafafa', padding: '8px 12px', borderRadius: 4, marginBottom: 8 }}>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>更新日志</div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 13 }}>{ver.changelog}</pre>
                </div>
              )}
              {ver.projectLinks.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <strong style={{ fontSize: 12 }}>使用此版本的项目：</strong>
                  <Space wrap style={{ marginTop: 4 }}>
                    {ver.projectLinks.map((pl) => (
                      <Tag key={pl.id} style={{ cursor: 'pointer' }} onClick={() => router.push(`/projects/${pl.project.id}`)}>
                        {pl.project.projectNumber} {pl.project.name}
                      </Tag>
                    ))}
                  </Space>
                </div>
              )}
              {ver.hardwareLinks.length > 0 && (
                <div>
                  <strong style={{ fontSize: 12 }}>兼容硬件：</strong>
                  <Space wrap style={{ marginTop: 4 }}>
                    {ver.hardwareLinks.map((hl) => (
                      <Tag key={hl.id} color="green" style={{ cursor: 'pointer' }} onClick={() => router.push(`/hardware/${hl.hardware.id}`)}>
                        {hl.hardware.brand} {hl.hardware.model}
                      </Tag>
                    ))}
                  </Space>
                </div>
              )}
            </Card>
          ))
        )}
      </Card>

      {/* ─── 添加版本 Modal ─── */}
      <Modal title="添加版本" open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
        onOk={() => form.submit()} okText="添加" cancelText="取消">
        <Form form={form} layout="vertical" onFinish={addVersion}>
          <Form.Item name="version" label="版本号" rules={[{ required: true }]}>
            <Input placeholder="例如: 2.1.3" />
          </Form.Item>
          <Form.Item name="releaseDate" label="发布日期"><DatePicker /></Form.Item>
          <Form.Item name="updatedBy" label="更新人"><Input placeholder="更新人姓名" /></Form.Item>
          <Form.Item name="releaseNotes" label="发布说明"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="changelog" label="更新日志"><Input.TextArea rows={4} placeholder="详细更新内容..." /></Form.Item>
          <Form.Item name="githubTag" label="GitHub Tag"><Input placeholder="例如: v2.1.3" /></Form.Item>
        </Form>
      </Modal>

      {/* ─── 编辑信息 Modal ─── */}
      <Modal title="编辑软件信息" open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        onOk={() => editForm.submit()} okText="保存" cancelText="取消">
        <Form form={editForm} layout="vertical" onFinish={handleUpdate}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select options={categories.map(c => ({ value: c.name, label: c.name }))} />
          </Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="githubUrl" label="GitHub 链接"><Input /></Form.Item>
        </Form>
      </Modal>

      {/* ─── 添加文档 Modal ─── */}
      <Modal title="添加技术文档" open={docModalOpen}
        onCancel={() => { setDocModalOpen(false); docForm.resetFields(); setUploadedFile(null) }}
        onOk={() => docForm.submit()} okText="添加" cancelText="取消">
        <Form form={docForm} layout="vertical" onFinish={handleAddDoc} initialValues={{ mode: 'file' }}>
          <Form.Item name="title" label="文档标题" rules={[{ required: true, message: '请填写标题' }]}>
            <Input placeholder="例如: API 文档 v2.0" />
          </Form.Item>
          <Form.Item name="uploadedBy" label="上传人" rules={[{ required: true, message: '请填写上传人' }]}>
            <Input placeholder="你的名字" />
          </Form.Item>
          <Form.Item name="mode" label="添加方式">
            <Radio.Group>
              <Radio value="file">上传文件</Radio>
              <Radio value="link">外部链接</Radio>
            </Radio.Group>
          </Form.Item>
          {docMode === 'file' ? (
            <Form.Item label="选择文件">
              <Upload accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.7z,.tar,.gz"
                showUploadList={false}
                beforeUpload={(file) => { handleFileUpload(file as unknown as File); return false }}>
                <Button icon={<UploadOutlined />} loading={uploading}>
                  {uploadedFile ? `已上传: ${uploadedFile.fileName}` : '选择文件'}
                </Button>
              </Upload>
            </Form.Item>
          ) : (
            <Form.Item name="externalUrl" label="链接地址" rules={[{ required: true, message: '请填写链接' }]}>
              <Input placeholder="https://..." />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}
