import { siteConfig } from "@/lib/site-config"

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col items-start px-4 py-20 md:py-28">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        {siteConfig.name}
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        {siteConfig.description}
      </p>
    </section>
  )
}
