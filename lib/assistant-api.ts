import type { ListingCondition } from "@/components/marketplace/status-badges"
import { extractApiError, type ApiErrorPayload } from "@/lib/api"
import { apiFetch } from "@/lib/api-client"

export type AssistantHistoryMessage = {
  role: "user" | "assistant"
  content: string
}

export type AssistantRecommendation = {
  id: string
  slug: string
  title: string
  price: number
  currency: "BDT" | "USD"
  condition: ListingCondition
  location: string
  categoryName: string
  image: string
}

export type AssistantChatResponse = {
  reply: string
  recommendations: AssistantRecommendation[]
  followUpSuggestions: string[]
  matchedCount: number
  appliedFilters: {
    minPrice: number | null
    maxPrice: number | null
    location: string | null
    condition: ListingCondition | null
  }
}

/**
 * Calls the AmerBazar backend AI Shopping Assistant endpoint.
 * All Gemini API calls happen strictly server-side in `amerbazar-server`.
 */
export async function sendAssistantMessage(input: {
  message: string
  history: AssistantHistoryMessage[]
}): Promise<AssistantChatResponse> {
  const res = await apiFetch("/api/assistant/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: input.message,
      history: input.history.slice(-10),
    }),
  })

  const payload = (await res.json().catch(() => null)) as
    | { data?: AssistantChatResponse }
    | ApiErrorPayload

  if (!res.ok) {
    throw new Error(
      extractApiError(
        payload as ApiErrorPayload,
        "The shopping assistant could not respond right now."
      ).message
    )
  }

  if (!payload || !("data" in payload) || !payload.data) {
    throw new Error("Unexpected response from the shopping assistant.")
  }

  return payload.data
}
