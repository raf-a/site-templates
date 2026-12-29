/* The page transitions: Interlude by Codrops, on Astro's client router. MIT. Made with build.mjs in https://github.com/raf-a/site-templates/tree/main/templates/isle-thorne/scripts. Licenses: assets/js/LICENSES.txt. */
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: !0 });
};

// empty:adapter
var internalFetchHeaders = {};

// node_modules/astro/dist/runtime/server/render/server-islands-shared.js
var SERVER_ISLAND_START = "[if astro]>server-island-start<![endif]";

// node_modules/astro/dist/transitions/swap-functions.js
var PERSIST_ATTR = "data-astro-transition-persist", NON_OVERRIDABLE_ASTRO_ATTRS = ["data-astro-transition", "data-astro-transition-fallback"];
var scriptsAlreadyRan = /* @__PURE__ */ new Set();
function detectScriptExecuted(script) {
  let key = script.src ? new URL(script.src, location.href).href : script.textContent;
  return scriptsAlreadyRan.has(key) ? !0 : (scriptsAlreadyRan.add(key), !1);
}
function deselectScripts(doc) {
  for (let s2 of doc.scripts)
    // Check if the script should be rerun regardless of it being the same
    !s2.hasAttribute("data-astro-rerun") && // Check if the script has already been executed
    detectScriptExecuted(s2) && (s2.dataset.astroExec = "");
}
function swapRootAttributes(newDoc) {
  let currentRoot = document.documentElement, nonOverridableAstroAttributes = [...currentRoot.attributes].filter(
    ({ name }) => (currentRoot.removeAttribute(name), NON_OVERRIDABLE_ASTRO_ATTRS.includes(name))
  );
  [...newDoc.documentElement.attributes, ...nonOverridableAstroAttributes].forEach(
    ({ name, value }) => currentRoot.setAttribute(name, value)
  );
}
function swapHeadElements(doc) {
  let relevantNodes = (parent, what = "both") => [
    ...[...parent.childNodes].filter(
      (child) => child.nodeType === 8 && child.textContent === SERVER_ISLAND_START || what === "both" && child.nodeType === 1
    )
  ];
  for (let el of Array.from(document.head.children)) {
    let newEl = persistedHeadElement(el, doc);
    newEl ? newEl.remove() : el.remove();
  }
  relevantNodes(document.head, "commentsOnly").forEach((node) => node.remove()), document.head.append(...relevantNodes(doc.head));
}
function swapBodyElement(newElement, oldElement) {
  let persistPairs = [], docEl = oldElement.ownerDocument.documentElement, liveMedia = new Set(oldElement.querySelectorAll("video, audio")), moveBefore = typeof docEl.moveBefore == "function" ? (parent, node, child) => parent.moveBefore(node, child) : null;
  for (let el of oldElement.querySelectorAll(`[${PERSIST_ATTR}]`)) {
    let id = el.getAttribute(PERSIST_ATTR), newEl = newElement.querySelector(`[${PERSIST_ATTR}="${id}"]`);
    newEl && (persistPairs.push({ old: el, newTarget: newEl }), moveBefore ? moveBefore(docEl, el, null) : docEl.appendChild(el));
  }
  oldElement.replaceWith(newElement);
  for (let { old: el, newTarget } of persistPairs)
    moveBefore ? (moveBefore(newTarget.parentNode, el, newTarget), newTarget.remove()) : newTarget.replaceWith(el), newTarget.localName === "astro-island" && shouldCopyProps(el) && !isSameProps(el, newTarget) && (el.setAttribute("ssr", ""), el.setAttribute("props", newTarget.getAttribute("props")));
  attachShadowRoots(newElement), reifyMediaElements(newElement, liveMedia);
}
function reifyMediaElements(root, liveMedia) {
  for (let media of root.querySelectorAll("video, audio")) {
    if (liveMedia.has(media)) continue;
    let fresh = document.createElement(media.localName);
    for (let attr of media.attributes)
      fresh.setAttribute(attr.name, attr.value);
    fresh.innerHTML = media.innerHTML, media.replaceWith(fresh);
  }
}
function attachShadowRoots(root) {
  root.querySelectorAll("template[shadowrootmode]").forEach((template) => {
    let mode = template.getAttribute("shadowrootmode"), parent = template.parentNode;
    if ((mode === "closed" || mode === "open") && parent instanceof HTMLElement) {
      if (parent.shadowRoot) {
        template.remove();
        return;
      }
      let shadowRoot = parent.attachShadow({ mode });
      shadowRoot.appendChild(template.content), template.remove(), attachShadowRoots(shadowRoot);
    }
  });
}
var saveFocus = () => {
  let activeElement = document.activeElement;
  if (activeElement?.closest(`[${PERSIST_ATTR}]`)) {
    if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
      let start = activeElement.selectionStart, end = activeElement.selectionEnd;
      return () => restoreFocus({ activeElement, start, end });
    }
    return () => restoreFocus({ activeElement });
  } else
    return () => restoreFocus({ activeElement: null });
}, restoreFocus = ({ activeElement, start, end }) => {
  activeElement && (activeElement.focus(), (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) && (typeof start == "number" && (activeElement.selectionStart = start), typeof end == "number" && (activeElement.selectionEnd = end)));
};
var persistedHeadElement = (el, newDoc) => {
  let id = el.getAttribute(PERSIST_ATTR), newEl = id && newDoc.head.querySelector(`[${PERSIST_ATTR}="${id}"]`);
  if (newEl)
    return newEl;
  if (el.matches("link[rel=stylesheet]")) {
    let href = el.getAttribute("href");
    return newDoc.head.querySelector(`link[rel=stylesheet][href="${href}"]`);
  }
  if (el.tagName === "STYLE" && el.textContent) {
    let styles = newDoc.head.querySelectorAll("style");
    for (let s of styles)
      if (s.textContent === el.textContent)
        return s;
  }
  if (el.matches("link[rel=preload][as=font]")) {
    let href = el.getAttribute("href");
    return newDoc.head.querySelector(`link[rel=preload][as=font][href="${href}"]`);
  }
  return null;
}, shouldCopyProps = (el) => {
  let persistProps = el.dataset.astroTransitionPersistProps;
  return persistProps == null || persistProps === "false";
}, isSameProps = (oldEl, newEl) => oldEl.getAttribute("props") === newEl.getAttribute("props");
var swap = (doc) => {
  deselectScripts(doc), swapRootAttributes(doc), swapHeadElements(doc);
  let restoreFocusFunction = saveFocus();
  swapBodyElement(doc.body, document.body), restoreFocusFunction();
};

// node_modules/astro/dist/transitions/events.js
var triggerEvent = (name) => document.dispatchEvent(new Event(name)), onPageLoad = () => triggerEvent("astro:page-load"), BeforeEvent = class extends Event {
  from;
  to;
  direction;
  navigationType;
  sourceElement;
  info;
  newDocument;
  signal;
  constructor(type, eventInitDict, from, to, direction, navigationType, sourceElement, info, newDocument, signal) {
    super(type, eventInitDict), this.from = from, this.to = to, this.direction = direction, this.navigationType = navigationType, this.sourceElement = sourceElement, this.info = info, this.newDocument = newDocument, this.signal = signal, Object.defineProperties(this, {
      from: { enumerable: !0 },
      to: { enumerable: !0, writable: !0 },
      direction: { enumerable: !0, writable: !0 },
      navigationType: { enumerable: !0 },
      sourceElement: { enumerable: !0 },
      info: { enumerable: !0 },
      newDocument: { enumerable: !0, writable: !0 },
      signal: { enumerable: !0 }
    });
  }
}, TransitionBeforePreparationEvent = class extends BeforeEvent {
  formData;
  loader;
  constructor(from, to, direction, navigationType, sourceElement, info, newDocument, signal, formData, loader2) {
    super(
      "astro:before-preparation",
      { cancelable: !0 },
      from,
      to,
      direction,
      navigationType,
      sourceElement,
      info,
      newDocument,
      signal
    ), this.formData = formData, this.loader = loader2.bind(this, this), Object.defineProperties(this, {
      formData: { enumerable: !0 },
      loader: { enumerable: !0, writable: !0 }
    });
  }
}, TransitionBeforeSwapEvent = class extends BeforeEvent {
  direction;
  viewTransition;
  swap;
  constructor(afterPreparation, viewTransition) {
    super(
      "astro:before-swap",
      void 0,
      afterPreparation.from,
      afterPreparation.to,
      afterPreparation.direction,
      afterPreparation.navigationType,
      afterPreparation.sourceElement,
      afterPreparation.info,
      afterPreparation.newDocument,
      afterPreparation.signal
    ), this.direction = afterPreparation.direction, this.viewTransition = viewTransition, this.swap = () => swap(this.newDocument), Object.defineProperties(this, {
      direction: { enumerable: !0 },
      viewTransition: { enumerable: !0 },
      swap: { enumerable: !0, writable: !0 }
    });
  }
};
async function doPreparation(from, to, direction, navigationType, sourceElement, info, signal, formData, defaultLoader) {
  let event = new TransitionBeforePreparationEvent(
    from,
    to,
    direction,
    navigationType,
    sourceElement,
    info,
    window.document,
    signal,
    formData,
    defaultLoader
  );
  return document.dispatchEvent(event) && (await event.loader(), event.defaultPrevented || (triggerEvent("astro:after-preparation"), event.navigationType !== "traverse" && updateScrollPosition({ scrollX, scrollY }))), event;
}
var updateScrollPosition = (positions) => {
  history.state && (history.scrollRestoration = "manual", history.replaceState({ ...history.state, ...positions }, ""));
};
async function doSwap(afterPreparation, viewTransition, afterDispatch) {
  let event = new TransitionBeforeSwapEvent(afterPreparation, viewTransition);
  return document.dispatchEvent(event), afterDispatch && await afterDispatch(), event.swap(), event;
}

