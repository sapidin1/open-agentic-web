// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Every action here is a read: this site has no online booking and no online
// payment, so there is no write and nothing irreversible. Each action wraps
// the same App.page method the manual estimator form uses (script.js), so
// the assistant and the page share one set of prices and rules.
// Operations return {ok: false, reason, field} when they refuse input, before
// changing anything, and throw only on unexpected failures.
// Import the page script by the same URL the page uses (no ?v= query), or the
// actions get a second, separate copy of the page state.
import { App } from "./script.js";

/**
 * Describes the site's operations as actions the agents can call.
 *
 * The bridge (bridge/bridge-actions.js) reuses these same definitions with
 * bridge availability, so a partner site's assistant and this page's
 * assistant read exactly the same public facts.
 */
export class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.getSiteStateAction());
    actions.register(SiteActions.estimatePriceAction());
    actions.register(SiteActions.safetyChecklistAction());
  }

  /**
   * Describe the read action that returns the published services and rules.
   *
   * :return: The action definition.
   */
  static getSiteStateAction() {
    return {
      name: "get_site_state",
      description: "Read the published services with their starting prices, the service area (Jakarta Barat - Tangerang), the survey fee rules and what this site does not support. Call it before answering about services, prices, area or survey fees, and again in each turn that needs it. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.getSiteState,
    };
  }

  /**
   * Return a fresh copy of the published site state.
   *
   * :return: The site state as plain JSON data.
   */
  static getSiteState() {
    return App.page.getState();
  }

  /**
   * Describe the read action that computes a starting-price estimate.
   *
   * :return: The action definition.
   */
  static estimatePriceAction() {
    return {
      name: "estimate_price",
      description: "Compute a transparent starting-price estimate for one service from the published unit price, plus the survey fee when distance_km is given. Call it whenever the visitor asks what something costs, with the quantity they gave; ask for the quantity first if they gave none. The result is a starting estimate only, never a final quote: the final quote is confirmed after a survey. Changes nothing and books nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["service", "quantity"],
        properties: {
          service: {
            type: "string",
            enum: App.page.serviceIds(),
            description: "Service id from website_get_site_state: installation_point, fitting_point (fitting/switch/socket), fence_m2 or canopy_m2.",
          },
          quantity: {
            type: "number",
            minimum: 0,
            maximum: 100000,
            description: "How many points (electrical) or square metres (fence/canopy), as the visitor gave it. Must be greater than 0.",
          },
          distance_km: {
            type: "number",
            minimum: 0,
            maximum: 1000,
            description: "Optional distance in kilometres for the survey fee, as the visitor gave it. Omit it when unknown; the result then excludes the survey fee.",
          },
        },
      },
      execute: SiteActions.estimatePrice,
    };
  }

  /**
   * Estimate through the same function the page's estimator form uses.
   *
   * :param args: The validated arguments with service, quantity and optional distance_km.
   * :return: The estimate, or {ok: false, reason, field} when refused.
   */
  static estimatePrice(args) {
    return App.page.estimatePrice(args);
  }

  /**
   * Describe the read action that returns the safety checklist.
   *
   * :return: The action definition.
   */
  static safetyChecklistAction() {
    return {
      name: "safety_checklist",
      description: "Read the home safety checklist for electrical or welding work, in Indonesian and English. Call it for danger signs such as a hot socket, burning smell, sparks or buzzing, and for any safety question, then lead with its first step. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          topic: {
            type: "string",
            enum: ["electrical", "welding", "general"],
            description: "Which checklist: electrical, welding, or general for both. Omit for general.",
          },
        },
      },
      execute: SiteActions.safetyChecklist,
    };
  }

  /**
   * Return the safety checklist from the page's own data.
   *
   * :param args: The validated arguments with an optional topic.
   * :return: The checklist, or {ok: false, reason, field} when refused.
   */
  static safetyChecklist(args) {
    return App.page.safetyChecklist(args);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
