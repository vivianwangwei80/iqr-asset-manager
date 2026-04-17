import { prisma } from '@/lib/prisma'
import { requireAuth, hashPassword, verifyPassword } from '@/lib/auth'

export async function POST(request: Request) {
  const { status, error, user } = await requireAuth()
  if (!user) return Response.json({ error }, { status })

  const body = await request.json()
  const { currentPassword, newPassword } = body

  if (!currentPassword || !newPassword) {
    return Response.json({ error: '请输入当前密码和新密码' }, { status: 400 })
  }

  if (newPassword.length < 6) {
    return Response.json({ error: '新密码至少6个字符' }, { status: 400 })
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } })
  if (!dbUser) {
    return Response.json({ error: '用户不存在' }, { status: 404 })
  }

  const valid = await verifyPassword(currentPassword, dbUser.password)
  if (!valid) {
    return Response.json({ error: '当前密码不正确' }, { status: 401 })
  }

  const hashed = await hashPassword(newPassword)
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed },
  })

  return Response.json({ success: true, message: '密码修改成功' })
}