// node_modules/astro/dist/transitions/router.js
var inBrowser = !0, supportsViewTransitions = inBrowser && !!document.startViewTransition, transitionEnabledOnThisPage = () => inBrowser && !!document.querySelector('[name="astro-view-transitions-enabled"]'), samePage = (thisLocation, otherLocation) => thisLocation.pathname === otherLocation.pathname && thisLocation.search === otherLocation.search, mostRecentNavigation, mostRecentTransition, originalLocation, announce = () => {
  let div = document.createElement("div");
  div.setAttribute("aria-live", "assertive"), div.setAttribute("aria-atomic", "true"), div.className = "astro-route-announcer", document.body.append(div), setTimeout(
    () => {
      let title = document.title || document.querySelector("h1")?.textContent || location.pathname;
      div.textContent = title;
    },
    // Much thought went into this magic number; the gist is that screen readers
    // need to see that the element changed and might not do so if it happens
    // too quickly.
    60
  );
}, PERSIST_ATTR2 = "data-astro-transition-persist", DIRECTION_ATTR = "data-astro-transition", OLD_NEW_ATTR = "data-astro-transition-fallback";
var parser, currentHistoryIndex = 0;
inBrowser && (history.state ? (currentHistoryIndex = history.state.index, scrollTo({ left: history.state.scrollX, top: history.state.scrollY })) : transitionEnabledOnThisPage() && (history.replaceState({ index: currentHistoryIndex, scrollX, scrollY }, ""), history.scrollRestoration = "manual"));
async function fetchHTML(href, init2) {
  try {
    let headers = new Headers(init2?.headers);
    for (let [key, value] of Object.entries(internalFetchHeaders))
      headers.set(key, value);
    let res = await fetch(href, { ...init2, headers }), mediaType = (res.headers.get("content-type") ?? "").split(";", 1)[0].trim();
    return mediaType !== "text/html" && mediaType !== "application/xhtml+xml" ? null : {
      html: await res.text(),
      redirected: res.redirected ? res.url : void 0,
      mediaType
    };
  } catch {
    return null;
  }
}
function getFallback() {
  let el = document.querySelector('[name="astro-view-transitions-fallback"]');
  return el ? el.getAttribute("content") : "animate";
}
function runScripts() {
  let wait = Promise.resolve(), needsWaitForInlineModuleScript = !1;
  for (let script of document.getElementsByTagName("script"))
    script.dataset.astroExec === void 0 && script.getAttribute("type") === "module" && (needsWaitForInlineModuleScript = script.getAttribute("src") === null);
  needsWaitForInlineModuleScript && document.body.insertAdjacentHTML(
    "beforeend",
    '<script type="module" src="data:application/javascript,"/>'
  );
  for (let script of document.getElementsByTagName("script")) {
    if (script.dataset.astroExec === "") continue;
    let type = script.getAttribute("type");
    if (type && type !== "module" && type !== "text/javascript") continue;
    let newScript = document.createElement("script");
    newScript.innerHTML = script.innerHTML;
    for (let attr of script.attributes) {
      if (attr.name === "src") {
        let p = new Promise((r) => {
          newScript.onload = newScript.onerror = r;
        });
        wait = wait.then(() => p);
      }
      newScript.setAttribute(attr.name, attr.value);
    }
    newScript.dataset.astroExec = "", script.replaceWith(newScript);
  }
  return wait;
}
var moveToLocation = (to, from, options, pageTitleForBrowserHistory, historyState) => {
  let intraPage = samePage(from, to), targetPageTitle = document.title;
  document.title = pageTitleForBrowserHistory;
  let scrolledToTop = !1;
  if (to.href !== location.href && !historyState)
    if (options.history === "replace") {
      let current = history.state;
      history.replaceState(
        {
          ...options.state,
          index: current.index,
          scrollX: current.scrollX,
          scrollY: current.scrollY
        },
        "",
        to.href
      );
    } else
      history.pushState(
        { ...options.state, index: ++currentHistoryIndex, scrollX: 0, scrollY: 0 },
        "",
        to.href
      );
  if (document.title = targetPageTitle, originalLocation = to, intraPage || (scrollTo({ left: 0, top: 0, behavior: "instant" }), scrolledToTop = !0), historyState)
    scrollTo(historyState.scrollX, historyState.scrollY);
  else {
    if (to.hash) {
      history.scrollRestoration = "auto";
      let savedState = history.state;
      location.href = to.href, history.state || (history.replaceState(savedState, ""), intraPage && window.dispatchEvent(new PopStateEvent("popstate")));
    } else
      scrolledToTop || scrollTo({ left: 0, top: 0, behavior: "instant" });
    history.scrollRestoration = "manual";
  }
};
function preloadStyleLinks(newDocument) {
  let links = [];
  for (let el of newDocument.querySelectorAll("head link[rel=stylesheet]"))
    if (!document.querySelector(
      `[${PERSIST_ATTR2}="${el.getAttribute(
        PERSIST_ATTR2
      )}"], link[rel=stylesheet][href="${el.getAttribute("href")}"]`
    )) {
      let c = document.createElement("link");
      c.setAttribute("rel", "preload"), c.setAttribute("as", "style"), c.setAttribute("href", el.getAttribute("href")), links.push(
        new Promise((resolve2) => {
          ["load", "error"].forEach((evName) => c.addEventListener(evName, resolve2)), document.head.append(c);
        })
      );
    }
  return links;
}
async function updateDOM(preparationEvent, options, currentTransition, historyState, fallback) {
  async function animate(phase) {
    function isInfinite(animation) {
      let effect = animation.effect;
      return !effect || !(effect instanceof KeyframeEffect) || !effect.target ? !1 : window.getComputedStyle(effect.target, effect.pseudoElement).animationIterationCount === "infinite";
    }
    let currentAnimations = document.getAnimations();
    document.documentElement.setAttribute(OLD_NEW_ATTR, phase);
    let newAnimations = document.getAnimations().filter(
      (a) => !currentAnimations.includes(a) && !isInfinite(a)
    );
    return Promise.allSettled(newAnimations.map((a) => a.finished));
  }
  let animateFallbackOld = async () => {
    if (fallback === "animate" && !currentTransition.transitionSkipped && !preparationEvent.signal.aborted)
      try {
        await animate("old");
      } catch {
      }
  }, pageTitleForBrowserHistory = document.title, swapEvent = await doSwap(
    preparationEvent,
    currentTransition.viewTransition,
    animateFallbackOld
  );
  moveToLocation(swapEvent.to, swapEvent.from, options, pageTitleForBrowserHistory, historyState), triggerEvent("astro:after-swap"), fallback === "animate" && !currentTransition.transitionSkipped && !swapEvent.signal.aborted ? animate("new").finally(() => currentTransition.viewTransitionFinished()) : currentTransition.viewTransitionFinished?.();
}
function abortAndRecreateMostRecentNavigation() {
  return mostRecentNavigation?.controller.abort(), mostRecentNavigation = {
    controller: new AbortController()
  };
}
async function transition(direction, from, to, options, historyState, hasUAVisualTransition = !1) {
  let currentNavigation = abortAndRecreateMostRecentNavigation();
  if (!transitionEnabledOnThisPage() || location.origin !== to.origin) {
    currentNavigation === mostRecentNavigation && (mostRecentNavigation = void 0), location.href = to.href;
    return;
  }
  let navigationType = historyState ? "traverse" : options.history === "replace" ? "replace" : "push";
  if (navigationType !== "traverse" && updateScrollPosition({ scrollX, scrollY }), samePage(from, to) && !options.formData && (direction !== "back" && to.hash || direction === "back" && from.hash)) {
    moveToLocation(to, from, options, document.title, historyState), currentNavigation === mostRecentNavigation && (mostRecentNavigation = void 0);
    return;
  }
  let prepEvent = await doPreparation(
    from,
    to,
    direction,
    navigationType,
    options.sourceElement,
    options.info,
    currentNavigation.controller.signal,
    options.formData,
    defaultLoader
  );
  if (prepEvent.defaultPrevented || prepEvent.signal.aborted) {
    currentNavigation === mostRecentNavigation && (mostRecentNavigation = void 0), prepEvent.signal.aborted || (location.href = to.href);
    return;
  }
  async function defaultLoader(preparationEvent) {
    let href = preparationEvent.to.href, init2 = { signal: preparationEvent.signal };
    if (preparationEvent.formData) {
      init2.method = "POST";
      let form = preparationEvent.sourceElement instanceof HTMLFormElement ? preparationEvent.sourceElement : preparationEvent.sourceElement instanceof HTMLElement && "form" in preparationEvent.sourceElement ? preparationEvent.sourceElement.form : preparationEvent.sourceElement?.closest("form");
      init2.body = from !== void 0 && Reflect.get(HTMLFormElement.prototype, "attributes", form).getNamedItem("enctype")?.value === "application/x-www-form-urlencoded" ? new URLSearchParams(preparationEvent.formData) : preparationEvent.formData;
    }
    let response = await fetchHTML(href, init2);
    if (response === null) {
      preparationEvent.preventDefault();
      return;
    }
    if (response.redirected) {
      let redirectedTo = new URL(response.redirected);
      if (redirectedTo.origin !== preparationEvent.to.origin) {
        preparationEvent.preventDefault();
        return;
      }
      let fragment = preparationEvent.to.hash;
      preparationEvent.to = redirectedTo, preparationEvent.to.hash = fragment;
    }
    if (parser ??= new DOMParser(), preparationEvent.newDocument = parser.parseFromString(response.html, response.mediaType), preparationEvent.newDocument.querySelectorAll("noscript").forEach((el) => el.remove()), !preparationEvent.newDocument.querySelector('[name="astro-view-transitions-enabled"]') && !preparationEvent.formData) {
      preparationEvent.preventDefault();
      return;
    }
    let links = preloadStyleLinks(preparationEvent.newDocument);
    links.length && !preparationEvent.signal.aborted && await Promise.all(links);
  }
  async function abortAndRecreateMostRecentTransition() {
    if (mostRecentTransition && mostRecentTransition.viewTransition) {
      try {
        mostRecentTransition.viewTransition.skipTransition();
      } catch {
      }
      try {
        await mostRecentTransition.viewTransition.updateCallbackDone;
      } catch {
      }
    }
    return mostRecentTransition = { transitionSkipped: !1 };
  }
  let currentTransition = await abortAndRecreateMostRecentTransition();
  if (prepEvent.signal.aborted) {
    currentNavigation === mostRecentNavigation && (mostRecentNavigation = void 0);
    return;
  }
  if (document.documentElement.setAttribute(DIRECTION_ATTR, prepEvent.direction), supportsViewTransitions && !hasUAVisualTransition)
    currentTransition.viewTransition = document.startViewTransition(
      async () => await updateDOM(prepEvent, options, currentTransition, historyState)
    );
  else {
    let updateDone = (async () => {
      await Promise.resolve(), await updateDOM(
        prepEvent,
        options,
        currentTransition,
        historyState,
        hasUAVisualTransition ? "swap" : getFallback()
      );
    })();
    currentTransition.viewTransition = {
      updateCallbackDone: updateDone,
      // this is about correct
      ready: updateDone,
      // good enough
      // Finished promise could have been done better: finished rejects iff updateDone does.
      // Our simulation always resolves, never rejects.
      finished: new Promise((r) => currentTransition.viewTransitionFinished = r),
      // see end of updateDOM
      skipTransition: () => {
        currentTransition.transitionSkipped = !0, document.documentElement.removeAttribute(OLD_NEW_ATTR);
      },
      types: /* @__PURE__ */ new Set()
      // empty by default
    };
  }
  currentTransition.viewTransition?.updateCallbackDone.finally(async () => {
    await runScripts(), onPageLoad(), announce();
  }), currentTransition.viewTransition?.finished.finally(() => {
    currentTransition.viewTransition = void 0, currentTransition === mostRecentTransition && (mostRecentTransition = void 0), currentNavigation === mostRecentNavigation && (mostRecentNavigation = void 0), document.documentElement.removeAttribute(DIRECTION_ATTR), document.documentElement.removeAttribute(OLD_NEW_ATTR);
  });
  try {
    await currentTransition.viewTransition?.updateCallbackDone;
  } catch (e) {
    let err = e;
    console.log("[astro]", err.name, err.message, err.stack);
  }
}
var navigateOnServerWarned = !1;
async function navigate(href, options) {
  if (inBrowser === !1) {
    if (!navigateOnServerWarned) {
      let warning = new Error(
        "The view transitions client API was called during a server side render. This may be unintentional as the navigate() function is expected to be called in response to user interactions. Please make sure that your usage is correct."
      );
      warning.name = "Warning", console.warn(warning), navigateOnServerWarned = !0;
    }
    return;
  }
  await transition("forward", originalLocation, new URL(href, location.href), options ?? {});
}
function onPopState(ev) {
  if (!transitionEnabledOnThisPage() && ev.state) {
    location.reload();
    return;
  }
  if (ev.state === null)
    return;
  let state = history.state, nextIndex = state.index, direction = nextIndex > currentHistoryIndex ? "forward" : "back";
  currentHistoryIndex = nextIndex, transition(
    direction,
    originalLocation,
    new URL(location.href),
    {},
    state,
    ev.hasUAVisualTransition
  );
}
var onScrollEnd = () => {
  history.state && (scrollX !== history.state.scrollX || scrollY !== history.state.scrollY) && updateScrollPosition({ scrollX, scrollY });
};
if (inBrowser) {
  if (supportsViewTransitions || getFallback() !== "none")
    if (originalLocation = new URL(location.href), addEventListener("popstate", onPopState), addEventListener("load", onPageLoad), "onscrollend" in window) addEventListener("scrollend", onScrollEnd);
    else {
      let intervalId, lastY, lastX, lastIndex, scrollInterval = () => {
        if (lastIndex !== history.state?.index) {
          clearInterval(intervalId), intervalId = void 0;
          return;
        }
        if (lastY === scrollY && lastX === scrollX) {
          clearInterval(intervalId), intervalId = void 0, onScrollEnd();
          return;
        } else
          lastY = scrollY, lastX = scrollX;
      };
      addEventListener(
        "scroll",
        () => {
          intervalId === void 0 && (lastIndex = history.state?.index, lastY = scrollY, lastX = scrollX, intervalId = window.setInterval(scrollInterval, 50));
        },
        { passive: !0 }
      );
    }
  for (let script of document.getElementsByTagName("script"))
    detectScriptExecuted(script), script.dataset.astroExec = "";
}

