import type { Metadata } from "next"

import { DesignSystemShowcase } from "@/components/design-system/design-system-showcase"

export const metadata: Metadata = {
  title: "Design System",
  description:
    "AmerBazar typography, color tokens, buttons, forms, product cards, badges, dialogs, loading states, and empty states.",
}

export default function DesignSystemPage() {
  return <DesignSystemShowcase />
}
