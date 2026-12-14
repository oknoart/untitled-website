(function () {
  var initialSection = document.querySelector(".intro--initial");
  var cloneSection = document.querySelector(".intro--clone");
  var headline = document.querySelector(".headline-stage .headline");
  var halfTop = headline && headline.querySelector(".headline__top");
  var halfBottom = headline && headline.querySelector(".headline__bottom");
  if (!initialSection || !cloneSection || !headline || !halfTop || !halfBottom) return;

  var HEAVY = 900;
  var START_WEIGHT = 300;
  var START = 0.08;
  var END = 0.7;
  var ROTATION = 20;
  var SPREAD = 0.25;

  var lastY = null;
  var lastRot = null;
  var lastSpread = null;
  var lastWeight = null;
  var lastBleed = null;
  var tearScale = document.querySelector("#tear feDisplacementMap");
  var moth = document.querySelector(".header .moth");
  var lastMoth = null;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smooth(v) {
    return v * v * (3 - 2 * v);
  }

  function setWeight(value) {
    var v = Math.round(value * 10) / 10;
    if (v === lastWeight) return lastWeight;
    headline.style.fontVariationSettings = '"wght" ' + v;
    return v;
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

  function weight(dist) {
    var amount = clamp01((dist - START) / (END - START));
    return START_WEIGHT + (HEAVY - START_WEIGHT) * smooth(amount);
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

    lastWeight = setWeight(weight(Math.abs(y) / half));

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
    window.requestAnimationFrame(frame);
  }

  window.__headlineUpdate = update;
  window.requestAnimationFrame(frame);
})();
