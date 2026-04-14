import { prisma } from '@/lib/prisma'
import { verifyPassword, createToken, setAuthCookie } from '@/lib/auth'

// Simple in-memory rate limiter (5 attempts per minute per IP)
const loginAttempts = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 5
const RATE_WINDOW = 60 * 1000 // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = loginAttempts.get(ip)
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW })
    return true
  }
  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
  if (!checkRateLimit(ip)) {
    return Response.json({ error: '登录尝试过于频繁，请稍后再试' }, { status: 429 })
  }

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
