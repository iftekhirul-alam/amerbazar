"use client"

import { jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import { API_URL } from "@/lib/api-url"

/**
 * Browser-side Better Auth client. Uses `API_URL` (port 8000 locally, or the
 * same-origin `/api/*` rewrite target in production) with credentialed cookies
 * and `jwtClient()` for short-lived Bearer JWT retrieval.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
})
