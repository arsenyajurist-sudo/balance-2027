/**
 * Standalone bridge for the DSH client plugin's module-loader call.
 * It captures the plugin factory so boot.js can mount the dashboard without DSH.
 */
window.__BALANCE_PLUGIN_FACTORY__ = null;
window.__ModuleLoader__ = {
  load(module) {
    if (!module || typeof module.factory !== 'function') {
      throw new Error('Balance plugin: invalid module');
    }
    window.__BALANCE_PLUGIN_FACTORY__ = module.factory;
  },
};
