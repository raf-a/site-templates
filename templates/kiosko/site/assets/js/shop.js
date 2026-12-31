// The cart and the catalog, for the scripts of the components. The cart is kept in this browser (localStorage): no server is needed until
// an order is sent. Names, prices and coupons come from the page (components/shop-data/component.html), so they are always the current ones.
;(() => {
  const KEY = "kiosko-cart"
  const cents = (price) => Math.round(Number.parseFloat(String(price).replace(",", "")) * 100)
  const watchers = new Set()
  let catalog, coupons, currency
  const load = () => {
    if (catalog) return
    const template = document.querySelector("#shop-data")
    const all = (row, kind) => [...row.querySelectorAll(`[data-kind=${kind}]`)].map((d) => d.value)
    currency = template.dataset.currency
    catalog = new Map(
      [...template.content.querySelectorAll("[data-product]")].map((row) => {
        const stars = all(row, "stars").map(Number)
        const regular = cents(row.dataset.price)
        return [row.dataset.product, { slug: row.dataset.product, title: row.dataset.title, date: row.dataset.date, regular, price: row.dataset.sale ? cents(row.dataset.sale) : regular, color: all(row, "color"), size: all(row, "size"), reviews: stars.length, stars: stars.reduce((sum, n) => sum + n, 0) / (stars.length || 1) }]
      }),
    )
    coupons = new Map([...template.content.querySelectorAll("[data-coupon]")].map((c) => [c.dataset.coupon.toLowerCase(), Number(c.value)]))
  }
  const read = () => {
    load()
    try {
      const { lines = [], codes = [] } = JSON.parse(localStorage.getItem(KEY)) ?? {}
      return { lines: lines.filter((l) => catalog.has(l.slug) && l.quantity > 0), codes: codes.filter((c) => coupons.has(c)) }
    } catch {
      return { lines: [], codes: [] }
    }
  }
  const tell = () => watchers.forEach((watcher) => watcher())
  const write = (cart) => {
    if (!cart.lines.length) cart.codes = []
    try {
      localStorage.setItem(KEY, JSON.stringify(cart))
    } catch {
      // This browser keeps nothing.
    }
    tell()
  }
  addEventListener("storage", (event) => event.key === KEY && tell())

  window.shop = {
    /** The form of a text for a number (data-plural-one, data-plural-other…), by the rule of its language. "#" is the number. */
    form(el, count) {
      const name = new Intl.PluralRules((el.closest("[lang]") ?? document.documentElement).lang || "en").select(count)
      const text = (count === 0 ? el.getAttribute("data-plural-none") : null) ?? el.getAttribute(`data-plural-${name}`) ?? el.getAttribute("data-plural-other")
      return text.replace("#", count)
    },
    /** Every product of the shop, by its slug. */
    get products() {
      load()
      return catalog
    },
    get currency() {
      load()
      return currency
    },
    /** 4990 → “$49.90”. */
    money: (amount) => `${amount < 0 ? "-" : ""}${shop.currency}${(Math.abs(amount) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
    /** The lines of the cart, with their product. */
    lines: () => read().lines.map((line) => ({ ...line, product: catalog.get(line.slug) })),
    count: (slug) => read().lines.reduce((sum, line) => sum + (slug === undefined || line.slug === slug ? line.quantity : 0), 0),
    add(slug, quantity) {
      const cart = read()
      const line = cart.lines.find((l) => l.slug === slug)
      if (line) line.quantity += quantity
      else cart.lines.push({ slug, quantity })
      write(cart)
    },
    /** No quantity takes the line out. */
    set(slug, quantity) {
      const cart = read()
      const line = cart.lines.find((l) => l.slug === slug)
      if (line) line.quantity = quantity
      write(cart)
    },
    codes: () => read().codes,
    /** “unknown”, “used” or “added”. */
    addCode(code) {
      const cart = read()
      const key = code.trim().toLowerCase()
      if (!coupons.has(key)) return "unknown"
      if (cart.codes.includes(key)) return "used"
      cart.codes.push(key)
      write(cart)
      return "added"
    },
    removeCode(code) {
      const cart = read()
      cart.codes = cart.codes.filter((c) => c !== code)
      write(cart)
    },
    totals() {
      const { lines, codes } = read()
      const subtotal = lines.reduce((sum, l) => sum + catalog.get(l.slug).price * l.quantity, 0)
      const discount = Math.min(subtotal, codes.reduce((sum, code) => sum + Math.floor((subtotal * coupons.get(code)) / 100), 0))
      return { subtotal, discount, total: subtotal - discount }
    },
    /** Calls back at each change of the cart, also from another tab. Gives the function that stops it. */
    watch(watcher) {
      watchers.add(watcher)
      return () => watchers.delete(watcher)
    },
  }
})()
