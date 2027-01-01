// The admin's unsaved version of the front of Explore: edited on screen, then saved in one go.
export const MAX_PICKS = 6

export interface DraftPick {
  planId: string
  note: string
}

export function movePick<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return list
  const next = [...list]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

export function removePick<T extends DraftPick>(list: T[], planId: string): T[] {
  return list.filter((pick) => pick.planId !== planId)
}

export function addPick<T extends DraftPick>(list: T[], pick: T): T[] {
  if (list.length >= MAX_PICKS || list.some((p) => p.planId === pick.planId)) return list
  return [...list, pick]
}

// What gets saved: the order is the order of the list.
export function toPayload(list: DraftPick[]): DraftPick[] {
  return list.map(({ planId, note }) => ({ planId, note: note.trim() }))
}

export function isChanged(draft: DraftPick[], saved: DraftPick[]): boolean {
  return JSON.stringify(toPayload(draft)) !== JSON.stringify(toPayload(saved))
}
