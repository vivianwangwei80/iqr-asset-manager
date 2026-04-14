import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, hashPassword } from '@/lib/auth'
import { COMPANY_EMAIL_DOMAIN } from '@/lib/constants'

export async function GET() {
  const { error, status } = await requireRole(['ADMIN'])
  if (error) return Response.json({ error }, { status })

  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  })
  return Response.json(users)
}

export async function POST(request: NextRequest) {
  const { error, status } = await requireRole(['ADMIN'])
  if (error) return Response.json({ error }, { status })

  const body = await request.json()
  const email = body.email?.trim().toLowerCase()
  const name = body.name?.trim()
  const password = body.password
  const role = body.role || 'EDITOR'

  if (!email || !name || !password) {
    return Response.json({ error: '请填写完整信息' }, { status: 400 })
  }

  if (!email.endsWith(`@${COMPANY_EMAIL_DOMAIN}`)) {
    return Response.json({ error: `只允许 @${COMPANY_EMAIL_DOMAIN} 邮箱` }, { status: 400 })
  }

  if (password.length < 6) {
    return Response.json({ error: '密码至少6位' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return Response.json({ error: '该邮箱已存在' }, { status: 400 })
  }

  const hashed = await hashPassword(password)
  const user = await prisma.user.create({
    data: { email, name, password: hashed, role },
    select: { id: true, email: true, name: true, role: true },
  })

  return Response.json(user, { status: 201 })
}
