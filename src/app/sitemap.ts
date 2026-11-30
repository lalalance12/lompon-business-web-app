import type { MetadataRoute } from "next"
import { site } from "@/content/site"
import { readyProjects } from "@/lib/ready"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/materials", "/prices", "/delivery", "/projects", "/about", "/visit"].filter(
    (p) => p !== "/projects" || readyProjects().length > 0
  )
  return pages.map((p) => ({ url: `${site.url}${p}` }))
}
