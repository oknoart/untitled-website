(function () {
  "use strict";

  var main = document.querySelector("#main");
  var clone = document.querySelector(".intro--clone");
  var headline = document.querySelector(".headline-stage .headline");
  var paras = document.querySelectorAll(".para");
  if (!main || !clone || !headline || typeof Scrollbar === "undefined") return;

  var scrollbar;
  var d = 0;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function fit() {
    headline.style.fontSize = headline.offsetWidth / 2.42 + "px";
  }

  function updateParas() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (!vh) return;
    var trigger = vh + 20;
    for (var i = 0; i < paras.length; i++) {
      var p = clamp01((trigger - paras[i].getBoundingClientRect().top) / (2 * vh));
      paras[i].style.transform = "translateX(" + (3 - 6 * p).toFixed(3) + "%) rotate(" + (-15 + 15 * p).toFixed(3) + "deg)";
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
    updateParas();
  }

  function init() {
    fit();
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
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
