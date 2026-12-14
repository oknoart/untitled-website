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
  var moth = document.querySelector(".header .moth");
  var lastMoth = null;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var cursor = document.querySelector(".cursor");
  var brand = document.querySelector(".header__brand");
  var canHover = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : null;
  var CURSOR_EASE = 0.16;
  var MOTH_EASE = 0.09;
  var MOTH_TILT = 32;
  var pointerTarget = { x: 0, y: 0 };
  var follower = { x: 0, y: 0 };
  var pointerActive = false;
  var mothCenter = { x: 0, y: 0 };
  var mothAngle = 0;
  var lastCursorX = null;
  var lastCursorY = null;
  var lastMothAngle = null;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function setMoth(s, d, vh) {
    if (!moth) return;
    var fold = 0;
    if (!(reduceMotion && reduceMotion.matches) && d > 0) {
      var cycles = Math.max(1, Math.round(d / (1.5 * vh)));
      var t = ((s % d) + d) % d;
      fold = 50 - 50 * Math.cos(2 * Math.PI * cycles * t / d);
    }
    var v = Math.round(fold * 100) / 100;
    if (v === lastMoth) return;
    lastMoth = v;
    moth.style.fontVariationSettings = '"fold" ' + v;
  }

  function measureMoth() {
    if (!brand) return;
    var rect = brand.getBoundingClientRect();
    mothCenter.x = rect.left + rect.width / 2;
    mothCenter.y = rect.top + rect.height / 2;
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
  }

  function pointerReset() {
    pointerActive = false;
    document.documentElement.classList.remove("has-pointer");
  }

  function updateCursor() {
    if (!cursor || !canHover || !canHover.matches) return;
    if (reduceMotion && reduceMotion.matches) {
      if (moth && mothAngle !== 0) {
        mothAngle = 0;
        moth.style.transform = "";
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
    if (!moth) return;
    var target = 0;
    if (pointerActive) {
      target = Math.atan2(follower.x - mothCenter.x, Math.abs(follower.y - mothCenter.y) + 80) * 180 / Math.PI;
      target = Math.max(-MOTH_TILT, Math.min(MOTH_TILT, target));
    }
    mothAngle += (target - mothAngle) * MOTH_EASE;
    var angle = Math.round(mothAngle * 100) / 100;
    if (angle !== lastMothAngle) {
      lastMothAngle = angle;
      moth.style.transform = "rotate(" + angle + "deg)";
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

  function frame() {
    update();
    updateCursor();
    window.requestAnimationFrame(frame);
  }

  measureMoth();
  window.addEventListener("resize", measureMoth);
  window.addEventListener("pointermove", pointerMove, { passive: true });
  window.addEventListener("blur", pointerReset);
  document.documentElement.addEventListener("mouseleave", pointerReset);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureMoth);
  window.__headlineUpdate = update;
  window.requestAnimationFrame(frame);
})();
