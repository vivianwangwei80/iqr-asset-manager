'use client'

import { useState } from 'react'
import { message } from 'antd'

interface UploadedFile {
  fileUrl: string
  fileName: string
  fileSize: number
  /** docType returned by the upload API (e.g. VIDEO, DOCUMENT, PPT) */
  docType?: string
}

export function useFileUpload() {
  const [uploading, setUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null)

  const handleUpload = async (file: File): Promise<UploadedFile | null> => {
    if (file.size > 100 * 1024 * 1024) {
      message.error('文件过大，最大100MB')
      return null
    }
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        message.error(err?.error || '上传失败')
        return null
      }
      const data = await res.json()
      const result: UploadedFile = {
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        fileSize: data.fileSize,
        ...(data.docType ? { docType: data.docType } : {}),
      }
      setUploadedFile(result)
      return result
    } catch {
      message.error('上传失败')
      return null
    } finally {
      setUploading(false)
    }
  }

  const clearUpload = () => setUploadedFile(null)

  return { uploading, uploadedFile, handleUpload, clearUpload }
}
