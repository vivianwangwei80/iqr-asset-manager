import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, hashPassword } from '@/lib/auth'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, status } = await requireRole(['ADMIN'])
  if (error) return Response.json({ error }, { status })

  const { id } = await params
  const body = await request.json()
  const data: Record<string, unknown> = {}

  if (body.name) data.name = body.name.trim()
  if (body.role) data.role = body.role
  if (body.password) {
    if (body.password.length < 6) return Response.json({ error: '密码至少6位' }, { status: 400 })
    data.password = await hashPassword(body.password)
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, name: true, role: true },
  })

  return Response.json(user)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, status, user: admin } = await requireRole(['ADMIN'])
  if (error) return Response.json({ error }, { status })

  const { id } = await params
  if (id === admin!.id) {
    return Response.json({ error: '不能删除自己' }, { status: 400 })
  }

  await prisma.user.delete({ where: { id } })
  return Response.json({ success: true })
}
