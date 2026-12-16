// Open Agentic Web browser runtime (original, MIT).
// Loads a data-only agent network (.json), validates it, and runs the
// front agent plus specialist agents entirely in the browser.
// Default mode is deterministic and local: no server, no API key.
// Optional BYOK: a visitor may configure their own OpenAI-compatible
// router; the key is kept in sessionStorage only.

export const PRICES = {
  installation_point: 100000,
  fitting_point: 60000,
  fence_m2: 350000,
  canopy_m2: 500000,
};

export function surveyFee(distanceKm) {
  if (distanceKm <= 3) return 0;
  if (distanceKm <= 10) return 50000;
  return 100000;
}

export function estimatePrice(service, quantity, distanceKm = 0) {
  if (!(service in PRICES)) throw new Error("unknown service: " + service);
  if (!(quantity >= 0)) throw new Error("quantity must be >= 0");
  const unit = PRICES[service];
  const work = unit * quantity;
  const survey = surveyFee(distanceKm);
  return {
    service, quantity, unit_price_idr: unit,
    work_estimate_idr: work, survey_fee_idr: survey,
    total_starting_estimate_idr: work + survey,
    note: "Starting estimate only. Survey fee is prepaid and deducted from the bill if the job proceeds. Final quote is confirmed after survey.",
  };
}

export function validateNetwork(network) {
  const errors = [];
  if (!network || !Array.isArray(network.tools)) return ["network.tools must be an array"];
  const names = new Set();
  for (const agent of network.tools) {
    if (!agent.name) errors.push("agent without name");
    if (names.has(agent.name)) errors.push("duplicate agent: " + agent.name);
    names.add(agent.name);
    if (!agent.function || !agent.function.description)
      errors.push("agent " + agent.name + " missing function.description");
  }
  const front = network.metadata && network.metadata.front_agent;
  if (!front || !names.has(front)) errors.push("invalid front_agent: " + front);
  for (const agent of network.tools)
    for (const ref of agent.tools || [])
      if (typeof ref === "string" && !names.has(ref) && !ref.startsWith("http"))
        errors.push(agent.name + " references missing agent: " + ref);
  return errors;
}

const ROUTES = [
  ["safety_agent", /percik|spark|terbakar|burn|panas|hot|bau|smell|bahaya|danger|aman|safety|kesetrum|shock/i],
  ["welding_agent", /las|weld|pagar|fence|gerbang|gate|kanopi|canopy|teralis|besi|metal/i],
  ["electrical_agent", /listrik|electric|stop ?kontak|socket|saklar|switch|lampu|lamp|instalasi|kabel|cable|fitting/i],
  ["pricing_agent", /harga|price|biaya|cost|berapa|estimate|estimasi|survei|survey/i],
];

export function routeRequest(text) {
  for (const [agent, pattern] of ROUTES) if (pattern.test(text)) return agent;
  return "service_guide";
}

function fmt(n) { return "Rp" + n.toLocaleString("id-ID"); }

export function runAgent(agentName, text) {
  const qty = (() => { const m = text.match(/(\d+(?:[.,]\d+)?)/); return m ? parseFloat(m[1].replace(",", ".")) : null; })();
  switch (agentName) {
    case "safety_agent":
      return { agent: agentName, reply: "Safety first: switch off the breaker, keep water away from the socket, do not open a live panel. If there are sparks or a burning smell, call a technician. / Keselamatan dulu: matikan MCB, jauhkan air, jangan buka panel bertegangan." };
    case "welding_agent": {
      const est = qty ? estimatePrice(/kanopi|canopy/i.test(text) ? "canopy_m2" : "fence_m2", qty) : null;
      return { agent: agentName, reply: "Welding starting prices: fence from Rp350.000/m2, galvanized canopy from Rp500.000/m2." + (est ? ` For ${qty} m2 the starting estimate is ${fmt(est.work_estimate_idr)} before survey.` : " Tell me the area in m2 for an estimate."), estimate: est };
    }
    case "electrical_agent": {
      const est = qty ? estimatePrice(/stop ?kontak|socket|saklar|switch|fitting/i.test(text) ? "fitting_point" : "installation_point", qty) : null;
      return { agent: agentName, reply: "Electrical starting prices: installation from Rp100.000/point, fitting/switch/socket from Rp60.000/point." + (est ? ` For ${qty} point(s) the starting estimate is ${fmt(est.work_estimate_idr)} before survey.` : " Tell me how many points for an estimate."), estimate: est };
    }
    case "pricing_agent":
      return { agent: agentName, reply: "Transparent starting prices: installation Rp100.000/point, fitting Rp60.000/point, fence Rp350.000/m2, canopy Rp500.000/m2. Survey free within 3 km, Rp50.000 up to 10 km, Rp100.000 beyond, deducted if the job proceeds." };
    default:
      return { agent: "service_guide", reply: "Hello! I can help with electrical work, welding, prices, and safety. Try: 'berapa harga 4 titik stop kontak?' or 'fence 10 m2 price?'" };
  }
}

export function runNetwork(network, text) {
  const errors = validateNetwork(network);
  if (errors.length) throw new Error("invalid network: " + errors.join("; "));
  const front = network.metadata.front_agent;
  const target = routeRequest(text);
  const trace = target === front ? [front] : [front, target];
  const result = runAgent(target, text);
  return { ...result, trace };
}

// Site actions registry (read-only; no write actions on this site).
export const siteActions = {
  list_services: () => ({ ...PRICES, currency: "IDR", kind: "starting prices" }),
  estimate_price: ({ service, quantity, distance_km = 0 }) => estimatePrice(service, quantity, distance_km),
  safety_checklist: () => runAgent("safety_agent", "").reply,
};
