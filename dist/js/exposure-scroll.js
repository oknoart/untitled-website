(function () {
  var initialSection = document.querySelector(".intro--initial");
  var cloneSection = document.querySelector(".intro--clone");
  var initial = initialSection && initialSection.querySelector(".headline");
  var clone = cloneSection && cloneSection.querySelector(".headline");
  var cloneTop = cloneSection && cloneSection.querySelector(".headline__top");
  var cloneBottom = cloneSection && cloneSection.querySelector(".headline__bottom");
  if (!initialSection || !cloneSection || !initial || !clone || !cloneTop || !cloneBottom) return;

  var HEAVY = -92;
  var START = 0.08;
  var END = 0.7;

  var lastInitial = null;
  var lastClone = null;
  var lastJoin = null;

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

  function distance(section, vh) {
    var rect = section.getBoundingClientRect();
    var centre = rect.top + rect.height / 2;
    return (centre - vh / 2) / (vh / 2);
  }

  function weight(d) {
    var amount = clamp01((Math.abs(d) - START) / (END - START));
    return HEAVY * smooth(amount);
  }

  function frame() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (vh) {
      var id = distance(initialSection, vh);
      var cd = distance(cloneSection, vh);
      lastInitial = setAxis(initial, weight(id), lastInitial);
      lastClone = setAxis(clone, weight(cd), lastClone);

      var join = smooth(clamp01(1 - cd));
      if (join !== lastJoin) {
        lastJoin = join;
        clone.style.transform = "rotate(" + (-20 * (1 - join)).toFixed(2) + "deg)";
        cloneTop.style.transform = "translateX(" + (-25 * (1 - join)).toFixed(3) + "%)";
        cloneBottom.style.transform = "translateX(" + (25 * (1 - join)).toFixed(3) + "%)";
      }
    }
    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
})();
