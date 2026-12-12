module.exports = Ferdium => {
  // TOPdesk is a heavy enterprise SPA and brings its own theming.
  // Without a darkmode.css or a handler here, Ferdium falls back to universal
  // dark mode and injects Dark Reader, which rewrites every stylesheet and
  // re-walks the DOM on each mutation. On TOPdesk that is enough to make the
  // whole tab crawl. Owning the handler keeps Dark Reader out for good.
  if (typeof Ferdium.handleDarkMode === 'function') {
    Ferdium.handleDarkMode((isEnabled, handlers) => {
      const { disableDarkMode, removeDarkModeStyle } = handlers || {};

      if (typeof removeDarkModeStyle === 'function') {
        removeDarkModeStyle();
      }

      if (typeof disableDarkMode === 'function') {
        disableDarkMode();
      }
    });
  }
};
