/* Smooth scrolling: Lenis by darkroom.engineering, and the original's settings for it. MIT. Made with build.mjs in https://github.com/raf-a/site-templates/tree/main/templates/isle-thorne/scripts. Licenses: assets/js/LICENSES.txt. */

// node_modules/lenis/dist/lenis.mjs
var version = "1.3.26";
function clamp(min, input, max) {
  return Math.max(min, Math.min(input, max));
}
function lerp(x, y, t) {
  return (1 - t) * x + t * y;
}
function damp(x, y, lambda, deltaTime) {
  return lerp(x, y, 1 - Math.exp(-lambda * deltaTime));
}
function modulo(n, d) {
  return (n % d + d) % d;
}
var Animate = class {
  isRunning = !1;
  value = 0;
  from = 0;
  to = 0;
  currentTime = 0;
  lerp;
  duration;
  easing;
  onUpdate;
  /**
  * Advance the animation by the given delta time
  *
  * @param deltaTime - The time in seconds to advance the animation
  */
  advance(deltaTime) {
    if (!this.isRunning) return;
    let completed = !1;
    if (this.duration && this.easing) {
      this.currentTime += deltaTime;
      let linearProgress = clamp(0, this.currentTime / this.duration, 1);
      completed = linearProgress >= 1;
      let easedProgress = completed ? 1 : this.easing(linearProgress);
      this.value = this.from + (this.to - this.from) * easedProgress;
    } else this.lerp ? (this.value = damp(this.value, this.to, this.lerp * 60, deltaTime), Math.round(this.value) === Math.round(this.to) && (this.value = this.to, completed = !0)) : (this.value = this.to, completed = !0);
    completed && this.stop(), this.onUpdate?.(this.value, completed);
  }
  /** Stop the animation */
  stop() {
    this.isRunning = !1;
  }
  /**
  * Set up the animation from a starting value to an ending value
  * with optional parameters for lerping, duration, easing, and onUpdate callback
  *
  * @param from - The starting value
  * @param to - The ending value
  * @param options - Options for the animation
  */
  fromTo(from, to, { lerp: lerp2, duration, easing, onStart, onUpdate }) {
    this.from = this.value = from, this.to = to, this.lerp = lerp2, this.duration = duration, this.easing = easing, this.currentTime = 0, this.isRunning = !0, onStart?.(), this.onUpdate = onUpdate;
  }
};
function debounce(callback, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer), timer = setTimeout(() => {
      timer = void 0, callback.apply(this, args);
    }, delay);
  };
}
var Dimensions = class {
  width = 0;
  height = 0;
  scrollHeight = 0;
  scrollWidth = 0;
  debouncedResize;
  wrapperResizeObserver;
  contentResizeObserver;
  constructor(wrapper, content, { autoResize = !0, debounce: debounceValue = 250 } = {}) {
    this.wrapper = wrapper, this.content = content, autoResize && (this.debouncedResize = debounce(this.resize, debounceValue), this.wrapper instanceof Window ? window.addEventListener("resize", this.debouncedResize) : (this.wrapperResizeObserver = new ResizeObserver(this.debouncedResize), this.wrapperResizeObserver.observe(this.wrapper)), this.contentResizeObserver = new ResizeObserver(this.debouncedResize), this.contentResizeObserver.observe(this.content)), this.resize();
  }
  destroy() {
    this.wrapperResizeObserver?.disconnect(), this.contentResizeObserver?.disconnect(), this.wrapper === window && this.debouncedResize && window.removeEventListener("resize", this.debouncedResize);
  }
  resize = () => {
    this.onWrapperResize(), this.onContentResize();
  };
  onWrapperResize = () => {
    this.wrapper instanceof Window ? (this.width = window.innerWidth, this.height = window.innerHeight) : (this.width = this.wrapper.clientWidth, this.height = this.wrapper.clientHeight);
  };
  onContentResize = () => {
    this.wrapper instanceof Window ? (this.scrollHeight = this.content.scrollHeight, this.scrollWidth = this.content.scrollWidth) : (this.scrollHeight = this.wrapper.scrollHeight, this.scrollWidth = this.wrapper.scrollWidth);
  };
  get limit() {
    return {
      x: this.scrollWidth - this.width,
      y: this.scrollHeight - this.height
    };
  }
}, Emitter = class {
  events = {};
  /**
  * Emit an event with the given data
  * @param event Event name
  * @param args Data to pass to the event handlers
  */
  emit(event, ...args) {
    let callbacks = this.events[event] || [];
    for (let i = 0, length = callbacks.length; i < length; i++) callbacks[i]?.(...args);
  }
  /**
  * Add a callback to the event
  * @param event Event name
  * @param cb Callback function
  * @returns Unsubscribe function
  */
  on(event, cb) {
    return this.events[event] ? this.events[event].push(cb) : this.events[event] = [cb], () => {
      this.events[event] = this.events[event]?.filter((i) => cb !== i);
    };
  }
  /**
  * Remove a callback from the event
  * @param event Event name
  * @param callback Callback function
  */
  off(event, callback) {
    this.events[event] = this.events[event]?.filter((i) => callback !== i);
  }
  /**
  * Remove all event listeners and clean up
  */
  destroy() {
    this.events = {};
  }
}, LINE_HEIGHT = 100 / 6, listenerOptions = { passive: !1 };
function getDeltaMultiplier(deltaMode, size) {
  return deltaMode === 1 ? LINE_HEIGHT : deltaMode === 2 ? size : 1;
}
var VirtualScroll = class {
  touchStart = {
    x: 0,
    y: 0
  };
  lastDelta = {
    x: 0,
    y: 0
  };
  window = {
    width: 0,
    height: 0
  };
  emitter = new Emitter();
  constructor(element, options = {
    wheelMultiplier: 1,
    touchMultiplier: 1
  }) {
    this.element = element, this.options = options, window.addEventListener("resize", this.onWindowResize), this.onWindowResize(), this.element.addEventListener("wheel", this.onWheel, listenerOptions), this.element.addEventListener("touchstart", this.onTouchStart, listenerOptions), this.element.addEventListener("touchmove", this.onTouchMove, listenerOptions), this.element.addEventListener("touchend", this.onTouchEnd, listenerOptions);
  }
  /**
  * Add an event listener for the given event and callback
  *
  * @param event Event name
  * @param callback Callback function
  */
  on(event, callback) {
    return this.emitter.on(event, callback);
  }
  /** Remove all event listeners and clean up */
  destroy() {
    this.emitter.destroy(), window.removeEventListener("resize", this.onWindowResize), this.element.removeEventListener("wheel", this.onWheel, listenerOptions), this.element.removeEventListener("touchstart", this.onTouchStart, listenerOptions), this.element.removeEventListener("touchmove", this.onTouchMove, listenerOptions), this.element.removeEventListener("touchend", this.onTouchEnd, listenerOptions);
  }
  /**
  * Event handler for 'touchstart' event
  *
  * @param event Touch event
  */
  onTouchStart = (event) => {
    let { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event;
    this.touchStart.x = clientX, this.touchStart.y = clientY, this.lastDelta = {
      x: 0,
      y: 0
    }, this.emitter.emit("scroll", {
      deltaX: 0,
      deltaY: 0,
      event
    });
  };
  /** Event handler for 'touchmove' event */
  onTouchMove = (event) => {
    let { clientX, clientY } = event.targetTouches ? event.targetTouches[0] : event, deltaX = -(clientX - this.touchStart.x) * this.options.touchMultiplier, deltaY = -(clientY - this.touchStart.y) * this.options.touchMultiplier;
    this.touchStart.x = clientX, this.touchStart.y = clientY, this.lastDelta = {
      x: deltaX,
      y: deltaY
    }, this.emitter.emit("scroll", {
      deltaX,
      deltaY,
      event
    });
  };
  onTouchEnd = (event) => {
    this.emitter.emit("scroll", {
      deltaX: this.lastDelta.x,
      deltaY: this.lastDelta.y,
      event
    });
  };
  /** Event handler for 'wheel' event */
  onWheel = (event) => {
    let { deltaX, deltaY, deltaMode } = event, multiplierX = getDeltaMultiplier(deltaMode, this.window.width), multiplierY = getDeltaMultiplier(deltaMode, this.window.height);
    deltaX *= multiplierX, deltaY *= multiplierY, deltaX *= this.options.wheelMultiplier, deltaY *= this.options.wheelMultiplier, this.emitter.emit("scroll", {
      deltaX,
      deltaY,
      event
    });
  };
  onWindowResize = () => {
    this.window = {
      width: window.innerWidth,
      height: window.innerHeight
    };
  };
}, defaultEasing = (t) => Math.min(1, 1.001 - 2 ** (-10 * t)), Lenis = class {
  _isScrolling = !1;
  _isStopped = !1;
  _isLocked = !1;
  _preventNextNativeScrollEvent = !1;
  _resetVelocityTimeout = null;
  _rafId = null;
  _isDraggingSelection = !1;
  reducedMotionMediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  /**
  * Whether or not the user is touching the screen
  */
  isTouching;
  /**
  * Whether or not the device is running iOS
  */
  isIos;
  /**
  * The time in ms since the lenis instance was created
  */
  time = 0;
  /**
  * User data that will be forwarded through the scroll event
  *
  * @example
  * lenis.scrollTo(100, {
  *   userData: {
  *     foo: 'bar'
  *   }
  * })
  */
  userData = {};
  /**
  * The last velocity of the scroll
  */
  lastVelocity = 0;
  /**
  * The current velocity of the scroll
  */
  velocity = 0;
  /**
  * The direction of the scroll
  */
  direction = 0;
  /**
  * The options passed to the lenis instance
  */
  options;
  /**
  * The target scroll value
  */
  targetScroll;
  /**
  * The animated scroll value
  */
  animatedScroll;
  animate = new Animate();
  emitter = new Emitter();
  dimensions;
  virtualScroll;
  constructor({ wrapper = window, content = document.documentElement, eventsTarget = wrapper, smoothWheel = !0, syncTouch = !1, syncTouchLerp = 0.075, touchInertiaExponent = 1.7, duration, easing, lerp: lerp2 = 0.1, infinite = !1, orientation = "vertical", gestureOrientation = orientation === "horizontal" ? "both" : "vertical", touchMultiplier = 1, wheelMultiplier = 1, autoResize = !0, prevent, virtualScroll, overscroll = !0, autoRaf = !1, anchors = !1, autoToggle = !1, allowNestedScroll = !1, __experimental__naiveDimensions = !1, naiveDimensions = __experimental__naiveDimensions, stopInertiaOnNavigate = !1, respectReducedMotion = !0 } = {}) {
    window.lenisVersion = version, window.lenis || (window.lenis = {}), window.lenis.version = version, orientation === "horizontal" && (window.lenis.horizontal = !0), syncTouch === !0 && (window.lenis.touch = !0), this.isIos = /(iPad|iPhone|iPod)/g.test(navigator.userAgent), (!wrapper || wrapper === document.documentElement) && (wrapper = window), typeof duration == "number" && typeof easing != "function" ? easing = defaultEasing : typeof easing == "function" && typeof duration != "number" && (duration = 1), this.options = {
      wrapper,
      content,
      eventsTarget,
      smoothWheel,
      syncTouch,
      syncTouchLerp,
      touchInertiaExponent,
      duration,
      easing,
      lerp: lerp2,
      infinite,
      gestureOrientation,
      orientation,
      touchMultiplier,
      wheelMultiplier,
      autoResize,
      prevent,
      virtualScroll,
      overscroll,
      autoRaf,
      anchors,
      autoToggle,
      allowNestedScroll,
      naiveDimensions,
      stopInertiaOnNavigate,
      respectReducedMotion
    }, this.dimensions = new Dimensions(wrapper, content, { autoResize }), this.updateClassName(), this.targetScroll = this.animatedScroll = this.actualScroll, this.options.wrapper.addEventListener("scroll", this.onNativeScroll), this.options.wrapper.addEventListener("scrollend", this.onScrollEnd, { capture: !0 }), (this.options.anchors || this.options.stopInertiaOnNavigate) && this.options.wrapper.addEventListener("click", this.onClick), this.options.wrapper.addEventListener("pointerdown", this.onPointerDown), this.virtualScroll = new VirtualScroll(eventsTarget, {
      touchMultiplier,
      wheelMultiplier
    }), this.virtualScroll.on("scroll", this.onVirtualScroll), this.options.autoToggle && (this.checkOverflow(), this.rootElement.addEventListener("transitionend", this.onTransitionEnd)), this.options.autoRaf && (this._rafId = requestAnimationFrame(this.raf));
  }
  /**
  * Destroy the lenis instance, remove all event listeners and clean up the class name
  */
  destroy() {
    this.emitter.destroy(), this.options.wrapper.removeEventListener("scroll", this.onNativeScroll), this.options.wrapper.removeEventListener("scrollend", this.onScrollEnd, { capture: !0 }), this.options.wrapper.removeEventListener("pointerdown", this.onPointerDown), (this.options.anchors || this.options.stopInertiaOnNavigate) && this.options.wrapper.removeEventListener("click", this.onClick), this.virtualScroll.destroy(), this.dimensions.destroy(), this.cleanUpClassName(), this._rafId && cancelAnimationFrame(this._rafId);
  }
  on(event, callback) {
    return this.emitter.on(event, callback);
  }
  off(event, callback) {
    return this.emitter.off(event, callback);
  }
  onScrollEnd = (e) => {
    e instanceof CustomEvent || (this.isScrolling === "smooth" || this.isScrolling === !1) && e.stopPropagation();
  };
  dispatchScrollendEvent = () => {
    this.options.wrapper.dispatchEvent(new CustomEvent("scrollend", {
      bubbles: this.options.wrapper === window,
      detail: { lenisScrollEnd: !0 }
    }));
  };
  get overflow() {
    let property = this.isHorizontal ? "overflow-x" : "overflow-y";
    return getComputedStyle(this.rootElement)[property];
  }
  checkOverflow() {
    ["hidden", "clip"].includes(this.overflow) ? this.internalStop() : this.internalStart();
  }
  onTransitionEnd = (event) => {
    event.propertyName?.includes("overflow") && event.target === this.rootElement && this.checkOverflow();
  };
  setScroll(scroll) {
    this.isHorizontal ? this.options.wrapper.scrollTo({
      left: scroll,
      behavior: "instant"
    }) : this.options.wrapper.scrollTo({
      top: scroll,
      behavior: "instant"
    });
  }
  onClick = (event) => {
    let linkElementsUrls = event.composedPath().filter((node) => node instanceof HTMLAnchorElement && node.href).map((element) => new URL(element.href)), currentUrl = new URL(window.location.href);
    if (this.options.anchors) {
      let anchorElementUrl = linkElementsUrls.find((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname === targetUrl.pathname && targetUrl.hash);
      if (anchorElementUrl) {
        let options = typeof this.options.anchors == "object" && this.options.anchors ? this.options.anchors : void 0, target = decodeURIComponent(anchorElementUrl.hash);
        this.scrollTo(target, options);
        return;
      }
    }
    if (this.options.stopInertiaOnNavigate && linkElementsUrls.some((targetUrl) => currentUrl.host === targetUrl.host && currentUrl.pathname !== targetUrl.pathname)) {
      this.reset();
      return;
    }
  };
  onPointerDown = (event) => {
    event.button === 1 && this.reset();
  };
  isTouchOnSelectionHandle(event) {
    let selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return !1;
    let touch = event.targetTouches[0] ?? event.changedTouches[0];
    if (!touch) return !1;
    let rects = selection.getRangeAt(0).getClientRects();
    if (rects.length === 0) return !1;
    let first = rects[0], last = rects[rects.length - 1], HANDLE_RADIUS = 40, nearStart = Math.hypot(touch.clientX - first.left, touch.clientY - first.top) <= HANDLE_RADIUS, nearEnd = Math.hypot(touch.clientX - last.right, touch.clientY - last.bottom) <= HANDLE_RADIUS;
    return nearStart || nearEnd;
  }
  onVirtualScroll = (data) => {
    if (typeof this.options.virtualScroll == "function" && this.options.virtualScroll(data) === !1) return;
    let { deltaX, deltaY, event } = data;
    if (this.emitter.emit("virtual-scroll", {
      deltaX,
      deltaY,
      event
    }), event.ctrlKey || event.lenisStopPropagation) return;
    let isTouch = event.type.includes("touch"), isWheel = event.type.includes("wheel");
    if (isTouch && this.isIos && (event.type === "touchstart" && (this._isDraggingSelection = this.isTouchOnSelectionHandle(event)), this._isDraggingSelection)) {
      event.type === "touchend" && (this._isDraggingSelection = !1);
      return;
    }
    this.isTouching = event.type === "touchstart" || event.type === "touchmove";
    let isClickOrTap = deltaX === 0 && deltaY === 0;
    if (this.options.syncTouch && isTouch && event.type === "touchstart" && isClickOrTap && !this.isStopped && !this.isLocked) {
      this.reset();
      return;
    }
    let isUnknownGesture = this.options.gestureOrientation === "vertical" && deltaY === 0 || this.options.gestureOrientation === "horizontal" && deltaX === 0;
    if (isClickOrTap || isUnknownGesture) return;
    let composedPath = event.composedPath();
    composedPath = composedPath.slice(0, composedPath.indexOf(this.rootElement));
    let prevent = this.options.prevent, gestureOrientation = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical";
    if (composedPath.find((node) => node instanceof HTMLElement && (typeof prevent == "function" && prevent?.(node) || node.hasAttribute?.("data-lenis-prevent") || gestureOrientation === "vertical" && node.hasAttribute?.("data-lenis-prevent-vertical") || gestureOrientation === "horizontal" && node.hasAttribute?.("data-lenis-prevent-horizontal") || isTouch && node.hasAttribute?.("data-lenis-prevent-touch") || isWheel && node.hasAttribute?.("data-lenis-prevent-wheel") || this.options.allowNestedScroll && this.hasNestedScroll(node, {
      deltaX,
      deltaY
    })))) return;
    if (this.isStopped || this.isLocked) {
      event.cancelable && event.preventDefault();
      return;
    }
    if (!(this.options.syncTouch && isTouch || this.options.smoothWheel && isWheel)) {
      this.isScrolling = "native", this.animate.stop(), event.lenisStopPropagation = !0;
      return;
    }
    let delta = deltaY;
    this.options.gestureOrientation === "both" ? delta = Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX : this.options.gestureOrientation === "horizontal" && (delta = deltaX), (!this.options.overscroll || this.options.infinite || this.options.wrapper !== window && this.limit > 0 && (this.animatedScroll > 0 && this.animatedScroll < this.limit || this.animatedScroll === 0 && deltaY > 0 || this.animatedScroll === this.limit && deltaY < 0)) && (event.lenisStopPropagation = !0), event.cancelable && event.preventDefault();
    let isSyncTouch = isTouch && this.options.syncTouch, hasTouchInertia = isTouch && event.type === "touchend";
    hasTouchInertia && (delta = Math.sign(delta) * Math.abs(this.velocity) ** this.options.touchInertiaExponent), this.scrollTo(this.targetScroll + delta, {
      programmatic: !1,
      ...isSyncTouch ? { lerp: hasTouchInertia ? this.options.syncTouchLerp : 1 } : {
        lerp: this.options.lerp,
        duration: this.options.duration,
        easing: this.options.easing
      }
    });
  };
  /**
  * Force lenis to recalculate the dimensions
  */
  resize() {
    this.dimensions.resize(), this.animatedScroll = this.targetScroll = this.actualScroll, this.emit();
  }
  emit() {
    this.emitter.emit("scroll", this);
  }
  onNativeScroll = () => {
    if (this._resetVelocityTimeout !== null && (clearTimeout(this._resetVelocityTimeout), this._resetVelocityTimeout = null), this._preventNextNativeScrollEvent) {
      this._preventNextNativeScrollEvent = !1;
      return;
    }
    if (this.isScrolling === !1 || this.isScrolling === "native") {
      let lastScroll = this.animatedScroll;
      this.animatedScroll = this.targetScroll = this.actualScroll, this.lastVelocity = this.velocity, this.velocity = this.animatedScroll - lastScroll, this.direction = Math.sign(this.animatedScroll - lastScroll), this.isStopped || (this.isScrolling = "native"), this.emit(), this.velocity !== 0 && (this._resetVelocityTimeout = setTimeout(() => {
        this.lastVelocity = this.velocity, this.velocity = 0, this.isScrolling = !1, this.emit();
      }, 400));
    }
  };
  reset() {
    this.isLocked = !1, this.isScrolling = !1, this.animatedScroll = this.targetScroll = this.actualScroll, this.lastVelocity = this.velocity = 0, this.animate.stop();
  }
  /**
  * Start lenis scroll after it has been stopped
  */
  start() {
    if (this.isStopped) {
      if (this.options.autoToggle) {
        this.rootElement.style.removeProperty("overflow");
        return;
      }
      this.internalStart();
    }
  }
  internalStart() {
    this.isStopped && (this.reset(), this.isStopped = !1, this.emit());
  }
  /**
  * Stop lenis scroll
  */
  stop() {
    if (!this.isStopped) {
      if (this.options.autoToggle) {
        this.rootElement.style.setProperty("overflow", "clip");
        return;
      }
      this.internalStop();
    }
  }
  internalStop() {
    this.isStopped || (this.reset(), this.isStopped = !0, this.emit());
  }
  /**
  * RequestAnimationFrame for lenis
  *
  * @param time The time in ms from an external clock like `requestAnimationFrame` or Tempus
  */
  raf = (time) => {
    let deltaTime = time - (this.time || time);
    this.time = time, this.animate.advance(deltaTime * 1e-3), this.options.autoRaf && (this._rafId = requestAnimationFrame(this.raf));
  };
  /**
  * Scroll to a target value
  *
  * @param target The target value to scroll to
  * @param options The options for the scroll
  *
  * @example
  * lenis.scrollTo(100, {
  *   offset: 100,
  *   duration: 1,
  *   easing: (t) => 1 - Math.cos((t * Math.PI) / 2),
  *   lerp: 0.1,
  *   onStart: () => {
  *     console.log('onStart')
  *   },
  *   onComplete: () => {
  *     console.log('onComplete')
  *   },
  * })
  */
  scrollTo(_target, { offset = 0, immediate = !1, lock = !1, programmatic = !0, lerp: lerp2 = programmatic ? this.options.lerp : void 0, duration = programmatic ? this.options.duration : void 0, easing = programmatic ? this.options.easing : void 0, onStart, onComplete, force = !1, userData } = {}) {
    if (this.prefersReducedMotion && (programmatic ? immediate = !0 : (lerp2 = 1, duration = void 0, easing = void 0)), (this.isStopped || this.isLocked) && !force) return;
    let target = _target, adjustedOffset = offset;
    if (typeof target == "string" && [
      "top",
      "left",
      "start",
      "#"
    ].includes(target)) target = 0;
    else if (typeof target == "string" && [
      "bottom",
      "right",
      "end"
    ].includes(target)) target = this.limit;
    else {
      let node = null;
      if (typeof target == "string" ? (node = target.startsWith("#") ? document.getElementById(target.slice(1)) : document.querySelector(target), node || (target === "#top" ? target = 0 : console.warn("Lenis: Target not found", target))) : target instanceof HTMLElement && target?.nodeType && (node = target), node) {
        if (this.options.wrapper !== window) {
          let wrapperRect = this.rootElement.getBoundingClientRect();
          adjustedOffset -= this.isHorizontal ? wrapperRect.left : wrapperRect.top;
        }
        let rect = node.getBoundingClientRect(), targetStyle = getComputedStyle(node), scrollMargin = this.isHorizontal ? Number.parseFloat(targetStyle.scrollMarginLeft) : Number.parseFloat(targetStyle.scrollMarginTop), containerStyle = getComputedStyle(this.rootElement), scrollPadding = this.isHorizontal ? Number.parseFloat(containerStyle.scrollPaddingLeft) : Number.parseFloat(containerStyle.scrollPaddingTop);
        target = (this.isHorizontal ? rect.left : rect.top) + this.animatedScroll - (Number.isNaN(scrollMargin) ? 0 : scrollMargin) - (Number.isNaN(scrollPadding) ? 0 : scrollPadding);
      }
    }
    if (typeof target == "number") {
      if (target += adjustedOffset, this.options.infinite) {
        if (programmatic) {
          this.targetScroll = this.animatedScroll = this.scroll;
          let distance = target - this.animatedScroll;
          distance > this.limit / 2 ? target -= this.limit : distance < -this.limit / 2 && (target += this.limit);
        }
      } else target = clamp(0, target, this.limit);
      if (target === this.targetScroll) {
        onStart?.(this), onComplete?.(this);
        return;
      }
      if (this.userData = userData ?? {}, immediate) {
        this.animatedScroll = this.targetScroll = target, this.setScroll(this.scroll), this.reset(), this.preventNextNativeScrollEvent(), this.emit(), onComplete?.(this), this.userData = {}, requestAnimationFrame(() => {
          this.dispatchScrollendEvent();
        });
        return;
      }
      programmatic || (this.targetScroll = target), typeof duration == "number" && typeof easing != "function" ? easing = defaultEasing : typeof easing == "function" && typeof duration != "number" && (duration = 1), this.animate.fromTo(this.animatedScroll, target, {
        duration,
        easing,
        lerp: lerp2,
        onStart: () => {
          lock && (this.isLocked = !0), this.isScrolling = "smooth", onStart?.(this);
        },
        onUpdate: (value, completed) => {
          this.isScrolling = "smooth", this.lastVelocity = this.velocity, this.velocity = value - this.animatedScroll, this.direction = Math.sign(this.velocity), this.animatedScroll = value, this.setScroll(this.scroll), programmatic && (this.targetScroll = value), completed || this.emit(), completed && (this.reset(), this.emit(), onComplete?.(this), this.userData = {}, requestAnimationFrame(() => {
            this.dispatchScrollendEvent();
          }), this.preventNextNativeScrollEvent());
        }
      });
    }
  }
  preventNextNativeScrollEvent() {
    this._preventNextNativeScrollEvent = !0, requestAnimationFrame(() => {
      this._preventNextNativeScrollEvent = !1;
    });
  }
  hasNestedScroll(node, { deltaX, deltaY }) {
    let time = Date.now();
    node._lenis || (node._lenis = {});
    let cache = node._lenis, hasOverflowX, hasOverflowY, isScrollableX, isScrollableY, hasOverscrollBehaviorX, hasOverscrollBehaviorY, scrollWidth, scrollHeight, clientWidth, clientHeight;
    if (time - (cache.time ?? 0) > 2e3) {
      cache.time = Date.now();
      let computedStyle = window.getComputedStyle(node);
      if (cache.computedStyle = computedStyle, hasOverflowX = [
        "auto",
        "overlay",
        "scroll"
      ].includes(computedStyle.overflowX), hasOverflowY = [
        "auto",
        "overlay",
        "scroll"
      ].includes(computedStyle.overflowY), hasOverscrollBehaviorX = ["auto"].includes(computedStyle.overscrollBehaviorX), hasOverscrollBehaviorY = ["auto"].includes(computedStyle.overscrollBehaviorY), cache.hasOverflowX = hasOverflowX, cache.hasOverflowY = hasOverflowY, !(hasOverflowX || hasOverflowY)) return !1;
      scrollWidth = node.scrollWidth, scrollHeight = node.scrollHeight, clientWidth = node.clientWidth, clientHeight = node.clientHeight, isScrollableX = scrollWidth > clientWidth, isScrollableY = scrollHeight > clientHeight, cache.isScrollableX = isScrollableX, cache.isScrollableY = isScrollableY, cache.scrollWidth = scrollWidth, cache.scrollHeight = scrollHeight, cache.clientWidth = clientWidth, cache.clientHeight = clientHeight, cache.hasOverscrollBehaviorX = hasOverscrollBehaviorX, cache.hasOverscrollBehaviorY = hasOverscrollBehaviorY;
    } else
      isScrollableX = cache.isScrollableX, isScrollableY = cache.isScrollableY, hasOverflowX = cache.hasOverflowX, hasOverflowY = cache.hasOverflowY, scrollWidth = cache.scrollWidth, scrollHeight = cache.scrollHeight, clientWidth = cache.clientWidth, clientHeight = cache.clientHeight, hasOverscrollBehaviorX = cache.hasOverscrollBehaviorX, hasOverscrollBehaviorY = cache.hasOverscrollBehaviorY;
    if (!(hasOverflowX && isScrollableX || hasOverflowY && isScrollableY)) return !1;
    let orientation = Math.abs(deltaX) >= Math.abs(deltaY) ? "horizontal" : "vertical", scroll, maxScroll, delta, hasOverflow, isScrollable, hasOverscrollBehavior;
    if (orientation === "horizontal")
      scroll = Math.round(node.scrollLeft), maxScroll = scrollWidth - clientWidth, delta = deltaX, hasOverflow = hasOverflowX, isScrollable = isScrollableX, hasOverscrollBehavior = hasOverscrollBehaviorX;
    else if (orientation === "vertical")
      scroll = Math.round(node.scrollTop), maxScroll = scrollHeight - clientHeight, delta = deltaY, hasOverflow = hasOverflowY, isScrollable = isScrollableY, hasOverscrollBehavior = hasOverscrollBehaviorY;
    else return !1;
    return !hasOverscrollBehavior && (scroll >= maxScroll || scroll <= 0) ? !0 : (delta > 0 ? scroll < maxScroll : scroll > 0) && hasOverflow && isScrollable;
  }
  /**
  * The root element on which lenis is instanced
  */
  get rootElement() {
    return this.options.wrapper === window ? document.documentElement : this.options.wrapper;
  }
  /**
  * The limit which is the maximum scroll value
  */
  get limit() {
    return this.options.naiveDimensions ? this.isHorizontal ? this.rootElement.scrollWidth - this.rootElement.clientWidth : this.rootElement.scrollHeight - this.rootElement.clientHeight : this.dimensions.limit[this.isHorizontal ? "x" : "y"];
  }
  /**
  * Whether or not the scroll is horizontal
  */
  get isHorizontal() {
    return this.options.orientation === "horizontal";
  }
  /**
  * The actual scroll value
  */
  get actualScroll() {
    let wrapper = this.options.wrapper;
    return this.isHorizontal ? wrapper.scrollX ?? wrapper.scrollLeft : wrapper.scrollY ?? wrapper.scrollTop;
  }
  /**
  * The current scroll value
  */
  get scroll() {
    return this.options.infinite ? modulo(this.animatedScroll, this.limit) : this.animatedScroll;
  }
  /**
  * The progress of the scroll relative to the limit
  */
  get progress() {
    return this.limit === 0 ? 1 : this.scroll / this.limit;
  }
  /**
  * Current scroll state
  */
  get isScrolling() {
    return this._isScrolling;
  }
  set isScrolling(value) {
    this._isScrolling !== value && (this._isScrolling = value, this.updateClassName());
  }
  /**
  * Check if lenis is stopped
  */
  get isStopped() {
    return this._isStopped;
  }
  set isStopped(value) {
    this._isStopped !== value && (this._isStopped = value, this.updateClassName());
  }
  /**
  * Check if lenis is locked
  */
  get isLocked() {
    return this._isLocked;
  }
  set isLocked(value) {
    this._isLocked !== value && (this._isLocked = value, this.updateClassName());
  }
  /**
  * Check if lenis is smooth scrolling
  */
  get isSmooth() {
    return this.isScrolling === "smooth";
  }
  /**
  * Whether the user prefers reduced motion and lenis is honoring it (see `respectReducedMotion` option)
  */
  get prefersReducedMotion() {
    return this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches;
  }
  /**
  * The class name applied to the wrapper element
  */
  get className() {
    let className = "lenis";
    return this.options.autoToggle && (className += " lenis-autoToggle"), this.isStopped && (className += " lenis-stopped"), this.isLocked && (className += " lenis-locked"), this.isScrolling && (className += " lenis-scrolling"), this.isScrolling === "smooth" && (className += " lenis-smooth"), className;
  }
  updateClassName() {
    this.cleanUpClassName(), this.className.split(" ").forEach((className) => {
      this.rootElement.classList.add(className);
    });
  }
  cleanUpClassName() {
    for (let className of Array.from(this.rootElement.classList)) (className === "lenis" || className.startsWith("lenis-")) && this.rootElement.classList.remove(className);
  }
};

// src/scripts/smooth-scroll.ts
var OPTIONS = {
  autoRaf: !0,
  // Lenis runs its own animation loop
  anchors: !0
  // links to a spot on the same page glide there too
}, motion = matchMedia("(prefers-reduced-motion: reduce)"), layer = document.querySelector("[data-interlude]"), lenis = null, transitioning = !!(layer && layer.dataset.state !== "idle"), modalOpen = () => document.querySelector("dialog:modal, #menu[open]") !== null;
function refresh() {
  modalOpen() || transitioning ? lenis?.stop() : lenis?.start();
}
function update() {
  motion.matches ? (lenis?.destroy(), lenis = null) : lenis || (lenis = new Lenis(OPTIONS), refresh());
}
function sync() {
  lenis?.resize(), lenis?.scrollTo(window.scrollY, { immediate: !0, force: !0 });
}
update();
motion.addEventListener("change", update);
new MutationObserver(refresh).observe(document.documentElement, {
  subtree: !0,
  attributes: !0,
  attributeFilter: ["open"]
});
document.addEventListener("interlude:leave", () => {
  transitioning = !0, refresh();
});
document.addEventListener("astro:after-swap", sync);
document.addEventListener("interlude:idle", () => {
  transitioning = !1, sync(), refresh();
});
