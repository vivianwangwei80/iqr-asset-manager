/**
 * 批量导入NAS项目文档到系统
 * 数据源1: /Volumes/项目/IQR 分享/小武项目数据/ (原移动硬盘的24个项目文件夹)
 * 数据源2: /Volumes/项目/ 根目录下的独立项目文件夹 (额外数据)
 * 用法: npx tsx scripts/import-docs.ts
 */
import 'dotenv/config'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import fs from 'fs'
import path from 'path'

const connectionString = process.env.DATABASE_URL!
const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
})

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')
const NAS_BASE = '/Volumes/项目'
const NAS_SHARE_DIR = path.join(NAS_BASE, 'IQR 分享', '小武项目数据')

// 数据源1: IQR 分享/小武项目数据/ 下的文件夹 -> 系统项目编号
const SHARE_FOLDER_TO_PROJECT: Record<string, string> = {
  // 第一批（已导入）
  '9324-山东大学上装': 'IQR-9324',
  '9342-中船航海': 'IQR-9342',
  '9344-西北工业大学': 'IQR-9344',
  '9417-清华大学': 'IQR-9417',
  '9422-航空航天大学': 'IQR-9422',
  '9450-北科大上装': 'IQR-9450',
  '9474-上海微电所': 'IQR-9474',
  '（大）9371-防化院均质项目': 'IQR-9371',
  '（大）9447-生安实验室': 'IQR-9447',
  '（大）9459-西电14套上装': 'IQR-9459',
  '（大）9565-无人检测方舱': 'IQR-9565',
  '（大）9651-XRD检测实验室物理所': 'IQR-9651',
  // 第二批（原未匹配，现已匹配）
  '9105-南方科技大学文档资料': 'IQR-9105',
  '9131-西安建筑科技大学': 'IQR-9131',
  '9153-智源交货文档': 'IQR-9153',
  '9155-黑龙江省工业技术研究院': 'IQR-9155-1',
  '9196-山东大学多模态感知试验台': 'IQR-9196',
  '9204-沈阳自动化研究所': 'IQR-9204',
  '9213-军科卫勤所': 'IQR-9213',
  '9256-卫勤巡查机器人': 'IQR-9256',
  '9281-清华大学7套上装': 'IQR-9281',
  '9296-移动式生物安全（子母机）': 'IQR-9296',
  '9315-中北大学': 'IQR-9116',
  '9333-天津中德': 'IQR-9333',
}

// 数据源2: NAS 根目录下的独立项目文件夹 -> 系统项目编号
const ROOT_FOLDER_TO_PROJECT: Record<string, string> = {
  '2023-08-09_9371_军事科学防化院_粉末均质烧结项目': 'IQR-9371',
  '2024-10-08_9459_西安电子科技大学_33台多机项目_Scout2.0+上装': 'IQR-9459',
  '2025-04-23_9565_无人检测方舱': 'IQR-9565',
  '2025-08-06_9447_卫勤所生安细菌分离培养检测': 'IQR-9447',
  '2026-01-26 XRD样本自动装载': 'IQR-9651',
}

// 文件扩展名 -> 文档类型
const EXT_TO_DOCTYPE: Record<string, string> = {
  '.pdf': 'DOCUMENT', '.doc': 'DOCUMENT', '.docx': 'DOCUMENT',
  '.xls': 'DOCUMENT', '.xlsx': 'DOCUMENT', '.txt': 'DOCUMENT',
  '.ppt': 'PPT', '.pptx': 'PPT',
  '.mp4': 'VIDEO', '.avi': 'VIDEO', '.mov': 'VIDEO', '.mkv': 'VIDEO', '.wmv': 'VIDEO',
  '.zip': 'OTHER', '.rar': 'OTHER', '.7z': 'OTHER',
  '.png': 'OTHER', '.jpg': 'OTHER', '.jpeg': 'OTHER', '.gif': 'OTHER',
  '.dwg': 'OTHER', '.vsdx': 'OTHER', '.stp': 'OTHER', '.one': 'OTHER',
  '.bin': 'OTHER', '.hex': 'OTHER', '.mbp': 'OTHER', '.hi': 'OTHER',
  '.dwl': 'OTHER', '.dwl2': 'OTHER', '.so': 'OTHER',
}

// 根据文件名猜测阶段
function guessPhase(fileName: string): string {
  const lower = fileName.toLowerCase()
  if (lower.includes('需求') || lower.includes('requirement')) return 'REQUIREMENT'
  if (lower.includes('总结') || lower.includes('summary') || lower.includes('验收')) return 'SUMMARY'
  if (lower.includes('联调') || lower.includes('测试') || lower.includes('test')) return 'JOINT_TEST'
  if (lower.includes('部署') || lower.includes('安装') || lower.includes('deploy')) return 'DEPLOYMENT'
  return 'EXECUTION' // 默认归入实施阶段
}

