/**
 * Shared REST API helpers and error types for amerbazar-server.
 */

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  pages: number
}

export type ApiIssue = {
  path: string
  message: string
}

export type ApiErrorPayload = {
  error?: {
    message?: string
    issues?: ApiIssue[]
  }
} | null

/**
 * Turn an API error response into a clear summary plus a per-field map so
 * forms never show a bare "Validation failed" without explaining why.
 */
export function extractApiError(
  payload: ApiErrorPayload,
  fallback: string
): { message: string; fieldErrors: Record<string, string> } {
  const issues = payload?.error?.issues ?? []
  const fieldErrors: Record<string, string> = {}

  for (const issue of issues) {
    if (issue.path && !(issue.path in fieldErrors)) {
      fieldErrors[issue.path] = issue.message
    }
  }

  if (issues.length > 0) {
    return {
      message: issues.map((issue) => issue.message).join(". "),
      fieldErrors,
    }
  }

  return {
    message: payload?.error?.message ?? fallback,
    fieldErrors,
  }
}

export class ApiError extends Error {
  readonly status: number
  readonly issues: ApiIssue[]

  constructor(message: string, status: number, issues: ApiIssue[] = []) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.issues = issues
  }
}

export function formatPrice(price: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(price)
}
