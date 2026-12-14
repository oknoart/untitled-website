(function () {
  "use strict";

  var main = document.querySelector("#main");
  var clone = document.querySelector(".intro--clone");
  var headline = document.querySelector(".headline-stage .headline");
  var paras = document.querySelectorAll(".para");
  if (!main || !clone || !headline || typeof Scrollbar === "undefined") return;

  var scrollbar;
  var d = 0;
  var boxes = [];

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function measure() {
    boxes = [];
    for (var i = 0; i < paras.length; i++) {
      boxes.push({ w: paras[i].offsetWidth, h: paras[i].offsetHeight });
    }
  }

  function paraSwing(i) {
    var rotMax = 15;
    var xMax = 3;
    var straighten = false;
    if (window.innerWidth <= 700 && paras[i].classList.contains("para--longform")) {
      xMax = 1;
      rotMax = 4;
      var box = boxes[i];
      if (box && box.h) {
        var room = window.innerWidth - 16 - (xMax / 100) * box.w * 2;
        var ratio = (room - box.w) / box.h;
        rotMax = ratio >= 1 ? 15 : ratio <= 0 ? 0 : Math.min(15, Math.asin(ratio) * 180 / Math.PI);
      }
    } else if (window.innerWidth <= 700 && (paras[i].classList.contains("para--media") || paras[i].classList.contains("para--gallery"))) {
      xMax = 2;
      rotMax = 8;
      straighten = true;
      var visual = boxes[i];
      if (visual && visual.h) {
        var visualRoom = window.innerWidth - 16 - (xMax / 100) * visual.w * 2;
        var visualRatio = (visualRoom - visual.w) / visual.h;
        if (visualRatio < 1) {
          rotMax = Math.min(rotMax, visualRatio <= 0 ? 0 : Math.asin(visualRatio) * 180 / Math.PI);
        }
      }
    }
    return { rotMax: rotMax, xMax: xMax, straighten: straighten };
  }

  function fit() {
    headline.style.fontSize = headline.offsetWidth / 2.779 + "px";
  }

  function updateParas() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (!vh) return;
    var trigger = vh + 20;
    for (var i = 0; i < paras.length; i++) {
      var pRaw = clamp01((trigger - paras[i].getBoundingClientRect().top) / (2 * vh));
      var p = pRaw;
      var swing = paraSwing(i);
      if (swing.straighten) {
        var h = boxes[i] ? boxes[i].h : 0;
        var pStraight = (trigger - (vh - h) / 2) / (2 * vh);
        if (pStraight > 0) p = Math.min(1, pRaw / pStraight);
      }
      paras[i].style.transform = "translateX(" + (swing.xMax - 2 * swing.xMax * pRaw).toFixed(3) + "%) rotate(" + (-swing.rotMax + swing.rotMax * p).toFixed(3) + "deg)";
    }
  }

  function sync(offset) {
    if (window.__headlineUpdate) window.__headlineUpdate(offset);
    updateParas();
  }

  function loop() {
    scrollbar.offset.x = 0;
    scrollbar.limit.x = 0;
    var e = scrollbar.offset.y;
    d = clone.offsetTop;
    if (e >= d) {
      scrollbar.setPosition(0, e - d);
    } else if (e <= 0) {
      scrollbar.setPosition(0, d + e);
    }
    sync(scrollbar.offset.y);
  }

  function resize() {
    fit();
    measure();
    updateParas();
  }

  function init() {
    fit();
    measure();
    window.addEventListener("resize", resize);
    scrollbar = Scrollbar.init(main, {
      damping: 0.1,
      thumbMinSize: 20,
      renderByPixels: true,
      alwaysShowTracks: false,
      continuousScrolling: false,
      wheelEventTarget: document.documentElement
    });
    scrollbar.setPosition(0, 1);
    scrollbar.addListener(function () {
      sync(scrollbar.offset.y);
      window.requestAnimationFrame(loop);
    });
    sync(1);
    document.body.classList.remove("loading");
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      measure();
      updateParas();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
