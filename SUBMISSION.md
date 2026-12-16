# Devpost submission — paste-ready (English)

**Project name:** Teknik Berkah Muda — an open agent site for a small Indonesian trade service

**Tagline:** A real neighbourhood electrician/welder, agentified: transparent starting prices, safety guidance, and a portable agent network that runs in any browser.

**Project URL:** [fill after GitHub Pages deploy]
**Video URL:** [fill after YouTube upload — entrant explains it himself, <2 min]

## Inspiration
In Indonesia, hiring a local electrician or welder usually starts with an
unclear price. Customers fear being overcharged; small tradespeople lose
jobs because they cannot answer every chat. We agentified a real small
service, Teknik Berkah Muda (Jakarta Barat–Tangerang), so its prices and
safety rules are published as a portable agent network anyone's agent can read.

## What it does
The site publishes `agent-manifest.json` and a data-only network,
`teknik_berkah_muda.network.json`: a front `service_guide` agent delegating
to `electrical_agent`, `welding_agent`, `pricing_agent`, and `safety_agent`.
The browser runtime validates the network and runs it locally — no server,
no API key. Visitors ask in Indonesian or English ("berapa harga 4 titik
stop kontak?") and get a transparent starting-price estimate with the survey
rule stated, plus a safety checklist for dangerous faults. Read-only site
actions (`list_services`, `estimate_price`, `safety_checklist`) let other
agent sites call the same capabilities.

## How we built it
Plain HTML/CSS/JavaScript modules and JSON, following the minimum viable
specification: manifest, resolved network definition, browser runtime,
interaction interface, and an optional BYOK model-settings panel (key stays
in the browser session). Deterministic local agents were chosen on purpose:
the host pays nothing for inference, answers are reproducible, and prices
can never be hallucinated — every number comes from the published price table.

## Challenges
Keeping estimates honest: the agents must always label prices as starting
estimates confirmed by survey, and safety answers must never advise opening
a live panel. Routing mixed Indonesian/English requests to the right
specialist without an LLM required careful, tested rules.

## Accomplishments
A working open agent site for a real micro-business, with 14 automated tests
covering network validation, routing, and price math; the same network file
can be loaded by other agent sites from the manifest.

## What we learned
Data-only agent networks make a tiny business discoverable to agents, not
just to search engines — and deterministic agents are a feature, not a
fallback, when money and safety are involved.

## What's next
Publish the site on GitHub Pages, add a peer link to a community agent site,
and let customers request a survey through a confirmed write action.

## Built with
HTML, CSS, JavaScript, JSON. No server. MIT licensed.
