"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { animate, motion, useMotionValue, useTransform } from "motion/react"
import { cn } from "@/lib/utils"
import { cta } from "@/lib/cta"
import { easeSnap } from "@/lib/motion"
import { formatPeso, formatRate, orderVolume, planDelivery, priceList, unitPrice, type PriceUnit } from "@/content/prices"
import { Input } from "@/components/ui/input"
import { Field } from "@/components/shared/field"
import { Segmented } from "@/components/shared/segmented"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type EstimatorProduct = {
  slug: string
  name: string
  /** Sack weight in kg; set only for sacked products. */
  sackKg?: number
}

/** A peso amount that rolls quickly to its new value. */
function RollingPeso({ value, className }: { value: number; className?: string }) {
  const mv = useMotionValue(value)
  const text = useTransform(mv, (v) => formatPeso(Math.round(v * 100) / 100))
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.35, ease: easeSnap })
    return () => controls.stop()
  }, [mv, value])
  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>
}

/** What the amount box can be counted in: the product's own unit, or truckloads. */
type CountIn = PriceUnit | "truck"

/** Quick amounts, and the words for each unit. */
const amounts: Record<CountIn, { quick: number[]; start: string; one: string; many: string }> = {
  kg: { quick: [100, 500, 1000, 5000], start: "1000", one: "kg", many: "kg" },
  m3: { quick: [1, 5, 10, 20], start: "5", one: "m³", many: "m³" },
  sack: { quick: [1, 5, 10, 20], start: "10", one: "sack", many: "sacks" },
  truck: { quick: [1, 2, 3], start: "1", one: "truckload", many: "truckloads" },
}

/** The units a product can be counted in. Bulk stone also counts in m³ and truckloads. */
const countOptions: Record<PriceUnit, CountIn[]> = {
  kg: ["kg", "m3", "truck"],
  m3: ["m3", "truck"],
  sack: ["sack"],
}

/** Quick distances in km. */
const quickKm = [5, 10, 20, 50]

/** Lenient number parsing: "1,000", "1 000" and "10 km" all read as numbers. */
function readNumber(text: string) {
  const n = parseFloat(text.replace(/[,\s]/g, ""))
  return Number.isFinite(n) ? n : NaN
}

const round = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places

/** Convert an amount between the units a bulk product can be counted in. */
function convert(amount: number, from: CountIn, to: CountIn, unit: PriceUnit) {
  if (from === to) return amount
  const { cubicMetres: holds, kgPerCubicMetre } = priceList.truck
  const toM3 = (a: number, u: CountIn) => (u === "kg" ? a / kgPerCubicMetre : u === "truck" ? a * holds : a)
  const m3 = toM3(amount, from)
  if (to === "kg") return round(m3 * kgPerCubicMetre, 0)
  if (to === "truck") return round(m3 / holds, 2)
  return unit === "kg" ? round(m3, 1) : round(m3, 2)
}

/**
 * Pick a product and amount, choose pick-up or delivery, and get a rough
 * total from the general price list. The limestone and the delivery are
 * shown as separate amounts, because they are paid for separately.
 */
