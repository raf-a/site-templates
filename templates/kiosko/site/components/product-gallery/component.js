// The picture of a product: enlarged under the pointer (as jquery.zoom does), and full screen on a click (components/image-lightbox/component.html).
customElements.define(
  "product-gallery",
  class extends HTMLElement {
    connectedCallback() {
      // Fades in: the script in component.html hid it.
      const gallery = this.querySelector(".woocommerce-product-gallery")
      gallery.getBoundingClientRect()
      gallery.classList.remove("is-arriving")
      const trigger = this.querySelector("template")
      trigger?.replaceWith(trigger.content.cloneNode(true))
      const frame = this.querySelector(".woocommerce-product-gallery__image")
      const picture = frame.querySelector("img")
      const link = frame.querySelector("a")
      const large = new Image()
      large.src = link.href
      large.addEventListener("load", () => this.zoom(frame, picture, large), { once: true })
      const open = (event) => {
        event.preventDefault()
        const size = { w: large.naturalWidth || picture.naturalWidth, h: large.naturalHeight || picture.naturalHeight }
        dispatchEvent(new CustomEvent("open-lightbox", { detail: { src: link.href, alt: picture.alt, title: picture.title, ...size } }))
      }
      link.addEventListener("click", open)
      this.querySelector(".woocommerce-product-gallery__trigger").addEventListener("click", open)
    }

    zoom(frame, picture, large) {
      if (large.naturalWidth <= frame.clientWidth) return
      large.className = "zoomImg"
      large.alt = picture.alt
      large.setAttribute("role", "presentation")
      large.style.width = `${large.naturalWidth}px`
      large.style.height = `${large.naturalHeight}px`
      frame.append(large)
      const fade = (to) => {
        large.getAnimations().forEach((a) => a.cancel())
        const from = getComputedStyle(large).opacity
        large.style.opacity = to
        large.animate({ opacity: [from, to] }, { duration: 120, easing: "ease-in-out" })
      }
      const move = ({ clientX, clientY }) => {
        const box = frame.getBoundingClientRect()
        const x = Math.max(0, Math.min(1, (clientX - box.left) / box.width))
        const y = Math.max(0, Math.min(1, (clientY - box.top) / box.height))
        large.style.left = `${x * (box.width - large.naturalWidth)}px`
        large.style.top = `${y * (box.height - large.naturalHeight)}px`
      }
      frame.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return
        move(event)
        fade(1)
      })
      frame.addEventListener("pointermove", (event) => event.pointerType !== "touch" && move(event))
      frame.addEventListener("pointerleave", () => large.style.opacity === "1" && fade(0))
    }
  },
)
