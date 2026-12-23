import Image from "next/image"

import { cn } from "@/lib/utils"

/**
 * Brand mark. The artwork lives at `public/image/AmerBazarLogo.png`; the
 * wordmark is rendered as text so the name still reads if the image is slow
 * or missing.
 */
export function Logo({
  className,
  showWordmark = true,
  priority = false,
}: {
  className?: string
  showWordmark?: boolean
  priority?: boolean
}) {
  return (
    <span className={cn("group/logo flex items-center gap-2.5", className)}>
      <Image
        src="/image/AmerBazarLogo.png"
        alt={showWordmark ? "" : "AmerBazar"}
        width={40}
        height={40}
        priority={priority}
        className="h-9 w-auto transition-transform duration-300 ease-out group-hover/logo:scale-105"
      />
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight">
          Amer<span className="text-brand">Bazar</span>
        </span>
      )}
    </span>
  )
}