export function Estimator({ products }: { products: EstimatorProduct[] }) {
  const [slug, setSlug] = useState(products[0]?.slug ?? "")
  const [qtyText, setQtyText] = useState(amounts.kg.start)
  const [countIn, setCountIn] = useState<CountIn>("kg")
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup")
  const [kmText, setKmText] = useState("10")

  const product = products.find((p) => p.slug === slug) ?? products[0]
  const price = unitPrice(product.slug)
  const unit: PriceUnit = price?.unit ?? "kg"
  const entered = readNumber(qtyText)
  const kmEntered = readNumber(kmText)
  const qtyOk = entered > 0
  const kmOk = kmEntered > 0
  /** The order in the product's own unit, which is what it is priced in. */
  const qty = qtyOk ? convert(entered, countIn, unit, unit) : 0
  const km = kmOk ? kmEntered : 0
  const words = amounts[unit]
  const countWords = amounts[countIn]
  const options = countOptions[unit]
  const { truck } = priceList

  // Cheap arithmetic; the React Compiler memoizes it.
  const material = price ? Math.round(price.amount * qty * 100) / 100 : 0
  const volume = orderVolume(unit, qty, product.sackKg)
  const delivery = method === "delivery" && qty > 0 && km > 0 ? planDelivery(volume, km) : null
  const result = { material, volume, delivery, total: material + (delivery?.fee ?? 0) }

  const unitWord = qty === 1 ? words.one : words.many
  const rate = price ? (unit === "kg" ? formatRate(price.amount) : formatPeso(price.amount)) : null

  /** Other ways of reading the same amount, e.g. "= 1.3 m³ · under one truckload". */
  const equivalents =
    qtyOk && options.length > 1
      ? options
          .filter((o) => o !== countIn)
          .map((o) => {
            const n = convert(entered, countIn, o, unit)
            if (o === "truck") {
              if (n < 1) return `${Math.round(n * 100)}% of a truckload`
              return `${n.toLocaleString("en-PH")} ${n === 1 ? "truckload" : "truckloads"}`
            }
            return `${n.toLocaleString("en-PH")} ${amounts[o].many}`
          })
          .join(" · ")
      : null

  const changeCountIn = (next: CountIn) => {
    if (!qtyOk) setQtyText(amounts[next].start)
    // Someone switching to truckloads is thinking in whole loads, not "0.03".
    else if (next === "truck") setQtyText(String(Math.max(1, Math.round(convert(entered, countIn, next, unit) * 2) / 2)))
    else setQtyText(String(convert(entered, countIn, next, unit)))
    setCountIn(next)
  }

  // The full truck spreads one trip's fee over 20 m³; a part load carries the same fee.
  const perCubicFull = result.delivery ? result.delivery.perTrip / truck.cubicMetres : 0
  const fill = result.delivery ? result.volume / (result.delivery.trips * truck.cubicMetres) : 0

  const orderHref = (() => {
    const q = new URLSearchParams({ product: product.slug })
    if (qty > 0) q.set("qty", String(round(qty, 2)))
    if (method === "delivery") {
      q.set("delivery", "1")
      if (km > 0) q.set("km", String(km))
    }
    return `/visit?${q.toString()}#inquiry`
  })()

  return (
    <div className="grid overflow-hidden rounded-sm lg:grid-cols-12">
      {/* Inputs */}
      <div className="space-y-7 bg-limewash p-6 md:p-10 lg:col-span-7">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Product" htmlFor="est-product">
            <Select
              value={slug}
              onValueChange={(v) => {
                setSlug(v)
                const next = products.find((p) => p.slug === v)
                const nextUnit = next ? unitPrice(next.slug)?.unit ?? "kg" : unit
                if (nextUnit !== unit) {
                  setQtyText(amounts[nextUnit].start)
                  setCountIn(nextUnit)
                }
              }}
            >
              <SelectTrigger id="est-product" className="h-12 w-full rounded-sm border-input bg-chalk px-4 text-base shadow-none data-[size=default]:h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {([
                  { label: "By the kilo", sack: false },
                  { label: "By the sack", sack: true },
                ] as const).map((group) => (
                  <SelectGroup key={group.label}>
                    <SelectLabel>{group.label}</SelectLabel>
                    {products
                      .filter((p) => Boolean(p.sackKg) === group.sack)
                      .map((p) => (
                        <SelectItem key={p.slug} value={p.slug}>{p.name}</SelectItem>
                      ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="How much" htmlFor="est-qty">
            <div className="relative">
              <Input
                id="est-qty"
                inputMode="decimal"
                autoComplete="off"
                value={qtyText}
                onChange={(e) => setQtyText(e.target.value)}
                aria-invalid={!qtyOk}
                aria-describedby="est-qty-note"
                className={cn(
                  "h-12 rounded-sm border-input bg-chalk px-4 text-base shadow-none",
                  options.length > 1 ? "pr-36" : "pr-20"
                )}
              />
              {options.length > 1 ? (
                // Native select: the phone's own picker, and the unit reads as part of the amount.
                <select
                  aria-label="Count in"
                  value={countIn}
                  onChange={(e) => changeCountIn(e.target.value as CountIn)}
                  className="press absolute inset-y-1 right-1 cursor-pointer rounded-sm bg-chalk pr-3 pl-3 text-right text-silt hover:text-slate focus-visible:ring-3 focus-visible:ring-loader/40 focus-visible:outline-none"
                >
                  {options.map((o) => (
                    <option key={o} value={o}>
                      {amounts[o].many}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-silt">{countWords.many}</span>
              )}
            </div>
            <p id="est-qty-note" className={cn("text-sm", qtyOk ? "text-silt" : "text-destructive")} aria-live="polite">
              {qtyOk ? (equivalents ? `= ${equivalents}` : null) : "Enter an amount, like 1,000."}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {countWords.quick.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQtyText(String(n))}
                  className={cn(
                    "press h-9 rounded-full px-3 text-sm ring-1",
                    entered === n ? "bg-loader text-slate ring-loader" : "text-silt ring-border hover:text-slate"
                  )}
                >
                  {n.toLocaleString("en-PH")}
                </button>
              ))}
            </div>
          </Field>
        </div>

        <div className="grid gap-3">
          <p className="text-sm font-medium">How you&apos;ll get it</p>
          <Segmented
            id="est-method"
            label="How you'll get it"
            value={method}
            onChange={setMethod}
            options={[
              { value: "pickup", label: "Pick up at the yard" },
              { value: "delivery", label: "Deliver by dump truck" },
            ]}
          />
        </div>

        <motion.div
          initial={false}
          animate={{ height: method === "delivery" ? "auto" : 0, opacity: method === "delivery" ? 1 : 0 }}
          transition={{ duration: 0.28, ease: easeSnap }}
          className="overflow-hidden"
          inert={method !== "delivery"}
        >
          <Field label="Distance from the yard" htmlFor="est-km" className="pb-1 sm:max-w-[calc(50%-0.75rem)]">
            <div className="relative">
              <Input
                id="est-km"
                inputMode="decimal"
                autoComplete="off"
                value={kmText}
                onChange={(e) => setKmText(e.target.value)}
                aria-invalid={!kmOk}
                aria-describedby={kmOk ? undefined : "est-km-note"}
                className="h-12 rounded-sm border-input bg-chalk px-4 pr-14 text-base shadow-none"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-silt">km</span>
            </div>
            {!kmOk && (
              <p id="est-km-note" className="text-sm text-destructive" aria-live="polite">
                Enter the distance from the yard, like 10.
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {quickKm.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setKmText(String(n))}
                  className={cn(
                    "press h-9 rounded-full px-3 text-sm ring-1",
                    km === n ? "bg-loader text-slate ring-loader" : "text-silt ring-border hover:text-slate"
                  )}
                >
                  {n} km
                </button>
              ))}
            </div>
          </Field>
        </motion.div>
      </div>

      {/* Result */}
      <div className="on-slate flex flex-col bg-slate p-6 text-limewash md:p-10 lg:col-span-5">
        <h3 className="text-sm text-fossil">Your estimate</h3>
        <dl className="mt-5 space-y-4 text-[0.9375rem]">
          <div className="flex justify-between gap-4">
            <dt>
              Limestone: {qty.toLocaleString("en-PH")} {unitWord} of {product.name.toLowerCase()}
              <span className="block text-sm text-fossil">
                {rate ? `at ${rate} per ${words.one}` : "Price to be determined"}
              </span>
            </dt>
            <dd><RollingPeso value={result.material} /></dd>
          </div>
          {result.delivery && (
            <div className="flex justify-between gap-4">
              <dt>
                Delivery, {km.toLocaleString("en-PH")} km
                <span className="block text-sm text-fossil">
                  {result.delivery.trips === 1 ? "One trip" : `${result.delivery.trips} trips`} × {km.toLocaleString("en-PH")} km × {formatPeso(truck.feePerKm)}
                </span>
              </dt>
              <dd><RollingPeso value={result.delivery.fee} /></dd>
            </div>
          )}
        </dl>
        <div className="mt-6 border-t border-limewash/15 pt-5">
          <p className="text-sm text-fossil">Estimated total</p>
          <RollingPeso value={result.total} className="type-figure block text-5xl text-loader" />
        </div>
        {result.delivery && (
          <p className="mt-4 text-sm text-fossil">
            {fill < 0.95
              ? `This order fills ${Math.max(1, Math.round(fill * 100))}% of the truck, and a trip costs the same full or part-full. A full ${truck.cubicMetres} m³ load at this distance works out to ${formatPeso(perCubicFull)} per m³ delivered.`
              : `At this distance, delivery works out to ${formatPeso(perCubicFull)} per m³.`}{" "}
            The limestone and the delivery are paid for separately.
          </p>
        )}
        <p className="mt-4 text-sm text-fossil">A guide from our general prices. We confirm the exact price before you pay.</p>
        <Link
          href={orderHref}
          className={cta({ tone: "accent", size: "md", className: "mt-auto max-lg:mt-8" })}
        >
          Send this order
        </Link>
      </div>
    </div>
  )
}
