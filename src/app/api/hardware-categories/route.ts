import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const categories = await prisma.hardwareCategory.findMany({
    orderBy: { sortOrder: 'asc' },
  })
  return Response.json(categories)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const name = body?.name?.trim()

  if (!name) {
    return Response.json({ error: '分类名称不能为空' }, { status: 400 })
  }

  const category = await prisma.hardwareCategory.create({
    data: {
      name,
      color: body.color || '#1677ff',
      sortOrder: body.sortOrder ?? 0,
    },
  })

  return Response.json(category, { status: 201 })
}

export async function DELETE(request: NextRequest) {
  const body = await request.json()
  const id = body?.id

  if (!id) {
    return Response.json({ error: '缺少分类ID' }, { status: 400 })
  }

  // Check if any hardware uses this category
  const category = await prisma.hardwareCategory.findUnique({ where: { id } })
  if (!category) {
    return Response.json({ error: '分类不存在' }, { status: 404 })
  }

  const count = await prisma.hardware.count({ where: { category: category.name } })
  if (count > 0) {
    return Response.json({ error: `该分类下有 ${count} 个硬件，无法删除` }, { status: 400 })
  }

  await prisma.hardwareCategory.delete({ where: { id } })
  return Response.json({ success: true })
}
