// Ghost's gallery card (MIT): rows of three pictures, each row as high as its pictures allow.
const PER_ROW = 3

customElements.define(
  "picture-gallery",
  class extends HTMLElement {
    connectedCallback() {
      const frame = this.querySelector(".kg-gallery-container")
      const first = frame.querySelector(".kg-gallery-row")
      const pictures = [...frame.querySelectorAll(".kg-gallery-image")]
      const rows = []
      pictures.forEach((picture, index) => {
        // One picture alone in the last row would be too large: the two rows before the end take two each.
        const row = pictures.length > 1 && pictures.length % PER_ROW === 1 && index === pictures.length - 2 ? Math.floor(index / PER_ROW) + 1 : Math.floor(index / PER_ROW)
        ;(rows[row] ??= []).push(picture)
        const image = picture.querySelector("img")
        const size = () => (picture.style.flex = `${(image.getAttribute("width") ?? image.naturalWidth) / (image.getAttribute("height") ?? image.naturalHeight) || 1} 1 0%`)
        size()
        image.addEventListener("load", size)
      })
      frame.classList.add("is-arranged")
      frame.replaceChildren(
        ...rows.map((row) => {
          const line = first.cloneNode(false)
          line.append(...row)
          return line
        }),
      )
    }
  },
)
