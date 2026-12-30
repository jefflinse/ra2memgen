/* ============================================================
   app.js — meme editor wiring: template arsenal, canvas
   captions, export, and the propaganda console.
   ============================================================ */

(function () {
  "use strict";

  const { TEMPLATES, GLOBAL_QUOTES } = window.Templates;
  const AudioFX = window.AudioFX;

  const W = 1200, H = 900;
  const LS = {
    sound: "ra2memegen.sound",
    voice: "ra2memegen.voice",
    briefed: "ra2memegen.briefed",
    crt: "ra2memegen.crt"
  };

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const canvas = $("meme-canvas");
  const ctx = canvas.getContext("2d");
  const templateGrid = $("template-grid");
  const quoteChips = $("quote-chips");
  const inputTop = $("input-top");
  const inputBottom = $("input-bottom");
  const rangeSize = $("range-size");
  const sizeValue = $("size-value");
  const chkUppercase = $("chk-uppercase");
  const chkOutline = $("chk-outline");
  const chkCrt = $("chk-crt");
  const crtFrame = $("crt");
  const statusText = $("status-text");
  const btnSound = $("btn-sound");
  const btnVoice = $("btn-voice");
  const btnBriefing = $("btn-briefing");
  const briefing = $("briefing");
  const briefingAccept = $("briefing-accept");
  const btnRandom = $("btn-random");
  const btnClear = $("btn-clear");
  const btnDownload = $("btn-download");
  const btnCopy = $("btn-copy");
  const tickerTrack = $("ticker-track");

  // ---------- State ----------
  const state = {
    templateIndex: -1,
    topText: "",
    bottomText: "",
    size: 72,
    color: "#ffffff",
    uppercase: true,
    outline: true
  };

  let currentImage = null; // HTMLImageElement for the loaded template

  // ---------- Helpers ----------
  function setStatus(msg) {
    statusText.textContent = msg;
  }

  function svgDataUri(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function loadSetting(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v === "1";
    } catch (e) {
      return fallback;
    }
  }

  function saveSetting(key, on) {
    try { localStorage.setItem(key, on ? "1" : "0"); } catch (e) { /* private mode */ }
  }

  // ---------- Template arsenal ----------
  function buildTemplateGrid() {
    TEMPLATES.forEach((tpl, i) => {
      const card = document.createElement("button");
      card.className = "template-card";
      card.type = "button";
      card.setAttribute("aria-label", "Load template " + tpl.name);
      const img = document.createElement("img");
      img.src = svgDataUri(tpl.svg);
      img.alt = "";
      img.loading = "lazy";
      const name = document.createElement("span");
      name.className = "tpl-name";
      name.textContent = tpl.name;
      card.appendChild(img);
      card.appendChild(name);
      card.addEventListener("click", () => selectTemplate(i, true));
      card.addEventListener("mouseenter", () => AudioFX.hover());
      templateGrid.appendChild(card);
    });
  }

  function selectTemplate(index, fromUser) {
    state.templateIndex = index;
    const tpl = TEMPLATES[index];

    // active card styling
    Array.from(templateGrid.children).forEach((card, i) => {
      card.classList.toggle("active", i === index);
    });

    // load the scene
    const img = new Image();
    img.onload = () => {
      currentImage = img;
      render();
    };
    img.src = svgDataUri(tpl.svg);

    buildQuoteChips(tpl);
    setStatus(tpl.name + " — TEMPLATE LOADED. AWAITING ORDERS, COMRADE.");
    if (fromUser) {
      AudioFX.select();
      if (tpl.quotes.length) AudioFX.speak(tpl.quotes[0][1]);
    }
  }

  function buildQuoteChips(tpl) {
    quoteChips.innerHTML = "";
    const pairs = tpl ? tpl.quotes : GLOBAL_QUOTES.map((q) => [q, q]);
    pairs.forEach((pair) => {
      const chip = document.createElement("button");
      chip.className = "quote-chip";
      chip.type = "button";
      chip.textContent = pair[1];
      chip.title = pair[0] + " / " + pair[1];
      chip.addEventListener("click", () => {
        inputTop.value = pair[0];
        inputBottom.value = pair[1];
        state.topText = pair[0];
        state.bottomText = pair[1];
        render();
        AudioFX.click();
        AudioFX.speak(pair[1]);
      });
      chip.addEventListener("mouseenter", () => AudioFX.hover());
      quoteChips.appendChild(chip);
    });
  }

  // ---------- Caption rendering ----------
  function wrapText(text, maxWidth) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    for (const word of words) {
      const candidate = line ? line + " " + word : word;
      if (ctx.measureText(candidate).width <= maxWidth || !line) {
        line = candidate;
      } else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCaption(text, position) {
    if (!text || !text.trim()) return;
    const size = state.size;
    ctx.font = "900 " + size + 'px Impact, Haettenschweiler, "Arial Black", "Anton", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.lineJoin = "round";

    const maxWidth = W - 80;
    let lines = wrapText(text, maxWidth);

    // auto-shrink if the text needs too many lines
    const maxLines = position === "top" ? 3 : 3;
    let guard = 0;
    while (lines.length > maxLines && size > 20 && guard < 40) {
      state.size = Math.max(20, Math.round(size * 0.92));
      ctx.font = "900 " + state.size + 'px Impact, Haettenschweiler, "Arial Black", "Anton", sans-serif';
      lines = wrapText(text, W - 80);
      guard++;
    }
    if (guard > 0) {
      sizeValue.textContent = state.size;
      rangeSize.value = state.size;
    }

    const lineHeight = state.size * 1.12;
    const margin = 34;
    let y = position === "top" ? margin : H - margin - lines.length * lineHeight;

    for (const line of lines) {
      if (state.outline) {
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = Math.max(3, state.size / 9);
        ctx.strokeText(line, W / 2, y);
      }
      ctx.fillStyle = state.color;
      ctx.fillText(line, W / 2, y);
      y += lineHeight;
    }
  }

  function drawPlaceholder() {
    // dark backdrop with a giant star watermark when no template is loaded
    ctx.fillStyle = "#0a0c10";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(210,31,43,0.25)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = "#d21f2b";
    const pts = window.Templates.starPoints(W / 2, H / 2, 300, 126);
    ctx.beginPath();
    pts.split(" ").forEach((p, i) => {
      const [x, y] = p.split(",").map(Number);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "rgba(223,227,234,0.5)";
    ctx.font = '16px "Share Tech Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SELECT A TEMPLATE FROM THE ARSENAL, COMRADE", W / 2, H / 2 + 340);
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    if (currentImage) {
      ctx.drawImage(currentImage, 0, 0, W, H);
    } else {
      drawPlaceholder();
    }
    const top = state.uppercase ? state.topText.toUpperCase() : state.topText;
    const bottom = state.uppercase ? state.bottomText.toUpperCase() : state.bottomText;
    drawCaption(top, "top");
    drawCaption(bottom, "bottom");
  }

  // ---------- Export ----------
  function canvasBlob() {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  async function downloadMeme() {
    const blob = await canvasBlob();
    if (!blob) { AudioFX.error(); setStatus("EXPORT FAILED. THE MOTHERLAND IS DISAPPOINTED."); return; }
    const tpl = state.templateIndex >= 0 ? TEMPLATES[state.templateIndex] : null;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ra2-meme-" + (tpl ? tpl.id : "blank") + "-" + stamp + ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    AudioFX.click();
    setStatus("MEME DEPLOYED TO THE FRONT. MISSION ACCOMPLISHED.");
  }

  async function copyMeme() {
    const blob = await canvasBlob();
    if (!blob) { AudioFX.error(); return; }
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      AudioFX.click();
      setStatus("MEME COPIED TO CLIPBOARD. BROADCAST TO THE COLLECTIVE.");
    } catch (e) {
      // fallback: download instead
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "ra2-meme-copy.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      AudioFX.error();
      setStatus("CLIPBOARD BLOCKED BY THE ENEMY. MEME DOWNLOADED INSTEAD.");
    }
  }

  // ---------- Random deployment ----------
  function randomDeployment() {
    const i = Math.floor(Math.random() * TEMPLATES.length);
    selectTemplate(i, false);
    const tpl = TEMPLATES[i];
    if (tpl.quotes.length) {
      const pair = tpl.quotes[Math.floor(Math.random() * tpl.quotes.length)];
      inputTop.value = pair[0];
      inputBottom.value = pair[1];
      state.topText = pair[0];
      state.bottomText = pair[1];
    }
    render();
    AudioFX.select();
    AudioFX.speak("RANDOM DEPLOYMENT");
    setStatus("RANDOM DEPLOYMENT INITIATED. " + tpl.name + " SELECTED.");
  }

  // ---------- Ticker ----------
  function buildTicker() {
    const text = GLOBAL_QUOTES.join("  ★  ") + "  ★  ";
    tickerTrack.textContent = text + text + text;
  }

  // ---------- Briefing ----------
  function showBriefing() {
    briefing.hidden = false;
    briefingAccept.focus();
  }

  function acceptBriefing() {
    briefing.hidden = true;
    saveSetting(LS.briefed, true);
    AudioFX.alarm();
    setStatus("MISSION ACCEPTED. THE MEME FRONT AWAITS.");
  }

  // ---------- Settings toggles ----------
  function refreshSoundBtn() {
    btnSound.textContent = AudioFX.enabled ? "♪ SFX: ON" : "♪ SFX: OFF";
    btnSound.setAttribute("aria-pressed", String(AudioFX.enabled));
  }

  function refreshVoiceBtn() {
    btnVoice.textContent = AudioFX.voiceEnabled ? "🗣 VOICE: ON" : "🗣 VOICE: OFF";
    btnVoice.setAttribute("aria-pressed", String(AudioFX.voiceEnabled));
  }

  // ---------- Events ----------
  function bindEvents() {
    inputTop.addEventListener("input", () => { state.topText = inputTop.value; render(); });
    inputBottom.addEventListener("input", () => { state.bottomText = inputBottom.value; render(); });

    rangeSize.addEventListener("input", () => {
      state.size = parseInt(rangeSize.value, 10);
      sizeValue.textContent = state.size;
      render();
    });

    document.querySelectorAll(".swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        document.querySelectorAll(".swatch").forEach((s) => {
          s.classList.remove("active");
          s.setAttribute("aria-checked", "false");
        });
        sw.classList.add("active");
        sw.setAttribute("aria-checked", "true");
        state.color = sw.dataset.color;
        render();
        AudioFX.click();
      });
    });

    chkUppercase.addEventListener("change", () => { state.uppercase = chkUppercase.checked; render(); AudioFX.click(); });
    chkOutline.addEventListener("change", () => { state.outline = chkOutline.checked; render(); AudioFX.click(); });

    chkCrt.addEventListener("change", () => {
      crtFrame.classList.toggle("no-scanlines", !chkCrt.checked);
      saveSetting(LS.crt, chkCrt.checked);
      AudioFX.click();
    });

    btnSound.addEventListener("click", () => {
      AudioFX.setEnabled(!AudioFX.enabled);
      saveSetting(LS.sound, AudioFX.enabled);
      refreshSoundBtn();
      if (AudioFX.enabled) AudioFX.click();
      setStatus(AudioFX.enabled ? "SOUND EFFECTS ONLINE." : "SOUND EFFECTS OFF. SILENT TREATY.");
    });

    btnVoice.addEventListener("click", () => {
      AudioFX.voiceEnabled = !AudioFX.voiceEnabled;
      saveSetting(LS.voice, AudioFX.voiceEnabled);
      refreshVoiceBtn();
      if (AudioFX.voiceEnabled) AudioFX.speak("COMRADE, KILL THEM");
      setStatus(AudioFX.voiceEnabled ? "UNIT VOICES ENABLED. THE COLLECTIVE SPEAKS." : "UNIT VOICES DISABLED.");
    });

    btnBriefing.addEventListener("click", () => { AudioFX.click(); showBriefing(); });
    briefingAccept.addEventListener("click", acceptBriefing);

    btnRandom.addEventListener("click", randomDeployment);
    btnClear.addEventListener("click", () => {
      inputTop.value = "";
      inputBottom.value = "";
      state.topText = "";
      state.bottomText = "";
      render();
      AudioFX.error();
      setStatus("TEXT CLEARED. COMRADE, SPEAK.");
    });

    btnDownload.addEventListener("click", downloadMeme);
    btnCopy.addEventListener("click", copyMeme);

    // keyboard: Escape closes the briefing
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !briefing.hidden) acceptBriefing();
    });

    // hover blips on all buttons
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("mouseenter", () => AudioFX.hover());
    });
  }

  // ---------- Init ----------
  function init() {
    AudioFX.setEnabled(loadSetting(LS.sound, true));
    AudioFX.voiceEnabled = loadSetting(LS.voice, false);
    chkCrt.checked = loadSetting(LS.crt, true);
    crtFrame.classList.toggle("no-scanlines", !chkCrt.checked);

    refreshSoundBtn();
    refreshVoiceBtn();
    buildTemplateGrid();
    buildQuoteChips(null);
    buildTicker();
    bindEvents();
    render();

    if (!loadSetting(LS.briefed, false)) {
      showBriefing();
    } else {
      setStatus("SELECT A TEMPLATE, COMRADE.");
    }

    // Redraw once webfonts are ready so canvas text uses them if available.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => render());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();