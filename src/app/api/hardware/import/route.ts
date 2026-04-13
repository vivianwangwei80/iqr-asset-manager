import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import * as XLSX from 'xlsx'

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return Response.json({ error: '请上传文件' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const workbook = XLSX.read(buffer, { type: 'buffer' })

  // Try to find the materials sheet
  const sheetName = workbook.SheetNames.find(n => n.includes('物料')) || workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  const rows = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 })

  // Find header row (look for 物料类型/供应商/物料型号)
  let headerIdx = 0
  for (let i = 0; i < Math.min(rows.length, 5); i++) {
    const row = rows[i]
    if (row && row.some(cell => String(cell || '').includes('物料类型'))) {
      headerIdx = i
      break
    }
  }

  const headers = (rows[headerIdx] || []).map(h => String(h || '').trim().replace(/\n/g, ''))
  const catCol = headers.indexOf('物料类型')
  const brandCol = headers.indexOf('供应商')
  const modelCol = headers.indexOf('物料型号')
  const priceCol = headers.indexOf('价格')

  if (catCol === -1 || brandCol === -1 || modelCol === -1) {
    return Response.json({ error: '未找到必需列：物料类型、供应商、物料型号' }, { status: 400 })
  }

  // Parse data rows
  const seen = new Set<string>()
  const items: { category: string; brand: string; model: string; price?: number }[] = []

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i]
    if (!row) continue

    const category = String(row[catCol] || '').trim().replace(/\n/g, '')
    const brand = String(row[brandCol] || '').trim().replace(/\n/g, '')
    const model = String(row[modelCol] || '').trim().replace(/\n/g, '')

    if (!category || !brand || !model) continue

    const key = `${brand}||${model}`
    if (seen.has(key)) continue
    seen.add(key)

    const price = priceCol >= 0 && row[priceCol] ? Number(row[priceCol]) : undefined

    items.push({ category, brand, model, price: isNaN(price!) ? undefined : price })
  }

  if (items.length === 0) {
    return Response.json({ error: '未找到有效数据行' }, { status: 400 })
  }

  // Ensure all categories exist
  const categoryNames = [...new Set(items.map(i => i.category))]
  const existingCats = await prisma.hardwareCategory.findMany({
    where: { name: { in: categoryNames } },
  })
  const existingCatNames = new Set(existingCats.map(c => c.name))

  const newCats = categoryNames.filter(n => !existingCatNames.has(n))
  if (newCats.length > 0) {
    await prisma.hardwareCategory.createMany({
      data: newCats.map((name, i) => ({ name, sortOrder: existingCats.length + i })),
      skipDuplicates: true,
    })
  }

  // Upsert hardware items
  let created = 0
  let updated = 0
  let skipped = 0
  const errors: { index: number; name: string; error: string }[] = []

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    const name = `${item.brand} ${item.model}`

    try {
      await prisma.hardware.upsert({
        where: { brand_model: { brand: item.brand, model: item.model } },
        create: {
          name,
          brand: item.brand,
          model: item.model,
          category: item.category,
        },
        update: {
          category: item.category,
        },
      })
      const existing = await prisma.hardware.findUnique({
        where: { brand_model: { brand: item.brand, model: item.model } },
      })
      if (existing && existing.createdAt.getTime() === existing.updatedAt.getTime()) {
        created++
      } else {
        updated++
      }
    } catch (err) {
      errors.push({ index: i, name: item.brand + ' ' + item.model, error: err instanceof Error ? err.message : '未知错误' })
      skipped++
    }
  }

  return Response.json({
    success: true,
    total: items.length,
    created,
    updated,
    skipped,
    errors,
    newCategories: newCats,
  })
}
