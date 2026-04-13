import { prisma } from '@/lib/prisma'
import { verifyPassword, createToken, setAuthCookie } from '@/lib/auth'

export async function POST(request: Request) {
  const body = await request.json()
  const { email, password } = body

  if (!email || !password) {
    return Response.json({ error: '请输入邮箱和密码' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } })
  if (!user) {
    return Response.json({ error: '邮箱或密码错误' }, { status: 401 })
  }

  const valid = await verifyPassword(password, user.password)
  if (!valid) {
    return Response.json({ error: '邮箱或密码错误' }, { status: 401 })
  }

  const token = await createToken(user.id, user.role)
  await setAuthCookie(token)

  return Response.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  })
}
