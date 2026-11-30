import { image, type Media } from "@/lib/media"
import { projectMedia, projects, type Project } from "@/content/projects"
import { about } from "@/content/about"

/**
 * What is ready to show. Content that still carries placeholder text or has no
 * real photo stays off the site, and appears by itself once the photo is in
 * /public/media and the placeholder text is replaced. Server-only (reads the
 * filesystem through lib/media).
 */

const isPlaceholder = (text: string) => /placeholder/i.test(text)

/** A media slot holds a real file (not the generated stone texture). */
export const hasMedia = (m: Media) => Boolean(m.image || m.video)

/** Projects with a real first photo and a real location. */
export function readyProjects(): Project[] {
  return projects.filter((p) => hasMedia(image(projectMedia(p.slug, 1))) && !isPlaceholder(p.location))
}

/** Team members with a real photo and a real name. */
export function readyTeam() {
  return about.team.filter((person) => hasMedia(image(person.photo)) && !isPlaceholder(person.name))
}
