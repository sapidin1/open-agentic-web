# Teknik Berkah Muda — Open Agent Site

An open agentic website for a small Indonesian electrical & welding service
(Jakarta Barat – Tangerang), built for the Open Agentic Web Challenge
(Cognizant × MIT NANDA × Mozilla Otari × AWS).

## What it does
- Publishes its agent network as data: `teknik_berkah_muda.network.json`
  (front agent `service_guide` + `electrical_agent`, `welding_agent`,
  `pricing_agent`, `safety_agent`), indexed by `agent-manifest.json`.
- Runs the network entirely in the browser via `runtime/runtime.js` —
  deterministic local agents, no server, no API key required.
- Answers in Indonesian or English with **transparent starting prices**
  (installation Rp100.000/point, fitting Rp60.000/point, fence Rp350.000/m²,
  canopy Rp500.000/m²; survey free ≤3 km) and a safety checklist.
- Exposes read-only site actions other agent sites can call:
  `list_services`, `estimate_price`, `safety_checklist`.
- Optional BYOK panel: visitors may save their own OpenAI-compatible router
  and key in the browser session only. Nothing is sent to the site host.

Honest limits: estimates are starting prices, final quote after survey.
No online booking or payment is claimed; the demo does not place orders.

## Run locally
```
python3 -m http.server 8080
# open http://127.0.0.1:8080/
node tests/test_runtime.mjs   # 14 assertions
```

## Deploy (public URL for Devpost)
Any static HTTPS host with CORS on the JSON files works, e.g. GitHub Pages:
push this folder to a public repo and enable Pages. The submission URL is
the Pages URL; manifest and network JSON must be publicly fetchable.

License: MIT.
