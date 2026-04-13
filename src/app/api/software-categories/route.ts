import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const withCounts = request.nextUrl.searchParams.get('counts') === 'true'
  const categories = await prisma.softwareCategory.findMany({
    orderBy: { sortOrder: 'asc' },
  })

  if (withCounts) {
    const counts = await Promise.all(
      categories.map(async (c) => {
        const count = await prisma.software.count({ where: { category: c.name } })
        return { ...c, softwareCount: count }
      })
    )
    return Response.json(counts)
  }

  return Response.json(categories)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const name = body?.name?.trim()

  if (!name) {
    return Response.json({ error: '分类名称不能为空' }, { status: 400 })
  }

  const category = await prisma.softwareCategory.create({
    data: { name, color: body.color || '#1677ff', sortOrder: body.sortOrder ?? 0 },
  })
  return Response.json(category, { status: 201 })
}

export async function PATCH(request: NextRequest) {
  const body = await request.json()
  const { id, name } = body
  if (!id || !name?.trim()) return Response.json({ error: '缺少参数' }, { status: 400 })

  const category = await prisma.softwareCategory.findUnique({ where: { id } })
  if (!category) return Response.json({ error: '分类不存在' }, { status: 404 })

  const oldName = category.name
  const updated = await prisma.softwareCategory.update({ where: { id }, data: { name: name.trim() } })

  // Update all software using the old category name
  if (oldName !== name.trim()) {
    await prisma.software.updateMany({ where: { category: oldName }, data: { category: name.trim() } })
  }

  return Response.json(updated)
}

export async function DELETE(request: NextRequest) {
  const body = await request.json()
  const id = body?.id
  if (!id) return Response.json({ error: '缺少分类ID' }, { status: 400 })

  const category = await prisma.softwareCategory.findUnique({ where: { id } })
  if (!category) return Response.json({ error: '分类不存在' }, { status: 404 })

  const count = await prisma.software.count({ where: { category: category.name } })
  if (count > 0) return Response.json({ error: `该分类下有 ${count} 个软件，无法删除` }, { status: 400 })

  await prisma.softwareCategory.delete({ where: { id } })
  return Response.json({ success: true })
}