// 递归获取目录下所有文件
function getAllFiles(dir: string, prefix = ''): { relativePath: string; fullPath: string }[] {
  const results: { relativePath: string; fullPath: string }[] = []
  if (!fs.existsSync(dir)) return results

  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    // 跳过临时文件、隐藏文件、系统文件
    if (entry.name.startsWith('~$') || entry.name.startsWith('.') || entry.name === 'Thumbs.db') continue

    const fullPath = path.join(dir, entry.name)
    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name

    if (entry.isDirectory()) {
      results.push(...getAllFiles(fullPath, relativePath))
    } else {
      results.push({ relativePath, fullPath })
    }
  }
  return results
}

async function importFolder(
  folderPath: string,
  folderName: string,
  projectNumber: string,
  sourceLabel: string,
  stats: { totalFiles: number; totalImported: number; totalSkipped: number; totalErrors: number }
) {
  if (!fs.existsSync(folderPath)) {
    console.log(`⚠️  文件夹不存在: ${folderName}`)
    return
  }

  const project = await prisma.project.findFirst({
    where: { projectNumber },
  })

  if (!project) {
    console.log(`⚠️  系统中未找到项目: ${projectNumber}`)
    return
  }

  console.log(`\n📁 处理: ${folderName} → ${project.name} (${projectNumber})`)

  const files = getAllFiles(folderPath)
  stats.totalFiles += files.length

  for (const file of files) {
    const ext = path.extname(file.fullPath).toLowerCase()
    const docType = EXT_TO_DOCTYPE[ext]

    if (!docType) {
      console.log(`  ⏭️  跳过不支持的文件类型: ${file.relativePath}`)
      stats.totalSkipped++
      continue
    }

    // 检查文件大小
    const stat = fs.statSync(file.fullPath)
    if (stat.size > 200 * 1024 * 1024) {
      console.log(`  ⏭️  文件过大(>200MB): ${file.relativePath}`)
      stats.totalSkipped++
      continue
    }

    if (stat.size === 0) {
      console.log(`  ⏭️  空文件，跳过: ${file.relativePath}`)
      stats.totalSkipped++
      continue
    }

    // 检查是否已导入（避免重复）
    const fileName = path.basename(file.fullPath)
    const existing = await prisma.projectPhaseDocument.findFirst({
      where: {
        projectId: project.id,
        fileName: fileName,
      },
    })

    if (existing) {
      console.log(`  ⏭️  已存在，跳过: ${fileName}`)
      stats.totalSkipped++
      continue
    }

    try {
      // 复制文件到 uploads 目录
      const timestamp = Date.now()
      const safeName = fileName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5._-]/g, '_')
      const uploadName = `${timestamp}_${safeName}`
      const destPath = path.join(UPLOAD_DIR, uploadName)

      fs.copyFileSync(file.fullPath, destPath)

      // 创建数据库记录
      const phase = guessPhase(fileName)
      const title = path.basename(fileName, ext)

      await prisma.projectPhaseDocument.create({
        data: {
          projectId: project.id,
          phase,
          title,
          docType: docType as any,
          fileUrl: `/uploads/${uploadName}`,
          fileName,
          fileSize: stat.size,
          description: `从${sourceLabel}导入: ${file.relativePath}`,
          sortOrder: 0,
        },
      })

      console.log(`  ✅ ${file.relativePath} → ${phase}`)
      stats.totalImported++
    } catch (err) {
      console.error(`  ❌ 导入失败: ${file.relativePath}`, err)
      stats.totalErrors++
    }
  }
}

async function main() {
  // 检查NAS
  if (!fs.existsSync(NAS_BASE)) {
    console.error('❌ 未检测到NAS挂载，请确认 /Volumes/项目 已连接')
    process.exit(1)
  }

  // 确保 uploads 目录存在
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })

  const stats = { totalFiles: 0, totalImported: 0, totalSkipped: 0, totalErrors: 0 }

  // === 数据源1: IQR 分享/小武项目数据 ===
  console.log('\n====== 数据源1: IQR 分享/小武项目数据 ======')
  for (const [folder, projectNumber] of Object.entries(SHARE_FOLDER_TO_PROJECT)) {
    const folderPath = path.join(NAS_SHARE_DIR, folder)
    await importFolder(folderPath, folder, projectNumber, 'NAS-IQR分享', stats)
  }

  // === 数据源2: NAS 根目录独立项目文件夹 ===
  console.log('\n\n====== 数据源2: NAS 根目录项目文件夹 ======')
  for (const [folder, projectNumber] of Object.entries(ROOT_FOLDER_TO_PROJECT)) {
    const folderPath = path.join(NAS_BASE, folder)
    await importFolder(folderPath, folder, projectNumber, 'NAS-项目文件夹', stats)
  }

  console.log(`\n========== 导入完成 ==========`)
  console.log(`📊 总文件数: ${stats.totalFiles}`)
  console.log(`✅ 成功导入: ${stats.totalImported}`)
  console.log(`⏭️  跳过: ${stats.totalSkipped}`)
  console.log(`❌ 失败: ${stats.totalErrors}`)

  await prisma.$disconnect()
}

main().catch((err) => {
  console.error('脚本执行失败:', err)
  process.exit(1)
})
