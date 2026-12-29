// What the original's layout starts on every page, in its order.
import "@router" // Astro's client router: fetches the next page and swaps it in
import { startInterlude } from "@original/lib/interlude/controller"
import "@original/scripts/pages/dialogs"
import "@loader"

startInterlude()
