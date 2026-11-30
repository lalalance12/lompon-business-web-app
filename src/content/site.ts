/**
 * Business details used across the whole site.
 * Everything marked PLACEHOLDER is temporary — see PLACEHOLDERS.md.
 */
export const site = {
  name: "Lompon Limestone Quarrying",
  shortName: "Lompon Limestone",
  tagline: "From our quarry to your site, by the kilo.",
  description:
    "Limestone quarried in Manolo Fortich, Bukidnon. Sold by the kilo, the cubic metre and the sack, and delivered anywhere in Mindanao.",
  /** The address Vercel serves (the bare domain redirects here). Search engines must see this one. */
  url: "https://www.lompon-limestone.com",
  established: 2015,

  contact: {
    phone: "+63 906 813 0792",
    phoneHref: "tel:+639068130792",
    email: "llompon412@gmail.com",
    /** Where to inquire and order. Shown as "the address" across the site. */
    addressLines: ["Zone 3, Lingion", "Manolo Fortich, Bukidnon 8703"],
    directionsUrl: "https://maps.app.goo.gl/pJrPxuH4ZRVcFgoq9",
  },

  /** The two places on the Visit page map: the inquiry office and the quarry itself. */
  locations: [
    {
      key: "office",
      label: "Inquiries",
      title: "Where to inquire",
      addressLines: ["Zone 3, Lingion", "Manolo Fortich, Bukidnon 8703"],
      lat: 8.386391,
      lng: 124.881077,
      directionsUrl: "https://maps.app.goo.gl/pJrPxuH4ZRVcFgoq9",
    },
    {
      key: "quarry",
      label: "Quarry site",
      title: "The quarry",
      addressLines: ["Lingion, Manolo Fortich", "Bukidnon 8703"],
      lat: 8.390474,
      lng: 124.876948,
      directionsUrl: "https://maps.app.goo.gl/WJpocMew6zeUNw1G9",
    },
  ],


  hours: [
    { days: "Regular hours", time: "6:00 am – 6:00 pm" },
    { days: "After 6:00 pm", time: "By agreement" },
  ],

  /** Icon links in the footer, menu and Visit page. Leave href empty to show the icon without a link. */
  channels: [
    { key: "facebook", label: "Facebook", hint: "page coming soon", href: "" }, // PLACEHOLDER — paste the page link
    { key: "whatsapp", label: "WhatsApp", hint: "+63 906 813 0792", href: "https://wa.me/639068130792" },
    { key: "viber", label: "Viber", hint: "+63 906 813 0792", href: "viber://chat?number=%2B639068130792" },
  ],

  /** Short facts shown on the home page intro. */
  facts: [
    { value: "Since 2015", label: "Family-run limestone yard" },
    { value: "From 1 sack to a 20 m³ truck", label: "No order too small to collect" },
    { value: "Our own dump truck", label: "Delivering anywhere in Mindanao" },
  ],
} as const

/** Main navigation. The layout drops Projects until a project is ready to show (lib/ready.ts). */
export const nav = [
  { label: "Materials", href: "/materials" },
  { label: "Prices", href: "/prices" },
  { label: "Delivery", href: "/delivery" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Visit", href: "/visit" },
] as const

export type NavItem = (typeof nav)[number]
