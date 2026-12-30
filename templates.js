/* ============================================================
   templates.js — procedural Red Alert 2 inspired scenes.
   Every template is an original SVG built in code (no game
   assets). Each scene is 1200x900 (4:3, very RA2).
   ============================================================ */

(function (global) {
  "use strict";

  // Deterministic PRNG so scenes render identically every time.
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Five-pointed star polygon points.
  function starPoints(cx, cy, outer, inner, points, rot) {
    points = points || 5;
    rot = rot === undefined ? -Math.PI / 2 : rot;
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const angle = rot + (Math.PI / points) * i;
      pts.push((cx + r * Math.cos(angle)).toFixed(1) + "," + (cy + r * Math.sin(angle)).toFixed(1));
    }
    return pts.join(" ");
  }

  function star(cx, cy, outer, fill, extra) {
    return '<polygon points="' + starPoints(cx, cy, outer, outer * 0.42) + '" fill="' + fill + '" ' + (extra || "") + "/>";
  }

  function randDots(rand, count, opts) {
    let out = "";
    for (let i = 0; i < count; i++) {
      const x = (rand() * opts.w).toFixed(1);
      const y = (opts.y0 + rand() * (opts.y1 - opts.y0)).toFixed(1);
      const r = (opts.rmin + rand() * (opts.rmax - opts.rmin)).toFixed(2);
      const o = (opts.omin + rand() * (opts.omax - opts.omin)).toFixed(2);
      out += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + opts.fill + '" opacity="' + o + '"/>';
    }
    return out;
  }

  function skyline(rand, opts) {
    let out = "";
    let x = -20;
    while (x < opts.w + 20) {
      const bw = 45 + rand() * 110;
      const bh = opts.hmin + rand() * (opts.hmax - opts.hmin);
      const y = opts.ground - bh;
      out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) +
        '" height="' + (bh + 10).toFixed(1) + '" fill="' + opts.fill + '"/>';
      // lit windows
      const cols = Math.max(1, Math.floor(bw / 26));
      const rows = Math.max(1, Math.floor(bh / 34));
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if (rand() < opts.litChance) {
            const wx = x + 8 + c * 26;
            const wy = y + 10 + r * 34;
            out += '<rect x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="7" height="9" fill="' +
              opts.windowFill + '" opacity="' + (0.5 + rand() * 0.5).toFixed(2) + '"/>';
          }
        }
      }
      x += bw + 6 + rand() * 30;
    }
    return out;
  }

  function spiralPoints(cx, cy, turns, r0, r1, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      const r = r0 + (r1 - r0) * t;
      pts.push((cx + r * Math.cos(angle)).toFixed(1) + "," + (cy + r * Math.sin(angle)).toFixed(1));
    }
    return pts.join(" ");
  }

  function jaggedBolt(x1, y1, x2, y2, segments, spread, rand) {
    const pts = [[x1, y1]];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const mx = x1 + (x2 - x1) * t + (rand() - 0.5) * spread;
      const my = y1 + (y2 - y1) * t + (rand() - 0.5) * spread;
      pts.push([mx, my]);
    }
    pts.push([x2, y2]);
    return pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
  }

  const W = 1200, H = 900;

  function svgWrap(defs, body) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '">' +
      "<defs>" + defs + "</defs>" + body + "</svg>";
  }

  const glowFilter = '<filter id="glow" x="-60%" y="-60%" width="220%" height="220%">' +
    '<feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';

  const softGlow = '<filter id="softglow" x="-80%" y="-80%" width="260%" height="260%">' +
    '<feGaussianBlur stdDeviation="16"/></filter>';

  const hazardPattern = '<pattern id="hazard" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
    '<rect width="28" height="56" fill="#e8b84b"/><rect x="28" width="28" height="56" fill="#101010"/></pattern>';

  const hexPattern = '<pattern id="hex" width="46" height="52" patternUnits="userSpaceOnUse">' +
    '<path d="M23 3 L42 14 L42 38 L23 49 L4 38 L4 14 Z" fill="none" stroke="rgba(255,90,100,0.28)" stroke-width="1.4"/></pattern>';

  const scanPattern = '<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">' +
    '<rect width="4" height="2" fill="rgba(0,0,0,0.10)"/></pattern>';

  /* ---------------- 1. KIROV ---------------- */

  function kirov() {
    const rand = mulberry32(1950);
    let defs =
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#05060f"/><stop offset="0.55" stop-color="#1c0a1c"/>' +
      '<stop offset="0.85" stop-color="#43101c"/><stop offset="1" stop-color="#5c1520"/></linearGradient>' +
      '<linearGradient id="hull" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#59616f"/><stop offset="0.5" stop-color="#2c333f"/><stop offset="1" stop-color="#0e1117"/></linearGradient>' +
      '<radialGradient id="moon" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#f4ead2"/><stop offset="0.8" stop-color="#cfc4a8"/><stop offset="1" stop-color="#cfc4a8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="eng" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#ff5a4d"/><stop offset="1" stop-color="#ff5a4d" stop-opacity="0"/></radialGradient>' +
      glowFilter + scanPattern;

    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#sky)"/>';
    body += randDots(rand, 90, { w: W, y0: 10, y1: 520, rmin: 0.6, rmax: 2.1, omin: 0.25, omax: 0.9, fill: "#dfe6ff" });
    // pale moon
    body += '<circle cx="150" cy="150" r="120" fill="url(#moon)" opacity="0.9"/>';
    body += '<circle cx="150" cy="150" r="58" fill="#e9dfc6"/>';
    body += '<circle cx="132" cy="138" r="10" fill="#cfc4a8" opacity="0.7"/><circle cx="168" cy="162" r="7" fill="#cfc4a8" opacity="0.6"/><circle cx="150" cy="176" r="5" fill="#cfc4a8" opacity="0.5"/>';
    // searchlight beams from the ground
    body += '<polygon points="120,900 260,900 560,120 470,120" fill="rgba(255,240,200,0.05)"/>';
    body += '<polygon points="1080,900 940,900 660,140 750,140" fill="rgba(255,240,200,0.05)"/>';
    // city skyline
    body += skyline(rand, { w: W, ground: 900, hmin: 90, hmax: 280, fill: "#05070c", windowFill: "#ffd98a", litChance: 0.16 });
    // Kirov airship
    body += '<ellipse cx="600" cy="330" rx="415" ry="118" fill="url(#hull)" stroke="#04060a" stroke-width="3"/>';
    // panel lines
    body += '<path d="M220 300 Q600 240 985 300" stroke="rgba(0,0,0,0.35)" stroke-width="2" fill="none"/>';
    body += '<path d="M210 355 Q600 420 990 355" stroke="rgba(0,0,0,0.35)" stroke-width="2" fill="none"/>';
    // tail fins (crossed)
    body += '<polygon points="935,265 1075,175 1100,265 975,315" fill="#1b212c" stroke="#04060a" stroke-width="2"/>';
    body += '<polygon points="935,395 1075,485 1100,395 975,345" fill="#141922" stroke="#04060a" stroke-width="2"/>';
    body += '<polygon points="960,310 1090,310 1090,350 960,350" fill="#0e1219"/>';
    // gondola
    body += '<rect x="505" y="440" width="190" height="48" rx="10" fill="#0c0f15" stroke="#04060a" stroke-width="2"/>';
    for (let i = 0; i < 5; i++) {
      body += '<rect x="' + (520 + i * 34) + '" y="456" width="14" height="12" fill="#ffd98a" opacity="0.9"/>';
    }
    body += '<line x1="530" y1="440" x2="540" y2="415" stroke="#0c0f15" stroke-width="5"/>';
    body += '<line x1="670" y1="440" x2="660" y2="415" stroke="#0c0f15" stroke-width="5"/>';
    // red star on the nose
    body += star(255, 330, 46, "#d21f2b", 'filter="url(#glow)"');
    // engine glow at the tail
    body += '<ellipse cx="1035" cy="330" rx="90" ry="60" fill="url(#eng)" opacity="0.8"/>';
    body += '<circle cx="1010" cy="310" r="9" fill="#ff8a7a" filter="url(#glow)"/>';
    body += '<circle cx="1030" cy="345" r="9" fill="#ff8a7a" filter="url(#glow)"/>';
    // belly running lights
    for (let i = 0; i < 9; i++) {
      const lx = 300 + i * 75;
      body += '<circle cx="' + lx + '" cy="' + (430 - Math.abs(i - 4) * 4) + '" r="3.4" fill="#ffd98a" opacity="0.85"/>';
    }
    // spotlight cone from gondola to the city
    body += '<polygon points="560,488 660,488 900,900 320,900" fill="rgba(255,240,200,0.06)"/>';
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 2. TESLA ---------------- */

  function tesla() {
    const rand = mulberry32(2001);
    let defs =
      '<linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#04070f"/><stop offset="0.6" stop-color="#0a1226"/><stop offset="1" stop-color="#12203e"/></linearGradient>' +
      '<radialGradient id="tg" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="rgba(127,219,255,0.5)"/><stop offset="1" stop-color="rgba(127,219,255,0)"/></radialGradient>' +
      glowFilter + scanPattern;

    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#tsky)"/>';
    body += randDots(rand, 55, { w: W, y0: 10, y1: 420, rmin: 0.5, rmax: 1.8, omin: 0.2, omax: 0.8, fill: "#cfe4ff" });
    // distant city
    body += skyline(rand, { w: W, ground: 720, hmin: 60, hmax: 200, fill: "#060a14", windowFill: "#9fd4ff", litChance: 0.1 });
    // ground
    body += '<rect x="0" y="720" width="' + W + '" height="180" fill="#04060c"/>';
    for (let i = 0; i < 4; i++) {
      body += '<line x1="0" y1="' + (750 + i * 40) + '" x2="' + W + '" y2="' + (750 + i * 40) + '" stroke="rgba(127,219,255,0.08)" stroke-width="2"/>';
    }
    // ambient glow behind the coil
    body += '<circle cx="350" cy="430" r="300" fill="url(#tg)" opacity="0.7"/>';
    // tesla coil tower
    body += '<polygon points="240,720 460,720 425,560 275,560" fill="#0d1420" stroke="#03050a" stroke-width="2"/>';
    body += '<rect x="318" y="380" width="64" height="190" fill="#111a2a" stroke="#03050a" stroke-width="2"/>';
    for (let i = 0; i < 6; i++) {
      const ry = 400 + i * 26;
      const rx = 52 - i * 3;
      body += '<ellipse cx="350" cy="' + ry + '" rx="' + rx + '" ry="9" fill="#1b2740" stroke="rgba(127,219,255,0.35)" stroke-width="1.5"/>';
    }
    body += '<ellipse cx="350" cy="368" rx="86" ry="24" fill="#22304c" stroke="#7fdbff" stroke-width="2.5" filter="url(#glow)"/>';
    // arcs from the coil
    body += '<polyline points="' + jaggedBolt(350, 350, 120, 90, 9, 90, rand) + '" fill="none" stroke="#7fdbff" stroke-width="3.5" filter="url(#glow)" opacity="0.95"/>';
    body += '<polyline points="' + jaggedBolt(350, 350, 620, 60, 9, 90, rand) + '" fill="none" stroke="#7fdbff" stroke-width="3" filter="url(#glow)" opacity="0.8"/>';
    body += '<polyline points="' + jaggedBolt(350, 350, 90, 420, 8, 70, rand) + '" fill="none" stroke="#aee9ff" stroke-width="2.5" filter="url(#glow)" opacity="0.7"/>';
    body += '<polyline points="' + jaggedBolt(350, 350, 640, 330, 8, 70, rand) + '" fill="none" stroke="#aee9ff" stroke-width="2.5" filter="url(#glow)" opacity="0.7"/>';
    // arc down to the tank
    body += '<polyline points="' + jaggedBolt(350, 368, 830, 640, 12, 60, rand) + '" fill="none" stroke="#7fdbff" stroke-width="4" filter="url(#glow)"/>';
    body += '<polyline points="' + jaggedBolt(350, 368, 830, 640, 12, 40, rand) + '" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.9"/>';
    // tesla tank silhouette
    body += '<polygon points="660,700 1030,700 1065,742 1010,768 690,768 645,735" fill="#0a0f18" stroke="#03050a" stroke-width="2"/>';
    body += '<rect x="780" y="648" width="150" height="54" rx="8" fill="#0d131f" stroke="#03050a" stroke-width="2"/>';
    body += '<line x1="855" y1="648" x2="855" y2="585" stroke="#0d131f" stroke-width="8"/>';
    body += '<ellipse cx="855" cy="580" rx="34" ry="12" fill="#16233a" stroke="#7fdbff" stroke-width="2" filter="url(#glow)"/>';
    body += '<rect x="668" y="756" width="376" height="34" rx="17" fill="#070b12"/>';
    for (let i = 0; i < 6; i++) {
      body += '<circle cx="' + (700 + i * 62) + '" cy="773" r="10" fill="#101826" stroke="#1d2a40" stroke-width="2"/>';
    }
    // electric glow under the tank
    body += '<ellipse cx="855" cy="790" rx="220" ry="26" fill="rgba(127,219,255,0.14)" filter="url(#softglow)"/>';
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 3. YURI ---------------- */

  function yuri() {
    const rand = mulberry32(1999);
    let defs =
      '<radialGradient id="ysky" cx="0.5" cy="0.42" r="0.75">' +
      '<stop offset="0" stop-color="#31104a"/><stop offset="0.55" stop-color="#180726"/><stop offset="1" stop-color="#0a0313"/></radialGradient>' +
      '<radialGradient id="yglow" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="rgba(124,252,154,0.4)"/><stop offset="1" stop-color="rgba(124,252,154,0)"/></radialGradient>' +
      glowFilter + scanPattern;

    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#ysky)"/>';
    // expanding mind-control rings
    for (let i = 0; i < 5; i++) {
      body += '<circle cx="600" cy="380" r="' + (150 + i * 78) + '" fill="none" stroke="rgba(124,252,154,' + (0.22 - i * 0.035).toFixed(3) + ')" stroke-width="2.5"/>';
    }
    body += '<circle cx="600" cy="380" r="330" fill="url(#yglow)" opacity="0.8"/>';
    body += randDots(rand, 40, { w: W, y0: 20, y1: 300, rmin: 0.6, rmax: 2, omin: 0.15, omax: 0.6, fill: "#c9a6ff" });
    // floating yuri silhouette
    body += '<ellipse cx="600" cy="560" rx="150" ry="90" fill="#0b0514"/>'; // shoulders/robe
    body += '<rect x="576" y="440" width="48" height="70" fill="#0b0514"/>'; // neck
    body += '<ellipse cx="600" cy="380" rx="58" ry="70" fill="#0b0514"/>'; // head
    // bald shine
    body += '<path d="M560 350 Q600 318 640 350" stroke="rgba(124,252,154,0.35)" stroke-width="3" fill="none"/>';
    // glowing eyes
    body += '<circle cx="580" cy="382" r="5" fill="#7cfc9a" filter="url(#glow)"/>';
    body += '<circle cx="622" cy="382" r="5" fill="#7cfc9a" filter="url(#glow)"/>';
    // spiral above the head
    body += '<polyline points="' + spiralPoints(600, 210, 2.6, 8, 62, 90) + '" fill="none" stroke="#7cfc9a" stroke-width="4.5" filter="url(#glow)" opacity="0.95"/>';
    // orbiting psi emblems
    for (let i = 0; i < 3; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.4;
      const px = 600 + Math.cos(angle) * 250;
      const py = 380 + Math.sin(angle) * 190;
      body += '<g transform="translate(' + px.toFixed(1) + "," + py.toFixed(1) + ')" filter="url(#glow)">' +
        '<path d="M-14 14 L-14 -2 Q-14 -16 0 -16 Q14 -16 14 -2 L14 14" fill="none" stroke="#7cfc9a" stroke-width="4"/>' +
        '<line x1="0" y1="-16" x2="0" y2="16" stroke="#7cfc9a" stroke-width="4"/></g>';
    }
    // crowd of mind-controlled conscripts
    body += '<rect x="0" y="700" width="' + W + '" height="200" fill="#070310"/>';
    for (let row = 0; row < 2; row++) {
      const y = 730 + row * 60;
      for (let i = 0; i < 14; i++) {
        const x = 40 + i * 86 + (row % 2) * 40;
        body += '<circle cx="' + x + '" cy="' + y + '" r="17" fill="#0d0618"/>';
        body += '<rect x="' + (x - 20) + '" y="' + (y + 12) + '" width="40" height="46" rx="8" fill="#0d0618"/>';
        body += '<circle cx="' + (x - 6) + '" cy="' + (y - 2) + '" r="2.4" fill="#7cfc9a"/>';
        body += '<circle cx="' + (x + 6) + '" cy="' + (y - 2) + '" r="2.4" fill="#7cfc9a"/>';
      }
    }
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 4. ATTACK DOG ---------------- */

  function attackDog() {
    const rand = mulberry32(1998);
    let defs =
      '<linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2a1030"/><stop offset="0.45" stop-color="#8f2320"/>' +
      '<stop offset="0.78" stop-color="#e05a2b"/><stop offset="1" stop-color="#ffb14e"/></linearGradient>' +
      '<radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#fff3d6"/><stop offset="0.7" stop-color="#ffd9a0"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>' +
      scanPattern;

    const DOG = "#0c0812";
    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#dsky)"/>';
    // cloud bands
    body += '<ellipse cx="300" cy="180" rx="260" ry="26" fill="rgba(30,10,25,0.5)"/>';
    body += '<ellipse cx="820" cy="120" rx="300" ry="22" fill="rgba(30,10,25,0.4)"/>';
    body += '<ellipse cx="600" cy="260" rx="420" ry="18" fill="rgba(60,15,25,0.35)"/>';
    // sun at the horizon
    body += '<circle cx="930" cy="640" r="230" fill="url(#sun)" opacity="0.85"/>';
    body += '<circle cx="930" cy="640" r="118" fill="#ffe9c0"/>';
    // ground
    body += '<rect x="0" y="680" width="' + W + '" height="220" fill="#140a10"/>';
    // grass tufts
    for (let i = 0; i < 46; i++) {
      const x = rand() * W;
      const h = 10 + rand() * 22;
      body += '<polygon points="' + (x - 5) + ',682 ' + x + "," + (682 - h) + " " + (x + 5) + ',682" fill="#140a10"/>';
    }
    // barbed-wire fence on the left
    for (let i = 0; i < 4; i++) {
      const x = 60 + i * 74;
      body += '<rect x="' + x + '" y="540" width="11" height="230" fill="' + DOG + '"/>';
    }
    body += '<path d="M40 570 Q200 560 360 572" stroke="' + DOG + '" stroke-width="4" fill="none"/>';
    body += '<path d="M40 620 Q200 610 360 622" stroke="' + DOG + '" stroke-width="4" fill="none"/>';
    body += '<path d="M40 668 Q200 658 360 670" stroke="' + DOG + '" stroke-width="4" fill="none"/>';
    // leaping dog silhouette (composed shapes, all same fill)
    body += '<g fill="' + DOG + '">';
    body += '<ellipse cx="620" cy="520" rx="175" ry="88" transform="rotate(-8 620 520)"/>'; // body
    body += '<ellipse cx="762" cy="498" rx="72" ry="62"/>'; // chest
    body += '<polygon points="780,480 890,418 906,472 812,522"/>'; // neck
    body += '<ellipse cx="866" cy="432" rx="52" ry="42" transform="rotate(-16 866 432)"/>'; // head
    body += '<polygon points="898,418 1002,382 996,420 892,448"/>'; // muzzle (open bark)
    body += '<polygon points="840,398 850,364 864,394"/>'; // ear 1 (pricked)
    body += '<polygon points="864,394 884,368 890,400"/>'; // ear 2 (folded)
    body += '<path d="M498 548 Q382 562 322 502 Q296 472 316 446 Q332 430 348 446 Q332 472 358 496 Q424 540 502 516 Z"/>'; // shepherd tail
    body += '<polygon points="782,540 906,600 894,628 758,572"/>'; // front leg 1
    body += '<polygon points="742,562 846,646 824,668 720,592"/>'; // front leg 2
    body += '<polygon points="478,560 376,662 398,684 512,592"/>'; // hind leg 1
    body += '<polygon points="502,572 430,704 458,718 534,602"/>'; // hind leg 2
    body += "</g>";
    // shadow on the ground
    body += '<ellipse cx="640" cy="700" rx="260" ry="22" fill="rgba(0,0,0,0.45)"/>';
    // motion lines
    body += '<line x1="180" y1="470" x2="330" y2="452" stroke="rgba(255,220,170,0.35)" stroke-width="4"/>';
    body += '<line x1="150" y1="530" x2="300" y2="516" stroke="rgba(255,220,170,0.25)" stroke-width="4"/>';
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 5. IRON CURTAIN ---------------- */

  function ironCurtain() {
    const rand = mulberry32(1997);
    let defs =
      '<linearGradient id="isky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#12030a"/><stop offset="0.6" stop-color="#38060f"/><stop offset="1" stop-color="#5f0d16"/></linearGradient>' +
      '<radialGradient id="domeglow" cx="0.5" cy="0.9" r="0.9">' +
      '<stop offset="0" stop-color="rgba(255,70,80,0.4)"/><stop offset="1" stop-color="rgba(255,70,80,0)"/></radialGradient>' +
      hazardPattern + hexPattern + scanPattern;

    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#isky)"/>';
    body += '<circle cx="600" cy="760" r="520" fill="url(#domeglow)"/>';
    body += randDots(rand, 45, { w: W, y0: 10, y1: 380, rmin: 0.6, rmax: 2, omin: 0.15, omax: 0.7, fill: "#ffb3b8" });
    // hazard bands
    body += '<rect x="0" y="0" width="' + W + '" height="30" fill="url(#hazard)"/>';
    body += '<rect x="0" y="' + (H - 30) + '" width="' + W + '" height="30" fill="url(#hazard)"/>';
    // ground
    body += '<rect x="0" y="760" width="' + W + '" height="140" fill="#0c0407"/>';
    // base silhouette under the dome
    body += '<g fill="#0a0407">';
    body += '<rect x="330" y="620" width="150" height="140"/>';
    body += '<polygon points="330,620 405,560 480,620"/>';
    body += '<rect x="520" y="580" width="170" height="180"/>';
    body += '<rect x="560" y="520" width="34" height="60"/>'; // chimney
    body += '<rect x="730" y="640" width="140" height="120"/>';
    body += '<polygon points="730,640 800,590 870,640"/>';
    body += '<rect x="250" y="680" width="60" height="80"/>';
    body += '<rect x="900" y="680" width="60" height="80"/>';
    body += "</g>";
    // smoke from the chimney
    body += '<circle cx="577" cy="480" r="22" fill="rgba(120,110,120,0.3)"/>';
    body += '<circle cx="590" cy="440" r="16" fill="rgba(120,110,120,0.22)"/>';
    body += '<circle cx="575" cy="408" r="12" fill="rgba(120,110,120,0.15)"/>';
    // the dome
    body += '<path d="M 130 760 A 470 470 0 0 1 1070 760 Z" fill="rgba(210,31,43,0.13)" stroke="#ff4550" stroke-width="5"/>';
    body += '<path d="M 130 760 A 470 470 0 0 1 1070 760 Z" fill="url(#hex)" opacity="0.8"/>';
    body += '<path d="M 190 760 A 410 410 0 0 1 1010 760" fill="none" stroke="rgba(255,120,130,0.35)" stroke-width="2"/>';
    // apex star
    body += star(600, 292, 52, "#d21f2b", 'stroke="#e8b84b" stroke-width="2" filter="url(#glow)"');
    // energy motes inside the dome
    for (let i = 0; i < 26; i++) {
      const ang = rand() * Math.PI;
      const rr = 120 + rand() * 320;
      const mx = 600 + Math.cos(ang) * rr * (rand() < 0.5 ? -1 : 1) * 0.9;
      const my = 758 - Math.sin(ang) * rr;
      body += '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="' + (1.5 + rand() * 2.5).toFixed(1) + '" fill="#ff8a90" opacity="' + (0.3 + rand() * 0.5).toFixed(2) + '"/>';
    }
    // beacon towers flanking the dome
    body += '<rect x="96" y="600" width="26" height="160" fill="#0a0407"/>';
    body += '<circle cx="109" cy="592" r="9" fill="#ff4550" filter="url(#glow)"/>';
    body += '<rect x="1078" y="600" width="26" height="160" fill="#0a0407"/>';
    body += '<circle cx="1091" cy="592" r="9" fill="#ff4550" filter="url(#glow)"/>';
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 6. NUKE ---------------- */

  function nuke() {
    const rand = mulberry32(1986);
    let defs =
      '<linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#0b0206"/><stop offset="0.7" stop-color="#1c040c"/><stop offset="1" stop-color="#3d0a12"/></linearGradient>' +
      '<radialGradient id="blast" cx="0.5" cy="0.85" r="0.9">' +
      '<stop offset="0" stop-color="rgba(255,140,50,0.55)"/><stop offset="0.5" stop-color="rgba(255,80,30,0.18)"/><stop offset="1" stop-color="rgba(255,80,30,0)"/></radialGradient>' +
      '<linearGradient id="trail" x1="0" y1="1" x2="1" y2="0">' +
      '<stop offset="0" stop-color="rgba(255,120,40,0)"/><stop offset="1" stop-color="#ffb14e"/></linearGradient>' +
      hazardPattern + scanPattern +
      '<pattern id="ngrid" width="64" height="64" patternUnits="userSpaceOnUse">' +
      '<path d="M64 0 H0 V64" fill="none" stroke="rgba(210,31,43,0.16)" stroke-width="1.5"/></pattern>';

    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#nsky)"/>';
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#ngrid)"/>';
    body += '<circle cx="780" cy="820" r="560" fill="url(#blast)"/>';
    // hazard band at the bottom
    body += '<rect x="0" y="' + (H - 34) + '" width="' + W + '" height="34" fill="url(#hazard)"/>';
    // mushroom cloud silhouette
    body += '<polygon points="726,900 834,900 806,540 754,540" fill="#1c0d13"/>';
    body += '<ellipse cx="780" cy="880" rx="300" ry="46" fill="rgba(255,110,40,0.22)" filter="url(#softglow)"/>';
    body += '<g fill="#241016">';
    body += '<circle cx="780" cy="420" r="118"/>';
    body += '<circle cx="668" cy="452" r="86"/>';
    body += '<circle cx="892" cy="452" r="86"/>';
    body += '<circle cx="716" cy="356" r="72"/>';
    body += '<circle cx="844" cy="356" r="72"/>';
    body += '<circle cx="780" cy="330" r="66"/>';
    body += "</g>";
    // rim light on the cloud underside
    body += '<ellipse cx="780" cy="520" rx="240" ry="40" fill="rgba(255,120,40,0.25)" filter="url(#softglow)"/>';
    // rising missile with trail (left side)
    body += '<line x1="90" y1="880" x2="330" y2="560" stroke="url(#trail)" stroke-width="7" opacity="0.9"/>';
    for (let i = 0; i < 7; i++) {
      const t = i / 7;
      body += '<circle cx="' + (110 + t * 200) + '" cy="' + (860 - t * 280) + '" r="' + (10 - t * 6).toFixed(1) + '" fill="#ffb14e" opacity="' + (0.7 - t * 0.4).toFixed(2) + '"/>';
    }
    body += '<g transform="translate(345,540) rotate(-53)">';
    body += '<polygon points="0,-34 12,-6 12,26 6,34 -6,34 -12,26 -12,-6" fill="#0d0d12" stroke="#2a2a35" stroke-width="1.5"/>';
    body += '<polygon points="-12,10 -26,30 -12,26" fill="#0d0d12"/>';
    body += '<polygon points="12,10 26,30 12,26" fill="#0d0d12"/>';
    body += '<circle cx="0" cy="-14" r="4" fill="#ff4550"/>';
    body += "</g>";
    // radiation trefoil stamp (top-left corner)
    body += '<g transform="translate(150,150) rotate(-8)" opacity="0.9">';
    body += '<circle cx="0" cy="0" r="86" fill="#e8b84b"/>';
    body += '<circle cx="0" cy="0" r="86" fill="none" stroke="#101010" stroke-width="5"/>';
    for (let i = 0; i < 3; i++) {
      body += '<g transform="rotate(' + i * 120 + ')">';
      body += '<path d="M -16 -22 L -30 -66 A 70 70 0 0 1 30 -66 L 16 -22 A 22 22 0 0 0 -16 -22 Z" fill="#101010"/>';
      body += "</g>";
    }
    body += '<circle cx="0" cy="0" r="15" fill="#101010"/>';
    body += "</g>";
    body += randDots(rand, 30, { w: W, y0: 10, y1: 300, rmin: 0.6, rmax: 1.8, omin: 0.15, omax: 0.6, fill: "#ff9aa0" });
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 7. CON YARD ---------------- */

  function conYard() {
    const rand = mulberry32(2000);
    let defs =
      '<linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#0c1210"/><stop offset="0.65" stop-color="#131c16"/><stop offset="1" stop-color="#1b2419"/></linearGradient>' +
      '<radialGradient id="weld" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="rgba(255,190,90,0.8)"/><stop offset="1" stop-color="rgba(255,190,90,0)"/></radialGradient>' +
      scanPattern;

    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#csky)"/>';
    body += randDots(rand, 40, { w: W, y0: 10, y1: 300, rmin: 0.5, rmax: 1.7, omin: 0.15, omax: 0.6, fill: "#cfe0cf" });
    // distant hills
    body += '<polygon points="0,560 180,470 420,560 640,480 900,570 1200,500 1200,640 0,640" fill="#0a0f0b"/>';
    // ground
    body += '<rect x="0" y="620" width="' + W + '" height="280" fill="#0d130d"/>';
    for (let i = 0; i < 5; i++) {
      body += '<line x1="0" y1="' + (660 + i * 50) + '" x2="' + W + '" y2="' + (660 + i * 50) + '" stroke="rgba(120,160,120,0.07)" stroke-width="2"/>';
    }
    // construction yard building
    body += '<rect x="140" y="470" width="380" height="180" fill="#10161a" stroke="#05080a" stroke-width="2"/>';
    body += '<polygon points="140,470 330,410 520,470" fill="#0c1114" stroke="#05080a" stroke-width="2"/>';
    body += '<rect x="270" y="560" width="120" height="90" fill="#1a222a"/>'; // big door
    body += '<rect x="285" y="575" width="90" height="75" fill="#0a0e12"/>';
    body += '<rect x="170" y="500" width="40" height="30" fill="#ffd98a" opacity="0.85"/>';
    body += '<rect x="450" y="500" width="40" height="30" fill="#ffd98a" opacity="0.85"/>';
    // crane
    body += '<rect x="586" y="290" width="26" height="360" fill="#1d2731"/>';
    for (let i = 0; i < 6; i++) {
      body += '<line x1="586" y1="' + (320 + i * 56) + '" x2="612" y2="' + (348 + i * 56) + '" stroke="#0a0e12" stroke-width="3"/>';
      body += '<line x1="612" y1="' + (320 + i * 56) + '" x2="586" y2="' + (348 + i * 56) + '" stroke="#0a0e12" stroke-width="3"/>';
    }
    body += '<rect x="470" y="288" width="440" height="20" fill="#1d2731"/>'; // jib
    body += '<rect x="470" y="288" width="70" height="34" fill="#10151b"/>'; // counterweight
    body += '<line x1="880" y1="308" x2="880" y2="500" stroke="#2a323c" stroke-width="3"/>'; // cable
    body += '<rect x="868" y="500" width="24" height="18" fill="#1a222a"/>'; // hook block
    body += '<circle cx="599" cy="282" r="8" fill="#ff4550" filter="url(#glow)"/>'; // beacon
    // welding spark glow at the hook
    body += '<circle cx="880" cy="520" r="46" fill="url(#weld)" opacity="0.8"/>';
    for (let i = 0; i < 8; i++) {
      body += '<circle cx="' + (860 + rand() * 40) + '" cy="' + (505 + rand() * 30) + '" r="' + (1 + rand() * 2.4).toFixed(1) + '" fill="#ffd98a"/>';
    }
    // radar dish
    body += '<rect x="1000" y="560" width="14" height="90" fill="#10161a"/>';
    body += '<ellipse cx="1007" cy="548" rx="62" ry="24" transform="rotate(-18 1007 548)" fill="#182028" stroke="#2c3844" stroke-width="2"/>';
    body += '<circle cx="1007" cy="540" r="4" fill="#ff4550" filter="url(#glow)"/>';
    // power plant with tesla glow
    body += '<rect x="60" y="600" width="120" height="70" fill="#0e1418" stroke="#05080a" stroke-width="2"/>';
    body += '<circle cx="95" cy="590" r="10" fill="#7fdbff" filter="url(#glow)" opacity="0.9"/>';
    body += '<circle cx="145" cy="590" r="10" fill="#7fdbff" filter="url(#glow)" opacity="0.9"/>';
    body += '<polyline points="95,580 120,540 145,580" fill="none" stroke="#7fdbff" stroke-width="2.5" filter="url(#glow)" opacity="0.8"/>';
    // smokestacks with smoke
    body += '<rect x="700" y="540" width="30" height="110" fill="#0e1418"/>';
    body += '<circle cx="715" cy="510" r="20" fill="rgba(130,140,130,0.25)"/>';
    body += '<circle cx="726" cy="474" r="14" fill="rgba(130,140,130,0.18)"/>';
    // RA2-style build sidebar (right edge)
    body += '<rect x="1058" y="60" width="142" height="780" fill="rgba(8,12,18,0.94)" stroke="#3a4454" stroke-width="2"/>';
    body += '<rect x="1058" y="60" width="142" height="34" fill="#8f1019"/>';
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 2; col++) {
        const bx = 1074 + col * 62;
        const by = 116 + row * 96;
        const active = row === 1 && col === 0;
        body += '<rect x="' + bx + '" y="' + by + '" width="50" height="50" fill="' + (active ? "#3d0a10" : "#141c26") +
          '" stroke="' + (active ? "#ff4550" : "#2c3844") + '" stroke-width="2"/>';
        // little icon glyphs
        body += '<rect x="' + (bx + 14) + '" y="' + (by + 14) + '" width="22" height="22" fill="none" stroke="' +
          (active ? "#ff8a90" : "#4a5a6c") + '" stroke-width="2.5"/>';
        if ((row + col) % 2 === 0) {
          body += '<line x1="' + (bx + 14) + '" y1="' + (by + 25) + '" x2="' + (bx + 36) + '" y2="' + (by + 25) + '" stroke="' +
            (active ? "#ff8a90" : "#4a5a6c") + '" stroke-width="2.5"/>';
        }
      }
    }
    // build clock
    body += '<circle cx="1129" cy="760" r="44" fill="#0a0e14" stroke="#2c3844" stroke-width="2"/>';
    body += '<path d="M 1129 760 L 1129 720 A 40 40 0 1 1 1096 782 Z" fill="rgba(210,31,43,0.5)"/>';
    body += '<circle cx="1129" cy="760" r="40" fill="none" stroke="#ff4550" stroke-width="3"/>';
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 8. TANYA ---------------- */

  function tanya() {
    const rand = mulberry32(1996);
    let defs =
      '<linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1c0824"/><stop offset="0.45" stop-color="#6b1626"/>' +
      '<stop offset="0.8" stop-color="#c74a2c"/><stop offset="1" stop-color="#ff9a4e"/></linearGradient>' +
      '<radialGradient id="tsun" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#fff3d6"/><stop offset="0.75" stop-color="#ffd9a0"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="mflash" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="rgba(255,240,190,0.95)"/><stop offset="1" stop-color="rgba(255,240,190,0)"/></radialGradient>' +
      scanPattern;

    const SIL = "#07030a";
    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#tsky)"/>';
    body += '<ellipse cx="330" cy="160" rx="280" ry="24" fill="rgba(25,8,25,0.45)"/>';
    body += '<ellipse cx="880" cy="230" rx="320" ry="20" fill="rgba(25,8,25,0.4)"/>';
    // low sun
    body += '<circle cx="620" cy="620" r="240" fill="url(#tsun)" opacity="0.9"/>';
    body += '<circle cx="620" cy="620" r="120" fill="#ffe9c0"/>';
    // hills
    body += '<polygon points="0,640 240,540 520,650 820,560 1200,660 1200,900 0,900" fill="#140610"/>';
    body += '<polygon points="0,760 300,660 640,780 980,690 1200,770 1200,900 0,900" fill="#0a0408"/>';
    // Tanya on the front hill, dual UZIs raised
    body += '<g fill="' + SIL + '">';
    body += '<polygon points="352,700 340,560 372,560 368,700"/>'; // leg 1
    body += '<polygon points="404,700 416,560 384,560 392,700"/>'; // leg 2
    body += '<polygon points="336,570 424,570 436,470 324,470"/>'; // coat
    body += '<polygon points="324,470 436,470 430,430 330,430"/>'; // chest
    body += '<circle cx="380" cy="398" r="31"/>'; // head
    body += '<path d="M349 392 Q380 356 411 392 L411 380 Q380 348 349 380 Z"/>'; // hair/beret
    body += '<polygon points="404,442 486,368 500,384 420,462"/>'; // right arm
    body += '<polygon points="356,442 282,382 268,398 340,462"/>'; // left arm
    body += "</g>";
    // UZIs
    body += '<g fill="' + SIL + '" transform="translate(492,376) rotate(-38)">';
    body += '<rect x="-8" y="-10" width="16" height="52" rx="3"/>';
    body += '<rect x="-4" y="30" width="8" height="22"/>';
    body += "</g>";
    body += '<g fill="' + SIL + '" transform="translate(276,390) rotate(38)">';
    body += '<rect x="-8" y="-10" width="16" height="52" rx="3"/>';
    body += '<rect x="-4" y="30" width="8" height="22"/>';
    body += "</g>";
    // red scarf blowing in the wind
    body += '<polygon points="352,436 240,468 258,492 356,462" fill="#8f1019"/>';
    body += '<polygon points="352,448 292,470 306,486 356,468" fill="#a3151f"/>';
    // muzzle flashes
    body += '<circle cx="516" cy="352" r="52" fill="url(#mflash)" opacity="0.9"/>';
    body += '<circle cx="252" cy="368" r="52" fill="url(#mflash)" opacity="0.9"/>';
    body += star(516, 352, 26, "#fff3d6", 'filter="url(#softglow)"');
    body += star(252, 368, 26, "#fff3d6", 'filter="url(#softglow)"');
    // shell casings in the air
    body += '<rect x="470" y="300" width="5" height="9" transform="rotate(30 472 304)" fill="#e8b84b" opacity="0.9"/>';
    body += '<rect x="300" y="310" width="5" height="9" transform="rotate(-25 302 314)" fill="#e8b84b" opacity="0.9"/>';
    body += randDots(rand, 24, { w: W, y0: 20, y1: 260, rmin: 0.6, rmax: 1.8, omin: 0.15, omax: 0.6, fill: "#ffd9c0" });
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- 9. CONSCRIPT ---------------- */

  function conscript() {
    const rand = mulberry32(1995);
    let defs =
      '<linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#0e141e"/><stop offset="0.6" stop-color="#1a2230"/><stop offset="1" stop-color="#2c3038"/></linearGradient>' +
      '<linearGradient id="banner" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#b3151f"/><stop offset="1" stop-color="#6b0c12"/></linearGradient>' +
      scanPattern;

    const SIL = "#06080c";
    let body = '<rect width="' + W + '" height="' + H + '" fill="url(#ksky)"/>';
    body += '<ellipse cx="300" cy="140" rx="300" ry="26" fill="rgba(10,14,20,0.5)"/>';
    body += '<ellipse cx="900" cy="200" rx="340" ry="22" fill="rgba(10,14,20,0.45)"/>';
    body += randDots(rand, 36, { w: W, y0: 10, y1: 280, rmin: 0.5, rmax: 1.7, omin: 0.12, omax: 0.5, fill: "#c8d4e4" });
    // field
    body += '<rect x="0" y="640" width="' + W + '" height="260" fill="#0c100c"/>';
    for (let i = 0; i < 4; i++) {
      body += '<line x1="0" y1="' + (690 + i * 55) + '" x2="' + W + '" y2="' + (690 + i * 55) + '" stroke="rgba(140,170,140,0.06)" stroke-width="2"/>';
    }
    // distant troop silhouettes
    for (let i = 0; i < 7; i++) {
      const x = 80 + i * 160;
      body += '<circle cx="' + x + '" cy="' + (600 + (i % 2) * 14) + '" r="13" fill="#0a0d12"/>';
      body += '<rect x="' + (x - 15) + '" y="' + (610 + (i % 2) * 14) + '" width="30" height="40" rx="8" fill="#0a0d12"/>';
    }
    // big banner
    body += '<rect x="150" y="180" width="16" height="520" fill="#0d0f14"/>'; // pole
    body += '<path d="M166 200 Q420 170 640 210 Q860 250 1040 220 L1040 430 Q860 460 640 420 Q420 380 166 410 Z" fill="url(#banner)" stroke="#4d060b" stroke-width="3"/>';
    // banner folds
    body += '<path d="M300 190 Q320 300 300 405" stroke="rgba(0,0,0,0.25)" stroke-width="10" fill="none"/>';
    body += '<path d="M700 225 Q720 320 700 435" stroke="rgba(0,0,0,0.25)" stroke-width="10" fill="none"/>';
    body += star(600, 310, 64, "#e8b84b", 'opacity="0.95"');
    // conscript hero silhouette (foreground, right of center)
    body += '<g fill="' + SIL + '">';
    body += '<polygon points="700,900 690,700 730,700 726,900"/>'; // leg 1
    body += '<polygon points="790,900 800,700 762,700 772,900"/>'; // leg 2
    body += '<polygon points="676,710 812,710 826,560 662,560"/>'; // greatcoat
    body += '<polygon points="662,560 826,560 818,510 670,510"/>'; // chest
    body += '<circle cx="744" cy="470" r="34"/>'; // head
    body += '<path d="M706 462 Q744 420 782 462 L782 452 Q744 410 706 452 Z"/>'; // helmet
    body += '<polygon points="806,520 892,420 912,436 828,540"/>'; // raised arm
    body += '<circle cx="902" cy="428" r="20"/>'; // fist
    body += '<polygon points="682,520 610,586 626,604 700,540"/>'; // rifle arm
    body += "</g>";
    // PPSh rifle across the body
    body += '<g transform="translate(648,560) rotate(38)" fill="' + SIL + '">';
    body += '<rect x="-7" y="-60" width="14" height="120" rx="4"/>';
    body += '<rect x="-5" y="46" width="10" height="34"/>';
    body += '<circle cx="0" cy="-64" r="9" fill="#10141a"/>';
    body += "</g>";
    // shout lines
    body += '<line x1="800" y1="440" x2="850" y2="410" stroke="rgba(255,255,255,0.25)" stroke-width="4"/>';
    body += '<line x1="812" y1="470" x2="866" y2="452" stroke="rgba(255,255,255,0.18)" stroke-width="4"/>';
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#scan)"/>';
    return svgWrap(defs, body);
  }

  /* ---------------- template registry ---------------- */

  const TEMPLATES = [
    {
      id: "kirov",
      name: "KIROV REPORTING",
      svg: kirov(),
      quotes: [
        ["WHEN THE ENEMY BUILDS ANTI-AIR", "KIROV REPORTING"],
        ["MY THERMAL DYNAMO IS OVERCLOCKED", "I AM UNSTOPPABLE"],
        ["THE ENEMY SAW ME COMING", "TOO LATE"],
        ["THE MOTHERLAND NEEDS ONE MORE KIROV", "GLORY TO THE SOVIET UNION"]
      ]
    },
    {
      id: "tesla",
      name: "TESLA ENERGY",
      svg: tesla(),
      quotes: [
        ["MY RIVAL BROUGHT A GUN", "TESLA TANK ONLINE"],
        ["ENEMY ARMOR APPROACHING", "ZAP."],
        ["WHEN THE POWER PLANT IS ATTACKED", "LOW POWER"],
        ["TESLA COIL OVERCHARGED", "INSUFFICIENT POWER? NEVER."]
      ]
    },
    {
      id: "yuri",
      name: "MIND CONTROL",
      svg: yuri(),
      quotes: [
        ["YOU ARE MINE NOW", "MIND CONTROL COMPLETE"],
        ["WHEN THEY ASK ABOUT YOUR PLANS", "BOW BEFORE YURI"],
        ["THE ENEMY ARMY IS NOW OURS", "COMRADE, KILL THEM"],
        ["PSYCHIC DOMINION ESTABLISHED", "ALL UNITS ARE MINE"]
      ]
    },
    {
      id: "attackdog",
      name: "ATTACK DOG",
      svg: attackDog(),
      quotes: [
        ["WOOF WOOF WOOF", "GOOD BOY"],
        ["HE SMELLS THE HIDDEN CONSCRIPT", "ATTACK DOG DEPLOYED"],
        ["WHEN THE DOG GUARDS THE BARRACKS", "BARK. BARK. BARK."],
        ["PROTECTING THE MOTHERLAND", "WHO'S A GOOD COMRADE"]
      ]
    },
    {
      id: "ironcurtain",
      name: "IRON CURTAIN",
      svg: ironCurtain(),
      quotes: [
        ["WHEN THE NUKE IS INCOMING", "IRON CURTAIN ACTIVATED"],
        ["MY BASE IS NOW INVULNERABLE", "PROTECTION ACTIVATED"],
        ["ENEMY: *LAUNCHES ALL UNITS*", "ME:"],
        ["RED ALERT", "NOTHING PASSES"]
      ]
    },
    {
      id: "nuke",
      name: "NUCLEAR STRIKE",
      svg: nuke(),
      quotes: [
        ["NUCLEAR MISSILE READY", "MISSION ACCOMPLISHED"],
        ["WHEN YOU FINALLY GET FUNDING", "NUKE LAUNCHED"],
        ["TARGET ELIMINATED", "ALL UNITS READY"],
        ["THE ENEMY ASKED NICELY", "I LAUNCHED A NUKE"]
      ]
    },
    {
      id: "conyard",
      name: "CON YARD",
      svg: conYard(),
      quotes: [
        ["MOM: WHAT ARE YOU BUILDING", "CONSTRUCTION COMPLETE"],
        ["I CAN BUILD ANYWHERE", "I WILL BUILD ANYWHERE"],
        ["BUILDING...", "CONSTRUCTION COMPLETE."],
        ["ENEMY BASE: DESTROYED", "MY BASE: EXPANDING"]
      ]
    },
    {
      id: "tanya",
      name: "TANYA",
      svg: tanya(),
      quotes: [
        ["TANYA REPORTING", "READY FOR DUTY"],
        ["THE ENEMY HAS NO IDEA", "TANYA IS HERE"],
        ["FOR THE MOTHERLAND", "DUAL UZI. DOUBLE PROBLEMS."],
        ["MISSION: ELIMINATE", "TANYA: DONE"]
      ]
    },
    {
      id: "conscript",
      name: "FOR THE MOTHERLAND",
      svg: conscript(),
      quotes: [
        ["FOR THE MOTHERLAND", "URA!"],
        ["WHEN THE DRAFT LETTER ARRIVES", "CONSCRIPT: ACCEPTED"],
        ["OUR CONSCRIPTS ARE CHEAP", "THEY ARE ALSO MANY"],
        ["BATTLE FIELD CORE ONLINE", "CONSCRIPTS DEPLOYED"]
      ]
    }
  ];

  const GLOBAL_QUOTES = [
    "UNIT READY", "OUR BASE IS UNDER ATTACK", "I CAN BUILD ANYWHERE YOU WANT ME TO",
    "CLICK CLICK CLICK", "COMRADE, KILL THEM", "REDEPLOYING", "MOVING",
    "AFFIRMATIVE", "BUILDING", "CONSTRUCTION COMPLETE", "LOW POWER",
    "INSUFFICIENT FUNDS", "KIROV REPORTING", "REINFORCING", "TANYA REPORTING",
    "NUCLEAR MISSILE READY", "CHRONOSHIFT ONLINE", "TARGET ELIMINATED",
    "MISSION ACCOMPLISHED", "FOR THE MOTHERLAND", "WOOF WOOF WOOF", "ZAP."
  ];

  global.Templates = { TEMPLATES: TEMPLATES, GLOBAL_QUOTES: GLOBAL_QUOTES, starPoints: starPoints };
})(typeof window !== "undefined" ? window : globalThis);