"use client"

import type React from "react"

import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  Pencil,
  ChevronLeft,
  ChevronDown,
  HelpCircle,
  AlertTriangle,
  LassoSelect,
  AlertCircle,
  ChevronRight,
  RotateCcw,
} from "lucide-react"
import { parseKML } from "@/lib/kml-parser"
import { PartnerBanner, PartnerLogo } from "@/components/import/partner-banner"
import type { PreloadedImport } from "@/lib/partners/preloaded"
import { generateFPL, fplFileName } from "@/lib/fpl-generator"
import { saveFplInBrowser } from "@/lib/fpl-download"
import { nextAutosave, SAVE_BEFORE_DOWNLOAD_MS, sendWithRetry, settleWithin } from "@/lib/flight-plan-save"
import { applyBrandingOverlay, isBrandingSlot } from "@/lib/branding"
import { buildExportWaypoints } from "@/lib/export-trim"
import { useArrivalCut } from "@/hooks/use-arrival-cut"
import { ExportWithoutArrival } from "@/components/editor/export-without-arrival"
import { parseFlightFilename, saveFlightData } from "@/lib/flight-stats-service"
import {
  AUTOSAVE_INTERVAL_MS,
  BRANDING_MIN_WAYPOINTS,
  PRIVATE_SHARE,
  canPublish,
  needsDeclaration,
  type FlightPlanSource,
  type FlightPlanStatus,
  type PlanShare,
  type PlanVisibility,
  type StoredWaypoint,
} from "@/lib/flight-plans"
import { VisibilitySwitch } from "@/components/visibility-switch"
import { RouteArrow } from "@/components/route-arrow"
import { IcaoInput } from "@/components/ds/icao-input"
import { StartLayout } from "@/components/convert/start-layouts"
import { AirportInput } from "@/components/ds/airport-input"
import { PageShell } from "@/components/ds/page-shell"
import { FlightTimeField } from "@/components/flight-time-field"
import { Checkbox } from "@/components/ui/checkbox"
import { getBrowserSupabase } from "@/lib/supabase/client"
import { useAuthUser } from "@/hooks/use-auth-user"
import { useIsAdmin } from "@/hooks/use-is-admin"
import { sampleCubicBezier } from "@/lib/bezier"
import { WaypointTable } from "@/components/waypoint-table"
import { DrawingBoard } from "@/components/drawing-board"
import { useHistoryState } from "@/hooks/use-history-state"
import { useIsTouchPrimary } from "@/hooks/use-is-touch-primary"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { useTheme } from "next-themes"
import dynamic from "next/dynamic"
import { Toaster } from "@/components/ui/toaster"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { copy, legalCopy, trimPreviewText, trimRemovedText } from "@/lib/copy"
import { distanceNm, formatAltitude, formatDistanceNm } from "@/lib/route-render"
import { EditorWorkspace } from "@/components/editor/workspace"
import { WaypointList } from "@/components/editor/waypoint-list"
import { AltitudeStrip } from "@/components/editor/altitude-strip"
import { SourceMark } from "@/components/editor/source-mark"
import { FlightNumbersField } from "@/components/editor/flight-numbers-field"
import { AircraftField } from "@/components/editor/aircraft-field"
import { aircraftCode } from "@/lib/aircraft"
import { GroundMovements, GroundTrimBar } from "@/components/editor/ground-movements"
import { AirportCard } from "@/components/editor/live-airports"
import { RunwayGuides } from "@/components/editor/runway-guides"
import type { GuidePoint } from "@/lib/runway-guide"
import { attachGuideToPlan, GuideError, type StoredGuide } from "@/lib/runway-guide-client"
import { phaseOf, phaseRange, splitPhases, type Phase, type PhaseSplit } from "@/lib/route-phases"
import type { HandChoice } from "@/lib/runway-choice"
import { clearResult, confirmRunway, finishFlow, flowFor, type AirportFlow } from "@/lib/airport-steps"
import { runwayLabels, type RunwayLiveInfo } from "@/lib/runway-labels"
import { ExportButton, type ExportState } from "@/components/editor/export-button"
import { PublishDialog } from "@/components/publish-dialog"
import { PlanLock } from "@/components/editor/plan-lock"
import { extractArrival, extractDeparture, findRunwayEnd } from "@/lib/runway-guide"
import { planTrim, type TrimAirport, type TrimEnd } from "@/lib/ground-trim"
import { applyNamingRules } from "@/lib/waypoint-names"
import { useToast } from "@/hooks/use-toast"
import { ToastAction } from "@/components/ui/toast"

// Dynamically import the map component to avoid SSR issues with Leaflet
const MapPreview = dynamic(() => import("@/components/map-preview-wrapper"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[280px] w-full items-center justify-center bg-muted text-sm text-muted-foreground">
      {copy.editor.mapLoading}
    </div>
  ),
})

interface LatLngPoint {
  lat: number
  lng: number
}

// Type for waypoints
interface Waypoint {
  id: string
  name: string
  lat: number
  lng: number
  altitude: number
  selected?: boolean
  locked?: boolean
  // Set on the four MADE/WITH/INFINITE/PLANNER waypoints, with the name each one
  // had before so unticking the branding checkbox restores it instead of resetting
  // every name in the plan.
  branded?: boolean
  unbrandedName?: string
  // Set on a first or last waypoint showing the airport's code: the name it had of its own (see lib/waypoint-names.ts).
  replacedName?: string
  // Only set on waypoints placed with the pen tool that had their curve
  // handles dragged out - undefined/null means a plain corner point.
  handleOut?: LatLngPoint | null
  handleIn?: LatLngPoint | null
}

// Bookkeeping for a pen-drawn curve segment between two anchor waypoints, so
// a later handle or anchor edit can regenerate just its interior samples.
interface CurveSegment {
  startId: string
  endId: string
  sampleIds: string[]
}

interface SimplificationInfo {
  originalCount: number
  simplifiedCount: number
  reason: string
  source?: string
}

const DRAFT_STORAGE_KEY = "infinite-planner:draft-flightplan"

const PUBLISH_INTENT_KEY = "infinite-planner:publish-on-export"
// "Export FPL": the shortest time the progress shows, and how long the confirmation stays.
const EXPORT_MIN_MS = 700
const EXPORT_DONE_MS = 1800

// Recomputes the interior sample waypoints of a curve segment from its
// current anchor positions/handles, replacing them in place by id. Bails out
// (returns the array unchanged) if either anchor is gone or the sample count
// has drifted (e.g. the user deleted one directly) - a documented scope cut
// rather than full path-topology repair.
function regenerateSegmentSamples(waypoints: Waypoint[], segment: CurveSegment): Waypoint[] {
  const start = waypoints.find((wp) => wp.id === segment.startId)
  const end = waypoints.find((wp) => wp.id === segment.endId)
  if (!start || !end) return waypoints

  const p0 = { lat: start.lat, lng: start.lng }
  const p1 = start.handleOut ?? p0
  const p2 = end.handleIn ?? { lat: end.lat, lng: end.lng }
  const p3 = { lat: end.lat, lng: end.lng }
  const freshPoints = sampleCubicBezier(p0, p1, p2, p3).slice(0, -1)

  if (freshPoints.length !== segment.sampleIds.length) return waypoints

  // globalThis.Map to avoid colliding with the "Map" icon imported from lucide-react above.
  const positionById = new globalThis.Map(segment.sampleIds.map((id, i) => [id, freshPoints[i]]))
  return waypoints.map((wp) => {
    const pos = positionById.get(wp.id)
    return pos ? { ...wp, lat: pos.lat, lng: pos.lng } : wp
  })
}

interface FlightPlanEditorProps {
  // Which dedicated route this instance backs: /convert (KML import) or
  // /sketch (draw from scratch). The chooser between the two now lives on
  // the homepage, not inside this component.
  initialMode: "import" | "draw"
  // A plan fetched and parsed on the server for a partner link (/import): loaded once, as after a normal KML import.
  preloaded?: PreloadedImport
}

