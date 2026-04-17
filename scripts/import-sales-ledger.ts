/**
 * 从销售台账2019-2022.xlsx导入项目到系统
 * 用法: npx tsx scripts/import-sales-ledger.ts
 */
import 'dotenv/config'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import XLSX from 'xlsx'

const connectionString = process.env.DATABASE_URL!
const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
})

const FILE_PATH = '/Users/vivianwang/文稿 - MacBook Air (6)/Works/存档/智科特/IQR-项目分享/销售台账2019-2022.xlsx'

interface ProjectRow {
  sheet: string
  projectNumber: string
  name: string
  engineer: string
  contractDate: string
  deliveryDate: string
}

function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null
  // Handle formats like "2022.3.25", "2021.1.28签订合同...", "2020.5.5"
  const match = dateStr.match(/(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})/)
  if (match) {
    const [, y, m, d] = match
    const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d))
    if (!isNaN(date.getTime())) return date
  }
  return null
}

function sheetToYear(sheet: string): string {
  if (sheet.includes('2022')) return '2022'
  if (sheet.includes('2021')) return '2021'
  if (sheet.includes('2020')) return '2020'
  return ''
}

function guessStatus(deliveryDate: string): 'COMPLETED' | 'ARCHIVED' {
  // All projects from 2019-2022 are old, mark as COMPLETED if they have delivery date
  if (deliveryDate) return 'COMPLETED'
  return 'ARCHIVED'
}

async function main() {
  const wb = XLSX.readFile(FILE_PATH)
  const allProjects: ProjectRow[] = []

  wb.SheetNames.forEach(sheetName => {
    const ws = wb.Sheets[sheetName]
    const data: (string | number | null)[][] = XLSX.utils.sheet_to_json(ws, { header: 1 })

    for (let i = 2; i < data.length; i++) {
      const row = data[i]
      if (!row || row.length === 0) continue

      const seq = row[0]
      const projectNum = row[1]

      if (seq && projectNum) {
        let clientName: string, engineer: string

        if (sheetName === '2022合同') {
          clientName = String(row[4] || '').trim()
          engineer = String(row[5] || '').trim()
        } else {
          clientName = String(row[4] || '').trim()
          engineer = ''
        }

        // Clean up name
        clientName = clientName.replace(/^\t+/, '').replace(/[\t\r\n]+/g, ' ').trim()
        if (clientName.endsWith('-')) clientName = clientName.slice(0, -1).trim()

        allProjects.push({
          sheet: sheetName,
          projectNumber: String(projectNum).trim(),
          name: clientName,
          engineer,
          contractDate: row[2] ? String(row[2]) : '',
          deliveryDate: row[3] ? String(row[3]) : '',
        })
      }
    }
  })

  console.log(`📊 从台账中读取到 ${allProjects.length} 个项目\n`)

  let created = 0
  let skipped = 0
  let errors = 0

  for (const proj of allProjects) {
    const iqrNumber = `IQR-${proj.projectNumber}`
    const year = sheetToYear(proj.sheet)

    // Check if already exists
    const existing = await prisma.project.findFirst({
      where: {
        OR: [
          { projectNumber: iqrNumber },
          { projectNumber: proj.projectNumber },
        ],
      },
    })

    if (existing) {
      console.log(`⏭️  已存在: ${iqrNumber} - ${proj.name}`)
      skipped++
      continue
    }

    try {
      const startDate = parseDate(proj.contractDate)
      const endDate = parseDate(proj.deliveryDate)
      const status = guessStatus(proj.deliveryDate)

      await prisma.project.create({
        data: {
          projectNumber: iqrNumber,
          name: proj.name || `${year}年项目${proj.projectNumber}`,
          description: `来源：${proj.sheet}`,
          status,
          engineer: proj.engineer || null,
          startDate,
          endDate,
        },
      })

      console.log(`✅ 创建: ${iqrNumber} - ${proj.name} (${year}) [${status}]`)
      created++
    } catch (err) {
      console.error(`❌ 失败: ${iqrNumber} - ${proj.name}`, err)
      errors++
    }
  }

  console.log(`\n========== 导入完成 ==========`)
  console.log(`📊 总计: ${allProjects.length}`)
  console.log(`✅ 新建: ${created}`)
  console.log(`⏭️  跳过(已存在): ${skipped}`)
  console.log(`❌ 失败: ${errors}`)

  await prisma.$disconnect()
}

main().catch(err => {
  console.error('脚本执行失败:', err)
  process.exit(1)
})