// node_modules/astro/dist/prefetch/index.js
var debug = void 0, inBrowser2 = !0, prefetchedUrls = /* @__PURE__ */ new Set(), listenedAnchors = /* @__PURE__ */ new WeakSet(), prefetchAll = !0, defaultStrategy = "hover", clientPrerender = !1, inited = !1;
function init(defaultOpts) {
  inBrowser2 && (inited || (inited = !0, debug?.("[astro] Initializing prefetch script"), prefetchAll ??= defaultOpts?.prefetchAll ?? !1, defaultStrategy ??= defaultOpts?.defaultStrategy ?? "hover", initTapStrategy(), initHoverStrategy(), initViewportStrategy(), initLoadStrategy()));
}
function initTapStrategy() {
  for (let event of ["touchstart", "mousedown"])
    document.addEventListener(
      event,
      (e) => {
        let anchor = e.target.closest("a");
        elMatchesStrategy(anchor, "tap") && prefetch(anchor.href, { ignoreSlowConnection: !0 });
      },
      { passive: !0 }
    );
}
function initHoverStrategy() {
  let timeout;
  document.body.addEventListener(
    "focusin",
    (e) => {
      let anchor = e.target.closest("a");
      elMatchesStrategy(anchor, "hover") && handleHoverIn(anchor.href);
    },
    { passive: !0 }
  ), document.body.addEventListener("focusout", handleHoverOut, { passive: !0 }), onPageLoad2(() => {
    for (let anchor of document.getElementsByTagName("a"))
      listenedAnchors.has(anchor) || elMatchesStrategy(anchor, "hover") && (listenedAnchors.add(anchor), anchor.addEventListener(
        "mouseenter",
        (e) => handleHoverIn(e.currentTarget.href),
        { passive: !0 }
      ), anchor.addEventListener("mouseleave", handleHoverOut, { passive: !0 }));
  });
  function handleHoverIn(href) {
    timeout && clearTimeout(timeout), timeout = setTimeout(() => {
      prefetch(href);
    }, 80);
  }
  function handleHoverOut() {
    timeout && (clearTimeout(timeout), timeout = 0);
  }
}
function initViewportStrategy() {
  let observer;
  onPageLoad2(() => {
    for (let anchor of document.getElementsByTagName("a"))
      listenedAnchors.has(anchor) || elMatchesStrategy(anchor, "viewport") && (listenedAnchors.add(anchor), observer ??= createViewportIntersectionObserver(), observer.observe(anchor));
  });
}
function createViewportIntersectionObserver() {
  let timeouts = /* @__PURE__ */ new WeakMap();
  return new IntersectionObserver((entries, observer) => {
    for (let entry of entries) {
      let anchor = entry.target, timeout = timeouts.get(anchor);
      entry.isIntersecting ? (timeout && clearTimeout(timeout), timeouts.set(
        anchor,
        setTimeout(() => {
          observer.unobserve(anchor), timeouts.delete(anchor), prefetch(anchor.href);
        }, 300)
      )) : timeout && (clearTimeout(timeout), timeouts.delete(anchor));
    }
  });
}
function initLoadStrategy() {
  onPageLoad2(() => {
    for (let anchor of document.getElementsByTagName("a"))
      elMatchesStrategy(anchor, "load") && prefetch(anchor.href);
  });
}
function prefetch(url, opts) {
  url = url.replace(/#.*/, "");
  let ignoreSlowConnection = opts?.ignoreSlowConnection ?? !1;
  if (canPrefetchUrl(url, ignoreSlowConnection))
    if (prefetchedUrls.add(url), clientPrerender && HTMLScriptElement.supports?.("speculationrules") && !hasStaticSpeculationRules())
      debug?.(`[astro] Prefetching ${url} with <script type="speculationrules">`), appendSpeculationRules(url, opts?.eagerness ?? "immediate");
    else if (document.createElement("link").relList?.supports?.("prefetch")) {
      debug?.(`[astro] Prefetching ${url} with <link rel="prefetch">`);
      let link = document.createElement("link");
      link.rel = "prefetch", link.setAttribute("href", url), document.head.append(link);
    } else {
      debug?.(`[astro] Prefetching ${url} with fetch`);
      let headers = new Headers();
      for (let [key, value] of Object.entries(internalFetchHeaders))
        headers.set(key, value);
      fetch(url, { priority: "low", headers }).catch(() => {
      });
    }
}
function canPrefetchUrl(url, ignoreSlowConnection) {
  if (!navigator.onLine || !ignoreSlowConnection && isSlowConnection()) return !1;
  try {
    let urlObj = new URL(url, location.href);
    return location.origin === urlObj.origin && (location.pathname !== urlObj.pathname || location.search !== urlObj.search) && !prefetchedUrls.has(url);
  } catch {
  }
  return !1;
}
function elMatchesStrategy(el, strategy) {
  if (el?.tagName !== "A") return !1;
  let attrValue = el.dataset.astroPrefetch;
  return attrValue === "false" ? !1 : strategy === "tap" && (attrValue != null || prefetchAll) && isSlowConnection() ? !0 : attrValue == null && prefetchAll || attrValue === "" ? strategy === defaultStrategy : attrValue === strategy;
}
function isSlowConnection() {
  if ("connection" in navigator) {
    let conn = navigator.connection;
    return conn.saveData || /2g/.test(conn.effectiveType);
  }
  return !1;
}
function onPageLoad2(cb) {
  cb();
  let firstLoad2 = !1;
  document.addEventListener("astro:page-load", () => {
    if (!firstLoad2) {
      firstLoad2 = !0;
      return;
    }
    cb();
  }), new MutationObserver((mutations) => {
    for (let mutation of mutations)
      for (let node of mutation.addedNodes)
        if (node instanceof Element && (node.tagName === "A" || node.querySelector?.("a"))) {
          cb();
          return;
        }
  }).observe(document.body, { childList: !0, subtree: !0 });
}
var _hasStaticRules;
function hasStaticSpeculationRules() {
  return _hasStaticRules === void 0 && (_hasStaticRules = Array.from(document.querySelectorAll('script[type="speculationrules"]')).some(
    (el) => {
      try {
        let rules = JSON.parse(el.textContent ?? "");
        return [...rules.prerender ?? [], ...rules.prefetch ?? []].some((entry) => entry.source === "document");
      } catch {
        return !1;
      }
    }
  )), _hasStaticRules;
}
function appendSpeculationRules(url, eagerness) {
  let script = document.createElement("script");
  script.type = "speculationrules", script.textContent = JSON.stringify({
    prerender: [
      {
        source: "list",
        urls: [url],
        eagerness
      }
    ],
    // Currently, adding `prefetch` is required to fallback if `prerender` fails.
    // Possibly will be automatic in the future, in which case it can be removed.
    // https://github.com/WICG/nav-speculation/issues/162#issuecomment-1977818473
    prefetch: [
      {
        source: "list",
        urls: [url],
        eagerness
      }
    ]
  }), document.head.append(script);
}

// astro:@router
var lastClickedElementLeavingWindow = null;
function getFallback2() {
  let el = document.querySelector('[name="astro-view-transitions-fallback"]');
  return el ? el.getAttribute("content") : "animate";
}
function isReloadEl(el) {
  return el.dataset.astroReload !== void 0;
}
var leavesWindow = (ev) => ev.button && ev.button !== 0 || // left clicks only
ev.metaKey || // new tab (mac)
ev.ctrlKey || // new tab (windows)
ev.altKey || // download
ev.shiftKey;
(supportsViewTransitions || getFallback2() !== "none") && (document.addEventListener("click", (ev) => {
  let link = ev.target;
  if (lastClickedElementLeavingWindow = leavesWindow(ev) ? link : null, ev.composed && (link = ev.composedPath()[0]), link instanceof Element && (link = link.closest("a, area")), !(link instanceof HTMLAnchorElement) && !(link instanceof SVGAElement) && !(link instanceof HTMLAreaElement))
    return;
  let linkTarget = link instanceof HTMLElement ? link.target : link.target.baseVal, href = link instanceof HTMLElement ? link.href : link.href.baseVal, origin = new URL(href, location.href).origin;
  isReloadEl(link) || link.hasAttribute("download") || !link.href || linkTarget && linkTarget !== "_self" || origin !== location.origin || lastClickedElementLeavingWindow || ev.defaultPrevented || (ev.preventDefault(), navigate(href, {
    history: link.dataset.astroHistory === "replace" ? "replace" : "auto",
    sourceElement: link
  }));
}), document.addEventListener("submit", (ev) => {
  let el = ev.target, submitter = ev.submitter, clickedWithKeys = submitter && submitter === lastClickedElementLeavingWindow;
  if (lastClickedElementLeavingWindow = null, el.tagName !== "FORM" || ev.defaultPrevented || isReloadEl(el) || clickedWithKeys)
    return;
  let form = el, formData = new FormData(form, submitter), formAction = typeof form.action == "string" ? form.action : form.getAttribute("action"), formMethod = typeof form.method == "string" ? form.method : form.getAttribute("method"), action = submitter?.getAttribute("formaction") ?? formAction ?? location.pathname, method = submitter?.getAttribute("formmethod") ?? formMethod ?? "get";
  if (method === "dialog" || location.origin !== new URL(action, location.href).origin)
    return;
  let options = { sourceElement: submitter ?? form };
  if (method === "get") {
    let params = new URLSearchParams(formData), url = new URL(action);
    url.search = params.toString(), action = url.toString();
  } else
    options.formData = formData;
  ev.preventDefault(), navigate(action, options);
}), init({ prefetchAll: !0 }));

// scripts/src/motion.js
var curve = (into) => ({
  in: into,
  out: (p) => 1 - into(1 - p),
  inOut: (p) => p < 0.5 ? into(p * 2) / 2 : 1 - into((1 - p) * 2) / 2
}), CURVES = {
  power1: curve((p) => p ** 2),
  power2: curve((p) => p ** 3),
  power3: curve((p) => p ** 4),
  power4: curve((p) => p ** 5),
  // Bent a little at its start, so that it begins at exactly 0.
  expo: curve((p) => 2 ** (10 * (p - 1)) * p + p ** 6 * (1 - p))
}, easeOf = (ease = "power1.out") => {
  if (typeof ease == "function") return ease;
  let steps = /^steps\((\d+)\)$/.exec(ease);
  if (steps) return (p) => Math.min(1, Math.floor((Number(steps[1]) + 1) * p) / Number(steps[1]));
  let [name, way = "out"] = ease.split(".");
  return CURVES[name]?.[way] ?? ((p) => p);
}, running = /* @__PURE__ */ new Set(), listeners = /* @__PURE__ */ new Set(), frame = 0, last = 0, lost = 0, LAG = 500, LAG_AS = 33, clock = () => (performance.now() - lost) / 1e3, tick = () => {
  let now = performance.now();
  now - last > LAG && (lost += now - last - LAG_AS), last = now, frame = requestAnimationFrame(tick);
  let time = clock();
  for (let animation of [...running]) animation.advance(time);
  for (let listener of [...listeners]) listener();
  !running.size && !listeners.size && (cancelAnimationFrame(frame), frame = 0);
}, wake = () => {
  frame || (last = performance.now(), frame = requestAnimationFrame(tick));
}, TRANSFORMS = { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0 }, poses = /* @__PURE__ */ new WeakMap(), poseOf = (el) => {
  let pose = poses.get(el);
  if (!pose) {
    pose = { ...TRANSFORMS };
    let now = getComputedStyle(el).transform;
    if (now && now !== "none") {
      let m = new DOMMatrixReadOnly(now);
      Object.assign(pose, { x: m.e, y: m.f, scaleX: Math.hypot(m.a, m.b), scaleY: Math.hypot(m.c, m.d), rotation: Math.atan2(m.b, m.a) * 180 / Math.PI });
    }
    poses.set(el, pose);
  }
  return pose;
}, move = (el) => {
  let { x, y, xPercent, yPercent, scale, scaleX, scaleY, rotation } = poses.get(el), parts = [];
  (xPercent || yPercent) && parts.push(`translate(${xPercent}%, ${yPercent}%)`), parts.push(`translate(${x}px, ${y}px)`), rotation && parts.push(`rotate(${rotation}deg)`), (scale * scaleX !== 1 || scale * scaleY !== 1) && parts.push(`scale(${scale * scaleX}, ${scale * scaleY})`), el.style.transform = parts.join(" ");
}, isElement = (target) => target instanceof Element, read = (target, key) => {
  if (!isElement(target)) return target[key];
  if (key in TRANSFORMS) return poseOf(target)[key];
  let style = getComputedStyle(target);
  return key.startsWith("--") ? style.getPropertyValue(key) : style[key];
}, write = (target, key, value) => {
  isElement(target) ? key in TRANSFORMS ? (poseOf(target)[key] = value, move(target)) : key.startsWith("--") ? target.style.setProperty(key, value) : target.style[key] = key === "borderRadius" && typeof value == "number" ? `${value}px` : value : target[key] = value;
}, NUMBER = /-?\d*\.?\d+(?:e-?\d+)?/g, between = (from, to) => {
  if (typeof to == "number") {
    let start = parseFloat(from) || 0;
    return (p) => start + (to - start) * p;
  }
  let starts = String(from).match(NUMBER) ?? [], ends = String(to).match(NUMBER) ?? [];
  if (starts.length !== ends.length) return () => to;
  let words = String(to).split(NUMBER);
  return (p) => words.map((word, i) => i < ends.length ? word + (Number(starts[i]) + (ends[i] - starts[i]) * p) : word).join("");
}, SETTINGS = /* @__PURE__ */ new Set(["duration", "delay", "ease", "stagger", "repeat", "yoyo", "onUpdate", "onComplete", "clearProps", "defaults"]), listOf = (targets) => targets == null ? [] : isElement(targets) || !(Symbol.iterator in Object(targets)) ? [targets] : [...targets], Animation = class {
  done = !1;
  waiting = [];
  constructor(vars) {
    this.vars = vars, this.delay = vars.delay ?? 0;
  }
  /** Runs by itself, from now. The steps of a timeline are run by the timeline instead. */
  play() {
    return this.began = frame ? (last - lost) / 1e3 : clock(), running.add(this), wake(), this;
  }
  advance(now) {
    this.elapsed = now - this.began, this.elapsed >= this.delay && this.seek(this.elapsed - this.delay);
  }
  /** Seconds into it, without its delay. */
  time() {
    return Math.min(Math.max((this.elapsed ?? 0) - this.delay, 0), this.length);
  }
  finish() {
    if (!this.done) {
      this.done = !0, running.delete(this), this.vars.onComplete?.();
      for (let settled of this.waiting) settled();
    }
  }
  kill() {
    return running.delete(this), this;
  }
  /** `await animation`: waits for its end. One that is stopped never ends. */
  then(resolve2, reject) {
    return new Promise((settled) => {
      this.done ? settled() : this.waiting.push(settled);
    }).then(() => resolve2?.(), reject);
  }
}, Tween = class extends Animation {
  constructor(targets, vars, from) {
    super(vars);
    let { stagger: stagger2 = 0 } = vars, each = typeof stagger2 == "number" ? stagger2 : stagger2.each, list = listOf(targets);
    this.duration = vars.duration ?? 0.5, this.ease = easeOf(vars.ease), this.items = list.map((target, i) => ({ target, wait: each * (stagger2.from === "end" ? list.length - 1 - i : i) }));
    let once = this.duration + Math.max(0, ...this.items.map((item) => item.wait));
    if (this.length = vars.repeat === -1 ? 1 / 0 : once * ((vars.repeat ?? 0) + 1), this.from = from, from) for (let { target } of this.items) for (let key in from) SETTINGS.has(key) || this.apply(target, key, between(from[key], vars[key] ?? from[key])(0));
  }
  apply(target, key, value) {
    write(target, key, value);
  }
  /** The start and end of everything it changes, read when it first runs. */
  prepare(item) {
    item.changes = Object.keys(this.vars).filter((key) => !SETTINGS.has(key)).map((key) => [key, between(this.from && key in this.from ? this.from[key] : read(item.target, key), this.vars[key])]);
  }
  seek(time) {
    if (this.done) return;
    let ended = time >= this.length;
    for (let item of this.items) {
      if (time < item.wait) continue;
      item.changes || this.prepare(item);
      let local = Math.min(time, this.length) - item.wait;
      if (this.vars.repeat) {
        let turn = Math.min(Math.floor(local / this.duration), this.vars.repeat < 0 ? 1 / 0 : this.vars.repeat);
        local -= turn * this.duration, this.vars.yoyo && turn % 2 && (local = this.duration - local);
      }
      let p = this.duration ? Math.min(local / this.duration, 1) : 1, eased = this.ease(p);
      for (let [key, at] of item.changes) this.apply(item.target, key, at(eased));
    }
    if (this.vars.onUpdate?.(), !!ended) {
      for (let name of this.vars.clearProps?.split(",") ?? [])
        for (let { target } of this.items)
          target.style.removeProperty(name.trim()), name.trim() === "transform" && poses.delete(target);
      this.finish();
    }
  }
  release(targets) {
    this.items = this.items.filter((item) => !targets.has(item.target));
  }
}, Timeline = class extends Animation {
  steps = [];
  length = 0;
  #put(step, at = this.length) {
    return this.steps.push({ step, at }), this.length = Math.max(this.length, at + (step.delay ?? 0) + (step.length ?? 0)), this;
  }
  to(targets, vars, at) {
    return this.#put(new Tween(targets, { ...this.vars.defaults, ...vars }), at);
  }
  fromTo(targets, from, to, at) {
    return this.#put(new Tween(targets, { ...this.vars.defaults, ...to }, from), at);
  }
  set(targets, vars, at) {
    return this.#put(new Tween(targets, { ...vars, duration: 0 }), at);
  }
  add(call, at) {
    return this.#put({ call }, at);
  }
  seek(time) {
    if (!this.done) {
      for (let entry of this.steps) {
        let { step, at } = entry, local = time - at - (step.delay ?? 0);
        local < 0 || entry.over || (step.call ? (entry.over = !0, step.call()) : (step.seek(local), entry.over = step.done));
      }
      time >= this.length && this.finish();
    }
  }
  release(targets) {
    for (let { step } of this.steps) step.release?.(targets);
  }
}, gsap = {
  core: { Animation, Tween, Timeline },
  to: (targets, vars) => new Tween(targets, vars).play(),
  fromTo: (targets, from, to) => new Tween(targets, to, from).play(),
  set: (targets, vars) => new Tween(targets, { ...vars, duration: 0 }).seek(0),
  timeline: (vars = {}) => new Timeline(vars).play(),
  killTweensOf(targets) {
    let all = new Set(listOf(targets));
    for (let animation of running) animation.release(all);
  },
  ticker: {
    add(listener) {
      listeners.add(listener), wake();
    },
    remove: (listener) => listeners.delete(listener)
  }
};

