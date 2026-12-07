import { copy } from "@/lib/copy"

/** "My {year}" + { year: 2026 } = "My 2026". */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match))
}

/** The singular for 1, the plural for anything else: count(1, copy.review.video.airport) = "airport". */
export function noun(n: number, forms: { one: string; other: string }) {
  return n === 1 ? forms.one : forms.other
}

export const videoCopy = copy.review.video
