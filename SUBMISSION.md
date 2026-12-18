# Devpost submission — paste-ready (English)

**Project name:** Teknik Berkah Muda — an open agent site for a small Indonesian trade service

**Tagline:** A real neighbourhood electrician/welder, agentified: transparent starting prices, safety guidance, and a portable agent network any agent site can call.

**Project URL:** https://sapidin1.github.io/open-agentic-web/
**Network URL:** https://sapidin1.github.io/open-agentic-web/teknik_berkah_muda
**Video URL:** [fill after YouTube upload — entrant explains it himself, <2 min]

## Inspiration
In Indonesia, hiring a local electrician or welder usually starts with an
unclear price. Customers fear being overcharged; small tradespeople lose
jobs because they cannot answer every chat. We agentified a real small
service, Teknik Berkah Muda (Jakarta Barat–Tangerang), so its prices and
safety rules are published as a portable agent network anyone's agent can read.

## What it does
The site publishes `agent-manifest.json` and a data-only network,
`teknik_berkah_muda.network.json` (built from `teknik_berkah_muda.hocon`),
with one front agent, `service_guide`. The official browser runtime runs in
the visitor's browser on the visitor's own LLM key (BYOK, default router
hosted Otari): messages and the page data the assistant reads go to the
provider the visitor chooses, while the site host only serves static files.
Visitors ask in Indonesian or English ("berapa harga 4 titik stop kontak?")
and get a transparent starting-price estimate with the survey rule stated,
plus a safety checklist for dangerous faults (switch off the MCB/breaker
first, never open a live panel). Three read-only site actions
(`get_site_state`, `estimate_price`, `safety_checklist`) wrap the same
functions the page's own estimator form uses, and other agent sites get the
same three reads through the action bridge. There is no online booking or
payment, and the assistant says so plainly.

## How we built it
Plain HTML/CSS/JavaScript modules and JSON, following the official
agentify-website skill: manifest, HOCON network source built to a resolved
network file, the skill's browser runtime copied unchanged, site actions
over one shared price table, and a bridge sharing the public reads. One
front agent instead of department specialists: electrical, welding, pricing
and safety are three read tools over one price table, so delegation would
only add model calls the visitor pays for. Every number comes from the
published price table through a tool result, never from the model's memory.

## Challenges
Keeping estimates honest: the agent must always label prices as starting
estimates confirmed by survey, state the survey fee by distance, and safety
answers must never advise opening a live panel. Our first version used a
custom manifest and a deterministic local runtime; rebuilding on the
official skill, manifest schema and runtime aligns the site with the
official Stage 1 conformance criteria.

## Accomplishments
A working open agent site for a real micro-business, with automated Node
tests (scripted model, no provider calls) covering network validation,
action registration, estimate math at every survey-fee boundary, refusals,
the safety checklist and the manual estimator form; the same network can be
loaded and called by other agent sites from its manifest.

## What we learned
Data-only agent networks make a tiny business discoverable to agents, not
just to search engines — and grounding every price in a tool result over one
shared table is what keeps a small model's answers honest about money and
safety.

## What's next
Let customers request a survey through a confirmed write action, and link a
partner community agent site.

## Built with
HTML, CSS, JavaScript, JSON, HOCON. Static hosting (GitHub Pages), BYOK
inference. MIT licensed.