// scripts/src/settings.js
var { dataset } = document.querySelector("[data-interlude]") ?? { dataset: {} }, interlude = {
  defaultTransition: dataset.usual || "loading-curtain",
  minCoverTime: Number(dataset.hold) || 0,
  revealOnLoad: "intro" in dataset ? { transition: dataset.intro || dataset.usual || "loading-curtain", minCoverTime: Number(dataset.introHold) || 0 } : !1,
  reducedMotion: "none",
  mediaTimeout: 1500
}, site = {
  name: dataset.name ?? "",
  tagline: dataset.tagline ?? "",
  since: dataset.since ?? "",
  /** What the transition "particles" spells. */
  word: dataset.word || dataset.name || ""
};

// src/lib/interlude/index.ts
var interlude_exports = {};
__export(interlude_exports, {
  currentPage: () => currentPage,
  defineTransition: () => defineTransition,
  farthestCorner: () => farthestCorner,
  onPage: () => onPage,
  panel: () => panel,
  prefersReducedMotion: () => prefersReducedMotion,
  sign: () => sign
});

// src/lib/interlude/lifecycle.ts
var registrations = [], toTest = (matcher) => typeof matcher == "string" ? (page) => page === matcher : matcher instanceof RegExp ? (page) => matcher.test(page) : matcher, currentPage = () => document.documentElement.dataset.page ?? "";
function onPage(matcher, hooks) {
  registrations.push({ matches: toTest(matcher), hooks });
}
var forCurrentPage = () => {
  let page = currentPage();
  return registrations.filter((registration) => registration.matches(page));
};
function initPage(main) {
  for (let registration of forCurrentPage()) {
    let cleanup = registration.hooks.init?.(main);
    typeof cleanup == "function" && (registration.cleanup = cleanup);
  }
}
function destroyPage() {
  for (let registration of forCurrentPage())
    registration.cleanup?.(), registration.cleanup = void 0, registration.hooks.destroy?.();
}
function animatePage(phase, context) {
  for (let registration of forCurrentPage()) registration.hooks[phase]?.(context);
}

// src/lib/interlude/helpers.ts
var defineTransition = (transition2) => transition2;
function panel(context, { className, style } = {}) {
  let el = document.createElement("div");
  return el.className = className ? `interlude__panel ${className}` : "interlude__panel", style && Object.assign(el.style, style), context.root.append(el), el;
}
function farthestCorner(x, y) {
  let w = window.innerWidth, h = window.innerHeight;
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
}
var prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, sign = (context) => context.direction === "back" ? -1 : 1;

// src/lib/interlude/old-page.ts
var old_page_exports = {};
__export(old_page_exports, {
  copyPage: () => copyPage,
  keepOldPage: () => keepOldPage,
  oldPage: () => oldPage,
  pageBlocks: () => pageBlocks,
  pageColor: () => pageColor
});
var MARK = "data-old-page", HOVER = [
  "transform",
  "translate",
  "scale",
  "rotate",
  "opacity",
  "color",
  "background-color",
  "text-decoration-color"
], PLACE = [
  "position",
  "top",
  "right",
  "bottom",
  "left",
  "z-index",
  "float",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "grid-row-start",
  "grid-row-end",
  "grid-column-start",
  "grid-column-end",
  "align-self",
  "justify-self",
  "vertical-align",
  "border-radius",
  "transform"
], LAYOUT = [
  "display",
  "flex-direction",
  "flex-wrap",
  "justify-content",
  "align-items",
  "align-content",
  "row-gap",
  "column-gap",
  "grid-template-columns",
  "grid-template-rows",
  "min-height",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left"
];
function keepOldPage(context) {
  let kept = panel(context, { style: { background: pageColor(), overflow: "hidden" } });
  kept.setAttribute(MARK, "");
  for (let style of document.head.querySelectorAll('style, link[rel="stylesheet"]'))
    kept.append(style.cloneNode(!0));
  return kept.append(copyPage(context)), kept;
}
var oldPage = (context) => context.root.querySelector(`[${MARK}]`);
function pageBlocks(context) {
  return [...document.body.children].filter((el) => !(el instanceof HTMLElement) || el.contains(context.root) ? !1 : getComputedStyle(el).position !== "fixed");
}
function pageColor() {
  let transparent = (color) => color === "transparent" || color === "rgba(0, 0, 0, 0)";
  for (let el of [document.body, document.documentElement]) {
    let color = getComputedStyle(el).backgroundColor;
    if (!transparent(color)) return color;
  }
  return "#fff";
}
function copyPage(context) {
  let copy = document.createElement("div");
  for (let { name, value } of document.body.attributes)
    (name === "class" || name.startsWith("data-")) && copy.setAttribute(name, value);
  let body = getComputedStyle(document.body);
  for (let property of LAYOUT) copy.style.setProperty(property, body.getPropertyValue(property));
  let scrolled = [];
  for (let el of pageBlocks(context)) {
    let still = copyNode(el, scrolled);
    still && copy.append(still);
  }
  if (scrolled.length) {
    let restore = () => {
      for (let [el, left, top] of scrolled) el.scrollTo(left, top);
    };
    requestAnimationFrame(restore), document.addEventListener("astro:after-swap", restore, { once: !0 });
  }
  return copy.inert = !0, Object.assign(copy.style, {
    position: "absolute",
    // Moved up by the scroll position, so it lines up with the page underneath.
    inset: `${-window.scrollY}px auto auto 0`,
    // As wide as the page is now. With scrollbars that take up room (Windows,
    // or macOS set to always show them), a next page that's longer or shorter
    // brings one in or takes it away at the swap: the screen gets narrower or
    // wider, and a copy as wide as the layer would reflow and shift sideways.
    width: `${document.documentElement.clientWidth}px`
  }), copy;
}
function copyNode(node, scrolled) {
  if (!(node instanceof Element)) return node.cloneNode();
  if (node instanceof HTMLScriptElement || node instanceof HTMLTemplateElement) return null;
  if (node instanceof HTMLVideoElement || node instanceof HTMLCanvasElement) return frameOf(node);
  if (node instanceof HTMLElement && node.matches("iframe, audio, embed, object"))
    return standIn(node, "div");
  let copy = customElements.get(node.localName) ? plain(node) : node.cloneNode();
  if (copy.removeAttribute("id"), copy.removeAttribute("data-entrance"), copy instanceof HTMLImageElement && (copy.loading = "eager", copy.decoding = "sync"), node.matches(":hover") && copy instanceof HTMLElement) {
    let computed = getComputedStyle(node);
    for (let property of HOVER)
      copy.style.setProperty(property, computed.getPropertyValue(property));
  }
  (node.scrollLeft || node.scrollTop) && scrolled.push([copy, node.scrollLeft, node.scrollTop]);
  for (let child of node.childNodes) {
    let childCopy = copyNode(child, scrolled);
    childCopy && copy.append(childCopy);
  }
  return copy;
}
function plain(el) {
  let div = document.createElement("div");
  for (let { name, value } of el.attributes) div.setAttribute(name, value);
  return div.style.display = getComputedStyle(el).display, div;
}
function standIn(el, tag) {
  let stand = document.createElement(tag);
  stand.className = el.className;
  let computed = getComputedStyle(el);
  for (let property of PLACE)
    stand.style.setProperty(property, computed.getPropertyValue(property));
  return Object.assign(stand.style, {
    // An inline div would ignore its size.
    display: computed.display === "inline" ? "inline-block" : computed.display,
    width: `${el.offsetWidth}px`,
    height: `${el.offsetHeight}px`,
    flex: "none",
    boxSizing: "border-box"
  }), stand;
}
function frameOf(el) {
  let frame2 = standIn(el, "canvas"), scale = Math.min(window.devicePixelRatio, 2);
  frame2.width = Math.round(el.offsetWidth * scale), frame2.height = Math.round(el.offsetHeight * scale);
  let [w, h] = el instanceof HTMLVideoElement ? [el.videoWidth, el.videoHeight] : [el.width, el.height];
  if (!w || !h || !frame2.width || !frame2.height) return frame2;
  let fit = getComputedStyle(el).objectFit, fill = Math.max(frame2.width / w, frame2.height / h), whole = Math.min(frame2.width / w, frame2.height / h), [dw, dh] = fit === "cover" ? [w * fill, h * fill] : fit === "contain" ? [w * whole, h * whole] : [frame2.width, frame2.height];
  try {
    frame2.getContext("2d")?.drawImage(el, (frame2.width - dw) / 2, (frame2.height - dh) / 2, dw, dh);
  } catch {
  }
  return frame2;
}

// src/transitions/carousel.ts
var ZOOM = 1.5, GAP = 0.04, LEAVE = { duration: 0.9, ease: "expo.inOut" }, SLIDE = { base: 0.3, perPage: 0.07, max: 1.6, ease: "power1.inOut" }, ENTER = { duration: 0.9, ease: "expo.inOut" }, OVERLAP = 0.6, LINKS = "header a", scene;
function labelOf(link) {
  let copy = link.cloneNode(!0);
  return copy.querySelectorAll("[aria-hidden]").forEach((el) => el.remove()), (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}
function pagesFromLinks() {
  let found = /* @__PURE__ */ new Map();
  for (let link of document.querySelectorAll(LINKS)) {
    let url = new URL(link.href, location.href);
    url.origin !== location.origin || url.hash || found.has(url.pathname) || found.set(url.pathname, labelOf(link));
  }
  return [...found].map(([path, label]) => ({ path, label }));
}
function place(card, index, { width, height, spacing }) {
  Object.assign(card.style, {
    position: "absolute",
    inset: "auto",
    left: `${index * spacing}px`,
    top: "0",
    width: `${width}px`,
    height: `${height}px`
  });
}
function nameCard(label) {
  let card = document.createElement("div"), { color, fontFamily } = getComputedStyle(document.body);
  return card.textContent = label, Object.assign(card.style, {
    display: "grid",
    placeItems: "center",
    background: pageColor(),
    color,
    fontFamily,
    fontSize: "11vw",
    fontWeight: "600",
    letterSpacing: "-0.045em",
    lineHeight: "1",
    textAlign: "center",
    overflow: "hidden"
  }), card;
}
var carousel_default = defineTransition({
  name: "carousel",
  solidCover: !1,
  // the strip does the covering
  // The next page arrives whole, in its card: its content doesn't come in on its own.
  entrance: !1,
  // On the click: the old page's copy joins the strip, and the camera zooms out from it.
  leave(context) {
    let { clientWidth: width, clientHeight: height } = context.root, spacing = width * (1 + GAP), pages = pagesFromLinks();
    for (let path of [context.from.pathname, context.to.pathname])
      pages.some((page) => page.path === path) || pages.push({ path, label: path });
    let space = panel(context, { style: { overflow: "hidden" } }), strip = document.createElement("div");
    Object.assign(strip.style, {
      position: "absolute",
      left: "0",
      top: "0",
      width: `${pages.length * spacing}px`,
      height: `${height}px`,
      transformOrigin: "0 0"
    }), space.append(strip);
    let here = pages.findIndex((page) => page.path === context.from.pathname), current = {
      strip,
      pages,
      camera: { scale: 1, x: here * spacing + width / 2, middle: width / 2 },
      width,
      height,
      spacing,
      show() {
        let { scale, x, middle } = this.camera;
        strip.style.transform = `translate(${middle - scale * x}px, ${height / 2 * (1 - scale)}px) scale(${scale})`;
      }
    };
    return pages.forEach((page, i) => {
      let card = i === here ? keepOldPage(context) : nameCard(page.label);
      place(card, i, current), strip.append(card);
    }), scene = current, current.show(), gsap.to(current.camera, {
      scale: 1 / ZOOM,
      ...LEAVE,
      onUpdate: () => current.show()
    });
  },
  // The next page is ready: the camera slides to its card and zooms in on it.
  enter(context) {
    let old = oldPage(context), current = scene;
    if (!old || !current) {
      let fade = panel(context);
      return gsap.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.out" });
    }
    scene = void 0;
    let { strip, pages, camera, spacing } = current, target = pages.findIndex((page) => page.path === context.to.pathname), { clientWidth: width } = context.root, card = document.createElement("div");
    card.style.overflow = "hidden", card.style.background = pageColor(), card.append(copyPage(context)), place(card, target, { ...current, width }), strip.append(card);
    let distance = Math.abs(
      target - pages.findIndex((page) => page.path === context.from.pathname)
    ), slide = Math.min(SLIDE.max, SLIDE.base + SLIDE.perPage * distance);
    return gsap.timeline().fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0).to(
      camera,
      {
        x: target * spacing + width / 2,
        middle: width / 2,
        // if a scrollbar came or went: moved over the slide, not at once
        duration: slide,
        ease: SLIDE.ease,
        onUpdate: () => current.show()
      },
      0
    ).to(
      camera,
      { scale: 1, ...ENTER, onUpdate: () => current.show() },
      Math.max(0, slide - OVERLAP)
    ).add(() => {
      Object.assign(camera, { scale: 1, x: target * spacing + width / 2, middle: width / 2 }), current.show();
    });
  }
});

