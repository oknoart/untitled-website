(function () {
  var initialSection = document.querySelector(".intro--initial");
  var cloneSection = document.querySelector(".intro--clone");
  if (!initialSection || !cloneSection) return;

  var initial = initialSection.querySelector(".headline");
  var clone = cloneSection.querySelector(".headline");
  var cloneTop = cloneSection.querySelector(".headline__top");
  var cloneBottom = cloneSection.querySelector(".headline__bottom");
  if (!initial || !clone || !cloneTop || !cloneBottom) return;

  var HEAVY = -92;

  var lastClone = null;
  var lastQ = null;
  var lastHidden = null;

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

  function frame() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (vh) {
      var hidden = initialSection.getBoundingClientRect().bottom <= 0;
      if (hidden !== lastHidden) {
        lastHidden = hidden;
        initial.style.display = hidden ? "none" : "";
      }

      var ch = clone.offsetHeight;
      var ct = cloneSection.getBoundingClientRect().top;
      var span = vh / 2 + ch / 2;
      var q = clamp01((span - ct) / span);

      if (q !== lastQ) {
        lastQ = q;
        lastClone = setAxis(clone, HEAVY * (1 - smooth(q)), lastClone);

        var join = smooth(q);
        clone.style.transform = "rotate(" + (-20 * (1 - join)).toFixed(2) + "deg)";
        cloneTop.style.transform = "translateX(" + (-25 * (1 - join)).toFixed(3) + "%)";
        cloneBottom.style.transform = "translateX(" + (25 * (1 - join)).toFixed(3) + "%)";
      }
    }
    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
})();
