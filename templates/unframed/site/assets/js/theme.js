// Light and dark mode. A choice is remembered, and set before the first paint.

;(() => {
  const root = document.documentElement
  root.classList.add("js")

  // "Colors on a first visit" of the site: light, dark or system.
  const defaultColorMode = root.dataset.theme

  const themeKey = "unframed-color-mode"
  const themePreference = window.matchMedia("(prefers-color-scheme: dark)")
  const themeColorMeta = document.querySelector('meta[name="theme-color"]')
  const read = (key) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  let storedTheme = read(themeKey)

  const updateThemeButtons = (theme) => {
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      // The words come from the page: "Words of buttons and menus".
      button.textContent = theme === "dark" ? button.dataset.toLight : button.dataset.toDark
    })
  }

  const setTheme = (theme, persist = false) => {
    root.dataset.theme = theme
    themeColorMeta?.setAttribute("content", getComputedStyle(root).getPropertyValue("--background").trim())
    if (persist) {
      storedTheme = theme
      try {
        localStorage.setItem(themeKey, theme)
      } catch {}
    }
    updateThemeButtons(theme)
  }

  const preferredTheme =
    storedTheme === "light" || storedTheme === "dark"
      ? storedTheme
      : defaultColorMode === "system"
        ? themePreference.matches
          ? "dark"
          : "light"
        : defaultColorMode

  setTheme(preferredTheme)

  themePreference.addEventListener("change", (event) => {
    if (defaultColorMode !== "system") return
    if (storedTheme === "light" || storedTheme === "dark") return
    setTheme(event.matches ? "dark" : "light")
  })

  window.addEventListener("DOMContentLoaded", () => {
    updateThemeButtons(root.dataset.theme)
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        setTheme(root.dataset.theme === "dark" ? "light" : "dark", true)
      })
    })
  })
})()
