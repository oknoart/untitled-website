(function () {
  var initial = document.querySelector(".intro--initial .headline");
  var clone = document.querySelector(".intro--clone .headline");
  if (!initial || !clone) return;

  var HEAVY = -92;
  var START = 0.08;
  var END = 0.7;

  var lastInitial = null;
  var lastClone = null;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smooth(v) {
    return v * v * (3 - 2 * v);
  }

  function setAxis(el, value, previous) {
    var v = Math.round(value * 10) / 10;
    if (v === previous) return previous;
    el.style.fontVariationSettings = '"AXIS" ' + v;
    return v;
  }

  function weight(el, vh) {
    var rect = el.getBoundingClientRect();
    var centre = rect.top + rect.height / 2;
    var distance = (centre - vh / 2) / (vh / 2);
    var amount = clamp01((Math.abs(distance) - START) / (END - START));
    return HEAVY * smooth(amount);
  }

  function frame() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (vh) {
      lastInitial = setAxis(initial, weight(initial, vh), lastInitial);
      lastClone = setAxis(clone, weight(clone, vh), lastClone);
    }
    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
})();
