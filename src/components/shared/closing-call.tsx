import Link from "next/link"
import { Phone } from "lucide-react"
import { site } from "@/content/site"
import { cta } from "@/lib/cta"
import { SocialLinks } from "@/components/shared/social-links"

/**
 * The last band on a page, just above the footer: how to order, in one place.
 * Loader yellow sets it apart from every other section, so each page ends on
 * the next step instead of running straight into the footer. Most orders
 * start with a call or a chat, so the phone number leads.
 */
export function ClosingCall({
  title = "Ready to order?",
  body = "Call or message the yard during opening hours, or send an inquiry and we reply within 1–2 working days.",
  action = { href: "/visit#inquiry", label: "Send an inquiry" },
}: {
  title?: string
  body?: string
  action?: { href: string; label: string }
}) {
  return (
    <section aria-labelledby="closing-call-heading" className="bg-loader py-20 text-slate md:py-24">
      <div className="page-gutter page-width flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="closing-call-heading" className="type-h2 max-w-[18ch]">{title}</h2>
          <p className="type-lede mt-4 max-w-[46ch]">{body}</p>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <div className="flex flex-wrap gap-3">
            <a href={site.contact.phoneHref} className={cta({ tone: "primary", size: "md" })}>
              <Phone className="size-4" aria-hidden="true" />
              {site.contact.phone}
            </a>
            <Link
              href={action.href}
              className={cta({ tone: "outline", size: "md", className: "border-slate/40 hover:border-slate" })}
            >
              {action.label}
            </Link>
          </div>
          <SocialLinks className="[&_a]:ring-slate/30 [&_span]:ring-slate/30" />
        </div>
      </div>
    </section>
  )
}
