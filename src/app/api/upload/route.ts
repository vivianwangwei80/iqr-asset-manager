import { NextRequest } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')
const MAX_SIZE = 200 * 1024 * 1024 // 200MB

const ALLOWED_EXTENSIONS: Record<string, string> = {
  // 文档
  '.pdf': 'DOCUMENT', '.doc': 'DOCUMENT', '.docx': 'DOCUMENT',
  '.xls': 'DOCUMENT', '.xlsx': 'DOCUMENT', '.txt': 'DOCUMENT',
  // PPT
  '.ppt': 'PPT', '.pptx': 'PPT',
  // 视频
  '.mp4': 'VIDEO', '.avi': 'VIDEO', '.mov': 'VIDEO', '.mkv': 'VIDEO', '.wmv': 'VIDEO',
  // 其他
  '.zip': 'OTHER', '.rar': 'OTHER', '.7z': 'OTHER', '.tar': 'OTHER', '.gz': 'OTHER',
  '.png': 'OTHER', '.jpg': 'OTHER', '.jpeg': 'OTHER', '.gif': 'OTHER',
  // 驱动/可执行
  '.deb': 'OTHER', '.rpm': 'OTHER', '.exe': 'OTHER', '.msi': 'OTHER',
  '.dmg': 'OTHER', '.pkg': 'OTHER', '.bin': 'OTHER', '.so': 'OTHER', '.dll': 'OTHER',
}

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return Response.json({ error: '请选择文件' }, { status: 400 })
  }

  if (file.size > MAX_SIZE) {
    return Response.json({ error: '文件大小不能超过 200MB' }, { status: 400 })
  }

  const ext = path.extname(file.name).toLowerCase()
  if (!ALLOWED_EXTENSIONS[ext]) {
    return Response.json({ error: `不支持的文件类型: ${ext}` }, { status: 400 })
  }

  await mkdir(UPLOAD_DIR, { recursive: true })

  const timestamp = Date.now()
  const safeName = file.name.replace(/[^a-zA-Z0-9\u4e00-\u9fa5._-]/g, '_')
  const fileName = `${timestamp}_${safeName}`
  const filePath = path.join(UPLOAD_DIR, fileName)

  const bytes = await file.arrayBuffer()
  await writeFile(filePath, Buffer.from(bytes))

  return Response.json({
    fileUrl: `/uploads/${fileName}`,
    fileName: file.name,
    fileSize: file.size,
    docType: ALLOWED_EXTENSIONS[ext],
  })
}
