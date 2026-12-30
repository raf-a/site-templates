// The slider that sets the number of columns. assets/js/columns.js keeps the number.
customElements.define(
  "size-control",
  class extends HTMLElement {
    connectedCallback() {
      const { getCount, getRange, onCountChange, setCount } = window.photoColumns
      const input = this.querySelector("[data-size-control]")

      if (input) {
        let dragging = false

        const paint = () => {
          const { min, max } = getRange()
          input.setAttribute("aria-valuetext", `${getCount()} ${getCount() === 1 ? input.dataset.column : input.dataset.columns}`)
          if (dragging) return
          input.min = String(min)
          input.max = String(max)
          input.value = String(getCount())
        }

        // The dot follows the pointer freely and settles on a stop when let go.
        const settle = () => {
          if (!dragging) return
          dragging = false
          input.step = "1"
          paint()
        }
        input.addEventListener("pointerdown", () => {
          dragging = true
          input.step = "any"
        })
        input.addEventListener("input", () => setCount(input.valueAsNumber))
        input.addEventListener("change", settle)
        window.addEventListener("pointerup", settle)
        window.addEventListener("pointercancel", settle)

        onCountChange(paint)
        paint()
      }
    }
  },
)
