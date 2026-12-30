// Keeps the visitor's choice in localStorage. Other scripts ask window.mariaCookieConsent.canUse("analytics"),
// or listen for maria:cookieConsentChanged. Any element with data-cookie-preferences opens the dialog.
const storageKey = "maria-cookie-consent"
const version = "1"

const read = () => {
  try {
    const consent = JSON.parse(localStorage.getItem(storageKey) ?? "null")
    return consent?.version === version ? consent : null
  } catch {
    return null
  }
}

const apply = (consent) => {
  const root = document.documentElement
  root.dataset.analyticsConsent = consent?.analytics ? "granted" : "denied"
  root.dataset.marketingConsent = consent?.marketing ? "granted" : "denied"
}

const write = (analytics, marketing) => {
  const consent = { version, timestamp: new Date().toISOString(), analytics, marketing }
  try {
    localStorage.setItem(storageKey, JSON.stringify(consent))
  } catch {}
  apply(consent)
  window.dispatchEvent(new CustomEvent("maria:cookieConsentChanged", { detail: consent }))
}

customElements.define(
  "cookie-consent",
  class extends HTMLElement {
    connectedCallback() {
      const banner = this.querySelector("[data-cookie-banner]")
      const dialog = this.querySelector("[data-cookie-dialog]")
      const toggles = dialog ? Array.from(dialog.querySelectorAll('input[type="checkbox"]')) : []

      const openPreferences = () => {
        if (!dialog) return
        const consent = read()
        toggles.forEach((toggle) => (toggle.checked = Boolean(consent?.[toggle.name])))
        if (banner) banner.hidden = true
        dialog.showModal()
      }

      banner?.addEventListener("click", (event) => {
        const choice = event.target.closest("[data-consent]")?.dataset.consent
        if (!choice) return
        write(choice === "accept", choice === "accept")
        banner.hidden = true
      })

      dialog?.addEventListener("close", () => {
        const choice = dialog.returnValue
        if (choice === "accept" || choice === "reject") write(choice === "accept", choice === "accept")
        if (choice === "save") {
          const value = (name) => toggles.some((toggle) => toggle.name === name && toggle.checked)
          write(value("analytics"), value("marketing"))
        }
        dialog.returnValue = ""
        if (banner) banner.hidden = Boolean(read())
      })

      document.addEventListener("click", (event) => {
        if (event.target.closest("[data-cookie-preferences]")) openPreferences()
      })
      window.addEventListener("maria:openCookieConsent", openPreferences)

      Object.assign(window, {
        mariaCookieConsent: {
          getConsent: read,
          hasConsent: () => Boolean(read()),
          canUse: (category) => Boolean(read()?.[category]),
          openPreferences,
        },
      })

      const stored = read()
      apply(stored)
      if (banner && !stored) banner.hidden = false
    }
  },
)