// src/transitions/circle.ts
var LEAVE2 = { duration: 0.7, ease: "power3.inOut" }, ENTER2 = { duration: 0.7, ease: "power3.out" }, circle_default = defineTransition({
  name: "circle",
  entrance: !1,
  // the page is simply there once uncovered: its content doesn't come in on its own
  leave(context) {
    let { x, y } = context.origin;
    return gsap.fromTo(
      panel(context),
      { clipPath: `circle(0px at ${x}px ${y}px)` },
      { clipPath: `circle(${farthestCorner(x, y)}px at ${x}px ${y}px)`, ...LEAVE2 }
    );
  },
  enter(context) {
    let { x, y } = context.origin, el = panel(context), mask = `radial-gradient(circle at ${x}px ${y}px, transparent var(--hole), #000 calc(var(--hole) + 1px))`;
    return el.style.setProperty("mask-image", mask), el.style.setProperty("-webkit-mask-image", mask), gsap.fromTo(
      el,
      { "--hole": "0px" },
      { "--hole": `${farthestCorner(x, y)}px`, ...ENTER2 }
    );
  }
});

// src/transitions/columns.ts
var LEAVE3 = { duration: 0.7, ease: "power2.inOut" }, ENTER3 = { duration: 0.7, ease: "power2.out" }, STAGGER = 0.06, BARS = 5, BARS_SMALL = 3;
function bars(context) {
  let count = window.innerWidth < 768 ? BARS_SMALL : BARS;
  return Array.from(
    { length: count },
    (_, i) => panel(context, {
      style: {
        left: `${i / count * 100}%`,
        // A hair wider than their share, so no seams show between them.
        width: `calc(${100 / count}% + 1px)`
      }
    })
  );
}
var stagger = (context) => ({
  each: STAGGER,
  from: sign(context) > 0 ? "start" : "end"
}), columns_default = defineTransition({
  name: "columns",
  entrance: 0.2,
  // the page's content starts coming in 0.2 s into enter()
  // The bars rise from below the screen until they meet the top.
  leave(context) {
    return gsap.fromTo(
      bars(context),
      { yPercent: 100 },
      { yPercent: 0, ...LEAVE3, stagger: stagger(context) }
    );
  },
  // New bars, covering at first, carry on up and off the top.
  enter(context) {
    return gsap.fromTo(
      bars(context),
      { yPercent: 0 },
      { yPercent: -100, ...ENTER3, stagger: stagger(context) }
    );
  }
});

// src/transitions/corner.ts
var GROW = { duration: 0.9, ease: "expo.inOut" }, SHIFT = 0.1, STAGGER2 = 0.12, DARK = "#0c0c0c", RED = getComputedStyle(document.documentElement).getPropertyValue("--red").trim() || "#ff4d1c", CORNER = "inset(0% 100% 100% 0%)", FULL = "inset(0% 0% 0% 0%)";
function open(context) {
  let red = panel(context, { style: { background: RED, clipPath: CORNER } }), black = panel(context, { style: { background: DARK, clipPath: CORNER } }), view = panel(context, {
    style: { background: pageColor(), overflow: "hidden", clipPath: CORNER }
  }), next = copyPage(context);
  view.append(next);
  let { clientWidth: width, clientHeight: height } = context.root;
  return gsap.timeline().fromTo(red, { clipPath: CORNER }, { clipPath: FULL, ...GROW }, 0).fromTo(black, { clipPath: CORNER }, { clipPath: FULL, ...GROW }, STAGGER2).fromTo(view, { clipPath: CORNER }, { clipPath: FULL, ...GROW }, STAGGER2 * 2).fromTo(next, { x: -width * SHIFT, y: -height * SHIFT }, { x: 0, y: 0, ...GROW }, STAGGER2 * 2);
}
function close(context, old) {
  let red = panel(context, { style: { background: RED, clipPath: FULL } }), black = panel(context, { style: { background: DARK, clipPath: FULL } });
  context.root.insertBefore(red, old), context.root.insertBefore(black, old);
  let page = old.lastElementChild, { clientWidth: width, clientHeight: height } = context.root;
  return gsap.timeline().fromTo(old, { clipPath: FULL }, { clipPath: CORNER, ...GROW }, 0).fromTo(page, { x: 0, y: 0 }, { x: -width * SHIFT, y: -height * SHIFT, ...GROW }, 0).fromTo(black, { clipPath: FULL }, { clipPath: CORNER, ...GROW }, STAGGER2).fromTo(red, { clipPath: FULL }, { clipPath: CORNER, ...GROW }, STAGGER2 * 2);
}
var corner_default = defineTransition({
  name: "corner",
  solidCover: !1,
  // the old page's copy does the covering
  // The next page arrives whole, in its window: its content doesn't come in on its own.
  entrance: !1,
  // Nothing moves yet: the copy stands in for the page, exactly as it was,
  // while the next one loads. Returning nothing, it's covered right away.
  leave(context) {
    keepOldPage(context);
  },
  enter(context) {
    let old = oldPage(context);
    if (!old) {
      let fade = panel(context);
      return gsap.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.out" });
    }
    return old.style.clipPath = FULL, context.direction === "back" ? close(context, old) : open(context);
  }
});

// src/transitions/cube.ts
var LEAVE4 = { duration: 0.5, ease: "expo.in" }, TURN = { duration: 0.5, ease: "power3.inOut" }, ENTER4 = { duration: 0.9, ease: "expo" }, OVERLAP2 = 0, LIFT = 0.38, PERSPECTIVE = 1.8, DIM = 0.55, scene2;
function film(face) {
  let el = document.createElement("div");
  return Object.assign(el.style, {
    position: "absolute",
    inset: "0",
    background: "var(--interlude-color, #111)",
    opacity: "0",
    pointerEvents: "none"
  }), face.append(el), el;
}
var cube_default = defineTransition({
  name: "cube",
  solidCover: !1,
  // the old page's copy does the covering
  // The next page arrives whole, on its face: its content doesn't come in on its own.
  entrance: !1,
  // On the click: the old page's copy becomes the box's front face, and the box pulls back.
  leave(context) {
    let old = keepOldPage(context), { clientHeight: height } = context.root, s = sign(context), half2 = height / 2, back = height * PERSPECTIVE * (1 / LIFT - 1), space = panel(context, { style: { overflow: "hidden" } }), stage = document.createElement("div");
    Object.assign(stage.style, {
      position: "absolute",
      inset: "0",
      perspective: `${height * PERSPECTIVE}px`
    });
    let box = document.createElement("div");
    Object.assign(box.style, { position: "absolute", inset: "0", transformStyle: "preserve-3d" }), stage.append(box), space.append(stage), Object.assign(old.style, {
      inset: "0",
      transform: `translateZ(${half2}px)`,
      backfaceVisibility: "hidden"
    }), box.append(old);
    let oldFilm = film(old), next = document.createElement("div");
    Object.assign(next.style, {
      position: "absolute",
      inset: "0",
      overflow: "hidden",
      background: pageColor(),
      transform: `rotateX(${90 * s}deg) translateZ(${half2}px)`,
      backfaceVisibility: "hidden"
    }), box.append(next);
    let nextFilm = film(next), pose = { lift: 0, turn: 0 }, draw2 = () => {
      box.style.transform = `translateZ(${-half2 - back * pose.lift}px) rotateX(${-90 * s * pose.turn}deg)`, oldFilm.style.opacity = String(DIM * pose.turn), nextFilm.style.opacity = String(DIM * (1 - pose.turn));
    };
    return draw2(), scene2 = { next, pose, draw: draw2 }, gsap.to(pose, { lift: 1, ...LEAVE4, onUpdate: draw2 });
  },
  // The next page is ready: it goes on the top face, the box turns, and comes forward.
  enter(context) {
    let old = oldPage(context), current = scene2;
    if (!old || !current) {
      let fade = panel(context);
      return gsap.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.out" });
    }
    scene2 = void 0;
    let { next, pose, draw: draw2 } = current;
    return next.style.background = pageColor(), next.prepend(copyPage(context)), gsap.timeline().to(pose, { turn: 1, ...TURN, onUpdate: draw2 }, 0).to(pose, { lift: 0, ...ENTER4, onUpdate: draw2 }, TURN.duration - OVERLAP2).add(() => {
      Object.assign(pose, { lift: 0, turn: 1 }), draw2();
    });
  }
});

// src/transitions/curtain.ts
var LEAVE5 = { duration: 1, ease: "power2.inOut" }, ENTER5 = { duration: 1, ease: "power2.out" }, DRIFT = 100, curtain_default = defineTransition({
  name: "curtain",
  entrance: 0.2,
  // the page's content starts coming in 0.2 s into enter()
  leave(context) {
    let up = sign(context) > 0, el = panel(context, { style: { transformOrigin: up ? "50% 100%" : "50% 0%" } });
    return gsap.timeline({ defaults: LEAVE5 }).fromTo(el, { scaleY: 0 }, { scaleY: 1 }).to(context.content, { y: up ? -DRIFT : DRIFT, opacity: 0 }, 0);
  },
  enter(context) {
    let up = sign(context) > 0, el = panel(context, { style: { transformOrigin: up ? "50% 0%" : "50% 100%" } });
    return gsap.timeline({ defaults: ENTER5 }).fromTo(el, { scaleY: 1 }, { scaleY: 0 }).fromTo(
      context.content,
      { y: up ? DRIFT : -DRIFT, opacity: 0 },
      { y: 0, opacity: 1, clearProps: "transform,opacity" },
      0
    );
  }
});

// src/transitions/frame.ts
var GROW2 = { duration: 1.2, ease: "expo.out" }, SHRINK = { duration: GROW2.duration * 0.7, ease: "power3.inOut" }, STAGGER3 = 0.15, START_WIDTH = 0.3, RED2 = getComputedStyle(document.documentElement).getPropertyValue("--red").trim() || "#ff4d1c", SIDE = (1 - START_WIDTH) / 2 * 100, SMALL = `inset(50% ${SIDE}% 50% ${SIDE}%)`, FULL2 = "inset(0% 0% 0% 0%)";
function open2(context) {
  let red = panel(context, { style: { background: RED2, clipPath: SMALL } }), view = panel(context, {
    style: { background: pageColor(), overflow: "hidden", clipPath: SMALL }
  });
  return view.append(copyPage(context)), gsap.timeline().fromTo(red, { clipPath: SMALL }, { clipPath: FULL2, ...GROW2 }, 0).fromTo(view, { clipPath: SMALL }, { clipPath: FULL2, ...GROW2 }, STAGGER3);
}
function close2(context, old) {
  let red = panel(context, { style: { background: RED2, clipPath: FULL2 } });
  return context.root.insertBefore(red, old), gsap.timeline().fromTo(old, { clipPath: FULL2 }, { clipPath: SMALL, ...SHRINK }, 0).fromTo(red, { clipPath: FULL2 }, { clipPath: SMALL, ...SHRINK }, STAGGER3);
}
var frame_default = defineTransition({
  name: "frame",
  solidCover: !1,
  // the old page's copy does the covering
  // The next page arrives whole, in its window: its content doesn't come in on its own.
  entrance: !1,
  // Nothing moves yet: the copy stands in for the page, exactly as it was,
  // while the next one loads. Returning nothing, it's covered right away.
  leave(context) {
    keepOldPage(context);
  },
  enter(context) {
    let old = oldPage(context);
    if (!old) {
      let fade = panel(context);
      return gsap.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.out" });
    }
    return old.style.clipPath = FULL2, context.direction === "back" ? close2(context, old) : open2(context);
  }
});

