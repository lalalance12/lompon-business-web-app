import { ImageResponse } from "next/og"
import { site } from "@/content/site"

/** The preview card shown when the site is shared on Facebook, Messenger, Viber and in search. */
export const alt = `${site.name}: ${site.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#1d2427",
          color: "#f8f7f3",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ width: 300, height: 26, background: "#f4b400", borderRadius: 3 }} />
          <div style={{ width: 300, height: 26, marginLeft: 70, background: "rgba(248,247,243,0.8)", borderRadius: 3 }} />
          <div style={{ width: 260, height: 26, marginLeft: 18, background: "rgba(248,247,243,0.5)", borderRadius: 3 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: -1 }}>{site.name}</div>
          <div style={{ fontSize: 38, marginTop: 20, color: "#f4b400" }}>{site.tagline}</div>
          <div style={{ fontSize: 28, marginTop: 28, color: "#a29f95" }}>
            {`Manolo Fortich, Bukidnon · Delivered anywhere in Mindanao · ${site.contact.phone}`}
          </div>
        </div>
      </div>
    ),
    size
  )
}
