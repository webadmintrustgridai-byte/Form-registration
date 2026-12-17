import type { AdminAuthSession } from '@/types/adminAuth'

const SCRIPT_URL = (import.meta.env.VITE_GOOGLE_SCRIPT_URL as string | undefined)?.trim()

let inMemoryAdminSession: AdminAuthSession | null = null

export function clearAdminSession(): void {
  inMemoryAdminSession = null
}

async function callAppsScriptAdminDirect<T>(payload: Record<string, unknown>): Promise<T> {
  if (!SCRIPT_URL || SCRIPT_URL.includes('YOUR_DEPLOYMENT_ID')) {
    throw new Error(
      'Backend database URL is not configured. Check VITE_GOOGLE_SCRIPT_URL or server environment.'
    )
  }

  const response = await fetch(SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  })

  const rawText = await response.text()
  let parsed: Record<string, unknown> | null = null
  try {
    parsed = JSON.parse(rawText) as Record<string, unknown>
  } catch {
    throw new Error('Unexpected response format from backend database service.')
  }

  if (!response.ok || parsed.ok === false || parsed.success === false) {
    throw new Error(String(parsed.error || parsed.message || 'Admin request failed.'))
  }

  return parsed as T
}

export async function verifyAdminSession(): Promise<AdminAuthSession | null> {
  try {
    const response = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ action: 'verify_session' }),
    })
    const contentType = response.headers.get('content-type') || ''
    if (!response.ok || !contentType.includes('application/json')) {
      return inMemoryAdminSession
    }

    const data = (await response.json()) as Partial<AdminAuthSession> & { ok?: boolean }
    if (
      data.ok &&
      data.user &&
      (data.user.role === 'Reviewer' || data.user.role === 'Super Admin') &&
      data.token &&
      data.csrfToken
    ) {
      inMemoryAdminSession = {
        token: data.token,
        csrfToken: data.csrfToken,
        expiresAt: data.expiresAt || '',
        user: data.user,
      }
      return inMemoryAdminSession
    }
    return null
  } catch {
    return inMemoryAdminSession
  }
}

export async function adminLogin(email: string, password: string): Promise<AdminAuthSession> {
  const response = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      action: 'admin_login',
      email: email.trim().toLowerCase(),
      password,
    }),
  }).catch(() => null)

  let result: AdminAuthSession & { ok?: boolean; error?: string }
  if (response && (response.headers.get('content-type') || '').includes('application/json')) {
    result = (await response.json()) as AdminAuthSession & { ok?: boolean; error?: string }
    if (!response.ok || !result.ok) {
      throw new Error(result.error || 'Invalid Reviewer or Super Admin credentials.')
    }
  } else {
    result = await callAppsScriptAdminDirect<AdminAuthSession & { ok?: boolean }>({
      action: 'adminLogin',
      email: email.trim().toLowerCase(),
      password,
    })
  }

  inMemoryAdminSession = {
    token: result.token,
    csrfToken: result.csrfToken,
    expiresAt: result.expiresAt,
    user: result.user,
  }
  return inMemoryAdminSession
}

export async function adminLogout(): Promise<void> {
  const token = inMemoryAdminSession?.token
  inMemoryAdminSession = null
  try {
    await fetch('/api/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
      body: JSON.stringify({ action: 'logout' }),
    })
  } catch {
    // Ignore logout network error.
  }
}