// src/transitions/loading-curtain.ts
var LEAVE6 = { duration: 0.6, ease: "power1.inOut" }, ENTER6 = { duration: 0.8, ease: "power4.out" }, DRIFT2 = 100, FULL3 = "inset(0% 0% 0% 0%)", FROM_BELOW = "inset(100% 0% 0% 0%)", FROM_ABOVE = "inset(0% 0% 100% 0%)", MARK2 = "data-loading-screen";
function loadingScreen(context) {
  let el = panel(context);
  el.setAttribute(MARK2, "");
  let line = document.createElement("p");
  line.className = "grid-site absolute inset-x-0 top-1/2 -translate-y-1/2 px-3 text-title leading-none whitespace-nowrap text-white";
  let parts = [
    [site.name, ""],
    [site.tagline, "max-lg:hidden lg:col-start-4 min-[84rem]:col-start-3"],
    [`Since ${site.since}`, "col-start-2 justify-self-end lg:col-span-3 lg:col-start-10"]
  ];
  for (let [text2, className] of parts) {
    let span = document.createElement("span");
    span.className = className, span.textContent = text2, line.append(span);
  }
  return el.append(line), el;
}
var loading_curtain_default = defineTransition({
  name: "loading-curtain",
  solidCover: !1,
  // the loading screen covers the page, and stays for enter()
  // The first page, with `revealOnLoad`: the same screen, drawn covered before
  // the wait, so the name and tagline are on screen while the page loads.
  cover(context) {
    let el = loadingScreen(context);
    gsap.set(el, { clipPath: FULL3 });
  },
  entrance: 0.2,
  // the page's content starts coming in 0.2 s into enter()
  leave(context) {
    let up = sign(context) > 0, el = loadingScreen(context);
    return gsap.timeline({ defaults: LEAVE6 }).fromTo(el, { clipPath: up ? FROM_BELOW : FROM_ABOVE }, { clipPath: FULL3 }).to(pageBlocks(context), { y: up ? -DRIFT2 : DRIFT2 }, 0);
  },
  enter(context) {
    let up = sign(context) > 0, el = context.root.querySelector(`[${MARK2}]`) ?? loadingScreen(context);
    return gsap.timeline({ defaults: ENTER6 }).fromTo(el, { clipPath: FULL3 }, { clipPath: up ? FROM_ABOVE : FROM_BELOW }).fromTo(
      pageBlocks(context),
      { y: up ? DRIFT2 : -DRIFT2 },
      { y: 0, clearProps: "transform" },
      0
    );
  }
});

// src/transitions/peel.ts
var FLAP_SHADE = 10, DIM2 = 0.05, UNDER = 0.5, TURN2 = { duration: 1.2, ease: "power2.inOut" }, FADE = { duration: 0.4, ease: "power1.out" };
function cut(polygon, a, b, c) {
  let side = ([u, v]) => a * u + b * v + c, kept = [];
  return polygon.forEach((point, i) => {
    let next = polygon[(i + 1) % polygon.length], [here, there] = [side(point), side(next)];
    if (here >= 0 && kept.push(point), here >= 0 != there >= 0) {
      let t = here / (here - there);
      kept.push([point[0] + (next[0] - point[0]) * t, point[1] + (next[1] - point[1]) * t]);
    }
  }), kept;
}
function shapes(s, width, height) {
  let page = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height]
  ], flat = cut(page, 1, 1, -s), turned = cut(page, -1, -1, s), flap = cut(flat, -1, 0, s);
  return flap = cut(flap, 0, -1, s), flap = cut(flap, 1, 0, height - s), flap = cut(flap, 0, 1, width - s), { flat, flap, turned };
}
function clipPath(polygon, width, height) {
  return polygon.length < 3 ? "polygon(0px 0px, 0px 0px, 0px 0px)" : `polygon(${polygon.map(([u, v]) => `${width - u}px ${height - v}px`).join(", ")})`;
}
var peel_default = defineTransition({
  name: "peel",
  solidCover: !1,
  // the old page's copy does the covering
  entrance: !1,
  // like a printed page, the next one is simply there
  // Nothing moves yet: the copy stands in for the page, exactly as it was,
  // while the next one loads. Returning nothing, it's covered right away.
  leave(context) {
    keepOldPage(context);
  },
  enter(context) {
    let old = oldPage(context);
    if (!old) return gsap.fromTo(panel(context), { opacity: 1 }, { opacity: 0, ...FADE });
    let back = context.direction === "back", color = back ? pageColor() : old.style.backgroundColor, flap = panel(context, {
      style: { background: `color-mix(in srgb, ${color}, #000 ${FLAP_SHADE}%)` }
    }), flatFilm = panel(context, { style: { opacity: "0" } }), flapFilm = panel(context, { style: { opacity: "0" } }), underFilm = panel(context, { style: { opacity: "0" } });
    context.root.insertBefore(underFilm, flap);
    let { clientWidth: width, clientHeight: height } = context.root, fold = { s: back ? width + height : 0 }, draw2 = () => {
      let { flat, flap: folded, turned } = shapes(fold.s, width, height);
      old.style.clipPath = clipPath(back ? turned : flat, width, height), flap.style.clipPath = clipPath(folded, width, height), flatFilm.style.clipPath = clipPath(flat, width, height), flapFilm.style.clipPath = clipPath(folded, width, height), underFilm.style.clipPath = clipPath(turned, width, height);
      let travelled = fold.s / (width + height), dark = String(DIM2 * Math.sqrt(travelled));
      flatFilm.style.opacity = dark, flapFilm.style.opacity = dark, underFilm.style.opacity = String(UNDER * (1 - travelled));
    };
    return draw2(), gsap.to(fold, { s: back ? 0 : width + height, ...TURN2, onUpdate: draw2 });
  }
});

// src/transitions/slices.ts
var COLUMNS = 5, COLUMNS_SMALL = 3, PUSH = { duration: 0.9, ease: "power3.inOut" }, STAGGER4 = 0.08, GAP2 = 0, FADE2 = { duration: 0.4, ease: "power1.out" }, columns = [];
function slice(copy, left, width) {
  let frame2 = document.createElement("div");
  Object.assign(frame2.style, {
    position: "absolute",
    inset: "0",
    overflow: "hidden",
    willChange: "transform"
    // ready to move before it does: no repaint on the first frame
  });
  let page = document.createElement("div");
  return Object.assign(page.style, {
    position: "absolute",
    top: "0",
    left: `${-left}px`,
    width: `${width}px`,
    height: "100%",
    background: pageColor()
    // the copy's own blocks don't cover everything: the body's colour isn't in it
  }), page.append(copy), frame2.append(page), frame2;
}
var slices_default = defineTransition({
  name: "slices",
  solidCover: !1,
  // the copies do the covering
  entrance: !1,
  // the new page arrives as it is, in its slices
  // Nothing moves yet: the old page, cut into columns, stands in for itself
  // while the next one loads. Returning nothing, it's covered right away.
  leave(context) {
    let kept = keepOldPage(context), firstCopy = kept.lastElementChild, { clientWidth: width } = context.root, count = width < 768 ? COLUMNS_SMALL : COLUMNS, columnWidth = width / count;
    columns = Array.from({ length: count }, (_, i) => {
      let left = i * columnWidth, box = document.createElement("div");
      Object.assign(box.style, {
        position: "absolute",
        top: "0",
        bottom: "0",
        left: `${left}px`,
        width: `${columnWidth + 1}px`,
        // a hair wider, so no seams show
        overflow: "hidden",
        // Shows in the gap, if there's one. Without, the page's colour: where
        // the two slices meet at fractions of a pixel, no dark hairline blinks.
        background: GAP2 > 0 ? "var(--interlude-color)" : pageColor()
      });
      let old = slice(i === 0 ? firstCopy : copyPage(context), left, width);
      return box.append(old), kept.append(box), { box, old };
    });
  },
  enter(context) {
    if (!oldPage(context) || !columns.length)
      return gsap.fromTo(panel(context), { opacity: 1 }, { opacity: 0, ...FADE2 });
    let { clientWidth: width, clientHeight: height } = context.root, s = sign(context), order = s > 0 ? columns : [...columns].reverse(), timeline = gsap.timeline();
    return order.forEach((column, i) => {
      let left = parseFloat(column.box.style.left);
      column.next = slice(copyPage(context), left, width), column.box.append(column.next), timeline.to(column.old, { y: -(height + GAP2) * s, ...PUSH }, i * STAGGER4).fromTo(column.next, { y: (height + GAP2) * s }, { y: 0, ...PUSH }, i * STAGGER4);
    }), timeline;
  }
});

// src/transitions/slide-over.ts
var SLIDE2 = { duration: 1.1, ease: "expo.inOut" }, BACK = { scale: 0.9, dim: 0.6 };
function slideOver(context, stage, old) {
  let height = window.innerHeight;
  return gsap.timeline({ defaults: SLIDE2 }).fromTo(pageBlocks(context), { y: height }, { y: 0, clearProps: "transform" }, 0).fromTo(
    stage,
    { clipPath: "inset(0px 0px 0px 0px)" },
    { clipPath: `inset(0px 0px ${height}px 0px)` },
    0
  ).to(old, { scale: BACK.scale }, 0).to(old.lastElementChild, { opacity: BACK.dim }, 0);
}
function slideAway(context, stage, old) {
  context.root.append(old);
  let next = panel(context, { style: { background: pageColor(), overflow: "hidden" } });
  next.append(copyPage(context));
  let dim = panel(context);
  return next.append(dim), stage.append(next), gsap.timeline({ defaults: SLIDE2 }).fromTo(old, { y: 0 }, { y: window.innerHeight }, 0).fromTo(next, { scale: BACK.scale }, { scale: 1 }, 0).fromTo(dim, { opacity: BACK.dim }, { opacity: 0 }, 0);
}
var slide_over_default = defineTransition({
  name: "slide-over",
  solidCover: !1,
  // the old page's copy does the covering
  // The new page arrives whole, like a sheet: its content doesn't come in on its own.
  entrance: !1,
  // Nothing moves yet: the copy stands in for the page, exactly as it was,
  // while the next one loads. Returning nothing, it's covered right away.
  leave(context) {
    let stage = panel(context), old = keepOldPage(context);
    stage.append(old);
    let dim = panel(context, { style: { opacity: "0" } });
    old.append(dim);
  },
  enter(context) {
    let old = oldPage(context);
    if (!old) return gsap.fromTo(panel(context), { opacity: 1 }, { opacity: 0, ...SLIDE2 });
    let stage = old.parentElement;
    return context.direction === "back" ? slideAway(context, stage, old) : slideOver(context, stage, old);
  }
});

// src/transitions/stack.ts
var SCALE = 0.9, RADIUS = 0, DIM3 = 0.5, SHRINK2 = { duration: 1.4, ease: "expo.inOut" }, SHEET = { duration: 1.4, ease: "expo.inOut" }, SHEET_START = 0, ENTER7 = { duration: 0.6, ease: "expo.out" }, stack_default = defineTransition({
  name: "stack",
  solidCover: !1,
  // the sheet does the covering
  entrance: 0.2,
  // the page's content starts coming in 0.2 s into enter()
  leave(context) {
    panel(context);
    let card = keepOldPage(context), dim = panel(context, { style: { opacity: "0" } });
    card.append(dim);
    let sheet = panel(context, { style: { background: pageColor() } });
    return gsap.timeline().to(card, { scale: SCALE, borderRadius: RADIUS, ...SHRINK2 }, 0).to(dim, { opacity: DIM3, ...SHRINK2 }, 0).fromTo(
      sheet,
      { yPercent: 100, borderRadius: RADIUS },
      { yPercent: 0, borderRadius: 0, ...SHEET },
      SHEET_START
    );
  },
  enter(context) {
    let sheet = context.root.lastElementChild ?? panel(context);
    return [...context.root.children].forEach((el) => el !== sheet && el.remove()), gsap.to(sheet, { opacity: 0, ...ENTER7 });
  }
});

