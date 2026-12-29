// Embla Carousel and its plugin for two-finger swipes, for the component `product-row`.
import EmblaCarousel from "embla-carousel"
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures"

window.EmblaCarousel = Object.assign(EmblaCarousel, { WheelGesturesPlugin })
window.dispatchEvent(new Event("embla-ready"))
