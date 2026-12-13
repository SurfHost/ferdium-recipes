const { webFrame } = require('electron');

// Runs in the page's own context, see the bottom of this file.
//
// Ferdium replaces window.open with a version that lives in its preload
// script and reaches the page through Electron's context bridge. That bridge
// cannot pass a window handle back, so the page never learns that a popup was
// closed. octoja keeps the handle of its Remote Desktop and Terminal popup and
// refuses to open a second one while it believes the first is still there.
//
// Popups (a call with a window name or window features) therefore go to the
// browser's own window.open again, borrowed from a hidden iframe because the
// original on this page has been overwritten. Plain links keep going through
// Ferdium, so they still open in the default browser.
const pageScript = () => {
  if (window.__ferdiumOctojaPatched) return;
  window.__ferdiumOctojaPatched = true;

  let fallback = null;

  const nativeOpen = () => {
    let frame = document.getElementById('ferdium-octoja-native-open');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'ferdium-octoja-native-open';
      frame.setAttribute('aria-hidden', 'true');
      frame.style.display = 'none';
      document.documentElement.append(frame);
    }
    return frame.contentWindow.open;
  };

  // Ferdium gives its popup windows no context menu, so there is no Copy or
  // Paste to click on. The popups get the habits of a terminal instead:
  // selecting text with the mouse copies it, a right-click pastes.

  // A terminal keeps its selection to itself instead of using the page's text
  // selection, but it does answer a copy event. Sending one and reading what
  // comes back works for both.
  const selectedText = popup => {
    const doc = popup.document;
    let text = '';
    try {
      const data = new popup.DataTransfer();
      const probe = new popup.ClipboardEvent('copy', {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      });
      (doc.activeElement || doc.body).dispatchEvent(probe);
      text = data.getData('text/plain');
    } catch {
      text = '';
    }
    return text || String(popup.getSelection() || '');
  };

  const onMouseUp = (popup, event) => {
    if (event.button !== 0) return;
    // Give the page a moment to finish its selection first.
    setTimeout(() => {
      const text = selectedText(popup);
      if (text) popup.navigator.clipboard.writeText(text).catch(() => {});
    }, 50);
  };

  // Parts of the page that handle the right-click themselves, such as the
  // Remote Desktop view, are left alone.
  const onContextMenu = (popup, event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    const doc = popup.document;
    popup.navigator.clipboard
      .readText()
      .then(text => {
        if (!text) return;
        const target = doc.activeElement || doc.body;
        const data = new popup.DataTransfer();
        data.setData('text/plain', text);
        const paste = new popup.ClipboardEvent('paste', {
          clipboardData: data,
          bubbles: true,
          cancelable: true,
        });
        // A terminal takes the text from the paste event and stops the event
        // there, without marking it as handled. An event that never reaches
        // the window has been dealt with; inserting the text as well would
        // paste it twice.
        let reachedWindow = false;
        const mark = () => {
          reachedWindow = true;
        };
        popup.addEventListener('paste', mark);
        const notCancelled = target.dispatchEvent(paste);
        popup.removeEventListener('paste', mark);
        const unhandled = notCancelled && reachedWindow;
        const editable =
          target.isContentEditable ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT';
        if (unhandled && editable) {
          doc.execCommand('insertText', false, text);
        }
      })
      .catch(() => {});
  };

  // A page that asks "are you sure you want to leave?" gets a confirmation
  // dialog in a browser. Ferdium shows no such dialog and simply refuses to
  // close the window, so the X in the title bar appears dead. Keeping the
  // question from being asked lets the window close.
  const onBeforeUnload = event => {
    event.stopImmediatePropagation();
  };

  // The page may have registered its question before these listeners were
  // attached, in which case it is asked first after all. Taking away the
  // three ways a page can ask it covers that case.
  const allowClosing = popup => {
    const proto = popup.BeforeUnloadEvent.prototype;
    Object.defineProperty(proto, 'preventDefault', {
      configurable: true,
      writable: true,
      value() {},
    });
    Object.defineProperty(proto, 'returnValue', {
      configurable: true,
      get: () => '',
      set() {},
    });
  };

  // The popup starts empty and then loads its page, and it may reload later,
  // so the listeners are (re)attached whenever a fresh document shows up.
  const watchPopup = popup => {
    const timer = setInterval(() => {
      try {
        if (popup.closed) {
          clearInterval(timer);
          return;
        }
        if (
          popup.location.href === 'about:blank' ||
          popup.document.readyState === 'loading'
        ) {
          return;
        }
        if (popup.onbeforeunload) popup.onbeforeunload = null;
        if (popup.__ferdiumOctojaPopup) return;
        popup.__ferdiumOctojaPopup = true;
        allowClosing(popup);
        popup.addEventListener('mouseup', event => onMouseUp(popup, event));
        popup.addEventListener('contextmenu', event =>
          onContextMenu(popup, event),
        );
        popup.addEventListener('beforeunload', onBeforeUnload, true);
      } catch {
        // Navigated to another origin: out of reach, stop watching.
        clearInterval(timer);
      }
    }, 500);
  };

  const patched = function open(url, target, features) {
    const isPopup = Boolean(url) && Boolean(target || features);
    if (!isPopup) {
      return fallback ? fallback(url, target, features) : null;
    }
    const handle = nativeOpen().call(window, url, target, features);
    if (handle) watchPopup(handle);
    return handle;
  };

  // Ferdium installs its own window.open shortly after the page starts, and
  // again after every reload. Whoever comes last wins, so keep checking.
  const apply = () => {
    if (window.open !== patched) {
      fallback = window.open;
      window.open = patched;
    }
  };
  apply();
  setInterval(apply, 1000);
};

// Badge: open cases plus devices that have a critical or warning alert. Both
// come from the same API the dashboard uses, with the session of the page.
const getJson = async (path, options) => {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const countAlerts = data => {
  const groups = [...(data.customers || []), data.unassigned || {}];
  let total = 0;
  for (const group of groups) {
    total += (group.criticalCount || 0) + (group.warningCount || 0);
  }
  return total;
};

const updateBadge = async Ferdium => {
  try {
    const [cases, dashboard] = await Promise.all([
      getJson('/api/tickets?page=1&pageSize=1&excludeClosed=true'),
      getJson('/api/dashboard/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      }),
    ]);
    Ferdium.setBadge((cases.total || 0) + countAlerts(dashboard));
  } catch {
    // Not signed in, or no connection: show nothing rather than an old count.
    Ferdium.setBadge(0);
  }
};

module.exports = Ferdium => {
  if (window.top === window) {
    updateBadge(Ferdium);
    setInterval(() => updateBadge(Ferdium), 60_000);
  }

  const run = () => {
    webFrame.executeJavaScript(`(${pageScript.toString()})();`);
  };

  run();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  }

  return Ferdium;
};