// src/transitions/tear.ts
var LEAVE7 = { duration: 0.7, ease: "power1.in" }, ENTER8 = { duration: 1.2, ease: "power3.inOut" }, TILT = 4, WANDER = 0.09, RIM = [3, 7], FIBRES = 0.12, PAPER = "#f6f3ec", ROWS = 80, FADE3 = { duration: 0.4, ease: "power1.out" }, tear;
function tearLine(x, width, height) {
  let waves = [1, 2.3, 5.1].map((frequency, i) => ({
    frequency,
    phase: Math.random() * Math.PI * 2,
    size: width * WANDER / (i + 1) / 1.6
  })), xs = [], rims = [];
  for (let i = 0; i <= ROWS; i++) {
    let t = i / ROWS, wave = waves.reduce(
      (sum, w) => sum + Math.sin(t * w.frequency * Math.PI + w.phase) * w.size,
      0
    );
    xs.push(x + wave + (Math.random() - 0.5) * 6);
    let fibre = Math.random() < FIBRES ? 6 + Math.random() * 6 : 0;
    rims.push(RIM[0] + Math.random() * (RIM[1] - RIM[0]) + fibre);
  }
  return { xs, rims, width, height };
}
var px = (x, y) => `${x.toFixed(1)}px ${y.toFixed(1)}px`, rowY = (i, height) => i / ROWS * height;
function half({ xs, width, height }, side) {
  let edge = xs.map((x, i) => px(x, rowY(i, height))), outer = side < 0 ? [px(0, height), px(0, 0)] : [px(width, height), px(width, 0)];
  return `polygon(${[...edge, ...outer].join(", ")})`;
}
function rim({ xs, rims, height }, side, reach, fromTop) {
  let along = xs.map((x, i) => {
    let torn = fromTop ? reach - i : i - (ROWS - reach), open3 = Math.min(Math.max(torn / 3, 0), 1);
    return px(x + side * rims[i] * open3, rowY(i, height));
  }), line = xs.map((x, i) => px(x, rowY(i, height))).reverse();
  return `polygon(${[...along, ...line].join(", ")})`;
}
var group = (context) => panel(context, { style: { background: "transparent" } });
function edgeStrip(holder) {
  let shade = document.createElement("div");
  Object.assign(shade.style, {
    position: "absolute",
    inset: "0",
    filter: "drop-shadow(0 0 1px rgba(0, 0, 0, 0.35))"
  });
  let strip = document.createElement("div");
  return Object.assign(strip.style, { position: "absolute", inset: "0", background: PAPER }), shade.append(strip), holder.append(shade), strip;
}
var tear_default = defineTransition({
  name: "tear",
  solidCover: !1,
  // the old page's copies do the covering
  // The next page is simply there under the halves: its content doesn't come in on its own.
  entrance: !1,
  // On the click: the page's two halves, together, and the tear running along the line between them.
  leave(context) {
    let { clientWidth: width, clientHeight: height } = context.root, fromTop = context.direction !== "back", x = Math.min(Math.max(context.origin.x, width * 0.25), width * 0.75), current = tearLine(x, width, height);
    tear = current;
    let left = group(context), leftPage = keepOldPage(context);
    left.append(leftPage);
    let leftRim = edgeStrip(left), right = group(context), rightPage = panel(context, { style: { background: pageColor(), overflow: "hidden" } });
    rightPage.append(copyPage(context)), right.append(rightPage);
    let rightRim = edgeStrip(right);
    leftPage.style.clipPath = half(current, -1), rightPage.style.clipPath = half(current, 1);
    let tip = { rows: 0 }, draw2 = () => {
      leftRim.style.clipPath = rim(current, 1, tip.rows, fromTop), rightRim.style.clipPath = rim(current, -1, tip.rows, fromTop);
    };
    return draw2(), gsap.to(tip, { rows: ROWS + 3, ...LEAVE7, onUpdate: draw2 });
  },
  // The next page is ready: the halves pull apart.
  enter(context) {
    let current = tear, old = oldPage(context), [left, right] = [...context.root.children];
    if (!current || !old || !left || !right) {
      let fade = panel(context);
      return gsap.fromTo(fade, { opacity: 1 }, { opacity: 0, ...FADE3 });
    }
    tear = void 0;
    let fromTop = context.direction !== "back", end = fromTop ? ROWS : 0, origin = px(current.xs[end], rowY(end, current.height)), tilt = fromTop ? TILT : -TILT, outside = 80, apart = Math.max(
      Math.max(...current.xs) + outside,
      current.width - Math.min(...current.xs) + outside
    ), timeline = gsap.timeline();
    for (let [holder, side] of [
      [left, -1],
      [right, 1]
    ])
      holder.style.transformOrigin = origin, timeline.fromTo(
        holder,
        { filter: "drop-shadow(0 0 0 rgba(0, 0, 0, 0))" },
        { filter: "drop-shadow(0 18px 30px rgba(0, 0, 0, 0.3))", duration: ENTER8.duration * 0.3 },
        0
      ).to(holder, { x: side * apart, rotation: side * tilt, ...ENTER8 }, 0);
    return timeline;
  }
});

// src/transitions/typewriter.ts
var PHRASE = site.tagline.toUpperCase(), SHEET2 = "#0c0c0c", TEXT = "#fff", CHARS_PER_LINE = 21, FADE_IN = { duration: 0.15, ease: "power1.out" }, TYPE_SPEED = 0.022, ERASE_SPEED = 0.015, WAVE = 0.5, JITTER = 0.25, SKIP = 0.2, HOLD = 0.1, BLINK = 0.5, FADE_OUT = { duration: 0.35, ease: "power2.inOut" }, columnsFor = (width) => width >= 1024 ? 9 : width >= 640 ? 6 : 3;
function wrap(text2, max) {
  let lines2 = [];
  for (let word of text2.split(" ")) {
    let last2 = lines2.at(-1);
    last2 !== void 0 && `${last2} ${word}`.length <= max ? lines2[lines2.length - 1] = `${last2} ${word}` : lines2.push(word);
  }
  return lines2;
}
var lines = wrap(PHRASE, CHARS_PER_LINE), text = lines.join(`
`);
function draw(cell) {
  let typed = Math.round(cell.typed), erased = Math.round(cell.erased);
  cell.erasedPart.textContent = text.slice(0, erased), cell.shownPart.textContent = text.slice(erased, typed), cell.caret.textContent = typed > 0 && erased === 0 ? "_" : "", cell.caret.style.opacity = typed === text.length ? "var(--blink, 1)" : "1", cell.restPart.textContent = text.slice(typed);
}
var cells = [], typing, blink;
function grid(context, sheet) {
  let { clientWidth: width, clientHeight: height } = context.root, columns2 = columnsFor(width), cellWidth = width / columns2, fontSize = cellWidth * 0.9 / (Math.max(...lines.map((line) => line.length)) * 0.6), rowHeight = fontSize * (1.1 * lines.length + 0.9), rows = Math.ceil(height / rowHeight) + 1, bleed = 0.3;
  Object.assign(sheet.style, {
    fontFamily: "var(--font-mono, monospace)",
    // the site's monospace font, if it has one
    fontSize: `${fontSize}px`,
    lineHeight: "1.1",
    color: TEXT,
    whiteSpace: "pre",
    overflow: "hidden"
  });
  let made = [];
  for (let column = 0; column <= columns2; column++)
    for (let row = 0; row < rows; row++) {
      if (Math.random() < SKIP) continue;
      let el = document.createElement("div");
      el.style.cssText = `position:absolute;left:${(column - bleed) * cellWidth}px;top:${row * rowHeight}px`;
      let part = (hidden) => {
        let span = document.createElement("span");
        return hidden && (span.style.visibility = "hidden"), el.appendChild(span);
      };
      made.push({
        erasedPart: part(!0),
        shownPart: part(!1),
        caret: part(!1),
        restPart: part(!0),
        wave: column / columns2 * WAVE + Math.random() * JITTER,
        typed: 0,
        erased: 0
      }), sheet.append(el);
    }
  return made.forEach(draw), made;
}
var typewriter_default = defineTransition({
  name: "typewriter",
  // The sheet does the covering, and stays through the swap: its cells erase on the next page.
  solidCover: !1,
  // Neither page's content moves.
  entrance: !1,
  leave(context) {
    typing?.kill(), blink?.kill();
    let sheet = panel(context, { style: { background: SHEET2, opacity: "0" } });
    blink = gsap.fromTo(
      sheet,
      { "--blink": 1 },
      { "--blink": 0, duration: BLINK, ease: "steps(1)", repeat: -1, yoyo: !0 }
    ), cells = grid(context, sheet);
    let typeTime = text.length * TYPE_SPEED;
    typing = gsap.timeline({ delay: FADE_IN.duration });
    for (let cell of cells)
      typing.to(
        cell,
        { typed: text.length, duration: typeTime, ease: "none", onUpdate: () => draw(cell) },
        cell.wave
      );
    let firstTyped = Math.min(...cells.map((cell) => cell.wave)) + typeTime;
    return gsap.timeline().to(sheet, { opacity: 1, ...FADE_IN }).add(() => {
    }, FADE_IN.duration + firstTyped + HOLD);
  },
  enter(context) {
    let sheet = context.root.firstElementChild;
    if (!sheet || !typing)
      return gsap.fromTo(panel(context), { opacity: 1 }, { opacity: 0, ...FADE_OUT });
    let now = typing.time(), typeTime = text.length * TYPE_SPEED, erasing = gsap.timeline();
    for (let cell of cells) {
      let start = Math.max(cell.wave, cell.wave + typeTime + HOLD - now);
      erasing.to(
        cell,
        {
          erased: text.length,
          duration: text.length * ERASE_SPEED,
          ease: "none",
          onUpdate: () => draw(cell)
        },
        start
      );
    }
    return erasing.to(sheet, { opacity: 0, ...FADE_OUT }).add(() => blink?.kill());
  }
});

// src/transitions/wipe.ts
var LEAVE8 = { duration: 0.9, ease: "power2.inOut" }, ENTER9 = { duration: 0.9, ease: "power2.out" }, PUSH2 = 80, wipe_default = defineTransition({
  name: "wipe",
  entrance: !1,
  // the page itself moves in behind the panel: its content doesn't come in on its own
  leave(context) {
    let s = sign(context), el = panel(context);
    return gsap.timeline({ defaults: LEAVE8 }).fromTo(el, { xPercent: 100 * s }, { xPercent: 0 }).to(context.content, { x: -PUSH2 * s, opacity: 0 }, 0);
  },
  enter(context) {
    let s = sign(context), el = panel(context);
    return gsap.timeline({ defaults: ENTER9 }).fromTo(el, { xPercent: 0 }, { xPercent: -100 * s }).fromTo(
      context.content,
      { x: PUSH2 * s, opacity: 0 },
      { x: 0, opacity: 1, clearProps: "transform,opacity" },
      0
    );
  }
});

// scripts/src/registry.js
var NONE = "none", plain2 = new Map([carousel_default, circle_default, columns_default, corner_default, cube_default, curtain_default, frame_default, loading_curtain_default, peel_default, slices_default, slide_over_default, stack_default, tear_default, typewriter_default, wipe_default].map((t) => [t.name, t])), webgl = /* @__PURE__ */ new Set(["channel", "dissolve", "dither", "ink", "particles", "spiral", "velvet"]), file = document.querySelector('link[rel="webgl-transitions"]')?.href;
window.isleThorne = { gsap, interlude: interlude_exports, oldPage: old_page_exports, site };
var loaded = /* @__PURE__ */ new Map(), warned = /* @__PURE__ */ new Set(), hasTransition = (name) => plain2.has(name) || webgl.has(name);
function loadTransition(name) {
  if (plain2.has(name)) return Promise.resolve(plain2.get(name));
  if (loaded.has(name)) return loaded.get(name);
  if (!webgl.has(name) || !file)
    return name !== NONE && !warned.has(name) && (warned.add(name), console.warn(`[interlude] There is no transition named "${name}".`)), Promise.resolve(void 0);
  let pending = import(file).then(({ load }) => load(name)).then((module) => module.default).catch((error) => {
    console.error(`[interlude] Couldn't load the "${name}" transition.`, error), loaded.delete(name);
  });
  return loaded.set(name, pending), pending;
}

// src/lib/interlude/media.ts
var sleep = (ms) => new Promise((resolve2) => setTimeout(resolve2, ms)), imagesToWait = (scope, screens) => [...scope.querySelectorAll("img")].filter((img) => {
  let box = img.getBoundingClientRect();
  if (!box.width || !box.height) return !1;
  let acrossScreen = box.right > 0 && box.left < window.innerWidth, nearTop = box.bottom > 0 && box.top < window.innerHeight * screens;
  return acrossScreen && nearTop;
});
async function mediaReady(scope = document, { timeout = 1500, screens = 1.25 } = {}) {
  let images = imagesToWait(scope, screens).map((img) => img.decode().catch(() => {
  }));
  await Promise.race([Promise.all([document.fonts.ready, ...images]), sleep(timeout)]);
}