export function FlightPlanEditor({ initialMode, preloaded }: FlightPlanEditorProps) {
  const mode = initialMode
  const [waypoints, setWaypoints, waypointsHistory] = useHistoryState<Waypoint[]>([])
  const [curveSegments, setCurveSegments] = useState<CurveSegment[]>([])
  const waypointsRef = useRef(waypoints)
  useEffect(() => {
    waypointsRef.current = waypoints
  }, [waypoints])
  const curveSegmentsRef = useRef(curveSegments)
  useEffect(() => {
    curveSegmentsRef.current = curveSegments
  }, [curveSegments])
  const isTouchPrimary = useIsTouchPrimary()
  const [simplificationInfo, setSimplificationInfo] = useState<SimplificationInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [waypointPrefix, setWaypointPrefix] = useState("")
  const [importedFileName, setImportedFileName] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const txtFileInputRef = useRef<HTMLInputElement>(null)
  const { theme } = useTheme()
  const [isMobile, setIsMobile] = useState(false)
  const [originAirport, setOriginAirport] = useState("")
  const [destinationAirport, setDestinationToAirport] = useState("")
  // One checkbox for Sketch and Convert, ticked by default: whether the MADE/WITH/INFINITE/PLANNER
  // waypoints go into the exported (and saved) plan. Needs BRANDING_MIN_WAYPOINTS waypoints to apply.
  const [includeBranding, setIncludeBranding] = useState(true)
  const [flightTimeMinutes, setFlightTimeMinutes] = useState<number | null>(null)
  // Share link of the plan this session saved, if it is being shared (null = not shared).
  const [planShare, setPlanShare] = useState<PlanShare>(PRIVATE_SHARE)
  const [planFeatured, setPlanFeatured] = useState(false)
  // Whether "Public" is offered when sharing: the library is launched, or the user is an admin (asked once signed in).
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [savedPlanId, setSavedPlanId] = useState<string | null>(null)
  const [importSource, setImportSource] = useState<FlightPlanSource | null>(null)
  // A plan from AeroHub Radar: its file brings real waypoint names, and carries no flight number, aircraft or flight time
  // (the ID in the file is an AeroHub ID, not a flight number). Those fields and the publishing block are not offered.
  const isAeroHub = importSource === "AeroHub"
  // Every source a reopened draft comes from (flight_plans.origin_sources): a copy keeps the origin of the plan it was made from.
  const [originSources, setOriginSources] = useState<string[]>([])
  // The dashboard row this editing session saves to: the draft autosaves update it instead of piling up
  // near-identical entries. Cleared when a new plan is started.
  const savedPlanIdRef = useRef<string | null>(null)
  // Lifecycle of the row above. A draft is autosaved and editable; once exported it is locked
  // for good, so whatever is saved next (after further edits) is a NEW draft.
  const savedStatusRef = useRef<FlightPlanStatus | null>(null)
  const [savedStatus, setSavedStatus] = useState<FlightPlanStatus | null>(null)
  // What the saved row contains (see currentFingerprint): the page is "dirty" when it differs.
  const [savedFingerprint, setSavedFingerprint] = useState<string | null>(null)
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  // Autosave only starts once the plan has been generated and the user closed the map (Convert),
  // or the sketch is complete enough to save (Sketch).
  const [draftArmed, setDraftArmed] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [autosaveError, setAutosaveError] = useState<string | null>(null)
  const savingRef = useRef(false)
  // Reopening a draft from the dashboard: /convert?draft=<id> or /sketch?draft=<id>.
  const [resume, setResume] = useState<{ state: "idle" | "loading" | "error"; message?: string }>({ state: "idle" })
  const draftLoadedRef = useRef(false)
  const skipNamingRef = useRef(false)
  const [flightNumberOverride, setFlightNumberOverride] = useState<string | null>(null)
  // What the person typed in the Flight number field (a codeshare, a callsign of their own...). undefined = untouched:
  // the number read from the file name (or saved with the draft) stands.
  const [flightNumberEdit, setFlightNumberEdit] = useState<string | undefined>(undefined)
  // The other numbers of the flight (codeshares), next to the main one above. Saved with the plan.
  const [extraFlightNumbers, setExtraFlightNumbers] = useState<string[]>([])
  // The aircraft of the plan: stored with it, never written into the FPL.
  const [aircraft, setAircraft] = useState("")
  // The runways the plan departs from and lands on: detected from the route, or picked by the pilot in the airport card. Kept with
  // the plan (not written into the FPL); not part of the unsaved-changes check, they ride along with the next save.
  const [departureRunway, setDepartureRunway] = useState<string | null>(null)
  const [arrivalRunway, setArrivalRunway] = useState<string | null>(null)
  const { user: authUser, ready: authReady, available: authAvailable } = useAuthUser()
  const [isEditingMap, setIsEditingMap] = useState(false)
  const [selectMode, setSelectMode] = useState(false)
  const [icaoValidation, setIcaoValidation] = useState({
    origin: false,
    destination: false,
  })
  const [hasImported, setHasImported] = useState(false)
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(null)
  // The waypoint under the pointer in the list, on the map or in the altitude strip (all three highlight it).
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  // A map point was clicked: the list scrolls to its row.
  const [scrollTarget, setScrollTarget] = useState<{ id: string; nonce: number } | null>(null)
  // The panel shows one part of the route at a time (departure, cruise, arrival) or the options.
  const [panelTab, setPanelTab] = useState<Phase | "options">("departure")
  // The waypoint ids and where the parts split, kept current for callbacks that must not go stale.
  const routeRef = useRef<{ ids: string[]; split: PhaseSplit }>({ ids: [], split: { departureEnd: -1, arrivalStart: 0 } })
  // Set while the cut point is being moved. A ref, so that the click callback below stays stable.
  const cutPickRef = useRef<((id: string) => void) | null>(null)
  const handleMapPointClick = useCallback((id: string) => {
    if (cutPickRef.current) return cutPickRef.current(id)
    // A point on another part of the route: open that tab, then the list scrolls to the row.
    const { ids, split } = routeRef.current
    const index = ids.indexOf(id)
    if (index >= 0) setPanelTab(phaseOf(index, split))
    setScrollTarget((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }))
  }, [])

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)

    return () => {
      window.removeEventListener("resize", checkMobile)
    }
  }, [])

  // Draw mode: silently restore a saved draft when entering an empty drawing
  // board, and autosave (debounced) while drawing - local-only, MVP scope.
  useEffect(() => {
    if (mode !== "draw" || waypoints.length > 0) return
    // Opening a saved draft from the dashboard: that one wins over the browser's local draft.
    if (new URLSearchParams(window.location.search).has("draft")) return
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY)
      if (!raw) return
      const draft = JSON.parse(raw) as {
        waypoints?: Waypoint[]
        originAirport?: string
        destinationAirport?: string
      }
      if (draft.waypoints && draft.waypoints.length > 0) {
        setWaypoints(draft.waypoints)
        if (draft.originAirport) handleICAOChange("origin", draft.originAirport)
        if (draft.destinationAirport) handleICAOChange("destination", draft.destinationAirport)
      }
    } catch {
      // Corrupt or unavailable draft - ignore, user just starts fresh.
    }
    // Only attempt this once, right when the drawing board opens empty.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  useEffect(() => {
    if (mode !== "draw") return
    // Don't overwrite the local draft with an empty board while a saved draft is still loading.
    if (new URLSearchParams(window.location.search).has("draft") && !draftLoadedRef.current) return
    const timeout = setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ waypoints, originAirport, destinationAirport }),
        )
      } catch {
        // localStorage unavailable (private browsing, quota, etc.) - autosave is best-effort.
      }
    }, 500)
    return () => clearTimeout(timeout)
  }, [mode, waypoints, originAirport, destinationAirport])

  // Clear success message after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null)
      }, 5000)
      return () => {
        clearTimeout(timer)
      }
    }
  }, [successMessage])

  // Validate the flight plan when waypoints change - REMOVED WARNING LOGIC
  useEffect(() => {
    // Validation removed as requested
    setWarning(null)
  }, [waypoints])

  // Apply naming rules (locks first/last to origin/destination) whenever the
  // airports change. Works from 2 waypoints so the draw flow's origin/destination
  // fields also lock the endpoint names. The branding checkbox is NOT a dependency:
  // toggling it goes through applyBrandingOverlay, which leaves every other name alone.
  useEffect(() => {
    if (waypoints.length >= 2) {
      // Loading a saved draft sets the airports and the names together: keep its names.
      if (skipNamingRef.current) {
        skipNamingRef.current = false
        return
      }
      const updatedWaypoints = applyWaypointNamingRules(waypoints, originAirport, destinationAirport, includeBranding)
      setWaypoints(updatedWaypoints)
    }
  }, [originAirport, destinationAirport, mode])

  // Handle focus event to select all text in the input field
  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select()
  }

  // Handle tab key navigation for waypoint names
  const handleTabKeyNavigation = (
    e: React.KeyboardEvent<HTMLInputElement>,
    waypointId: string,
    fieldName: keyof Waypoint,
  ) => {
    if (e.key === "Tab" && !e.shiftKey && fieldName === "name") {
      e.preventDefault()

      const currentIndex = waypoints.findIndex((wp) => wp.id === waypointId)

      if (currentIndex < waypoints.length - 1) {
        const nextWaypointId = waypoints[currentIndex + 1].id
        const nextInput = document.getElementById(`name-${nextWaypointId}`)
        if (nextInput) {
          nextInput.focus()
        }
      }
    }
  }

  // Calculate distance between two points in kilometers (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371
    const dLat = deg2rad(lat2 - lat1)
    const dLon = deg2rad(lon2 - lon1)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180)
  }

  // Handle KML file import
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsLoading(true)
    setError(null)
    setWarning(null)
    setSuccessMessage(null)

    const fileName = file.name.replace(/\.[^/.]+$/, "")
    setImportedFileName(fileName)

    const currentOrigin = originAirport.trim()
    const currentDestination = destinationAirport.trim()

    const flightAwareMatch = fileName.match(/FlightAware_[^_]+_([A-Z]{4})_([A-Z]{4})_/)
    if (flightAwareMatch) {
      const extractedOrigin = flightAwareMatch[1]
      const extractedDestination = flightAwareMatch[2]

      setOriginAirport(extractedOrigin)
      setDestinationToAirport(extractedDestination)

      await processKMLFile(file, fileName, extractedOrigin, extractedDestination)
    } else {
      await processKMLFile(file, fileName, currentOrigin, currentDestination)
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  // What happens once a KML has been parsed (a picked file, or a partner link): fills the editor and starts the draft.
  const applyParsedImport = (result: ReturnType<typeof parseKML>, origin: string, destination: string) => {
    if (result.waypoints.length === 0) {
      setError("No valid waypoints found in the KML file. Please check the file format.")
    } else {
      const renamedWaypoints = applyWaypointNamingRules(result.waypoints, origin, destination, includeBranding, result.source === "AeroHub")
      setWaypoints(renamedWaypoints)
      // A new import is a new plan: it must not overwrite the one saved from the previous import.
      resetSavedPlan()
      arrival.reset()
      setFlightNumberOverride(null)
      setFlightNumberEdit(undefined)
      setExtraFlightNumbers([])
      setAircraft("")
      setDepartureRunway(null)
      setArrivalRunway(null)
      setImportSource(
        result.source === "FlightAware" ||
          result.source === "FlightRadar24" ||
          result.source === "AeroHub" ||
          result.source === "Imported"
          ? result.source
          : null,
      )
      setSimplificationInfo({
        originalCount: result.originalCount,
        simplifiedCount: result.simplifiedCount,
        reason: result.simplificationReason,
        source: result.source === "Imported" ? undefined : result.source,
      })

      // Set hasImported to true to reveal the rest of the UI (the workspace: map first, panel beside it)
      setHasImported(true)
      // The draft starts saving right away: there is no map to close any more.
      setDraftArmed(true)

      setSuccessMessage(
        `Successfully imported ${renamedWaypoints.length} waypoints from ${result.source && result.source !== "Imported" ? result.source : "KML file"}`,
      )
    }
  }

  // Separate function to process the KML file
  const processKMLFile = async (file: File, fileName: string, origin: string, destination: string) => {
    try {
      const text = await file.text()

      const result = parseKML(text, file.name, origin, destination)
      applyParsedImport(result, origin, destination)
    } catch (error) {
      console.error("Error importing KML file:", error)
      setError(`Error importing KML file: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setIsLoading(false)
    }
  }

  // A partner link (/import) arrives with its route already parsed: load it once, then drop the signed link from the address bar.
  const preloadedAppliedRef = useRef(false)
  useEffect(() => {
    if (!preloaded || preloadedAppliedRef.current) return
    preloadedAppliedRef.current = true
    // As if typed: this also marks the codes valid, which the ground switch and the airport cards depend on.
    handleICAOChange("origin", preloaded.origin)
    handleICAOChange("destination", preloaded.destination)
    applyParsedImport(preloaded.route, preloaded.origin, preloaded.destination)
    window.history.replaceState(null, "", "/convert")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preloaded])

  // Handle TXT file import for waypoint names
  const handleTxtImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || waypoints.length === 0) return

    setError(null)
    setWarning(null)
    setSuccessMessage(null)

    try {
      const text = await file.text()

      const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "")

      const updatedWaypoints = [...waypoints]

      for (let i = 0; i < updatedWaypoints.length; i++) {
        if (updatedWaypoints[i].branded) {
          // Keeps its branding name; the imported one is what unticking the checkbox restores.
          updatedWaypoints[i] = { ...updatedWaypoints[i], unbrandedName: i < lines.length ? lines[i].trim() : "" }
        } else if (i < lines.length && !updatedWaypoints[i].locked) {
          updatedWaypoints[i] = {
            ...updatedWaypoints[i],
            name: lines[i].trim(),
          }
        } else if (i >= lines.length) {
          updatedWaypoints[i] = {
            ...updatedWaypoints[i],
            name: updatedWaypoints[i].locked ? updatedWaypoints[i].name : "",
          }
        }
      }

      setWaypoints(updatedWaypoints)

      if (lines.length > waypoints.length) {
        setWarning(
          `The text file contains ${lines.length} lines, but there are only ${waypoints.length} waypoints. Some lines were not used.`,
        )
      }

      setSuccessMessage(
        `Successfully imported ${Math.min(lines.length, waypoints.length)} waypoint names from text file.`,
      )
    } catch (error) {
      console.error("Error importing TXT file:", error)
      setError(`Error importing TXT file: ${error instanceof Error ? error.message : String(error)}`)
    }

    if (txtFileInputRef.current) {
      txtFileInputRef.current.value = ""
    }
  }

  // Export button (table bar and options panel): exports straight away, with the branding and
  // flight-time options as they currently are on the page.
  const handleExportFPL = () => {
    if (waypoints.length === 0) {
      setError("No waypoints to export")
      return
    }
    // The switch is on and the export is what will publish the plan: confirm first.
    if (publishOnExport) setAskPublishOnExport(true)
    else void performExport()
  }

  // "Publish on Explore" before the export: the last choice made in this browser (off the first time).
  const [publishIntent, setPublishIntentState] = useState(false)
  useEffect(() => {
    try {
      setPublishIntentState(window.localStorage.getItem(PUBLISH_INTENT_KEY) === "1")
    } catch {}
  }, [])
  const setPublishIntent = (on: boolean) => {
    setPublishIntentState(on)
    try {
      window.localStorage.setItem(PUBLISH_INTENT_KEY, on ? "1" : "0")
    } catch {}
  }
  const [askPublishOnExport, setAskPublishOnExport] = useState(false)
  // Resolves the wait for a publish that the export started (see performExport).
  const publishSettledRef = useRef<(() => void) | null>(null)
  const [publishRequest, setPublishRequest] = useState<{ planId: string; declaration: boolean; nonce: number } | null>(null)

  // "Export FPL": busy while the file is made and saved, then a short confirmation.
  const [exportState, setExportState] = useState<ExportState>("idle")
  const exportingRef = useRef(false)
  const exportResetRef = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(exportResetRef.current), [])

  // The flight number the KML's filename reliably carries (FlightAware: FlightAware_KLM605_EHAM_KSFO_20260526,
  // FlightRadar24: AF186-41db2d6c), else null. parseFlightFilename sets `source` only for those two
  // strict patterns, so a looser guess never counts. Shown on the page and saved with the plan. A reopened
  // draft has no file name any more: it uses the flight number that was saved with it.
  const fileFlightNumber = (() => {
    if (mode !== "import") return null
    if (importedFileName) {
      const parsed = parseFlightFilename(importedFileName)
      return parsed.source ? (parsed.flight_number?.toUpperCase() ?? null) : null
    }
    return flightNumberOverride
  })()
  // The flight number the plan carries: what was typed in the field when there is something, else the file's. It can be
  // changed until the plan is exported (a flight often has codeshare numbers), and cleared.
  const detectedFlightNumber = flightNumberEdit !== undefined ? flightNumberEdit || null : fileFlightNumber
  const allFlightNumbers = [detectedFlightNumber, ...extraFlightNumbers].filter((n): n is string => !!n)
  // The chips field edits the whole list: its first number is the main one, the rest are the extras.
  const setAllFlightNumbers = (numbers: string[]) => {
    setFlightNumberEdit(numbers[0] ?? "")
    setExtraFlightNumbers(numbers.slice(1))
  }

  const planSource: FlightPlanSource | null = mode === "draw" ? "Sketch" : importSource
  // Publishing is only offered where the database allows it: tracker files are for admins alone.
  const allSources = [...originSources, ...(planSource ? [planSource] : [])]
  const isAdmin = useIsAdmin(Boolean(authUser))
  const publishRefused = !canPublish(allSources, isAdmin)
  const icaoReady = /^[A-Z]{4}$/.test(originAirport) && /^[A-Z]{4}$/.test(destinationAirport)
  const effectiveBranding = includeBranding && waypoints.length >= BRANDING_MIN_WAYPOINTS

  // Everything a save would store, as a string: compared with what the saved row holds, it tells
  // whether there is anything new to save (autosave) and whether the page still shows the exported plan (Share).
  const currentFingerprint = useMemo(
    () =>
      JSON.stringify([
        planSource,
        detectedFlightNumber,
        extraFlightNumbers,
        originAirport,
        destinationAirport,
        applyBrandingOverlay(waypoints, includeBranding).map(({ name, lat, lng, altitude }) => [
          name,
          lat,
          lng,
          Math.round(altitude),
        ]),
        effectiveBranding,
        flightTimeMinutes,
        aircraft.trim(),
      ]),
    [planSource, detectedFlightNumber, extraFlightNumbers, aircraft, originAirport, destinationAirport, waypoints, includeBranding, effectiveBranding, flightTimeMinutes],
  )
  const isDirty = savedFingerprint !== currentFingerprint

  // Going back to the Convert start screen throws the plan away. That is only safe when what is on the page has been
  // saved (draft or export) or downloaded: otherwise the person is asked first.
  const [exportedFingerprint, setExportedFingerprint] = useState<string | null>(null)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const leavingRef = useRef(false)
  const hasUnsavedWork =
    mode === "import" && hasImported && waypoints.length > 0 && savedFingerprint !== currentFingerprint && exportedFingerprint !== currentFingerprint
  const unsavedRef = useRef(hasUnsavedWork)
  unsavedRef.current = hasUnsavedWork

  const startOver = () => {
    leavingRef.current = true
    window.location.href = `${window.location.pathname}?reset=${Date.now()}`
  }

  // The Convert link in the header (we are already on /convert) goes back to the first screen; closing or reloading
  // the tab with unsaved work asks the browser's own question.
  useEffect(() => {
    if (mode !== "import" || !hasImported) return
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element | null)?.closest?.('a[href="/convert"]')
      if (!link) return
      e.preventDefault()
      e.stopPropagation()
      if (unsavedRef.current) setConfirmLeave(true)
      else startOver()
    }
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!unsavedRef.current || leavingRef.current) return
      e.preventDefault()
      e.returnValue = ""
    }
    document.addEventListener("click", onClick, true)
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("beforeunload", onBeforeUnload)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, hasImported])

  // Forgets the row this session saved to (a new import, a cleared sketch): what comes next is a new plan.
  const resetSavedPlan = () => {
    savedPlanIdRef.current = null
    savedStatusRef.current = null
    setSavedPlanId(null)
    setSavedStatus(null)
    setSavedFingerprint(null)
    setExportedFingerprint(null)
    setLastSavedAt(null)
    setPlanShare(PRIVATE_SHARE)
    setFlightNumberEdit(undefined)
    setDraftArmed(false)
    setAutosaveError(null)
  }

  // Saves the plan for the signed-in user as a draft (autosave) or as exported (the export, which locks
  // it). The first save creates the row, later ones update it. An exported row is locked, so a save after
  // one always creates a new row. Returns an error message, or null.
  const savePlan = async (
    status: FlightPlanStatus,
    finalWaypoints: Waypoint[],
    fingerprint: string,
    // An earlier attempt at this save got no answer: it may have gone through.
    resend = false,
  ): Promise<string | null> => {
    if (!planSource) return "This plan's source couldn't be determined."

    if (savedStatusRef.current === "exported") {
      savedPlanIdRef.current = null
      savedStatusRef.current = null
      setSavedPlanId(null)
      setSavedStatus(null)
      setPlanShare(PRIVATE_SHARE)
    }

    const plan = {
      source: planSource,
      status,
      flightNumber: detectedFlightNumber,
      extraFlightNumbers,
      origin: originAirport,
      destination: destinationAirport,
      waypoints: finalWaypoints.map(({ name, lat, lng, altitude }) => ({ name, lat, lng, altitude })),
      includesBranding: effectiveBranding,
      flightTimeMinutes,
      aircraft: aircraft.trim() || null,
      departureRunway,
      arrivalRunway,
    }

    // A request that gets no answer is sent again, flagged so the server doesn't create the plan twice.
    const send = (url: string, method: "POST" | "PUT") =>
      sendWithRetry((retry) =>
        fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...plan, retry: retry || resend }) }),
      )
    const startNewRow = () => {
      savedPlanIdRef.current = null
      setPlanShare(PRIVATE_SHARE)
      return send("/api/flight-plans", "POST")
    }

    try {
      let response = savedPlanIdRef.current
        ? await send(`/api/flight-plans/${savedPlanIdRef.current}`, "PUT")
        : await send("/api/flight-plans", "POST")
      // The row was deleted from the dashboard in the meantime, or exported from another tab: save as a new one.
      if ((response.status === 404 || response.status === 409) && savedPlanIdRef.current) {
        response = await startNewRow()
      }
      const result = await response.json().catch(() => null)
      if (!response.ok) return result?.error ?? "Couldn't save the flight plan."
      savedPlanIdRef.current = result.id
      savedStatusRef.current = result.status
      setSavedPlanId(result.id)
      setSavedStatus(result.status)
      setSavedFingerprint(fingerprint)
      setLastSavedAt(new Date())
      return null
    } catch (saveError) {
      console.error("Error saving flight plan:", saveError)
      return "Couldn't reach the server."
    }
  }

  // The periodic draft save. Does nothing unless there is something new to save.
  const autosaveDraft = async () => {
    if (!authUser || !draftArmed || savingRef.current) return
    if (!planSource || waypoints.length < 2 || !icaoReady) return
    const status = nextAutosave({
      current: currentFingerprint,
      saved: savedFingerprint,
      exported: exportedFingerprint,
      savedStatus: savedStatusRef.current,
    })
    if (!status) return

    savingRef.current = true
    setIsSaving(true)
    const saveError = await savePlan(
      status,
      applyBrandingOverlay(waypoints, includeBranding),
      currentFingerprint,
      status === "exported",
    )
    savingRef.current = false
    setIsSaving(false)
    // The export is confirmed after all: take down the "wasn't saved" message.
    if (status === "exported" && !saveError) setError(null)
    setAutosaveError(saveError)
  }
  // The interval below must always run the latest closure, not the one from when it started.
  const autosaveRef = useRef(autosaveDraft)
  autosaveRef.current = autosaveDraft

  // First save as soon as autosave is armed, then once a minute (a plain interval, not on every change).
  useEffect(() => {
    if (!authUser || !draftArmed) return
    autosaveRef.current()
    const timer = setInterval(() => autosaveRef.current(), AUTOSAVE_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [authUser, draftArmed])

  // Sketch has no map to close: the draft starts once there is a route and both airports are filled in.
  useEffect(() => {
    if (mode === "draw" && authUser && waypoints.length >= 2 && icaoReady) setDraftArmed(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, authUser, waypoints.length >= 2, icaoReady])

  // Keep the address in sync so a refresh reopens the saved draft: ?draft=<id> while it is a draft,
  // nothing once it is exported (an exported plan can't be reopened for editing).
  useEffect(() => {
    if (!savedPlanId || savedStatus === null) return
    const url = new URL(window.location.href)
    if (savedStatus === "draft") url.searchParams.set("draft", savedPlanId)
    else url.searchParams.delete("draft")
    window.history.replaceState(null, "", url.pathname + url.search)
  }, [savedPlanId, savedStatus])

  // Opens the draft named in the address (from the dashboard's Edit action).
  useEffect(() => {
    if (!authReady) return
    const id = new URLSearchParams(window.location.search).get("draft")
    if (!id || draftLoadedRef.current) return

    if (!authUser) {
      setResume({ state: "error", message: "Sign in to open your drafts." })
      return
    }
    setResume({ state: "loading" })
    fetch(`/api/flight-plans/${id}`)
      .then(async (response) => ({ ok: response.ok, body: await response.json().catch(() => null) }))
      .then(({ ok, body }) => {
        if (!ok || !body) {
          setResume({ state: "error", message: body?.error ?? "This draft couldn't be opened." })
          return
        }
        if (body.status !== "draft") {
          setResume({
            state: "error",
            message: "This flight plan was exported, so it is locked. Duplicate it from your dashboard to change it.",
          })
          return
        }
        // Sketch drafts belong in Sketch, imported ones in Convert.
        // A copy of someone else's plan (an import from the library) always opens in Convert's map view, whatever
        // its source: it is edited as waypoints, not on the Sketch board.
        const rightMode = body.source === "Sketch" && !body.is_fork ? "draw" : "import"
        if (rightMode !== mode) {
          window.location.replace(`${rightMode === "draw" ? "/sketch" : "/convert"}?draft=${id}${body.is_fork ? "&fork=1" : ""}`)
          return
        }

        const stored = body.waypoints as StoredWaypoint[]
        const branded = !!body.includes_branding
        const restored: Waypoint[] = stored.map((wp, index) => {
          const base: Waypoint = {
            id: `draft-${index}`,
            name: wp.name,
            lat: wp.lat,
            lng: wp.lng,
            altitude: wp.altitude,
            selected: false,
          }
          if (index === 0 || index === stored.length - 1) return { ...base, locked: true }
          // The branding block is remembered as such, so unticking the checkbox still restores the numbers.
          if (branded && isBrandingSlot(index, stored.length)) {
            return { ...base, locked: true, branded: true, unbrandedName: String(index).padStart(3, "0") }
          }
          return base
        })

        draftLoadedRef.current = true
        skipNamingRef.current = true
        setOriginAirport(body.origin_airport)
        setDestinationToAirport(body.destination_airport)
        setIcaoValidation({ origin: true, destination: true })
        setIncludeBranding(branded)
        setFlightTimeMinutes(body.flight_time_minutes ?? null)
        setAircraft(typeof body.aircraft === "string" ? body.aircraft : "")
        setDepartureRunway(typeof body.departure_runway === "string" ? body.departure_runway : null)
        setArrivalRunway(typeof body.arrival_runway === "string" ? body.arrival_runway : null)
        setWaypoints(restored)
        setOriginSources(Array.isArray(body.origin_sources) ? body.origin_sources : [])
        if (mode === "import") {
          setHasImported(true)
          setImportSource(
            body.source === "FlightAware" || body.source === "FlightRadar24" || body.source === "AeroHub" || body.source === "Imported"
              ? body.source
              : null,
          )
          setFlightNumberOverride(body.flight_number ?? null)
          setExtraFlightNumbers(Array.isArray(body.extra_flight_numbers) ? body.extra_flight_numbers : [])
        }
        savedPlanIdRef.current = body.id
        savedStatusRef.current = "draft"
        setSavedPlanId(body.id)
        setSavedStatus("draft")
        setPlanShare(PRIVATE_SHARE)
        setLastSavedAt(new Date(body.created_at))
        setDraftArmed(true)
        setResume({ state: "idle" })
      })
      .catch(() => setResume({ state: "error", message: "Couldn't reach the server." }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, authUser])

  // Downloads the FPL and, when signed in, saves the plan as exported (which locks it).
  const performExport = async (publish?: { declaration: boolean }) => {
    if (exportingRef.current) return
    exportingRef.current = true
    window.clearTimeout(exportResetRef.current)
    setExportState("busy")
    const started = Date.now()
    let downloaded = false
    setError(null)
    setSuccessMessage(null)

    // Whatever the checkbox says is what gets exported AND stored, applied to the waypoints
    // as they are right now (this also repairs a branding block that edits had shifted).
    const finalWaypoints = applyBrandingOverlay(waypoints, includeBranding)
    if (finalWaypoints.some((wp, i) => wp.name !== waypoints[i].name || wp.locked !== waypoints[i].locked)) {
      setWaypoints(finalWaypoints)
    }

    try {
      // "Export without arrival" changes this file only: what is saved below is always the whole plan.
      const fplContent = generateFPL(buildExportWaypoints(waypoints, { includeBranding, arrival: arrival.cut ?? undefined }))
      const fileName = fplFileName(originAirport, destinationAirport)

      // The save goes first: a phone may cancel a request that is still pending when a download starts.
      // Exporting the very plan that is already saved as exported again has nothing new to save.
      let saving: Promise<string | null> | null = null
      let publishRequested = false
      if (authUser && !(savedStatusRef.current === "exported" && savedFingerprint === currentFingerprint)) {
        savingRef.current = true
        setIsSaving(true)
        saving = savePlan("exported", finalWaypoints, currentFingerprint).finally(() => {
          savingRef.current = false
          setIsSaving(false)
        })
        let saveResult: string | null | undefined
        void saving.then((result) => (saveResult = result))
        await settleWithin(saving, SAVE_BEFORE_DOWNLOAD_MS)
        // Publishing is a request too: it goes out before the download starts, or the phone may drop it.
        if (publish && saveResult === null && savedPlanIdRef.current) {
          const published = new Promise<void>((resolve) => (publishSettledRef.current = resolve))
          publishRequested = true
          setPublishRequest({ planId: savedPlanIdRef.current, declaration: publish.declaration, nonce: Date.now() })
          await settleWithin(published, SAVE_BEFORE_DOWNLOAD_MS)
          publishSettledRef.current = null
        }
      }

      saveFplInBrowser(fplContent, fileName)
      downloaded = true
      setExportedFingerprint(currentFingerprint)
      if (preloaded) {
        // Lets the server log that this partner import ended in a download (no personal data, just the import id).
        try {
          navigator.sendBeacon("/api/import/event", JSON.stringify({ partner: preloaded.partnerId, importId: preloaded.importId }))
        } catch {}
      }

      // The import flow already records flight_number/origin/destination via
      // saveFlightData() at import time (lib/kml-parser.ts), which is both
      // what feeds "Popular Airports"/"Popular Flights"/"Unique Airports" on
      // the homepage AND what increments the total flight count (all of
      // these read row counts/aggregates from the same flight_statistics
      // table). Drawn plans never went through that path, so they never
      // showed up anywhere - not the homepage stats, not the total counter -
      // even though the export button here used to also POST to
      // /api/counter: that route only ever inserted `{created_at}`, which
      // violates the table's `filename NOT NULL` constraint and has been
      // silently failing on every single export (both flows) - it just never
      // mattered for the import flow because saveFlightData's import-time
      // insert was already the thing incrementing the count. Removed rather
      // than fixed in place, since a working version of it would double-count
      // every KML import (once at import time, once again here at export).
      if (mode === "draw") {
        saveFlightData({
          origin_airport: originAirport,
          destination_airport: destinationAirport,
          filename: fileName,
          source: "DrawingBoard",
        }).catch((dataError) => {
          console.error("Error saving drawn flight data:", dataError)
        })
      }

      if (!saving) return

      const saveError = await saving
      if (saveError) {
        setError(`Exported as ${fileName}, but it wasn't saved to your dashboard: ${saveError}`)
      } else {
        setAutosaveError(null)
        if (publish && savedPlanIdRef.current && !publishRequested) {
          setPublishRequest({ planId: savedPlanIdRef.current, declaration: publish.declaration, nonce: Date.now() })
        }
      }
    } catch (error) {
      console.error("Error exporting FPL file:", error)
      setError(`Error exporting FPL file: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      // Long enough for the progress to be seen: the file itself is made at once.
      await new Promise((resolve) => window.setTimeout(resolve, Math.max(0, EXPORT_MIN_MS - (Date.now() - started))))
      exportingRef.current = false
      setExportState(downloaded ? "done" : "idle")
      if (downloaded) exportResetRef.current = window.setTimeout(() => setExportState("idle"), EXPORT_DONE_MS)
    }
  }

  // Update waypoint field
  const updateWaypoint = (id: string, field: keyof Waypoint, value: string | number) => {
    setWaypoints(
      waypoints.map((wp) =>
        wp.id === id && !wp.locked ? { ...wp, [field]: typeof value === "string" ? value : Number(value) } : wp,
      ),
    )
  }

  // Toggle waypoint selection with shift+click support
  const handleRowClick = (e: React.MouseEvent, id: string, index: number) => {
    if (cutPickRef.current) return cutPickRef.current(id)

    // Prevent if clicking on input fields
    if ((e.target as HTMLElement).tagName === "INPUT") {
      return
    }

    if (e.shiftKey && lastSelectedIndex !== null) {
      // Shift+click: select range
      const start = Math.min(lastSelectedIndex, index)
      const end = Math.max(lastSelectedIndex, index)

      setWaypoints(
        waypoints.map((wp, idx) => {
          if (idx >= start && idx <= end) {
            return { ...wp, selected: true }
          }
          return wp
        }),
      )
    } else {
      // Normal click: toggle single
      setWaypoints(waypoints.map((wp) => (wp.id === id ? { ...wp, selected: !wp.selected } : wp)))
      setLastSelectedIndex(index)
    }
  }

  // Delete selected waypoints
  const deleteSelectedWaypoints = () => {
    const selectedCount = waypoints.filter((wp) => wp.selected).length

    if (selectedCount === 0) {
      setError("No waypoints selected for deletion")
      return
    }

    const filtered = waypoints.filter((wp) => !wp.selected)
    // In draw mode, re-run naming so the branding block follows the new last waypoints
    // (or drops away if the route is now too short for it).
    const newWaypoints =
      mode === "draw" ? applyWaypointNamingRules(filtered, originAirport, destinationAirport, includeBranding) : filtered

    setWaypoints(newWaypoints)
    setSuccessMessage(`${selectedCount} waypoint${selectedCount !== 1 ? "s" : ""} removed successfully!`)
  }

  // Clear altitudes of selected waypoints
  const clearSelectedAltitudes = () => {
    const selectedCount = waypoints.filter((wp) => wp.selected).length

    if (selectedCount === 0) {
      setError("No waypoints selected to clear altitudes.")
      return
    }

    const updatedWaypoints = waypoints.map((wp) => (wp.selected ? { ...wp, altitude: 0 } : wp))
    setWaypoints(updatedWaypoints)
    setSuccessMessage(`Cleared altitude for ${selectedCount} selected waypoint${selectedCount !== 1 ? "s" : ""}.`)
  }

  // Select/deselect all waypoints
  const toggleSelectAll = (checked: boolean) => {
    setWaypoints(waypoints.map((wp) => ({ ...wp, selected: checked })))
  }

  // Apply prefix to all waypoint names
  const applyWaypointPrefix = () => {
    if (waypoints.length === 0) {
      setError("No waypoints to rename")
      return
    }

    const renamedWaypoints = waypoints.map((wp, index) => {
      const prefixed = `${waypointPrefix}${String(index).padStart(3, "0")}`
      // A branded waypoint keeps its MADE/WITH/... name, but remembers the prefixed one for
      // when the branding checkbox is unticked.
      if (wp.branded) return { ...wp, unbrandedName: prefixed }
      if (wp.locked) return wp

      return {
        ...wp,
        name: prefixed,
      }
    })

    setWaypoints(renamedWaypoints)
    setSuccessMessage(`Prefix "${waypointPrefix}" applied to unlocked waypoints!`)
  }

  // Callback for when a waypoint is dragged on the map. If the waypoint
  // carries pen-tool curve handles, they're translated by the same delta
  // (so the curve's shape follows the anchor), and any adjoining curve
  // segments are resampled in place. Uses refs rather than a functional
  // setWaypoints update so the curveSegments read stays outside the state
  // updater (which React may invoke more than once).
  const handleWaypointDragEnd = useCallback((id: string, newLat: number, newLng: number) => {
    const prevWaypoints = waypointsRef.current
    const target = prevWaypoints.find((wp) => wp.id === id)
    if (!target) return
    const deltaLat = newLat - target.lat
    const deltaLng = newLng - target.lng

    let updated = prevWaypoints.map((wp) =>
      wp.id === id
        ? {
            ...wp,
            lat: newLat,
            lng: newLng,
            altitude: 0,
            handleOut: wp.handleOut ? { lat: wp.handleOut.lat + deltaLat, lng: wp.handleOut.lng + deltaLng } : wp.handleOut,
            handleIn: wp.handleIn ? { lat: wp.handleIn.lat + deltaLat, lng: wp.handleIn.lng + deltaLng } : wp.handleIn,
          }
        : wp,
    )

    curveSegmentsRef.current
      .filter((segment) => segment.startId === id || segment.endId === id)
      .forEach((segment) => {
        updated = regenerateSegmentSamples(updated, segment)
      })

    setWaypoints(updated)
    setSuccessMessage(`Waypoint ${target.name} updated on map. Altitude cleared.`)
  }, [])

  // Callback for when a pen-tool curve handle is dragged under the Select
  // tool - updates the handle, then resamples the one segment it controls.
  const handleHandleDragEnd = useCallback(
    (anchorId: string, which: "handleOut" | "handleIn", newPoint: LatLngPoint) => {
      const prevWaypoints = waypointsRef.current
      let updated = prevWaypoints.map((wp) => (wp.id === anchorId ? { ...wp, [which]: newPoint } : wp))

      curveSegmentsRef.current
        .filter((segment) => (which === "handleOut" ? segment.startId === anchorId : segment.endId === anchorId))
        .forEach((segment) => {
          updated = regenerateSegmentSamples(updated, segment)
        })

      setWaypoints(updated)
    },
    [],
  )

  // Callback for when a waypoint is inserted on the map
  const handleWaypointInsert = useCallback((afterIndex: number, lat: number, lng: number) => {
    setWaypoints((prevWaypoints) => {
      const newWaypoint: Waypoint = {
        id: `${Date.now()}-map-insert`,
        name: "",
        lat,
        lng,
        altitude: 0,
        selected: false,
      }

      const newWaypoints = [...prevWaypoints]
      newWaypoints.splice(afterIndex + 1, 0, newWaypoint)

      setSuccessMessage(
        `New waypoint inserted between ${prevWaypoints[afterIndex]?.name || "waypoint"} and ${prevWaypoints[afterIndex + 1]?.name || "waypoint"}`,
      )
      return newWaypoints
    })
  }, [])

  // Appends one or more points drawn on the drawing board (a single line-tool
  // click, or a whole baked curve) as one atomic waypoint-list update, so a
  // curve segment is a single undo step.
  const handleAddDrawnPoints = useCallback((points: { lat: number; lng: number }[]) => {
    setWaypoints((prevWaypoints) => {
      const newWaypoints: Waypoint[] = [
        ...prevWaypoints,
        ...points.map((point, offset) => ({
          id: `${Date.now()}-draw-${prevWaypoints.length + offset}`,
          name: String(prevWaypoints.length + offset).padStart(3, "0"),
          lat: point.lat,
          lng: point.lng,
          altitude: 0,
          selected: false,
        })),
      ]
      return applyWaypointNamingRules(newWaypoints, originAirport, destinationAirport, includeBranding)
    })
  }, [originAirport, destinationAirport, includeBranding])

  // Commits a pen-tool anchor (a plain click, or a click-and-drag that pulled
  // out curve handles). If a previous waypoint exists and either side has a
  // handle, samples a cubic bezier between them and inserts the interior
  // points, recording a CurveSegment so a later handle/anchor edit can
  // regenerate them. Reads from refs (not a setWaypoints updater) so the
  // paired setCurveSegments call never lands inside another state updater.
  const handleCommitPenAnchor = useCallback(
    (anchor: { lat: number; lng: number; handleOut: LatLngPoint | null; handleIn: LatLngPoint | null }) => {
      const prevWaypoints = waypointsRef.current
      const prevPoint = prevWaypoints[prevWaypoints.length - 1]
      const newAnchorId = `${Date.now()}-pen-${prevWaypoints.length}`

      let interiorWaypoints: Waypoint[] = []
      const isStraight = !prevPoint?.handleOut && !anchor.handleIn
      if (prevPoint && !isStraight) {
        const p0 = { lat: prevPoint.lat, lng: prevPoint.lng }
        const p1 = prevPoint.handleOut ?? p0
        const p2 = anchor.handleIn ?? { lat: anchor.lat, lng: anchor.lng }
        const p3 = { lat: anchor.lat, lng: anchor.lng }
        interiorWaypoints = sampleCubicBezier(p0, p1, p2, p3)
          .slice(0, -1)
          .map((point, offset) => ({
            id: `${newAnchorId}-sample-${offset}`,
            name: "",
            lat: point.lat,
            lng: point.lng,
            altitude: 0,
            selected: false,
          }))
      }

      const newAnchor: Waypoint = {
        id: newAnchorId,
        name: "",
        lat: anchor.lat,
        lng: anchor.lng,
        altitude: 0,
        selected: false,
        handleOut: anchor.handleOut,
        handleIn: anchor.handleIn,
      }

      const newWaypoints = applyWaypointNamingRules(
        [...prevWaypoints, ...interiorWaypoints, newAnchor],
        originAirport,
        destinationAirport,
        includeBranding,
      )
      setWaypoints(newWaypoints)

      if (interiorWaypoints.length > 0 && prevPoint) {
        setCurveSegments((prevSegments) => [
          ...prevSegments,
          { startId: prevPoint.id, endId: newAnchorId, sampleIds: interiorWaypoints.map((w) => w.id) },
        ])
      }
    },
    [originAirport, destinationAirport, includeBranding],
  )

  // Clears the entire drawing board. What gets drawn next is a new plan.
  const clearDrawing = useCallback(() => {
    setWaypoints([])
    setCurveSegments([])
    resetSavedPlan()
    arrival.reset()
  }, [])

  // Toggle a single waypoint's selection from the map (select mode)
  const toggleWaypointSelection = useCallback((id: string) => {
    setWaypoints((prevWaypoints) => prevWaypoints.map((wp) => (wp.id === id ? { ...wp, selected: !wp.selected } : wp)))
  }, [])

  // Callback for the map's marquee (rubber-band) selection: replaces the
  // selection with the given ids, unless additive (Shift-drag), which only
  // adds them without clearing what was already selected.
  const handleMarqueeSelect = useCallback((ids: string[], additive: boolean) => {
    const idSet = new Set(ids)
    setWaypoints((prevWaypoints) =>
      prevWaypoints.map((wp) => {
        if (additive) {
          return idSet.has(wp.id) ? { ...wp, selected: true } : wp
        }
        return { ...wp, selected: idSet.has(wp.id) }
      }),
    )
  }, [])

  // Clears the map's current point selection (the pill's "Clear selection")
  const handleClearMapSelection = useCallback(() => {
    setWaypoints((prevWaypoints) => prevWaypoints.map((wp) => (wp.selected ? { ...wp, selected: false } : wp)))
  }, [])

  // Toggle map editing mode
  const toggleMapEditing = () => {
    setIsEditingMap((prev) => {
      const newEditingState = !prev

      if (newEditingState) {
        setSuccessMessage(
          "Map editing mode enabled. Drag waypoints to adjust their position or hover over the route to add new waypoints.",
        )
      } else {
        const updatedWaypoints = applyWaypointNamingRules(waypoints, originAirport, destinationAirport, includeBranding)
        setWaypoints(updatedWaypoints)
        setSuccessMessage("Map editing mode disabled. Waypoint names updated according to rules.")
        setSelectMode(false)
      }

      return newEditingState
    })
  }

  // Toggle point-selection mode on the map (locks pan/zoom, click-to-select points)
  const toggleSelectMode = () => {
    setSelectMode((prev) => {
      const next = !prev
      setSuccessMessage(
        next
          ? "Select mode enabled. Pan and zoom are locked — tap points to select them, then drag any selected point to move the group."
          : "Select mode disabled.",
      )
      return next
    })
  }

  const validateICAO = (code: string): boolean => {
    return /^[A-Z]{4}$/.test(code.toUpperCase())
  }

  const handleICAOChange = (field: "origin" | "destination", value: string) => {
    const upperValue = value.toUpperCase()
    const isValid = validateICAO(upperValue)

    if (field === "origin") {
      setOriginAirport(upperValue)
      setIcaoValidation((prev) => ({ ...prev, origin: isValid }))
    } else {
      setDestinationToAirport(upperValue)
      setIcaoValidation((prev) => ({ ...prev, destination: isValid }))
    }
  }

  useEffect(() => {
    if (!authUser) return setLibraryOpen(false)
    fetch("/api/library/access", { cache: "no-store" })
      .then((response) => response.json())
      .then((body) => setLibraryOpen(body?.open === true))
      .catch(() => setLibraryOpen(false))
  }, [authUser])

  // The naming rules (lib/waypoint-names.ts) for this plan. `keepNames`: the waypoints carry their real names (AeroHub
  // files do).
  const applyWaypointNamingRules = (
    waypoints: Waypoint[],
    origin: string,
    destination: string,
    branding = false,
    keepNames = isAeroHub,
  ) => applyNamingRules(waypoints, { origin, destination, branding, keepNames })

  // The checkbox in the export dialog. Only the four branding waypoints change.
  const handleBrandingChange = (checked: boolean) => {
    setIncludeBranding(checked)
    setWaypoints((prev) => applyBrandingOverlay(prev, checked))
  }


  // --- Ground trimming (Convert, Options): preview what a trim would remove, then apply it as one undoable step.
  const { toast } = useToast()
  // In the workspace the passing notices are toasts, so they take no room in the panel (errors stay there). An import
  // shows one: what the simplification did.
  useEffect(() => {
    if (mode !== "import" || !hasImported) return
    if (simplificationInfo) {
      const { originalCount, simplifiedCount, reason } = simplificationInfo
      toast({ title: copy.editor.simplifiedTitle, description: `${originalCount} → ${simplifiedCount}. ${reason}` })
      setSimplificationInfo(null)
      setSuccessMessage(null)
    } else if (successMessage) {
      toast({ description: successMessage })
      setSuccessMessage(null)
    }
  }, [mode, hasImported, simplificationInfo, successMessage, toast])
  const [trimPreview, setTrimPreview] = useState<{ end: TrimEnd; ids: string[]; approximate: boolean } | null>(null)
  const [trimBusy, setTrimBusy] = useState<TrimEnd | null>(null)
  const [trimmed, setTrimmed] = useState<Record<TrimEnd, boolean>>({ departure: false, arrival: false })
  const runwayCache = useRef(new Map<string, TrimAirport | null>())
  // What each trim took away, so switching the toggle back on can put it back.
  const [mapFocus, setMapFocus] = useState<{ ids: string[]; nonce: number; points?: { lat: number; lng: number }[] } | null>(null)
  // The last route tab clicked: an airport that answers late does not move the map away from a newer one.
  const latestTabRef = useRef<Phase | null>(null)
  const trimRemoved = useRef<Partial<Record<TrimEnd, Waypoint[]>>>({})
  // Where departure ends and arrival begins. Recomputed when the waypoints change shape (added, removed, trimmed, imported),
  // never on an altitude or name edit, so editing a row never makes it jump to another tab.
  const idsKey = waypoints.map((wp) => wp.id).join(",")
  const phaseSplit = useMemo(() => splitPhases(waypoints), [idsKey]) // eslint-disable-line react-hooks/exhaustive-deps
  routeRef.current = { ids: waypoints.map((wp) => wp.id), split: phaseSplit }
  const phaseSlice = (phase: Phase) => {
    const [from, to] = phaseRange(phase, waypoints.length, phaseSplit)
    return { items: waypoints.slice(from, to), offset: from }
  }
  const cruiseCount = phaseSlice("cruise").items.length
  // The Cruise tab only exists when something lies between the two ends.
  const activeTab: Phase | "options" = panelTab === "cruise" && cruiseCount === 0 ? "departure" : panelTab

  // Opening a part of the route frames it on the map, and drops any selection that is not in it (Delete and
  // Clear altitudes act on every selected waypoint, so they must never reach rows the pilot cannot see).
  const selectTab = (tab: Phase | "options") => {
    setPanelTab(tab)
    if (tab === "options") return
    // A taxi preview is applied or cancelled under its switch: leaving Options drops it.
    setTrimPreview(null)
    latestTabRef.current = tab
    const { items } = phaseSlice(tab)
    const inTab = new Set(items.map((wp) => wp.id))
    if (waypoints.some((wp) => wp.selected && !inTab.has(wp.id))) {
      setWaypoints(waypoints.map((wp) => (wp.selected && !inTab.has(wp.id) ? { ...wp, selected: false } : wp)))
    }
    const framePhase = () => {
      if (items.length > 0) setMapFocus((current) => ({ ids: items.map((wp) => wp.id), nonce: (current?.nonce ?? 0) + 1 }))
    }
    if (tab === "cruise") return framePhase()
    // Departure and Arrival open on the airport itself, close enough to read its runway numbers.
    const icao = tab === "departure" ? originAirport : destinationAirport
    const valid = tab === "departure" ? icaoValidation.origin : icaoValidation.destination
    if (!valid) return framePhase()
    void loadAirport(icao).then((airport) => {
      if (latestTabRef.current !== tab) return
      const points = (airport?.runways ?? []).flatMap((row) => [
        { lat: row[0], lng: row[1] },
        { lat: row[2], lng: row[3] },
      ])
      if (points.length === 0) return framePhase()
      setMapFocus((current) => ({ ids: [], points, nonce: (current?.nonce ?? 0) + 1 }))
    })
  }
  // The runways the pilot tapped in the live airport block (see lib/runway-choice.ts): never replaced by the ATIS.
  const [handRunways, setHandRunways] = useState<Record<TrimEnd, HandChoice | null>>({ departure: null, arrival: null })
  // Where each airport block stands in its two steps (lib/airport-steps.ts).
  const [flows, setFlows] = useState<Record<TrimEnd, AirportFlow | null>>({ departure: null, arrival: null })
  // What each airport block knows of its runways, for the numbers on the map, and the airport shown there.
  const [runwayLive, setRunwayLive] = useState<Record<TrimEnd, (RunwayLiveInfo & { icao: string }) | null>>({ departure: null, arrival: null })
  const [mapAirport, setMapAirport] = useState<{ icao: string; airport: TrimAirport } | null>(null)
  // The two foldable groups of the Options tab.
  const [flightOpen, setFlightOpen] = useState(true)
  const [waypointsOpen, setWaypointsOpen] = useState(false)
  const clearFlowResult = (end: TrimEnd) => setFlows((current) => ({ ...current, [end]: clearResult(current[end]) }))
  // The runway each end of the plan really flies, when the detection is sure (whatever the pilot tapped): the airport card warns when the ATIS does not list it.
  const [planRunways, setPlanRunways] = useState<Record<TrimEnd, string | null>>({ departure: null, arrival: null })

  // Stable (it only reads a ref), so effects that depend on it do not run again on every render.
  const loadAirport = useCallback(async (icao: string): Promise<TrimAirport | null> => {
    if (runwayCache.current.has(icao)) return runwayCache.current.get(icao) ?? null
    try {
      const response = await fetch(`/api/airports/${icao}/runways`)
      const data = response.ok ? ((await response.json()) as TrimAirport) : null
      runwayCache.current.set(icao, data)
      return data
    } catch {
      return null
    }
  }, [])

  // The runway numbers on the map: those of the airport whose tab is open.
  const mapEnd: TrimEnd | null = activeTab === "departure" || activeTab === "arrival" ? activeTab : null
  const mapIcao =
    mapEnd === "departure" && icaoValidation.origin ? originAirport : mapEnd === "arrival" && icaoValidation.destination ? destinationAirport : null
  useEffect(() => {
    if (!mapIcao || !hasImported) return
    let cancelled = false
    void loadAirport(mapIcao).then((airport) => !cancelled && airport && setMapAirport({ icao: mapIcao, airport }))
    return () => {
      cancelled = true
    }
  }, [mapIcao, hasImported, loadAirport])
  const mapRunways = useMemo(() => {
    if (!mapEnd || !mapIcao || mapAirport?.icao !== mapIcao) return undefined
    const live = runwayLive[mapEnd]
    const hand = handRunways[mapEnd]
    return runwayLabels(
      mapAirport.airport,
      live && live.icao === mapIcao ? live : { inUse: null, tones: {}, chosen: hand?.icao === mapIcao ? hand.runway : null },
    )
  }, [mapEnd, mapIcao, mapAirport, runwayLive, handRunways])
  const pickRunwayOnMap = (name: string) => {
    if (!mapEnd || !mapIcao) return
    setHandRunways((current) => ({ ...current, [mapEnd]: { icao: mapIcao, runway: name } }))
    setFlows((current) => ({ ...current, [mapEnd]: confirmRunway(flowFor(current[mapEnd], mapIcao), name) }))
  }

  // Export without arrival: the switch above Export FPL and its cut point.
  const arrival = useArrivalCut({
    waypoints,
    destination: destinationAirport,
    // The code itself decides: a file name can fill the airports without updating icaoValidation.
    destinationValid: /^[A-Z]{4}$/.test(destinationAirport),
    loadAirport,
  })
  // Waypoints drawn as "will not be there": a ground trim being previewed, and the arrival the export leaves out.
  const ghostIds = useMemo(() => {
    const ids = [...(trimPreview?.ids ?? []), ...(arrival.cut?.removedIds ?? [])]
    return ids.length > 0 ? new Set(ids) : undefined
  }, [trimPreview, arrival.cut])

  // Moving the cut point: the next click on a map point or a list row picks it.
  const pickCut = (id: string) => {
    if (!arrival.pick(id)) toast({ title: copy.editor.pickCutOutside })
  }
  cutPickRef.current = arrival.picking ? pickCut : null
  const [lowerSheet, setLowerSheet] = useState(0)
  const startPickingCut = () => {
    // Map editing and point selection use clicks for their own purpose.
    if (isEditingMap) toggleMapEditing()
    setLowerSheet((n) => n + 1)
    arrival.startPicking()
  }
  useEffect(() => {
    if (isEditingMap) arrival.stopPicking()
  }, [isEditingMap]) // eslint-disable-line react-hooks/exhaustive-deps

  // The runways of the plan, kept with it: the one the pilot confirmed in the airport card, else the one the route shows (only when
  // the detection is sure), else the one already saved (while it still exists at that airport).
  useEffect(() => {
    if (waypoints.length < 4) return
    let cancelled = false
    const timer = window.setTimeout(async () => {
      const [origin, destination] = await Promise.all([
        icaoValidation.origin ? loadAirport(originAirport) : null,
        icaoValidation.destination ? loadAirport(destinationAirport) : null,
      ])
      if (cancelled) return
      const pick = (
        hand: HandChoice | null,
        icao: string,
        airport: TrimAirport | null,
        detected: string | null,
        current: string | null,
      ): string | null => {
        if (hand && hand.icao === icao) return hand.runway
        if (detected) return detected
        if (current && airport && findRunwayEnd(airport, current)) return current
        return airport ? null : current
      }
      const dep = origin ? extractDeparture(waypoints, origin, phaseSplit) : null
      const arr = destination ? extractArrival(waypoints, destination, phaseSplit) : null
      setPlanRunways({
        departure: dep && dep.confidence === "high" ? dep.runwayEnd : null,
        arrival: arr && arr.confidence === "high" ? arr.runwayEnd : null,
      })
      setDepartureRunway((current) =>
        pick(handRunways.departure, originAirport, origin, dep && dep.confidence === "high" ? dep.runwayEnd : null, current),
      )
      setArrivalRunway((current) =>
        pick(handRunways.arrival, destinationAirport, destination, arr && arr.confidence === "high" ? arr.runwayEnd : null, current),
      )
    }, 500)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [waypoints, phaseSplit, originAirport, destinationAirport, icaoValidation, handRunways, loadAirport])

  // Departure guides: a guide being previewed on the map, and putting a guide's path into the plan.
  const [guidePreview, setGuidePreview] = useState<{ lat: number; lng: number }[] | null>(null)
  // The procedures follow the live card's access (admins and contributors only while LIVE_REQUIRES_ROLE is on).
  const [liveAllowed, setLiveAllowed] = useState(false)
  useEffect(() => {
    if (!authUser) return setLiveAllowed(false)
    let cancelled = false
    fetch("/api/live/access", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { allowed?: boolean }) => !cancelled && setLiveAllowed(data.allowed === true))
      .catch(() => !cancelled && setLiveAllowed(false))
    return () => {
      cancelled = true
    }
  }, [authUser])
  const guideSupabase = useMemo(() => (authUser && liveAllowed ? getBrowserSupabase() : null), [authUser, liveAllowed])
  // The database is told first (the plan takes the guide's origin, so a plan built on a tracker-derived guide cannot be
  // published), then the departure part of the plan is replaced in one undo step. Throws when the database refuses.
  const originalDeparture = useRef<{ airport: string; waypoints: Waypoint[] } | null>(null)
  // The arrival the plan had before the first arrival procedure was applied, and the ids of the waypoints that replaced it.
  const originalArrival = useRef<{ airport: string; waypoints: Waypoint[]; appliedIds: string[] } | null>(null)
  const applyGuideToPlan = async (points: GuidePoint[], guide: StoredGuide, _mode?: unknown, arrivalFrom?: number) => {
    if (!guideSupabase || !savedPlanId) throw new GuideError("plan_not_found")
    setOriginSources(await attachGuideToPlan(guideSupabase, savedPlanId, guide.id))
    const arriving = arrivalFrom !== undefined
    // The plan's own departure (or arrival) is kept the first time a procedure is applied, so it can be put back.
    if (!arriving && originalDeparture.current?.airport !== originAirport) {
      originalDeparture.current = { airport: originAirport, waypoints: waypoints.slice(0, phaseSplit.departureEnd + 1) }
    }
    const stamp = Date.now()
    const replacement: Waypoint[] = points.map((point, index) => ({
      id: `${stamp}-guide-${index}`,
      name: `G${index + 1}`,
      lat: point.lat,
      lng: point.lng,
      altitude: Math.round(point.altitude),
    }))
    if (arriving) {
      // The arrival part (from where the guide starts to the end of the plan) is replaced; what comes before stays.
      if (originalArrival.current?.airport !== destinationAirport) {
        originalArrival.current = { airport: destinationAirport, waypoints: waypoints.slice(arrivalFrom), appliedIds: [] }
      }
      originalArrival.current.appliedIds = replacement.map((wp) => wp.id)
      const head = waypoints.slice(0, arrivalFrom).map((wp) => ({ ...wp, selected: false }))
      setWaypoints(applyWaypointNamingRules([...head, ...replacement], originAirport, destinationAirport, includeBranding))
      delete trimRemoved.current.arrival
      setTrimmed((current) => ({ ...current, arrival: false }))
    } else {
      const kept = waypoints.slice(phaseSplit.departureEnd + 1).map((wp) => ({ ...wp, selected: false }))
      // One setWaypoints call = one undo step. The naming rules renumber the new waypoints with the rest.
      setWaypoints(applyWaypointNamingRules([...replacement, ...kept], originAirport, destinationAirport, includeBranding))
      delete trimRemoved.current.departure
      setTrimmed((current) => ({ ...current, departure: false }))
    }
    setTrimPreview(null)
    setGuidePreview(null)
    setMapFocus((current) => ({ ids: replacement.map((wp) => wp.id), nonce: (current?.nonce ?? 0) + 1 }))
    toast({
      title: copy.guides.appliedToast,
      action: (
        <ToastAction
          altText={copy.editor.trimUndo}
          onClick={() => {
            waypointsHistory.undo()
            clearFlowResult(arriving ? "arrival" : "departure")
          }}
        >
          {copy.editor.trimUndo}
        </ToastAction>
      ),
    })
  }

  // Puts the departure the plan had before the first procedure was applied back (one undo step).
  const restoreOriginalDeparture = () => {
    const saved = originalDeparture.current
    if (!saved || saved.airport !== originAirport) return false
    const kept = waypoints.slice(phaseSplit.departureEnd + 1).map((wp) => ({ ...wp, selected: false }))
    setWaypoints(applyWaypointNamingRules([...saved.waypoints, ...kept], originAirport, destinationAirport, includeBranding))
    originalDeparture.current = null
    clearFlowResult("departure")
    setGuidePreview(null)
    setMapFocus((current) => ({ ids: saved.waypoints.map((wp) => wp.id), nonce: (current?.nonce ?? 0) + 1 }))
    toast({
      title: copy.guides.restoredToast,
      action: (
        <ToastAction altText={copy.editor.trimUndo} onClick={() => waypointsHistory.undo()}>
          {copy.editor.trimUndo}
        </ToastAction>
      ),
    })
    return true
  }

  // Puts the arrival the plan had before the first arrival procedure was applied back (one undo step).
  const restoreOriginalArrival = () => {
    const saved = originalArrival.current
    if (!saved || saved.airport !== destinationAirport) return false
    const firstApplied = waypoints.findIndex((wp) => wp.id === saved.appliedIds[0])
    if (firstApplied < 0) return false
    const head = waypoints.slice(0, firstApplied).map((wp) => ({ ...wp, selected: false }))
    setWaypoints(applyWaypointNamingRules([...head, ...saved.waypoints], originAirport, destinationAirport, includeBranding))
    originalArrival.current = null
    clearFlowResult("arrival")
    setGuidePreview(null)
    setMapFocus((current) => ({ ids: saved.waypoints.map((wp) => wp.id), nonce: (current?.nonce ?? 0) + 1 }))
    toast({
      title: copy.guides.restoredToast,
      action: (
        <ToastAction altText={copy.editor.trimUndo} onClick={() => waypointsHistory.undo()}>
          {copy.editor.trimUndo}
        </ToastAction>
      ),
    })
    return true
  }

  // The toggles are "on" while the ground movements are in the plan. Turning one off previews what goes (Apply
  // removes it); turning a trimmed one back on puts the removed waypoints back.
  const toggleTrimPreview = async (end: TrimEnd) => {
    if (trimPreview?.end === end) {
      setTrimPreview(null)
      return
    }
    if (trimmed[end]) {
      const back = trimRemoved.current[end] ?? []
      delete trimRemoved.current[end]
      setTrimmed((current) => ({ ...current, [end]: false }))
      if (back.length > 0) {
        const merged = end === "departure" ? [...back, ...waypoints] : [...waypoints, ...back]
        setWaypoints(applyWaypointNamingRules(merged, originAirport, destinationAirport, includeBranding))
      }
      return
    }
    setTrimPreview(null)
    setTrimBusy(end)
    const icao = end === "departure" ? originAirport : destinationAirport
    const known = await loadAirport(icao)
    setTrimBusy(null)
    // An airport without runway data still gets the fallback, around the plan's own end point.
    const endPoint = end === "departure" ? waypoints[0] : waypoints[waypoints.length - 1]
    const airport: TrimAirport = known ?? { elevationFt: null, lat: endPoint.lat, lng: endPoint.lng, runways: [] }
    const result = planTrim(waypoints, airport, end)
    if (result.remove.length === 0) {
      toast({ title: copy.editor.trimNone })
      return
    }
    const ids = result.remove.map((index) => waypoints[index].id)
    setTrimPreview({ end, ids, approximate: result.approximate })
    // Straight to the waypoints that would go; the view stays there after Apply.
    setMapFocus((current) => ({ ids, nonce: (current?.nonce ?? 0) + 1 }))
  }

  const applyTrim = () => {
    if (!trimPreview) return
    const { end, ids } = trimPreview
    const remove = new Set(ids)
    const kept = waypoints.filter((wp) => !remove.has(wp.id))
    if (kept.length < 2) return
    trimRemoved.current[end] = waypoints.filter((wp) => remove.has(wp.id))
    const brandingDropped = includeBranding && waypoints.length >= BRANDING_MIN_WAYPOINTS && kept.length < BRANDING_MIN_WAYPOINTS
    // One setWaypoints call = one undo step. The naming rules renumber what is left.
    setWaypoints(applyWaypointNamingRules(kept.map((wp) => ({ ...wp, selected: false })), originAirport, destinationAirport, includeBranding))
    setTrimmed((current) => ({ ...current, [end]: true }))
    setTrimPreview(null)
    toast({
      title: trimRemovedText(ids.length),
      description: brandingDropped ? copy.editor.trimBrandingNote : undefined,
      action: (
        <ToastAction
          altText={copy.editor.trimUndo}
          onClick={() => {
            waypointsHistory.undo()
            delete trimRemoved.current[end]
            setTrimmed((current) => ({ ...current, [end]: false }))
          }}
        >
          {copy.editor.trimUndo}
        </ToastAction>
      ),
    })
  }

  // Edits made while previewing can change what a trim would do: drop the preview.
  useEffect(() => {
    if (trimPreview && trimPreview.ids.some((id) => !waypoints.some((wp) => wp.id === id))) setTrimPreview(null)
  }, [waypoints, trimPreview])

  const exportBlockReason =
    waypoints.length < 2
      ? "Add at least 2 waypoints to export."
      : !icaoValidation.origin || !icaoValidation.destination
        ? "Enter valid departure and arrival ICAO codes to export."
        : null

  const icaoInputClass = (value: string, valid: boolean) =>
    cn(
      "text-center font-mono uppercase tracking-widest",
      value && !valid
        ? "border-destructive focus-visible:ring-destructive"
        : valid
          ? "border-emerald-500/70 focus-visible:ring-emerald-500"
          : "",
    )

  const brandingAvailable = waypoints.length >= BRANDING_MIN_WAYPOINTS
  const canSave = !!authUser

  // Export options, directly on the page for both Convert and Sketch, laid out like the other
  // panel sections: the branding checkbox (ticked by default) and, when signed in, the optional
  // flight time that is saved with the plan.
  const exportSectionClass = "sm:border-b-0 sm:border-r"
  const brandingSection = (inGrid: boolean) => (
      <PanelSection
        label="Made with"
        className={inGrid ? exportSectionClass : undefined}
        help={
          brandingAvailable
            ? "Names the last four waypoints before the destination MADE, WITH, INFINITE and PLANNER. Untick it to leave them out."
            : `Needs at least ${BRANDING_MIN_WAYPOINTS} waypoints, so it isn't applied to this plan.`
        }
      >
        <div className="flex items-center gap-2.5">
          <Checkbox
            id="include-branding"
            checked={includeBranding && brandingAvailable}
            disabled={!brandingAvailable}
            onCheckedChange={(checked) => handleBrandingChange(!!checked)}
          />
          <Label htmlFor="include-branding" className="whitespace-nowrap text-sm font-normal">
            Add &ldquo;Made with Infinite Planner&rdquo;
          </Label>
        </div>
      </PanelSection>
  )

  const flightNumberSection = (inGrid: boolean, always = false) =>
    !isAeroHub &&
    (canSave || always) && (
        <PanelSection
          label={copy.editor.flightNumbersLabel}
          className={inGrid ? exportSectionClass : undefined}
          help={copy.editor.flightNumbersHelp}
        >
          <FlightNumbersField id="flight-number" value={allFlightNumbers} onChange={setAllFlightNumbers} />
        </PanelSection>
    )

  const aircraftSection = (inGrid: boolean, always = false) =>
    !isAeroHub &&
    (canSave || always) && (
      <PanelSection label={copy.editor.aircraftLabel} className={inGrid ? exportSectionClass : undefined} help={copy.editor.aircraftHelp}>
        <AircraftField id="aircraft" value={aircraft} onChange={setAircraft} />
      </PanelSection>
    )

  const flightTimeSection = (inGrid: boolean, always = false) =>
    !isAeroHub &&
    (canSave || always) && (
        <PanelSection
          label="Flight time"
          className={inGrid ? exportSectionClass : undefined}
          help="Optional. How long the flight takes: saved with the plan in your dashboard."
        >
          <FlightTimeField idPrefix="flight-time" value={flightTimeMinutes} onChange={setFlightTimeMinutes} fill />
        </PanelSection>
    )

  const exportOptions = (inGrid: boolean) => (
    <>
      {brandingSection(inGrid)}
      {flightNumberSection(inGrid)}
      {aircraftSection(inGrid)}
      {flightTimeSection(inGrid)}
    </>
  )

  // Where the plan came from and the flight number its filename carried (Convert only).
  const flightSummary =
    mode === "import" && isAeroHub ? (
      // AeroHub: no flight number or aircraft chips (nothing to add). The import banner carries the source.
      preloaded ? null : <SourceMark source="AeroHub" className="text-xs text-muted-foreground" />
    ) : mode === "import" && importSource ? (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        {detectedFlightNumber ? (
          <span className="rounded border bg-muted/50 px-1.5 py-0.5 font-mono text-foreground">
            {detectedFlightNumber}
          </span>
        ) : (
          // Signed in: a link that opens the Options tab and puts the cursor in the Flight numbers field.
          canSave ? (
            <button
              type="button"
              onClick={() => {
                setPanelTab("options")
                setFlightOpen(true)
                window.setTimeout(() => {
                  const field = document.getElementById("flight-number")
                  field?.scrollIntoView({ block: "center", behavior: "smooth" })
                  field?.focus({ preventScroll: true })
                }, 80)
              }}
              title="Add the flight number"
              aria-label="Add the flight number"
              className="inline-flex h-5 items-center gap-0.5 rounded border border-amber-500/50 bg-amber-500/10 px-1.5 font-mono text-[11px] font-medium text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-200"
            >
              <AlertTriangle className="h-3 w-3" aria-hidden />
              {copy.editor.addFlightNumber}
            </button>
          ) : (
            <span>{copy.editor.noFlightNumber}</span>
          )
        )}
        {canSave &&
          (aircraft.trim() ? (
            <span className="max-w-[10rem] truncate rounded border bg-muted/50 px-1.5 py-0.5 text-foreground" title={aircraft.trim()}>
              {aircraftCode(aircraft)}
            </span>
          ) : (
            <button
              type="button"
              title={copy.editor.aircraftAdd}
              aria-label={copy.editor.aircraftAdd}
              onClick={() => {
                setPanelTab("options")
                setFlightOpen(true)
                window.setTimeout(() => {
                  const field = document.getElementById("aircraft")
                  field?.scrollIntoView({ block: "center", behavior: "smooth" })
                  field?.focus({ preventScroll: true })
                }, 80)
              }}
              className="inline-flex h-5 items-center gap-0.5 rounded border border-amber-500/50 bg-amber-500/10 px-1.5 font-mono text-[11px] font-medium text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-200"
            >
              <AlertTriangle className="h-3 w-3" aria-hidden />
              {copy.editor.aircraftChip}
            </button>
          ))}
        <SourceMark source={importSource} />
      </div>
    ) : null

  // Share needs an exported plan, and the page must still show that exact plan.
  const canSetVisibility = canSave && !!savedPlanId && savedStatus === "exported" && !isDirty

  // An exported plan, as shown, is locked.
  const locked = canSave && savedStatus === "exported" && !isDirty
  // Where publishing is refused there is no switch at all (a plan already public keeps it).
  const showPublish = libraryOpen && !isAeroHub && (!publishRefused || planShare.visibility === "public")
  const requiresDeclaration = needsDeclaration(allSources)
  const publishOnExport = showPublish && !publishRefused && publishIntent && !locked
  const exportDisabled = waypoints.length === 0 || isLoading || arrival.loading

  // The export block above the button: one line per switch.
  const exportSwitches = (
    <div className="space-y-1">
      <ExportWithoutArrival arrival={arrival} destination={destinationAirport} onStartPicking={startPickingCut} />
      {showPublish && (
        <VisibilitySwitch
          planId={savedPlanId ?? ""}
          origin={originAirport || "ORIG"}
          destination={destinationAirport || "DEST"}
          flightNumber={detectedFlightNumber}
          share={planShare}
          onShareChange={(share) => {
            setPlanShare(share)
            setPublishIntent(share.visibility === "public")
          }}
          requiresDeclaration={requiresDeclaration}
          disabled={publishRefused}
          disabledReason={legalCopy.publishOnlyOwnDesigns}
          pending={canSetVisibility || publishRefused ? undefined : { checked: publishIntent, onChange: setPublishIntent }}
          publishRequest={publishRequest}
          onPublishSettled={() => publishSettledRef.current?.()}
        />
      )}
      {canSave && autosaveError && !locked && <p className="text-xs text-destructive">Draft not saved: {autosaveError}</p>}
    </div>
  )

  // Sketch: the switches and the button in one box. (The workspace places them itself, the button edge to edge.)
  const exportButtons = (
    <div className="space-y-2">
      {exportSwitches}
      <div className="flex items-center gap-2">
        {/* In the workspace the lock sits beside the route; Sketch has no such line. */}
        {locked && <PlanLock />}
        <ExportButton state={exportState} disabled={exportDisabled} onClick={handleExportFPL} className="flex-1" />
      </div>
    </div>
  )

  const publishOnExportDialog = (
    <PublishDialog
      open={askPublishOnExport}
      needsDeclaration={requiresDeclaration}
      busy={false}
      // "Not now" (or closing): the file is still exported, and the plan stays private.
      onClose={() => {
        setAskPublishOnExport(false)
        setPublishIntent(false)
        void performExport()
      }}
      onConfirm={() => {
        setAskPublishOnExport(false)
        void performExport({ declaration: requiresDeclaration })
      }}
    />
  )

  // Result banners shared by Convert and Sketch: compact, neutral surface, colour only on the icon/title.
  const alerts = (
    <>
      {error && (
        <Alert className="mb-3 p-3 [&>svg]:left-3 [&>svg]:top-3 [&>svg~*]:pl-6">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <AlertTitle className="text-sm text-destructive">Error</AlertTitle>
          <AlertDescription className="text-muted-foreground">{error}</AlertDescription>
        </Alert>
      )}
      {successMessage && (
        <Alert className="mb-3 p-3 [&>svg]:left-3 [&>svg]:top-3 [&>svg~*]:pl-6">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <AlertTitle className="text-sm text-emerald-600 dark:text-emerald-400">Success</AlertTitle>
          <AlertDescription className="text-muted-foreground">{successMessage}</AlertDescription>
        </Alert>
      )}
    </>
  )

  // Shown before any work is in progress: signing in reloads the page, so it has to come first.
  const accountHint =
    authAvailable && authReady ? (
      authUser ? (
        <p className="mt-3 max-w-lg text-balance text-xs text-muted-foreground">
          <span>
            Signed in: your plans are saved as drafts while you edit, and kept in your{" "}
            <Link href="/dashboard" prefetch={false} className="link hover:text-foreground">
              dashboard
            </Link>
            .
          </span>
        </p>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">
          Not signed in: plans you export aren&apos;t saved. Sign in (top right) first to save drafts, keep
          a dashboard and share plans. Signing in reloads the page.
        </p>
      )
    ) : null

  // Names tools (TXT import, prefix) - the right-hand panel on desktop, below the table on mobile/tablet.
  const optionsContent = (
    <>
      <PanelSection label="Import TXT to waypoints" help="Import a text file to populate waypoint names.">
        <Button
          onClick={() => txtFileInputRef.current?.click()}
          variant="outline"
          size="sm"
          className="w-full"
          disabled={waypoints.length === 0}
        >
          <Upload />
          Import TXT file
        </Button>
        <input ref={txtFileInputRef} type="file" accept=".txt" onChange={handleTxtImport} className="hidden" />
      </PanelSection>

      <PanelSection label="Waypoint prefix" help='Add a prefix to all waypoint names (e.g., "WP").'>
        <Input
          id="waypointPrefix"
          value={waypointPrefix}
          onChange={(e) => setWaypointPrefix(e.target.value)}
          placeholder="Prefix, e.g. WP"
          onFocus={handleInputFocus}
          className="font-mono"
        />
        <Button
          onClick={applyWaypointPrefix}
          variant="outline"
          size="sm"
          className="w-full"
          disabled={isLoading || waypoints.length === 0}
        >
          Apply prefix
        </Button>
      </PanelSection>
    </>
  )

  // Shown instead of the editor while a draft is being opened, or when it can't be.
  const resumeNotice =
    resume.state === "idle" ? null : (
      <div>
        <div className="flex max-w-xl flex-col items-start rounded-lg border bg-card px-6 py-8">
          {resume.state === "loading" ? (
            <p className="text-sm text-muted-foreground">Loading your draft...</p>
          ) : (
            <>
              <h2 className="text-sm font-medium">This draft can&apos;t be opened</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{resume.message}</p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/dashboard" prefetch={false} className="no-underline">
                  Go to your dashboard
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    )

  const pageTitle = mode === "draw" ? "Route Sketch" : "Convert a flight"
  const pageDescription =
    mode === "draw"
      ? "Draw a route on the map, then export it as an Infinite Flight flight plan."
      : "Turn a KML file from FlightRadar24 or FlightAware into an Infinite Flight flight plan."
  const resetAction =
    mode === "import" && hasImported ? (
      <Button
        variant="outline"
        onClick={() => {
          window.location.href = `${window.location.pathname}?reset=${Date.now()}`
        }}
      >
        <RotateCcw />
        Reset planner
      </Button>
    ) : undefined
  // Before the import Convert is a short form: keep it narrow, but left-aligned like every other page.
  const narrowPage = false

  // Convert after an import (and a plan opened from the library): the workspace. A full-height map with the
  // panel floating over its left side (a bottom sheet on a phone); no page title, no pop-up map.
  if (mode === "import" && hasImported) {
    const selectedAny = waypoints.some((wp) => wp.selected)
    const totalNm = waypoints.reduce((sum, wp, i) => (i === 0 ? 0 : sum + distanceNm(waypoints[i - 1], wp)), 0)
    const maxAltitude = Math.max(0, ...waypoints.map((wp) => wp.altitude))
    const stats: { label: string; value: string }[] = [
      { label: copy.editor.statsDistance, value: formatDistanceNm(totalNm) },
      { label: copy.editor.statsWaypoints, value: String(waypoints.length) },
      { label: copy.editor.statsMaxAltitude, value: maxAltitude > 0 ? formatAltitude(maxAltitude) : "-" },
    ]
    if (flightTimeMinutes) {
      stats.push({
        label: copy.editor.statsFlightTime,
        value: `${Math.floor(flightTimeMinutes / 60)}h ${String(flightTimeMinutes % 60).padStart(2, "0")}`,
      })
    }

    // Same look as the zoom group under it: a card with a hairline border, h-9, primary when active.
    const toolbarButton = (active: boolean, destructive = false) =>
      cn(
        "inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-xl border px-3 text-sm font-medium shadow-md transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:h-4 [&_svg]:w-4",
        destructive
          ? "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90"
          : active
            ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
            : "bg-card text-foreground hover:bg-accent",
      )

    const toolbar = waypoints.length > 0 && (
      <div className="flex flex-wrap justify-end gap-2">
        {isEditingMap && selectMode && selectedAny && (
          <button type="button" onClick={deleteSelectedWaypoints} className={toolbarButton(false, true)}>
            <Trash2 />
            {copy.editor.deleteWaypoints}
          </button>
        )}
        {isEditingMap && (
          <button type="button" onClick={toggleSelectMode} className={toolbarButton(selectMode)}>
            <LassoSelect />
            {selectMode ? copy.editor.doneSelecting : copy.editor.selectPoints}
          </button>
        )}
        {/* Hidden while selecting - the only way out of select mode is "Done selecting" */}
        {!selectMode && (
          <button type="button" onClick={toggleMapEditing} className={toolbarButton(isEditingMap)}>
            <Pencil />
            {isEditingMap ? copy.editor.doneEditing : copy.editor.editWaypoints}
          </button>
        )}
      </div>
    )

    return (
      <TooltipProvider>
        <EditorWorkspace
          isMobile={isMobile}
          lowerSheet={lowerSheet}
          map={
            <MapPreview
              waypoints={waypoints}
              isEditing={isEditingMap}
              onWaypointDragEnd={handleWaypointDragEnd}
              onWaypointInsert={handleWaypointInsert}
              selectMode={selectMode}
              onToggleWaypointSelect={toggleWaypointSelection}
              onWaypointsMarqueeSelect={handleMarqueeSelect}
              onClearSelection={handleClearMapSelection}
              hoveredId={hoveredId}
              ghostIds={ghostIds}
              focus={mapFocus}
              runways={isEditingMap || selectMode || arrival.picking ? undefined : mapRunways}
              onRunwayClick={pickRunwayOnMap}
              ghostPath={guidePreview}
              onHoverWaypoint={setHoveredId}
              onWaypointClick={handleMapPointClick}
              toolbarLeading={toolbar}
              cutId={arrival.cut?.id}
              pickingCut={arrival.picking}
            />
          }
          strip={<AltitudeStrip waypoints={waypoints} hoveredId={hoveredId} onHover={setHoveredId} stats={stats} />}
          header={
            <div className="px-4 py-3">
              {/* With a partner logo the row is baseline-aligned: the airports and the logotype sit on the same line */}
              <div className={cn("flex justify-between gap-2", preloaded?.banner.logo ? "items-baseline" : "items-start")}>
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-mono text-xl font-semibold text-primary">
                    {originAirport || "ORIG"}
                    <RouteArrow />
                    {destinationAirport || "DEST"}
                  </p>
                  {flightSummary}
                  {locked && <PlanLock />}
                </div>
                {preloaded?.banner.logo && <PartnerLogo logo={preloaded.banner.logo} />}
              </div>
              {preloaded && <PartnerBanner banner={preloaded.banner} />}
              {/* On a phone there is no bar under the map, so the figures stay here */}
              {isMobile && (
                <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <dt className="studio-label">{stat.label}</dt>
                      <dd className="font-mono text-sm">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          }
          body={
            <>
              {/* One view at a time, so the middle of the panel scrolls once: a part of the route, or the options */}
              <div className="shrink-0 px-4 pb-2 pt-2.5">
                <div
                  role="tablist"
                  className="grid gap-1 rounded-lg bg-muted p-1"
                  style={{ gridTemplateColumns: `repeat(${cruiseCount > 0 ? 4 : 3}, minmax(0, 1fr))` }}
                >
                  {(
                    [
                      ["departure", copy.editor.tabDeparture],
                      ...(cruiseCount > 0 ? ([["cruise", copy.editor.tabCruise]] as const) : []),
                      ["arrival", copy.editor.tabArrival],
                      ["options", copy.editor.optionsHeading],
                    ] as const
                  ).map(([tab, label]) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab}
                      onClick={() => selectTab(tab)}
                      className={cn(
                        "h-7 truncate rounded-md px-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        activeTab === tab ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="flex shrink-0 items-start gap-1.5 px-4 pb-2 text-xs text-destructive">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {error}
                </p>
              )}

              {activeTab !== "options" ? (
                // The airport block and the list share one scroll area.
                <div key={activeTab} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                  {(activeTab === "departure" || activeTab === "arrival") &&
                    (() => {
                      const end: TrimEnd = activeTab
                      const icao = end === "departure" ? originAirport : destinationAirport
                      const valid = end === "departure" ? icaoValidation.origin : icaoValidation.destination
                      const flow = flowFor(flows[end], icao)
                      return (
                        <AirportCard
                          icao={icao}
                          valid={valid}
                          end={end}
                          hand={handRunways[end]}
                          planRunway={planRunways[end]}
                          onTap={(runway) => setHandRunways((current) => ({ ...current, [end]: { icao, runway } }))}
                          onRunways={(info) => setRunwayLive((current) => ({ ...current, [end]: { ...info, icao } }))}
                          flow={flow}
                          onFlow={(next) => {
                            if (next.open === false) setGuidePreview(null)
                            setFlows((current) => ({ ...current, [end]: next }))
                          }}
                          steps={guideSupabase !== null && valid}
                          loadAirport={loadAirport}
                          defaultOpen={!isMobile}
                          className="mx-4 mb-3"
                        >
                          {(embedded, runway) => (
                            <RunwayGuides
                              kind={end}
                              supabase={guideSupabase}
                              icao={icao}
                              valid={valid}
                              waypoints={waypoints}
                              split={phaseSplit}
                              loadAirport={loadAirport}
                              planId={savedPlanId}
                              planIsDraft={savedStatus === "draft"}
                              targetRunway={runway}
                              onPreview={setGuidePreview}
                              onApply={applyGuideToPlan}
                              onNotify={(title, description) => toast({ title, description })}
                              destination={end === "arrival" ? originAirport : destinationAirport}
                              onRestore={end === "arrival" ? restoreOriginalArrival : restoreOriginalDeparture}
                              onDone={(chosen, leg) =>
                                setFlows((current) => ({ ...current, [end]: finishFlow(flowFor(current[end], icao), chosen, leg) }))
                              }
                              embedded={embedded}
                            />
                          )}
                        </AirportCard>
                      )
                    })()}

                  <WaypointList
                    waypoints={phaseSlice(activeTab).items}
                    offset={phaseSlice(activeTab).offset}
                    isLoading={isLoading}
                    hoveredId={hoveredId}
                    onHover={setHoveredId}
                    scrollTarget={scrollTarget}
                    onRowClick={handleRowClick}
                    onUpdateWaypoint={updateWaypoint}
                    onTabKeyNavigation={handleTabKeyNavigation}
                    onInputFocus={handleInputFocus}
                    onToggleSelectAll={(checked) => {
                      const inTab = new Set(phaseSlice(activeTab).items.map((wp) => wp.id))
                      setWaypoints(waypoints.map((wp) => (inTab.has(wp.id) ? { ...wp, selected: checked } : wp)))
                    }}
                    onDeleteSelected={deleteSelectedWaypoints}
                    onClearAltitudes={clearSelectedAltitudes}
                    ghostIds={ghostIds}
                    cutId={arrival.cut?.id}
                    picking={arrival.picking}
                  />
                </div>
              ) : (
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t">
                  {/* Flight numbers, aircraft and time are saved with a plan: only offered when signed in */}
                  {canSave && !isAeroHub && (
                    <OptionsGroup title={copy.editor.groupFlight} open={flightOpen} onOpenChange={setFlightOpen}>
                      {flightNumberSection(false)}
                      {aircraftSection(false)}
                      {flightTimeSection(false)}
                    </OptionsGroup>
                  )}
                  <OptionsGroup title={copy.editor.groupWaypoints} open={waypointsOpen} onOpenChange={setWaypointsOpen}>
                    <div className="space-y-2 border-b p-4">
                      {(["departure", "arrival"] as const).map((end) => (
                        <GroundMovements
                          key={end}
                          end={end}
                          previewing={trimPreview?.end ?? null}
                          busy={trimBusy}
                          trimmed={trimmed}
                          disabled={waypoints.length < 3 || !icaoValidation.origin || !icaoValidation.destination}
                          onToggle={toggleTrimPreview}
                        />
                      ))}
                      {trimPreview && (
                        <GroundTrimBar
                          text={trimPreviewText(trimPreview.ids.length, trimPreview.end)}
                          approximate={trimPreview.approximate}
                          onApply={applyTrim}
                          onCancel={() => setTrimPreview(null)}
                        />
                      )}
                    </div>
                    {optionsContent}
                    {brandingSection(false)}
                  </OptionsGroup>
                </div>
              )}
            </>
          }
          footer={
            <>
              <div className="px-4 py-2">{exportSwitches}</div>
              <ExportButton
                state={exportState}
                disabled={exportDisabled}
                onClick={handleExportFPL}
                className="h-12 w-full rounded-none"
              />
            </>
          }
        />
        {publishOnExportDialog}
        <Dialog open={confirmLeave} onOpenChange={setConfirmLeave}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{copy.editor.leaveTitle}</DialogTitle>
              <DialogDescription>{copy.editor.leaveBody}</DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setConfirmLeave(false)}>
                {copy.editor.leaveStay}
              </Button>
              <Button variant="destructive" onClick={startOver}>
                {copy.editor.leaveConfirm}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Toaster />
      </TooltipProvider>
    )
  }

  return (
    <TooltipProvider>
      <PageShell title={pageTitle} description={pageDescription} actions={resetAction} width={narrowPage ? "narrow" : "full"}>
        {resumeNotice}

        {mode === "draw" && resume.state === "idle" && (
          <>
            <Card className="shadow-none">
              <CardContent className="p-4">
                <DrawingBoard
                  waypoints={waypoints}
                  onAddPoints={handleAddDrawnPoints}
                  onCommitPenAnchor={handleCommitPenAnchor}
                  onWaypointDragEnd={handleWaypointDragEnd}
                  onHandleDragEnd={handleHandleDragEnd}
                  onToggleWaypointSelect={toggleWaypointSelection}
                  onDeleteSelected={deleteSelectedWaypoints}
                  onClear={clearDrawing}
                  undo={waypointsHistory.undo}
                  redo={waypointsHistory.redo}
                  canUndo={waypointsHistory.canUndo}
                  canRedo={waypointsHistory.canRedo}
                  originAirport={originAirport}
                  destinationAirport={destinationAirport}
                  icaoValidation={icaoValidation}
                  onICAOChange={handleICAOChange}
                  isTouchPrimary={isTouchPrimary}
                  cutId={arrival.cut?.id}
                  removedIds={arrival.cut?.removedIds}
                  pickingCut={arrival.picking}
                  onPickCut={pickCut}
                />

                {(error || successMessage) && <div className="mt-4">{alerts}</div>}

                <div className="mt-4">
                  <WaypointTable
                    waypoints={waypoints}
                    isMobile={isMobile}
                    isLoading={isLoading}
                    onRowClick={handleRowClick}
                    onUpdateWaypoint={updateWaypoint}
                    onTabKeyNavigation={handleTabKeyNavigation}
                    onInputFocus={handleInputFocus}
                    onToggleSelectAll={toggleSelectAll}
                    onDeleteSelected={deleteSelectedWaypoints}
                    onClearAltitudes={clearSelectedAltitudes}
                    onExport={handleExportFPL}
                    exportDisabled={!!exportBlockReason || arrival.loading}
                    cutId={arrival.cut?.id}
                    ghostIds={ghostIds}
                    picking={arrival.picking}
                    emptyStateMessage="No waypoints yet. Draw a route on the map above to get started."
                  />
                  {exportBlockReason && <p className="mt-2 text-xs text-muted-foreground">{exportBlockReason}</p>}
                </div>

                <div
                  className={cn(
                    "mt-4 grid overflow-hidden rounded-md border",
                    canSave ? "sm:grid-cols-[1fr_1fr_1fr_auto]" : "sm:grid-cols-[1fr_auto]",
                  )}
                >
                  {exportOptions(true)}
                  <div className="p-4 sm:w-72">{exportButtons}</div>
                </div>
              </CardContent>
            </Card>
            {accountHint}
          </>
        )}

        {mode === "import" && !hasImported && resume.state === "idle" && (
          <div>
            {error && alerts}
            <StartLayout
              from={
                <AirportInput
                  id="origin"
                  label="From"
                  value={originAirport}
                  valid={icaoValidation.origin}
                  onChange={(value) => handleICAOChange("origin", value)}
                  placeholder="Paris or LFPG"
                  // On phones the list is wider than the field: keep it inside the panel.
                  listClassName="max-md:max-w-[calc(100vw-4.5rem)]"
                />
              }
              to={
                <AirportInput
                  id="destination"
                  label="To"
                  value={destinationAirport}
                  valid={icaoValidation.destination}
                  onChange={(value) => handleICAOChange("destination", value)}
                  placeholder="San Francisco or KSFO"
                  // Right-hand field: on phones the list opens leftwards.
                  listClassName="max-md:left-auto max-md:right-0 max-md:max-w-[calc(100vw-4.5rem)]"
                />
              }
              importButton={
                <>
                  <Button
                    size="lg"
                    className="h-14 w-full text-base"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || !icaoValidation.origin || !icaoValidation.destination}
                    title={
                      !icaoValidation.origin || !icaoValidation.destination
                        ? "Enter valid departure and arrival ICAO codes to enable import"
                        : undefined
                    }
                  >
                    <Upload />
                    {isLoading ? "Importing..." : "Import KML file"}
                  </Button>
                  <input ref={fileInputRef} type="file" accept=".kml" onChange={handleFileImport} className="hidden" />
                </>
              }
              hint={accountHint}
            />
          </div>
        )}

        {publishOnExportDialog}
        <Toaster />
      </PageShell>
    </TooltipProvider>
  )
}

// A titled block of the options panel (desktop side panel and mobile options list).
function PanelSection({
  label,
  help,
  className,
  children,
}: {
  label: string
  help?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("space-y-2.5 border-b p-4", className)}>
      <div className="flex items-center gap-1.5">
        <h4 className="studio-label">{label}</h4>
        {help && (
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="h-3.5 w-3.5 cursor-help text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-xs">
              <p>{help}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      {children}
    </div>
  )
}

// One of the two foldable groups of the Options tab.
function OptionsGroup({
  title,
  open,
  onOpenChange,
  children,
}: {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <details className="group/options border-b" open={open} onToggle={(e) => onOpenChange(e.currentTarget.open)}>
      <summary className="flex cursor-pointer list-none items-center gap-1.5 px-4 py-2.5 text-sm font-medium hover:bg-accent/50 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-open/options:rotate-90 motion-reduce:transition-none" aria-hidden />
        {title}
      </summary>
      <div className="border-t [&>*:last-child]:border-b-0">{children}</div>
    </details>
  )
}
