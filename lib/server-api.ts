import { cookies } from "next/headers"

import { ApiError } from "@/lib/api"
import { SERVER_API_URL } from "@/lib/api-url"

async function exchangeJwt(cookie: string): Promise<string | null> {
  if (!cookie) return null
  try {
    const response = await fetch(`${SERVER_API_URL}/api/auth/token`, {
      cache: "no-store",
      headers: { Accept: "application/json", cookie },
    })
    if (!response.ok) return null
    const payload = (await response.json().catch(() => null)) as {
      token?: string
    } | null
    return typeof payload?.token === "string" ? payload.token : null
  } catch {
    return null
  }
}

/**
 * Server-side API access that exchanges the visitor's session cookie for a
 * signed JWT and forwards `Authorization: Bearer <jwt>` to `amerbazar-server`.
 */
export async function serverApiGet<T>(path: string): Promise<T> {
  const cookieStore = await cookies()
  const cookie = cookieStore
    .getAll()
    .map((entry) => `${entry.name}=${entry.value}`)
    .join("; ")

  const jwt = await exchangeJwt(cookie)

  const response = await fetch(`${SERVER_API_URL}${path}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(cookie ? { cookie } : {}),
      ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
    },
  })

  const payload = (await response.json().catch(() => null)) as {
    error?: { message?: string; issues?: { path: string; message: string }[] }
  } | null

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload?.error?.issues ?? []
    )
  }

  return payload as T
}
