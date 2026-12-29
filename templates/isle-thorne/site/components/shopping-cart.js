// The cart: opening and closing its panel, drawing its lines, "Add to cart" buttons, and the counts "Cart (n)".
//
// It is kept in the browser (localStorage): a list of product ids and quantities. No server is involved, so it survives page
// loads and is shared between tabs, but stays on this device. Names, prices and photos come from the page, so they are current.
const KEY = "itc-cart"

const isLine = (line) => typeof line === "object" && line !== null && typeof line.id === "string" && Number.isInteger(line.quantity) && line.quantity > 0
/** The cart's lines. Anything unreadable (private mode, old data) counts as empty. */
const readCart = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(stored) ? stored.filter(isLine) : []
  } catch {
    return []
  }
}
const writeCart = (lines) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines))
  } catch {
    // Storage full or blocked: the cart just won't persist.
  }
}
/** Adds one of a product (or one more, if it is already in the cart). */
const addToCart = (id) => {
  const lines = readCart()
  const line = lines.find((item) => item.id === id)
  if (line) line.quantity += 1
  else lines.push({ id, quantity: 1 })
  writeCart(lines)
}
const outside = (selector) => document.querySelectorAll(`${selector}:not([data-interlude] *)`)

customElements.define(
  "shopping-cart",
  class extends HTMLElement {
    connectedCallback() {
      const find = (name) => this.querySelector(`[data-cart-${name}]`)
      const dialog = this.querySelector("dialog")
      if (!dialog) return
      const [list, template, empty, checkout, shop, status] = ["lines", "line", "empty", "checkout", "shop", "status"].map(find)
      const catalog = new Map([...find("catalog").content.querySelectorAll("img")].map((img) => [img.dataset.id, img]))
      const currency = this.getAttribute("currency") ?? ""
      const price = (amount) => `${amount.toLocaleString(document.documentElement.lang || "en")} ${currency}`.trim()
      this.gone = new AbortController()
      const { signal } = this.gone

      /** Redraws the lines and every "Cart (n)" from what is stored. */
      const render = () => {
        // Products that no longer exist are left out.
        const lines = readCart().filter((line) => catalog.has(line.id))
        list.replaceChildren(
          ...lines.map((line) => {
            const product = catalog.get(line.id)
            const { title: name, href } = product.dataset
            // “Lunar Glow Lamp No. 1” stands in two columns.
            const [, title, number] = /^(.+?)(?: (No\. \S+))?$/.exec(name) ?? [, name]
            const item = template.content.firstElementChild.cloneNode(true)
            const image = item.querySelector("[data-line-image]")
            for (const key of ["sizes", "srcset", "src"]) if (product.getAttribute(key)) image.setAttribute(key, product.getAttribute(key))
            const link = item.querySelector("[data-line-title]")
            link.href = href
            link.textContent = title
            item.querySelector("[data-line-number]").textContent = number ?? ""
            const quantity = item.querySelector("[data-line-quantity]")
            quantity.textContent = quantity.dataset.lineQuantity.replace("%", line.quantity)
            item.querySelector("[data-line-price]").textContent = price(Number(product.dataset.price) * line.quantity)
            const remove = item.querySelector("[data-line-remove]")
            remove.setAttribute("aria-label", remove.dataset.lineRemove.replace("%", name))
            remove.addEventListener("click", () => {
              writeCart(readCart().filter((other) => other.id !== line.id))
              status.textContent = status.dataset.removed.replace("%", name)
              render()
              // The removed line's button is gone: keep focus in the cart.
              ;(list.querySelector("[data-line-remove]") ?? shop).focus()
            })
            return item
          }),
        )
        const hasLines = lines.length > 0
        empty.hidden = hasLines
        checkout.hidden = !hasLines
        shop.hidden = hasLines
        for (const count of outside("[data-cart-count]")) count.textContent = String(lines.reduce((sum, line) => sum + line.quantity, 0))
      }

      const openers = outside("[data-cart-open]")
      const open = () => {
        // The menu (phones) gives way to the cart.
        document.querySelector("#menu")?.close()
        render()
        if (!dialog.open) dialog.showModal()
        for (const button of openers) button.setAttribute("aria-expanded", "true")
      }
      for (const button of openers) button.addEventListener("click", open, { signal })
      find("close")?.addEventListener("click", () => dialog.close(), { signal })
      dialog.addEventListener(
        "close",
        () => {
          status.textContent = ""
          for (const button of openers) button.setAttribute("aria-expanded", "false")
        },
        { signal },
      )
      // A click outside closes it. The backdrop reports clicks as clicks on the dialog itself: so check where it was.
      dialog.addEventListener(
        "click",
        (event) => {
          if (event.target !== dialog) return
          const box = dialog.getBoundingClientRect()
          const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
          if (!inside) dialog.close()
        },
        { signal },
      )
      checkout.addEventListener("click", () => (status.textContent = status.dataset.checkout ?? ""), { signal })

      // "Add to cart" (product pages): add one, then show the cart.
      for (const button of outside("[data-add-to-cart]")) {
        button.addEventListener(
          "click",
          () => {
            const product = catalog.get(button.dataset.addToCart)
            if (!product) return
            addToCart(product.dataset.id)
            open()
            status.textContent = status.dataset.added.replace("%", product.dataset.title)
          },
          { signal },
        )
      }
      // Another tab changed the cart: show the same.
      addEventListener("storage", render, { signal })
      render()
    }
    disconnectedCallback() {
      this.gone?.abort()
    }
  },
)
