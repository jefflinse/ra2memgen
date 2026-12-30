# RED ALERT 2 // MEME COMMAND

A Red Alert 2-themed meme generator. Pure static site: no build step, no
backend, no dependencies. Open `index.html` and deploy memes to the front.

## Run

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

Opening `index.html` directly from disk also works.

## Features

- **9 battle templates** — Kirov airship, Tesla tank, Yuri mind control,
  attack dog, Iron Curtain, nuclear strike, construction yard, Tanya, and
  conscript propaganda. Every scene is original procedural SVG generated in
  code (`templates.js`); no game assets are used or distributed.
- **Caption editor** — top/bottom captions in classic meme type, size slider,
  white/red/gold ink, uppercase and outline toggles, auto-shrink for long text.
- **Field-tested propaganda** — one-click quote presets per template
  ("KIROV REPORTING", "COMRADE, KILL THEM", "INSUFFICIENT FUNDS", ...).
- **Export** — download as PNG or copy the meme to the clipboard.
- **Random deployment** — rolls a template plus a preset caption pair.
- **Synthesized sound** — UI blips, alarms, tesla zaps and booms generated
  with Web Audio (`audio.js`); toggleable, persisted in localStorage.
- **Unit voices** — opt-in speech synthesis reads captions in a deep comrade voice.
- **Soviet chrome** — CRT scanlines over the battlefield feed, mission-briefing
  modal on first visit, scrolling propaganda ticker.

## Files

| File | Role |
| --- | --- |
| `index.html` | page structure: arsenal, battlefield feed, controls, briefing modal |
| `styles.css` | Soviet propaganda-ministry styling, responsive layout |
| `templates.js` | procedural SVG scene builders + template/quote registry |
| `audio.js` | Web Audio sound effects and speech synthesis wrapper |
| `app.js` | editor state, canvas caption rendering, export, UI wiring |

## Notes

Fan project inspired by Red Alert 2; not affiliated with or endorsed by EA.
All visuals are original code-generated art.