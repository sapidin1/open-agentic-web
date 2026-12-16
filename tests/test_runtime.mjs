import assert from "node:assert";
import { readFileSync } from "node:fs";
import { validateNetwork, runNetwork, estimatePrice, surveyFee, siteActions } from "../runtime/runtime.js";

const network = JSON.parse(readFileSync(new URL("../teknik_berkah_muda.network.json", import.meta.url)));
const manifest = JSON.parse(readFileSync(new URL("../agent-manifest.json", import.meta.url)));

assert.deepEqual(validateNetwork(network), [], "network must validate");
assert.equal(manifest.networks[0].front_agent, network.metadata.front_agent);
assert.equal(surveyFee(2), 0); assert.equal(surveyFee(5), 50000); assert.equal(surveyFee(20), 100000);
assert.equal(estimatePrice("fitting_point", 4, 2).total_starting_estimate_idr, 240000);
assert.equal(estimatePrice("fence_m2", 10, 5).total_starting_estimate_idr, 3550000);
assert.equal(estimatePrice("canopy_m2", 12, 1).work_estimate_idr, 6000000);
assert.throws(() => estimatePrice("nope", 1));

let r = runNetwork(network, "berapa harga 4 titik stop kontak?");
assert.equal(r.agent, "electrical_agent"); assert.equal(r.estimate.work_estimate_idr, 240000);
assert.deepEqual(r.trace, ["service_guide", "electrical_agent"]);
r = runNetwork(network, "pagar 10 m2 berapa?");
assert.equal(r.agent, "welding_agent"); assert.equal(r.estimate.work_estimate_idr, 3500000);
r = runNetwork(network, "stop kontak panas dan bau terbakar");
assert.equal(r.agent, "safety_agent");
r = runNetwork(network, "hello");
assert.equal(r.agent, "service_guide");
assert.equal(siteActions.list_services().installation_point, 100000);
assert.equal(siteActions.estimate_price({service:"installation_point",quantity:3}).work_estimate_idr, 300000);

console.log("ALL TESTS PASSED (14 assertions)");
