import type { Metadata } from "next"
import { image } from "@/lib/media"
import { materials } from "@/content/materials"
import Link from "next/link"
import { projectMedia } from "@/content/projects"
import { readyProjects } from "@/lib/ready"
import { cta } from "@/lib/cta"
import { ClosingCall } from "@/components/shared/closing-call"
import { PageIntro } from "@/components/shared/page-intro"
import { ProjectEntry } from "@/components/projects/project-entry"

export function generateMetadata(): Metadata {
  return {
    title: "Projects",
    description: "Roads, sea walls, lot filling, farms and buildings supplied with limestone from our yard in Bukidnon.",
    alternates: { canonical: "/projects" },
    // Nothing to show yet: keep the page out of search results until it has real jobs
    ...(readyProjects().length === 0 ? { robots: { index: false, follow: true } } : {}),
  }
}

export default function ProjectsPage() {
  const entries = readyProjects().map((p) => {
    const material = materials.find((m) => m.slug === p.materialSlug)
    return {
      slug: p.slug,
      title: p.title,
      location: p.location,
      year: p.year,
      quantity: p.quantity,
      method: p.method,
      summary: p.summary,
      material: material ? { slug: material.slug, name: material.name } : null,
      images: Array.from({ length: p.imageCount }, (_, i) => ({
        media: image(projectMedia(p.slug, i + 1)),
        alt: `${p.title}, photo ${i + 1}`,
        tone: material?.tone,
      })),
    }
  })

  return (
    <>
      <PageIntro
        title="Jobs we've supplied"
        lede="Roads, sea walls, filled lots, farms and buildings, all built on stone and lime from our yard. Select any photo to see it larger."
      />
      {entries.length > 0 ? (
        <div className="page-gutter page-width space-y-24 pb-24 md:space-y-36 md:pb-36">
          {entries.map((p, i) => (
            <ProjectEntry key={p.slug} project={p} flip={i % 2 === 1} />
          ))}
        </div>
      ) : (
        // Shown only while no project has photos yet (the page is out of the menus then)
        <section className="page-gutter page-width pb-24 md:pb-32">
          <p className="max-w-[52ch] text-lg text-silt">
            Photos of recent jobs are on their way. In the meantime, see what each material is used for, or come and see the stone at the yard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/materials" className={cta({ tone: "primary", size: "md" })}>See our materials</Link>
            <Link href="/visit" className={cta({ tone: "outline", size: "md" })}>Plan a visit</Link>
          </div>
        </section>
      )}
      <ClosingCall />
    </>
  )
}
