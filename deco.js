/*!
 * seasonal-theme.js — drop-in themes for the Googology Links page
 *
 *  • 17 Dec 00:00 → 30 Dec 23:59  : Christmas (blue night, snowfall, sleigh, pine trees)
 *  • 31 Dec 00:00 → 1 Jan 23:59   : New Year (black sky, fireworks)
 *  • Any other day                : normal light theme
 *  • Top-left palette button   : visitor can pick Auto / Light / Dark / Christmas / New Year
 *    (choice is remembered in localStorage; "Auto" follows the calendar)
 *
 * Usage: add before </body> in index.html
 *    <script src="seasonal-theme.js"></script>
 */
(function () {
  "use strict";

  var STORAGE_KEY = "siteTheme";
  var THEMES = [
    { id: "auto",      label: "Auto (by date)" },
    { id: "light",     label: "Light" },
    { id: "dark",      label: "Dark" },
    { id: "christmas", label: "Christmas" },
    { id: "newyear",   label: "New Year" }
  ];

  /* ---------- date logic (uses the visitor's local time, every year) ---------- */
  function seasonalTheme(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    if (m === 12 && day >= 17 && day <= 30) return "christmas";
    if ((m === 12 && day === 31) || (m === 1 && day === 1)) return "newyear";
    return "light";
  }
  function getChoice() {
    try { return localStorage.getItem(STORAGE_KEY) || "auto"; } catch (e) { return "auto"; }
  }
  function setChoice(v) {
    try { localStorage.setItem(STORAGE_KEY, v); } catch (e) {}
  }
  function resolve(choice) { return choice === "auto" ? seasonalTheme() : choice; }

  /* ---------- decorative SVG ---------- */
  var treeTile = (function () {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="110" viewBox="0 0 520 110">' +
      // back trees
      '<g fill="#3346b8">' +
      '<path d="M40 100 L70 40 L100 100Z M48 70 L70 22 L92 70Z"/>' +
      '<path d="M210 100 L245 30 L280 100Z M220 62 L245 14 L270 62Z"/>' +
      '<path d="M400 100 L430 46 L460 100Z M408 72 L430 28 L452 72Z"/>' +
      '</g>' +
      // front trees
      '<g fill="#2a3a9e">' +
      '<path d="M130 104 L152 62 L174 104Z M136 80 L152 46 L168 80Z"/>' +
      '<path d="M320 104 L346 56 L372 104Z M327 78 L346 38 L365 78Z"/>' +
      '<path d="M480 104 L498 70 L516 104Z"/>' +
      '</g>' +
      // snow hill
      '<path d="M0 96 Q65 82 130 94 T260 94 T390 93 T520 96 V110 H0Z" fill="#f4f8ff"/>' +
      '</svg>';
    return "url(\"data:image/svg+xml;utf8," + encodeURIComponent(svg) + "\")";
  })();

  var sleighSvg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 46" width="170" height="46" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    // reindeer 1
    '<g transform="translate(0,2)"><ellipse cx="22" cy="24" rx="10" ry="4.5" fill="#fff"/>' +
    '<path d="M31 22 L37 14"/><circle cx="39" cy="12" r="3" fill="#fff"/>' +
    '<path d="M38 9 L36 3 M36 3 L33 4 M36 3 L38 0 M41 9 L43 3 M43 3 L46 4"/>' +
    '<path d="M14 28 L12 38 M19 28 L19 38 M26 28 L28 38 M31 27 L35 36"/></g>' +
    // reindeer 2
    '<g transform="translate(48,4)"><ellipse cx="22" cy="24" rx="10" ry="4.5" fill="#fff"/>' +
    '<path d="M31 22 L37 14"/><circle cx="39" cy="12" r="3" fill="#fff"/>' +
    '<path d="M38 9 L36 3 M36 3 L33 4 M36 3 L38 0 M41 9 L43 3 M43 3 L46 4"/>' +
    '<path d="M14 28 L12 38 M19 28 L19 38 M26 28 L28 38 M31 27 L35 36"/></g>' +
    // harness
    '<path d="M70 28 L112 34" stroke-width="1"/>' +
    // sleigh
    '<path d="M108 30 H146 Q152 30 152 24 V20 L146 26 H114 Z" fill="#fff"/>' +
    '<path d="M104 42 Q104 38 110 38 H150 Q158 38 158 30"/>' +
    '<circle cx="128" cy="22" r="3.2" fill="#fff"/><path d="M125 22 L131 18 L131 22" fill="#fff"/>' +
    '</svg>';

  /* ---------- CSS ---------- */
  var css = [
    /* palette button + menu (always available) */
    "#themeBtn{position:fixed;left:12px;top:12px;z-index:10000;width:42px;height:42px;border-radius:50%;",
    "border:1px solid rgba(0,0,0,.15);background:rgba(255,255,255,.55);color:#333;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:.75;cursor:pointer;display:flex;align-items:center;justify-content:center;",
    "box-shadow:0 2px 8px rgba(0,0,0,.18);padding:0;transition:transform .15s,opacity .15s}",
    "#themeBtn:hover,#themeBtn[aria-expanded=true]{transform:scale(1.06);opacity:1}",
    "#themeBtn:focus-visible,#themeMenu button:focus-visible{outline:3px solid #ffd166;outline-offset:2px}",
    "#themeBtn svg{width:22px;height:22px}",
    "#themeMenu{position:fixed;left:12px;top:62px;z-index:10000;min-width:190px;transform-origin:top left;padding:6px;border-radius:12px;",
    "background:rgba(255,255,255,.88);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#222;border:1px solid rgba(0,0,0,.15);box-shadow:0 6px 24px rgba(0,0,0,.3);display:none;font:14px Arial,sans-serif}",
    "#themeMenu.open{display:block}",
    "#themeMenu .tm-title{padding:6px 10px 4px;font-weight:bold;font-size:12px;opacity:.65}",
    "#themeMenu button{display:flex;width:100%;align-items:center;gap:8px;text-align:left;border:0;background:none;color:inherit;",
    "font:inherit;padding:8px 10px;border-radius:8px;cursor:pointer}",
    "#themeMenu button:hover{background:rgba(120,120,120,.18)}",
    "#themeMenu button .dot{width:10px;height:10px;border-radius:50%;border:2px solid currentColor;flex:none}",
    "#themeMenu button[aria-checked=true] .dot{background:currentColor}",
    "#themeMenu .tm-note{padding:4px 10px 6px;font-size:11px;opacity:.6}",

    /* decoration layers */
    "#themeDecor{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;display:none}",
    "#themeDecor canvas{position:absolute;inset:0;width:100%;height:100%}",
    "#themeSleigh{position:absolute;top:10px;left:0;width:170px;opacity:.9;animation:sleighFly 48s linear infinite;display:none}",
    "@keyframes sleighFly{from{transform:translateX(-200px)}to{transform:translateX(100vw)}}",
    "#themeTrees{position:absolute;left:0;right:0;bottom:0;height:110px;background-image:" + treeTile + ";background-repeat:repeat-x;background-position:bottom left;background-size:auto 110px;display:none}",
    "html.theme-christmas #themeDecor,html.theme-newyear #themeDecor{display:block}",
    "html.theme-christmas #themeSleigh,html.theme-christmas #themeTrees{display:block}",
    "#themeGreeting{display:none;text-align:center;font-weight:bold;font-size:1.3rem;margin:6px 0 0}",
    "html.theme-christmas #themeGreeting,html.theme-newyear #themeGreeting{display:block}",
    "html.theme-christmas body,html.theme-newyear body{padding-bottom:120px}",

    /* ===== CHRISTMAS ===== */
    "html.theme-christmas{background:linear-gradient(180deg,#1b2678 0%,#2a3aa8 55%,#3547bd 100%) fixed;color-scheme:dark}",
    "html.theme-christmas body{background:transparent;color:#f3f6ff}",
    "html.theme-christmas a{color:#a9d4ff}",
    "html.theme-christmas a:visited{color:#d7c2ff}",
    "html.theme-christmas a:hover{color:#fff}",
    "html.theme-christmas h1,html.theme-christmas h2{color:#fff;text-shadow:0 1px 8px rgba(10,15,70,.6)}",
    "html.theme-christmas #themeGreeting{color:#ffe08a}",
    "html.theme-christmas .milestone-banner{color:#ffe08a;background:rgba(255,224,138,.08);border-color:#ffe08a;box-shadow:0 4px 20px rgba(255,224,138,.18)}",
    "html.theme-christmas .section{background:rgba(12,20,90,.38);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:6px 16px 16px;backdrop-filter:blur(2px)}",
    "html.theme-christmas .thumb{border-radius:6px;border:1px solid rgba(255,255,255,.25)}",
    "html.theme-christmas #search{background:#fff;color:#111;border:2px solid #a9d4ff;border-radius:8px}",
    "html.theme-christmas span[style*='color: red']{color:#ff9aa2!important}",
    "html.theme-christmas span[style*='LightBlue']{color:#bfe3ff!important}",

    /* ===== NEW YEAR ===== */
    "html.theme-newyear{background:#000;color-scheme:dark}",
    "html.theme-newyear body{background:transparent;color:#f2f2f2}",
    "html.theme-newyear a{color:#ffd166}",
    "html.theme-newyear a:visited{color:#ffb3d9}",
    "html.theme-newyear a:hover{color:#fff}",
    "html.theme-newyear h1,html.theme-newyear h2{color:#fff}",
    "html.theme-newyear #themeGreeting{color:#ffd166;text-shadow:0 0 14px rgba(255,209,102,.7)}",
    "html.theme-newyear .milestone-banner{color:#ffd166;background:rgba(255,209,102,.07);border-color:#ffd166;box-shadow:0 0 22px rgba(255,209,102,.25)}",
    "html.theme-newyear .section{background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:6px 16px 16px}",
    "html.theme-newyear .thumb{border-radius:6px;border:1px solid rgba(255,255,255,.25)}",
    "html.theme-newyear #search{background:#111;color:#fff;border:2px solid #ffd166;border-radius:8px}",
    "html.theme-newyear span[style*='color: red']{color:#ff7b7b!important}",

    /* ===== DARK (manual) ===== */
    "html.theme-dark{background:#0e1117;color-scheme:dark}",
    "html.theme-dark body{background:#0e1117;color:#e6e6e6}",
    "html.theme-dark a{color:#7db7ff}",
    "html.theme-dark a:visited{color:#c8a8ff}",
    "html.theme-dark .milestone-banner{background:rgba(230,57,70,.12)}",
    "html.theme-dark #search{background:#1b212c;color:#fff;border:1px solid #445}",
    "html.theme-dark span[style*='color: red']{color:#ff7b7b!important}",

    /* dark menus for dark themes */
    "html.theme-christmas #themeBtn{background:rgba(53,71,189,.55);color:#fff;border-color:rgba(255,255,255,.4)}",
    "html.theme-newyear #themeBtn,html.theme-dark #themeBtn{background:rgba(26,26,26,.55);color:#fff;border-color:rgba(255,255,255,.3)}",
    "html.theme-christmas #themeMenu{background:rgba(31,44,140,.9);color:#fff;border-color:rgba(255,255,255,.3)}",
    "html.theme-newyear #themeMenu,html.theme-dark #themeMenu{background:rgba(21,21,21,.9);color:#fff;border-color:rgba(255,255,255,.25)}",

    "@media (prefers-reduced-motion:reduce){#themeSleigh{animation:none;left:calc(50% - 85px)}}",
    "@media (max-width:600px){#themeSleigh{width:120px}html.theme-christmas body,html.theme-newyear body{padding-bottom:110px}}"
  ].join("\n");

  var style = document.createElement("style");
  style.id = "themeStyle";
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- DOM ---------- */
  var decor = document.createElement("div");
  decor.id = "themeDecor";
  decor.setAttribute("aria-hidden", "true");
  decor.innerHTML = '<canvas id="themeCanvas"></canvas><div id="themeTrees"></div><div id="themeSleigh">' + sleighSvg + "</div>";
  document.body.appendChild(decor);
  var canvas = document.getElementById("themeCanvas");
  var ctx = canvas.getContext("2d");

  var greeting = document.createElement("p");
  greeting.id = "themeGreeting";
  var h1 = document.querySelector("header h1");
  if (h1 && h1.parentNode) h1.parentNode.insertBefore(greeting, h1.nextSibling);

  var btn = document.createElement("button");
  btn.id = "themeBtn";
  btn.type = "button";
  btn.setAttribute("aria-label", "Change theme");
  btn.setAttribute("aria-haspopup", "true");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/>' +
    '<circle cx="7.5" cy="11" r="1.1" fill="currentColor"/><circle cx="10.5" cy="7" r="1.1" fill="currentColor"/><circle cx="15" cy="7.5" r="1.1" fill="currentColor"/></svg>';
  document.body.appendChild(btn);

  var menu = document.createElement("div");
  menu.id = "themeMenu";
  menu.setAttribute("role", "menu");
  document.body.appendChild(menu);

  function renderMenu() {
    var cur = getChoice();
    var html = '<div class="tm-title">Theme</div>';
    THEMES.forEach(function (t) {
      html += '<button type="button" role="menuitemradio" data-theme="' + t.id + '" aria-checked="' + (cur === t.id) + '">' +
        '<span class="dot"></span>' + t.label + "</button>";
    });
    html += '<div class="tm-note">Auto: Christmas 17–30 Dec, New Year 31 Dec–1 Jan.</div>';
    menu.innerHTML = html;
  }

  function toggleMenu(open) {
    var willOpen = typeof open === "boolean" ? open : !menu.classList.contains("open");
    menu.classList.toggle("open", willOpen);
    btn.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) renderMenu();
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); toggleMenu(); });
  menu.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-theme]");
    if (!b) return;
    setChoice(b.getAttribute("data-theme"));
    applyTheme();
    renderMenu();
  });
  document.addEventListener("click", function (e) {
    if (!menu.contains(e.target) && e.target !== btn) toggleMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { toggleMenu(false); btn.focus(); }
  });

  /* ---------- animation ---------- */
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = 1, raf = null, mode = null;
  var flakes = [], rockets = [], sparks = [], nextLaunch = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === "christmas") initSnow();
  }
  window.addEventListener("resize", resize);

  function initSnow() {
    var n = Math.round(Math.min(140, Math.max(40, W / 10)));
    if (reduceMotion) n = Math.round(n / 3);
    flakes = [];
    for (var i = 0; i < n; i++) flakes.push(newFlake(true));
  }
  function newFlake(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: 0.8 + Math.random() * 2.6,
      vy: 0.4 + Math.random() * 1.1,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.02,
      a: 0.5 + Math.random() * 0.5
    };
  }
  function drawSnow() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (!reduceMotion) {
        f.sway += f.swaySpeed;
        f.x += Math.sin(f.sway) * 0.5;
        f.y += f.vy;
      }
      if (f.y > H + 5) flakes[i] = f = newFlake(false);
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  var palette = [
    [255, 209, 102], [255, 99, 132], [90, 200, 250], [160, 120, 255],
    [120, 255, 170], [255, 255, 255], [255, 150, 60]
  ];
  function launch() {
    var c = palette[(Math.random() * palette.length) | 0];
    rockets.push({
      x: W * (0.1 + Math.random() * 0.8), y: H + 5,
      vx: (Math.random() - 0.5) * 1.2,
      vy: -(H / 55 + Math.random() * (H / 110)),
      targetY: H * (0.15 + Math.random() * 0.35),
      c: c
    });
  }
  /* Each shape returns unit-ish vectors [vx, vy]; speed is applied in explode() */
  var SHAPES = {
    sphere: function () {
      var n = 90, a = [];
      for (var i = 0; i < n; i++) {
        var ang = Math.random() * 6.2832, sp = Math.sqrt(Math.random());
        a.push([Math.cos(ang) * sp, Math.sin(ang) * sp]);
      }
      return a;
    },
    ring: function () {
      var n = 60, a = [];
      for (var i = 0; i < n; i++) a.push([Math.cos(i / n * 6.2832), Math.sin(i / n * 6.2832)]);
      return a;
    },
    doubleRing: function () {
      var n = 44, a = [];
      for (var i = 0; i < n; i++) {
        var t = i / n * 6.2832;
        a.push([Math.cos(t), Math.sin(t)], [Math.cos(t) * 0.55, Math.sin(t) * 0.55]);
      }
      return a;
    },
    heart: function () {
      var n = 90, a = [];
      for (var i = 0; i < n; i++) {
        var t = i / n * 6.2832;
        var x = 16 * Math.pow(Math.sin(t), 3);
        var y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        a.push([x / 17, y / 17]);
      }
      return a;
    },
    star: function () {
      var pts = [], i;
      for (i = 0; i < 5; i++) {
        var o = -Math.PI / 2 + i * 2 * Math.PI / 5;
        pts.push([Math.cos(o), Math.sin(o)]);
      }
      var order = [0, 2, 4, 1, 3, 0], a = [];
      for (i = 0; i < 5; i++) {
        var p = pts[order[i]], q = pts[order[i + 1]];
        for (var k = 0; k < 14; k++) {
          var f = k / 14;
          a.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
        }
      }
      return a;
    },
    spiral: function () {
      var n = 100, a = [];
      for (var i = 0; i < n; i++) {
        var f = i / n, t = f * 6.2832 * 2.5;
        a.push([Math.cos(t) * f, Math.sin(t) * f]);
      }
      return a;
    },
    saturn: function () {
      var a = [], i, t;
      for (i = 0; i < 36; i++) { t = i / 36 * 6.2832; a.push([Math.cos(t) * 0.45, Math.sin(t) * 0.45]); }
      for (i = 0; i < 56; i++) {
        t = i / 56 * 6.2832;
        var x = Math.cos(t) * 1.05, y = Math.sin(t) * 0.22;
        a.push([x * 0.9659 - y * 0.2588, x * 0.2588 + y * 0.9659]); // ring tilted 15°
      }
      return a;
    },
    smiley: function () {
      var a = [], i, t;
      for (i = 0; i < 48; i++) { t = i / 48 * 6.2832; a.push([Math.cos(t), Math.sin(t)]); }
      for (i = 0; i < 18; i++) { t = 0.25 * Math.PI + i / 17 * 0.5 * Math.PI; a.push([Math.cos(t) * 0.6, Math.sin(t) * 0.6]); }
      for (i = 0; i < 4; i++) {
        a.push([-0.32 + Math.random() * 0.08, -0.3 + Math.random() * 0.08]);
        a.push([0.32 + Math.random() * 0.08, -0.3 + Math.random() * 0.08]);
      }
      return a;
    }
  };
  var SHAPE_NAMES = ["ring", "doubleRing", "heart", "heart", "star", "star", "spiral", "saturn", "smiley"];
  var SHAPED_CHANCE = 0.5; // chance a burst is a pattern; otherwise a classic sphere or willow

  function explode(x, y, c) {
    var name = Math.random() < SHAPED_CHANCE
      ? SHAPE_NAMES[(Math.random() * SHAPE_NAMES.length) | 0]
      : (Math.random() < 0.3 ? "willow" : "sphere");
    var willow = name === "willow";
    var vecs = SHAPES[willow ? "sphere" : name]();
    var shaped = name !== "sphere" && !willow;
    var base = shaped ? 3.6 : 4.2;
    var two = !shaped && Math.random() < 0.3 ? palette[(Math.random() * palette.length) | 0] : null;
    if (name === "heart") c = [255, 70, 110];
    if (name === "star") c = [255, 220, 90];
    if (willow) c = [255, 200, 90];
    // random tilt (up to ~±40° for most shapes, ±28° for the heart), size and slight stretch
    var maxTilt = name === "heart" ? 0.5 : 0.7;
    var tilt = (Math.random() * 2 - 1) * maxTilt;
    var cs = Math.cos(tilt), sn = Math.sin(tilt);
    var size = 0.85 + Math.random() * 0.35;
    var sx = 0.9 + Math.random() * 0.2, sy = 0.9 + Math.random() * 0.2;
    if (shaped) {
      // nudge the burst centre a little so it is not always where the rocket stopped
      x += (Math.random() * 2 - 1) * 24;
      y += (Math.random() * 2 - 1) * 18;
      base *= size;
    }
    for (var i = 0; i < vecs.length; i++) {
      var sp = base * (shaped ? 1 : 0.35 + Math.random() * 0.65);
      var ux = vecs[i][0], uy = vecs[i][1];
      if (shaped) {
        ux *= sx; uy *= sy;
        var rx = ux * cs - uy * sn, ry = ux * sn + uy * cs;
        ux = rx + (Math.random() - 0.5) * 0.05;
        uy = ry + (Math.random() - 0.5) * 0.05;
      }
      sparks.push({
        x: x, y: y, vx: ux * sp, vy: uy * sp,
        life: 1,
        decay: shaped ? 0.011 : willow ? 0.0045 : 0.008 + Math.random() * 0.012,
        g: willow ? 0.05 : shaped ? 0.018 : 0.035,
        c: two && i % 2 ? two : c
      });
    }
  }
  function drawFireworks(t) {
    // fade previous frame to leave trails
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.14)"; // lower = longer trails
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";

    if (t > nextLaunch) {
      launch();
      if (Math.random() < 0.4) launch();
      nextLaunch = t + 500 + Math.random() * 900;
    }
    var i, r, s;
    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i];
      r.x += r.vx; r.y += r.vy; r.vy += 0.06;
      ctx.fillStyle = "rgb(" + r.c.join(",") + ")";
      ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, 6.2832); ctx.fill();
      if (r.y <= r.targetY || r.vy >= -1) { explode(r.x, r.y, r.c); rockets.splice(i, 1); }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i];
      s.vx *= 0.985; s.vy = s.vy * 0.985 + s.g;
      s.x += s.vx; s.y += s.vy; s.life -= s.decay;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = "rgba(" + s.c.join(",") + "," + s.life.toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function loop(t) {
    if (mode === "christmas") drawSnow();
    else if (mode === "newyear") drawFireworks(t);
    else { raf = null; return; }
    raf = requestAnimationFrame(loop);
  }
  function startAnim() {
    resize();
    rockets = []; sparks = []; nextLaunch = 0;
    ctx.clearRect(0, 0, W, H);
    if (mode === "christmas") initSnow();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function stopAnim() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    ctx.clearRect(0, 0, W, H);
  }

  /* ---------- apply ---------- */
  function applyTheme() {
    var theme = resolve(getChoice());
    var root = document.documentElement;
    THEMES.forEach(function (t) { root.classList.remove("theme-" + t.id); });
    root.classList.add("theme-" + theme);

    var now = new Date();
    if (theme === "christmas") greeting.textContent = "🎄 Merry Christmas! Glad you're having a lovely time!";
    else if (theme === "newyear") {
      var yr = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
      greeting.textContent = "🎆 Happy New Year " + yr + "! Horray!!";
    }

    if (theme === mode) return;
    mode = theme;
    if (theme === "christmas" || theme === "newyear") startAnim();
    else stopAnim();
  }

  applyTheme();
  // keep "Auto" correct if the page stays open past midnight
  setInterval(function () { if (getChoice() === "auto") applyTheme(); }, 60000);
})();
