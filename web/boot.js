/**
 * Standalone boot for Balance 2027.
 *
 * The dashboard itself is the same client.js used by the DSH plugin. This file
 * provides the minimal slot/locale/effect facade the plugin expects and mounts
 * its main component with the bundled React. No DSH runtime is required.
 */
(function bootBalance() {
  const NS = 'balancePanel';
  const rootElement = document.getElementById('root');

  try {
    const factory = window.__BALANCE_PLUGIN_FACTORY__;
    if (typeof factory !== 'function') throw new Error('plugin factory was not captured');
    if (!window.React || !window.ReactDOM || typeof window.ReactDOM.createRoot !== 'function') {
      throw new Error('React/ReactDOM UMD is missing');
    }

    const dictionaries = {};
    let mainComponent = null;

    const ctx = {
      effect(fn) {
        return typeof fn === 'function' ? fn() : undefined;
      },
      locale: {
        register(namespace, value) {
          dictionaries[namespace] = value;
          return () => {};
        },
        bind(namespace) {
          return function t(key, params) {
            const dictionary = dictionaries[namespace] && dictionaries[namespace].ru
              ? dictionaries[namespace].ru
              : {};
            let value = Object.prototype.hasOwnProperty.call(dictionary, key) ? dictionary[key] : key;
            if (params) {
              for (const name of Object.keys(params)) {
                value = String(value).split('{' + name + '}').join(String(params[name]));
              }
            }
            return value;
          };
        },
      },
      slots: {
        inject(name, callback) {
          if (typeof callback !== 'function') return undefined;
          const result = callback();
          return typeof result === 'function' ? result : undefined;
        },
        register(options, component) {
          if (options && options.name === 'main') mainComponent = component;
          return () => {};
        },
      },
    };

    const plugin = factory(function require(name) {
      if (name === 'react') return window.React;
      throw new Error('Unknown module: ' + name);
    });
    if (!plugin || typeof plugin.apply !== 'function') throw new Error('plugin apply() is missing');
    plugin.apply(ctx);
    if (!mainComponent) throw new Error('main panel was not registered');

    const t = ctx.locale.bind(NS);
    const root = window.ReactDOM.createRoot(rootElement);
    root.render(window.React.createElement(mainComponent, { t }));
  } catch (error) {
    if (rootElement) {
      rootElement.innerHTML = '';
      const box = document.createElement('pre');
      box.style.cssText = 'margin:32px;padding:24px;border:1px solid #ff6b7a;border-radius:12px;color:#ffd7da;background:#16090c;white-space:pre-wrap;font:14px/1.5 ui-monospace,monospace';
      box.textContent = 'Balance 2027 не запустился:\n\n' + (error && error.message ? error.message : String(error));
      rootElement.appendChild(box);
    }
    // Keep the error visible in the console as well.
    if (window.console && typeof window.console.error === 'function') window.console.error(error);
  }
})();
