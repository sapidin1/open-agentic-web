// The actions this site shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site, the bridge loads it in a hidden frame on this site's origin, which has
// no page. Only the names in the manifest's "actions.agentTools" reach a partner's agents.
//
// All three reads return only what the public page already shows (published
// starting prices, survey rules and the safety checklist), so they are shared
// with every site ("*"). There are no writes to share: this site has no
// online booking and no online payment. The definitions are the page's own
// (site-actions.js), so both assistants read identical facts. script.js does
// not touch the page when it loads, so importing it here is safe.
import { SiteActions } from "../site-actions.js";

/**
 * Shares this site's public reads with the agent sites that call its network.
 *
 * A partner's agent calls them from the partner's page. Each read runs here,
 * in a hidden frame on this site's origin, with this site's own code.
 * Nothing here can see the page or anything about one visitor.
 */
class BridgeActions {
  /**
   * Every site on the web: these reads return only what the public page
   * shows, such as prices and the safety checklist.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.shared(SiteActions.getSiteStateAction()));
    actions.register(BridgeActions.shared(SiteActions.estimatePriceAction()));
    actions.register(BridgeActions.shared(SiteActions.safetyChecklistAction()));
  }

  /**
   * Mark one of the page's read definitions as shared through the bridge.
   *
   * :param definition: The page action definition.
   * :return: The same definition with bridge availability and open callers.
   */
  static shared(definition) {
    return {
      ...definition,
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
    };
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
