import type { Metadata, Viewport } from "next"
import { Hanken_Grotesk, Marcellus } from "next/font/google"
import { nav, site } from "@/content/site"
import { readyProjects } from "@/lib/ready"
import { SiteHeader } from "@/components/layout/site-header"
import { SiteFooter } from "@/components/layout/site-footer"
import { Providers } from "@/components/layout/providers"
import "./globals.css"

// Marcellus: flared, inscriptional capitals — lettering made for carving in stone.
const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
})

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Limestone and gravel in Bukidnon`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "/",
    siteName: site.name,
    title: `${site.name} | Limestone and gravel in Bukidnon`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  themeColor: "#1d2427",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Projects joins the menus once at least one project has real photos
  const menu = readyProjects().length > 0 ? [...nav] : nav.filter((item) => item.href !== "/projects")
  return (
    <html lang="en" className={`${marcellus.variable} ${hanken.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only z-[100] rounded-sm bg-slate px-4 py-3 text-limewash focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Providers>
          <SiteHeader nav={menu} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter nav={menu} />
        </Providers>
      </body>
    </html>
  )
}
