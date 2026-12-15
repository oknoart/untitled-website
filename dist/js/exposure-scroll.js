(function () {
  var initialSection = document.querySelector(".intro--initial");
  var cloneSection = document.querySelector(".intro--clone");
  var headline = document.querySelector(".headline-stage .headline");
  var halfTop = headline && headline.querySelector(".headline__top");
  var halfBottom = headline && headline.querySelector(".headline__bottom");
  if (!initialSection || !cloneSection || !headline || !halfTop || !halfBottom) return;

  var START = 0.08;
  var END = 0.7;
  var ROTATION = 20;
  var SPREAD = 0.25;

  var lastY = null;
  var lastRot = null;
  var lastSpread = null;
  var lastBleed = null;
  var tearScale = document.querySelector("#tear feDisplacementMap");
  var mothButton = document.querySelector(".moth-button");
  var lastMoth = null;
  var grainReveal = !!(window.CSS && CSS.registerProperty && CSS.supports && CSS.supports("mask-composite", "intersect"));
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var cursor = document.querySelector(".cursor");
  var brand = document.querySelector(".header__brand");
  var canHover = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : null;
  var CURSOR_EASE = 0.16;
  var MOTH_EASE = 0.09;
  var MOTH_TILT = 32;
  var FLAP_MS = 600;
  var REVEAL_MS = 450;
  var GRAIN_BAND = 0.08;
  var REVEAL_OVERSCAN = 1.04;
  var pointerTarget = { x: 0, y: 0 };
  var follower = { x: 0, y: 0 };
  var pointerActive = false;
  var pointerInsideMoth = false;
  var mothCenter = { x: 0, y: 0 };
  var mothBox = { left: 0, top: 0, right: 0, bottom: 0 };
  var mothAngle = 0;
  var lastCursorX = null;
  var lastCursorY = null;
  var lastMothAngle = null;
  var scrollFold = 0;
  var flap = null;
  var switching = false;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function paintMoth(value) {
    if (!mothButton) return;
    var v = Math.round(value * 100) / 100;
    if (v === lastMoth) return;
    lastMoth = v;
    mothButton.style.setProperty("--fold", v);
  }

  function setMoth(s, d, vh) {
    if (!mothButton) return;
    var fold = 0;
    if (!(reduceMotion && reduceMotion.matches) && d > 0) {
      var cycles = Math.max(1, Math.round(d / (1.5 * vh)));
      var t = ((s % d) + d) % d;
      fold = 50 - 50 * Math.cos(2 * Math.PI * cycles * t / d);
    }
    scrollFold = fold;
    if (!flap) paintMoth(fold);
  }

  function swapTheme(done) {
    var root = document.documentElement;
    var light = root.getAttribute("data-theme") !== "light";
    function apply() {
      if (light) root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
    }
    if (!document.startViewTransition || (reduceMotion && reduceMotion.matches)) {
      apply();
      if (done) done();
      return;
    }
    var x = mothCenter.x;
    var y = mothCenter.y;
    var r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) / (1 - GRAIN_BAND) * REVEAL_OVERSCAN;
    root.classList.add("theme-switching");
    if (grainReveal) {
      root.style.setProperty("--theme-x", x + "px");
      root.style.setProperty("--theme-y", y + "px");
      root.classList.add("theme-grain");
    }
    var transition = document.startViewTransition(apply);
    var reveal;
    var finish = function () {
      if (reveal) reveal.cancel();
      root.classList.remove("theme-switching", "theme-grain");
      root.style.removeProperty("--theme-x");
      root.style.removeProperty("--theme-y");
      if (done) done();
    };
    transition.ready.then(function () {
      if (grainReveal) {
        reveal = root.animate(
          { "--theme-r": ["0px", r + "px"] },
          { duration: REVEAL_MS, easing: "ease-out", fill: "forwards", pseudoElement: "::view-transition-new(root)" }
        );
      } else {
        reveal = root.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] },
          { duration: REVEAL_MS, easing: "ease-out", fill: "forwards", pseudoElement: "::view-transition-new(root)" }
        );
      }
    });
    transition.finished.then(finish, finish);
  }

  function hoverMoth() {
    if (flap || switching || !mothButton || !canHover || !canHover.matches) return;
    if (reduceMotion && reduceMotion.matches) return;
    var from = Math.max(0, Math.min(100, scrollFold));
    flap = {
      start: performance.now(),
      phase: Math.acos(1 - 2 * from / 100)
    };
  }

  function clickMoth() {
    if (switching) return;
    if (flap) {
      flap = null;
      paintMoth(scrollFold);
    }
    switching = true;
    swapTheme(function () { switching = false; });
  }

  function updateFlap(now) {
    if (!flap) return;
    var p = (now - flap.start) / FLAP_MS;
    if (p < 0) p = 0;
    if (p >= 1) {
      flap = null;
      paintMoth(scrollFold);
      return;
    }
    paintMoth(50 - 50 * Math.cos(4 * Math.PI * p + flap.phase));
  }

  function measureMoth() {
    if (!brand) return;
    var rect = brand.getBoundingClientRect();
    mothCenter.x = rect.left + rect.width / 2;
    mothCenter.y = rect.top + rect.height / 2;
    mothBox.left = rect.left;
    mothBox.top = rect.top;
    mothBox.right = rect.right;
    mothBox.bottom = rect.bottom;
  }

  function pointerMove(event) {
    if (!canHover || !canHover.matches) return;
    if (event.pointerType === "touch") return;
    if (!pointerActive) {
      pointerActive = true;
      follower.x = event.clientX;
      follower.y = event.clientY;
      document.documentElement.classList.add("has-pointer");
    }
    pointerTarget.x = event.clientX;
    pointerTarget.y = event.clientY;
    var inside = event.clientX >= mothBox.left && event.clientX <= mothBox.right &&
      event.clientY >= mothBox.top && event.clientY <= mothBox.bottom;
    if (inside && !pointerInsideMoth) hoverMoth();
    pointerInsideMoth = inside;
  }

  function pointerReset() {
    pointerActive = false;
    pointerInsideMoth = false;
    document.documentElement.classList.remove("has-pointer");
  }

  function updateCursor() {
    if (!cursor || !canHover || !canHover.matches) return;
    if (reduceMotion && reduceMotion.matches) {
      if (mothButton && mothAngle !== 0) {
        mothAngle = 0;
        mothButton.style.transform = "";
      }
      return;
    }
    if (pointerActive) {
      follower.x += (pointerTarget.x - follower.x) * CURSOR_EASE;
      follower.y += (pointerTarget.y - follower.y) * CURSOR_EASE;
      var x = Math.round(follower.x * 10) / 10;
      var y = Math.round(follower.y * 10) / 10;
      if (x !== lastCursorX || y !== lastCursorY) {
        lastCursorX = x;
        lastCursorY = y;
        cursor.style.transform = "translate3d(" + x + "px, " + y + "px, 0)";
      }
    }
    if (!mothButton) return;
    var target = 0;
    if (pointerActive) {
      target = Math.atan2(follower.x - mothCenter.x, Math.abs(follower.y - mothCenter.y) + 80) * 180 / Math.PI;
      target = Math.max(-MOTH_TILT, Math.min(MOTH_TILT, target));
    }
    mothAngle += (target - mothAngle) * MOTH_EASE;
    var angle = Math.round(mothAngle * 100) / 100;
    if (angle !== lastMothAngle) {
      lastMothAngle = angle;
      mothButton.style.transform = "rotate(" + angle + "deg)";
    }
  }

  function update(offset) {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (!vh) return;
    var s = typeof offset === "number" ? offset : -initialSection.getBoundingClientRect().top;
    var d = cloneSection.offsetTop;
    var half = vh / 2;
    setMoth(s, d, vh);
    var w = headline.offsetWidth;
    var y;
    var rot;
    var spread;

    if (s < d / 2) {
      y = -s;
      var p = clamp01((s - 1) / vh);
      rot = ROTATION * p;
      spread = SPREAD * w * p;
    } else if (s <= d) {
      y = d - s;
      var q = clamp01((s - (d - vh)) / vh);
      rot = -ROTATION * (1 - q);
      spread = -SPREAD * w * (1 - q);
    } else {
      y = d - s;
      var u = (s - d) / vh;
      rot = ROTATION * u;
      spread = SPREAD * w * u;
    }

    if (y !== lastY || rot !== lastRot) {
      lastY = y;
      lastRot = rot;
      headline.style.transform = "translateY(" + y.toFixed(2) + "px) rotate(" + rot.toFixed(2) + "deg)";
    }

    if (spread !== lastSpread) {
      lastSpread = spread;
      halfTop.style.transform = "translateX(" + spread.toFixed(2) + "px)";
      halfBottom.style.transform = "translateX(" + (-spread).toFixed(2) + "px)";
    }

    var bleed = clamp01((Math.abs(y) / half - START) / (END - START));
    if (bleed !== lastBleed) {
      lastBleed = bleed;
      if (tearScale) tearScale.setAttribute("scale", (bleed * 12).toFixed(2));
    }
    headline.classList.toggle("is-bleeding", bleed > 0.001);
  }

  function frame(now) {
    update();
    updateCursor();
    updateFlap(now);
    window.requestAnimationFrame(frame);
  }

  measureMoth();
  window.addEventListener("resize", measureMoth);
  window.addEventListener("pointermove", pointerMove, { passive: true });
  window.addEventListener("blur", pointerReset);
  document.documentElement.addEventListener("mouseleave", pointerReset);
  if (mothButton) mothButton.addEventListener("click", clickMoth);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureMoth);
  window.__headlineUpdate = update;
  window.requestAnimationFrame(frame);
})();
