(function () {
  var initialSection = document.querySelector(".intro--initial");
  var cloneSection = document.querySelector(".intro--clone");
  var initial = initialSection && initialSection.querySelector(".headline");
  var initialTop = initialSection && initialSection.querySelector(".headline__top");
  var initialBottom = initialSection && initialSection.querySelector(".headline__bottom");
  var clone = cloneSection && cloneSection.querySelector(".headline");
  var cloneTop = cloneSection && cloneSection.querySelector(".headline__top");
  var cloneBottom = cloneSection && cloneSection.querySelector(".headline__bottom");
  if (!initialSection || !cloneSection || !initial || !initialTop || !initialBottom || !clone || !cloneTop || !cloneBottom) return;

  var HEAVY = -92;
  var START = 0.08;
  var END = 0.7;
  var ROTATION = 20;
  var SPREAD = 0.25;
  var LINEAR = /[?&]tear=linear/.test(window.location.search);

  var lastInitial = null;
  var lastClone = null;
  var lastP = null;
  var lastJoin = null;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smooth(v) {
    return v * v * (3 - 2 * v);
  }

  function ease(v) {
    return LINEAR ? v : smooth(v);
  }

  function setAxis(el, value, previous) {
    var v = Math.round(value * 10) / 10;
    if (v === previous) return previous;
    el.style.fontVariationSettings = '"AXIS" ' + v;
    return v;
  }

  function distance(rect, vh) {
    return (rect.top + rect.height / 2 - vh / 2) / (vh / 2);
  }

  function weight(d) {
    var amount = clamp01((Math.abs(d) - START) / (END - START));
    return HEAVY * smooth(amount);
  }

  function update() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (!vh) return;

    var ir = initialSection.getBoundingClientRect();
    var cr = cloneSection.getBoundingClientRect();
    var w = initial.offsetWidth;

    var id = distance(ir, vh);
    var cd = distance(cr, vh);
    if (Math.abs(id) >= Math.abs(cd)) {
      lastInitial = setAxis(initial, weight(id), lastInitial);
      lastClone = setAxis(clone, weight(cd), lastClone);
    } else {
      lastClone = setAxis(clone, weight(cd), lastClone);
      lastInitial = setAxis(initial, weight(id), lastInitial);
    }

    var p = clamp01((-ir.top - 1) / vh);
    var ep = ease(p);
    if (ep !== lastP) {
      lastP = ep;
      var spread = SPREAD * w * ep;
      initial.style.transform = "rotate(" + (ROTATION * ep).toFixed(2) + "deg)";
      initialTop.style.transform = "translateX(" + spread.toFixed(2) + "px)";
      initialBottom.style.transform = "translateX(" + (-spread).toFixed(2) + "px)";
    }

    var join = ease(clamp01(1 - cd));
    if (join !== lastJoin) {
      lastJoin = join;
      var open = SPREAD * w * (1 - join);
      clone.style.transform = "rotate(" + (-ROTATION * (1 - join)).toFixed(2) + "deg)";
      cloneTop.style.transform = "translateX(" + (-open).toFixed(2) + "px)";
      cloneBottom.style.transform = "translateX(" + open.toFixed(2) + "px)";
    }
  }

  function frame() {
    update();
    window.requestAnimationFrame(frame);
  }

  window.__headlineUpdate = update;
  window.requestAnimationFrame(frame);
})();
