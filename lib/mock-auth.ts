import type { NextRequest, NextResponse } from 'next/server'

export const MOCK_AUTH_COOKIE = 'impactgolf_mock_session'

export interface MockSession {
  id: string
  email: string
  name: string
  plan: 'monthly' | 'yearly'
}

function isValidPlan(value: unknown): value is MockSession['plan'] {
  return value === 'monthly' || value === 'yearly'
}

export function isMockAuthMode() {
  return process.env.MOCK_AUTH_MODE === 'true'
}

function encodeSession(session: MockSession) {
  return encodeURIComponent(JSON.stringify(session))
}

function decodeSession(value: string | undefined): MockSession | null {
  if (!value) return null

  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Partial<MockSession>

    if (
      typeof parsed.id === 'string' &&
      typeof parsed.email === 'string' &&
      typeof parsed.name === 'string' &&
      isValidPlan(parsed.plan)
    ) {
      return parsed as MockSession
    }
  } catch {}

  return null
}

export async function getMockSession() {
  if (!isMockAuthMode()) return null

  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  return decodeSession(cookieStore.get(MOCK_AUTH_COOKIE)?.value)
}

export async function setMockSession(session: MockSession) {
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  cookieStore.set({
    name: MOCK_AUTH_COOKIE,
    value: encodeSession(session),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export async function clearMockSession() {
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  cookieStore.delete(MOCK_AUTH_COOKIE)
}

export function getMockSessionFromRequest(request: NextRequest) {
  if (!isMockAuthMode()) return null

  return decodeSession(request.cookies.get(MOCK_AUTH_COOKIE)?.value)
}

export function clearMockSessionFromResponse(response: NextResponse) {
  response.cookies.delete(MOCK_AUTH_COOKIE)
}