// src/lib/interlude/controller.ts
var memory = () => history.state?.interlude ?? {};
function remember(key, name) {
  history.state && history.replaceState({ ...history.state, interlude: { ...memory(), [key]: name } }, "");
}
var onLoad = typeof interlude.revealOnLoad == "object" ? interlude.revealOnLoad : {}, firstLoad = {
  transition: onLoad.transition ?? interlude.defaultTransition,
  minCoverTime: onLoad.minCoverTime ?? 0
};
async function resolve(name) {
  if (name !== NONE)
    return await loadTransition(name) ?? await loadTransition(interlude.defaultTransition);
}
var sleep2 = (ms) => new Promise((resolve2) => setTimeout(resolve2, ms));
function waitReady(transition2, timeout) {
  let ready = Promise.resolve(transition2.ready?.()).catch((error) => {
    console.error(`[interlude] "${transition2.name}" failed in ready().`, error);
  });
  return Promise.race([ready, sleep2(timeout)]);
}
function until(since, ms) {
  let left = since + ms - performance.now();
  return left > 0 ? sleep2(left) : Promise.resolve();
}
var detached = document.createElement("main"), content = () => document.querySelector("main:not([data-interlude] *)") ?? detached, SCROLL_EVENTS = ["wheel", "touchmove", "keydown"], SCROLL_KEYS = /* @__PURE__ */ new Set([
  " ",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight"
]);
function holdScroll(event) {
  event instanceof KeyboardEvent && (!SCROLL_KEYS.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) || event.preventDefault();
}
var Controller = class {
  root;
  #state = "idle";
  /** The transition of the current (or last) navigation. `null`: it has none, the page swaps instantly. */
  #transition = null;
  #context;
  /** The transition the navigation in progress asked for (before reduced motion): what history remembers. */
  #requested = interlude.defaultTransition;
  #traverse = !1;
  /** The animation a transition returned, so a new navigation can stop it. */
  #playing = null;
  /** The cover animation, while it plays: navigations that overlap share it. */
  #covering = null;
  /** When the page was last fully covered (`performance.now()`), for the minimum cover times. */
  #coveredAt = 0;
  /** Increments with every navigation, so steps of an outdated one can bail out. */
  #run = 0;
  #booted = !1;
  /** A page was swapped in and its `astro:page-load` hasn't been handled yet. */
  #swapped = !1;
  /** The browser already animated this history navigation (a swipe back on touch devices). */
  #nativeSwipe = !1;
  #reducedMotion;
  /** Where and when the pointer last went down: where a navigation starts on screen. */
  #pointer = { x: 0, y: 0, time: Number.NEGATIVE_INFINITY };
  /** What `#lock()` made inert, so only that is released (not what was inert already). */
  #locked = /* @__PURE__ */ new Set();
  #listeners = new AbortController();
  /** Dev only (`?latency=2000`): how much longer every page takes to arrive, in ms. */
  #latency = 0;
  constructor(root) {
    this.root = root, root.dataset.ready = "";
    let motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.#reducedMotion = motion.matches;
    let here = new URL(location.href);
    this.#state = root.dataset.state === "covered" ? "covered" : "idle", this.#context = this.#createContext({
      from: here,
      to: here,
      direction: "forward",
      trigger: void 0,
      transition: NONE,
      initial: !0
    }), this.#state === "covered" && (this.#coveredAt = performance.now(), this.#lock(), loadTransition(this.#pick(firstLoad.transition))), loadTransition(interlude.defaultTransition), loadTransition(this.#pick(interlude.defaultTransition));
    let signal = this.#listeners.signal;
    motion.addEventListener("change", this.#onMotionChange, { signal }), window.addEventListener("pointerdown", this.#onPointerDown, {
      signal,
      capture: !0,
      passive: !0
    }), window.addEventListener("click", this.#onClick, { signal, capture: !0 }), window.addEventListener("popstate", this.#onPopState, { signal, capture: !0 }), document.addEventListener("pointerover", this.#onIntent, { signal, passive: !0 }), document.addEventListener("focusin", this.#onIntent, { signal }), document.addEventListener("astro:before-preparation", this.#onBeforePreparation, { signal }), document.addEventListener("astro:before-swap", this.#onBeforeSwap, { signal }), document.addEventListener("astro:after-swap", this.#onAfterSwap, { signal }), document.addEventListener("astro:page-load", this.#onPageLoad, { signal }), document.readyState === "complete" ? this.#boot() : document.addEventListener("DOMContentLoaded", this.#boot, { signal, once: !0 });
  }
  /** Stops Interlude: removes its listeners, clears the layer and gives the page back. */
  destroy() {
    this.#run++, this.#listeners.abort(), this.#stop(), this.#clear(), this.#unlock(), controller = void 0;
  }
  #onBeforePreparation = (event) => {
    let run = ++this.#run;
    this.#requested = this.#request(event), this.#traverse = event.navigationType === "traverse";
    let name = this.#nativeSwipe ? NONE : this.#pick(this.#requested);
    this.#nativeSwipe = !1;
    let context = this.#createContext({
      from: event.from,
      to: event.to,
      direction: event.direction === "back" ? "back" : "forward",
      trigger: event.sourceElement,
      transition: name,
      initial: !1
    });
    if (this.#context = context, this.#emit("leave"), name === NONE) {
      this.#transition = null;
      return;
    }
    this.#lock();
    let load = event.loader;
    event.loader = async () => {
      await Promise.all([
        load(),
        this.#cover(run, name, context),
        this.#latency && new Promise((resolve2) => setTimeout(resolve2, this.#latency))
      ]);
    };
  };
  #onBeforeSwap = (event) => {
    event.viewTransition?.ready.catch(() => {
    }), event.viewTransition?.skipTransition(), this.#traverse || remember("leave", this.#requested), destroyPage(), this.#transition || this.#emit("covered");
  };
  #onAfterSwap = () => {
    this.#swapped = !0, this.#traverse || remember("arrive", this.#requested), this.#state !== "idle" && this.#lock(), this.#context.content = content(), this.#prepare();
  };
  #onPageLoad = async () => {
    if (!this.#booted) return this.#boot();
    if (!this.#swapped) return;
    this.#swapped = !1;
    let run = this.#run, transition2 = this.#transition;
    if (initPage(content()), !transition2) return this.#appear();
    await Promise.all([
      mediaReady(content(), { timeout: interlude.mediaTimeout }),
      until(this.#coveredAt, interlude.minCoverTime)
    ]), run === this.#run && await this.#reveal(run, transition2);
  };
  /** The first page: set it up, and reveal it if it was rendered covered. */
  #boot = async () => {
    if (this.#booted) return;
    this.#booted = !0;
    let run = this.#run;
    if (initPage(content()), this.#state !== "covered") return this.#appear();
    let transition2 = await resolve(this.#pick(firstLoad.transition));
    if (run === this.#run && (this.#transition = transition2 ?? null, this.#context.transition = transition2?.name ?? NONE, transition2?.cover && this.#drawFirstCover(transition2), await Promise.all([
      transition2 ? waitReady(transition2, interlude.mediaTimeout) : void 0,
      mediaReady(content(), { timeout: interlude.mediaTimeout })
    ]), run === this.#run)) {
      if (!transition2) return this.#appear();
      await until(this.#coveredAt, firstLoad.minCoverTime), run === this.#run && (this.#prepare(), await this.#reveal(run, transition2));
    }
  };
  /**
   * The first page's cover, from the transition's `cover()`: what its `leave`
   * ends with, built in the layer. The layer's own colour is only under it for
   * a solid transition, and off for one that hides the page another way.
   */
  #drawFirstCover(transition2) {
    try {
      transition2.cover?.(this.#context);
    } catch (error) {
      console.error(`[interlude] "${transition2.name}" failed in cover().`, error);
    }
    this.root.dataset.cover = transition2.solidCover === !1 ? "custom" : "solid";
  }
  /** What a navigation asks for: its link's transition, or the one history remembers. */
  #request(event) {
    if (event.navigationType === "traverse") {
      let { leave, arrive } = memory();
      return (event.direction === "back" ? leave : arrive) ?? interlude.defaultTransition;
    }
    return event.sourceElement?.closest("[data-transition]")?.getAttribute("data-transition") ?? interlude.defaultTransition;
  }
  /** What actually plays: reduced motion overrides what was asked for. */
  #pick(name) {
    return this.#reducedMotion ? interlude.reducedMotion === "fade" && hasTransition("fade") ? "fade" : NONE : name;
  }
  /** Hovering, focusing or touching a link: load the transition it will play before it's needed. */
  #onIntent = (event) => {
    let name = event.target?.closest?.("[data-transition]")?.getAttribute("data-transition");
    name && loadTransition(this.#pick(name));
  };
  /**
   * A plain click on a link to the page you're on: nothing to show, so nothing
   * happens (the router would fetch and swap the same page, with a transition).
   * Cancelled here, in the capture phase, because the router skips clicks that
   * were already cancelled. Links with a hash, to other sites or new tabs, with
   * a modifier key, and `data-astro-reload` links are left to the browser or
   * the router, as before.
   */
  #onClick = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    let link = event.target?.closest?.("a[href]");
    if (!(link instanceof HTMLAnchorElement) || link.target && link.target !== "_self" || link.hasAttribute("download") || link.closest("[data-astro-reload]")) return;
    let to = new URL(link.href);
    to.href !== location.href || to.hash || event.preventDefault();
  };
  #onPointerDown = (event) => {
    Object.assign(this.#pointer, { x: event.clientX, y: event.clientY, time: performance.now() }), this.#onIntent(event);
  };
  #onPopState = (event) => {
    this.#nativeSwipe = !!event.hasUAVisualTransition;
  };
  /** The OS setting can change during a visit: follow it. */
  #onMotionChange = (event) => {
    this.#reducedMotion = event.matches, loadTransition(this.#pick(interlude.defaultTransition));
  };
  /** Loads the transition, then covers the page with it, unless a newer navigation took over. */
  async #cover(run, name, context) {
    let transition2 = await resolve(name);
    run === this.#run && (this.#transition = transition2 ?? null, context.transition = transition2?.name ?? NONE, transition2 && await this.#leave(transition2, context));
  }
  /** Covers the page. Idempotent: navigations that overlap share one cover. */
  #leave(transition2, context) {
    if (this.#state === "covered") return Promise.resolve();
    if (this.#covering) return this.#covering;
    this.#state === "entering" && this.#stop(), this.#state = "leaving", this.#label(transition2, context), this.root.dataset.state = "leaving", animatePage("leave", context);
    let solid = transition2.solidCover !== !1;
    return this.#covering = this.#play(transition2, "leave", context).then(() => {
      this.#state === "leaving" && this.#setCovered(solid);
    }), this.#covering;
  }
  #setCovered(solid) {
    solid && this.root.replaceChildren(), this.root.dataset.cover = solid ? "solid" : "custom", this.root.dataset.state = "covered", this.#state = "covered", this.#coveredAt = performance.now(), this.#covering = null, this.#playing = null, this.#emit("covered");
  }
  /** The new page is in the DOM but not painted yet: let the transition set its starting state. */
  #prepare() {
    try {
      this.#transition?.prepare?.(this.#context);
    } catch (error) {
      console.error(`[interlude] "${this.#transition?.name}" failed in prepare().`, error);
    }
  }
  /** Plays `enter` over the swapped-in page, then gives the page back, unless a newer navigation took over. */
  async #reveal(run, transition2) {
    let context = this.#context;
    context.content = content(), context.entrance = transition2.entrance ?? 0, this.#state = "entering", this.#label(transition2, context), this.#emit("enter");
    let done = this.#play(transition2, "enter", context);
    this.root.dataset.state = "entering", animatePage("enter", context), await done, run === this.#run && this.#finish();
  }
  /** Shows a page without a transition: no animation, but the same hooks and events. */
  #appear() {
    this.#stop(), this.#context.content = content(), this.#context.entrance = this.#context.initial ? !1 : 0, this.#emit("enter"), animatePage("enter", this.#context), this.#finish();
  }
  /** Runs `leave` or `enter`. Errors are logged, not thrown: a broken transition mustn't break navigation. */
  async #play(transition2, step, context) {
    try {
      let result = transition2[step](context);
      this.#playing = result instanceof gsap.core.Animation ? result : null, await result;
    } catch (error) {
      console.error(`[interlude] "${transition2.name}" failed in ${step}().`, error);
    }
  }
  /** Stops what's animating on the layer and the content, and clears the layer. */
  #stop() {
    this.#playing?.kill(), this.#playing = null, gsap.killTweensOf([...this.root.querySelectorAll("*"), this.#context.content]), this.root.replaceChildren();
  }
  /** Back to normal: clear the layer, give input, scrolling and focus back. */
  #finish() {
    if (this.#clear(), this.#unlock(), !this.#context.initial) {
      let main = this.#context.content;
      main.hasAttribute("tabindex") || (main.tabIndex = -1), main.focus({ preventScroll: !0 });
    }
    this.#emit("idle");
  }
  #clear() {
    this.root.replaceChildren(), this.root.dataset.state = "idle", delete this.root.dataset.cover, delete this.root.dataset.transition, delete this.root.dataset.direction, this.#state = "idle", this.#covering = null, this.#playing = null;
  }
  /**
   * Freezes the page while a transition runs: it can't be scrolled, and
   * nothing but the layer is reachable by pointer, keyboard or screen reader.
   */
  #lock() {
    for (let type of SCROLL_EVENTS) window.addEventListener(type, holdScroll, { passive: !1 });
    for (let el of document.body.children)
      el.contains(this.root) || el.hasAttribute("inert") || (el.setAttribute("inert", ""), this.#locked.add(el));
  }
  #unlock() {
    for (let type of SCROLL_EVENTS) window.removeEventListener(type, holdScroll);
    for (let el of this.#locked) el.removeAttribute("inert");
    this.#locked.clear();
  }
  /** Exposes the running transition on the layer, for CSS: `.interlude[data-transition='columns']`. */
  #label(transition2, context) {
    this.root.dataset.transition = transition2.name, this.root.dataset.direction = context.direction;
  }
  #emit(phase) {
    document.dispatchEvent(new CustomEvent(`interlude:${phase}`, { detail: this.#context }));
  }
  #createContext(options) {
    return {
      ...options,
      root: this.root,
      content: content(),
      origin: this.#originOf(options.trigger),
      reducedMotion: this.#reducedMotion,
      entrance: !1
      // set once the page is revealed (#reveal, #appear)
    };
  }
  /** Where on screen the navigation started: the pointer if it was just used, else the trigger. */
  #originOf(trigger) {
    if (performance.now() - this.#pointer.time < 1e3)
      return { x: this.#pointer.x, y: this.#pointer.y };
    if (trigger) {
      let r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }
}, controller;
function startInterlude() {
  if (controller) return controller;
  let root = document.querySelector("[data-interlude]");
  if (!root) {
    console.warn("[interlude] No [data-interlude] element found: page transitions are off.");
    return;
  }
  return controller = new Controller(root), controller;
}

// src/scripts/pages/dialogs.ts
function closeDialogs() {
  for (let dialog of document.querySelectorAll("dialog[open]"))
    dialog.close();
}
document.addEventListener("interlude:covered", closeDialogs);
document.addEventListener("click", (event) => {
  let link = event.target?.closest?.("dialog a[href]"), newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (!link || event.button !== 0 || newTab) return;
  let to = new URL(link.href, location.href);
  to.origin === location.origin && to.pathname === location.pathname && closeDialogs();
});

// astro:@loader
var SHOW_FOR = ["slide-over", "peel", "slices", "frame", "carousel", "cube", "corner", "tear"];
var loader = document.querySelector("[data-loader]"), timer = 0, waiting = !1, place2 = (x, y) => {
  loader && (loader.style.translate = `${x + 18}px ${y + 18}px`);
}, hide = () => {
  waiting = !1, clearTimeout(timer), loader?.classList.remove("is-visible");
};
document.addEventListener("interlude:leave", ({ detail }) => {
  hide(), place2(detail.origin.x, detail.origin.y);
});
document.addEventListener("interlude:covered", ({ detail }) => {
  SHOW_FOR.includes(detail.transition) && (waiting = !0, timer = window.setTimeout(() => loader?.classList.add("is-visible"), 300));
});
document.addEventListener("interlude:enter", hide);
window.addEventListener(
  "pointermove",
  (event) => waiting && place2(event.clientX, event.clientY),
  {
    passive: !0
  }
);

// scripts/src/page-transitions.js
startInterlude();
