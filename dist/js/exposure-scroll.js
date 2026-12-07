(function () {
  var initialSection = document.querySelector(".intro--initial");
  var cloneSection = document.querySelector(".intro--clone");
  var headline = document.querySelector(".headline-stage .headline");
  var halfTop = headline && headline.querySelector(".headline__top");
  var halfBottom = headline && headline.querySelector(".headline__bottom");
  if (!initialSection || !cloneSection || !headline || !halfTop || !halfBottom) return;

  var HEAVY = -100;
  var START_WEIGHT = 20;
  var START = 0.08;
  var END = 0.7;
  var ROTATION = 20;
  var SPREAD = 0.25;

  var lastY = null;
  var lastRot = null;
  var lastSpread = null;
  var lastAxis = null;
  var lastBleed = null;
  var tearScale = document.querySelector("#tear feDisplacementMap");
  var tearBlur = document.querySelector("#tear feGaussianBlur");
  var tearInk = document.querySelector("#tear feColorMatrix");

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smooth(v) {
    return v * v * (3 - 2 * v);
  }

  function setAxis(value) {
    var v = Math.round(value * 10) / 10;
    if (v === lastAxis) return lastAxis;
    headline.style.fontVariationSettings = '"AXIS" ' + v;
    return v;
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

    lastAxis = setAxis(weight(Math.abs(y) / half));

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
      if (tearBlur) tearBlur.setAttribute("stdDeviation", (bleed * 7).toFixed(2));
      if (tearInk) tearInk.setAttribute("values", "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 " + (1 + bleed * 0.4286).toFixed(3) + " " + (-bleed * 0.2143).toFixed(3));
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
