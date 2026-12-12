module.exports = Ferdium => {
  // KBHost switches its "No Sleep" toggle on for every page, which keeps the
  // computer awake. That is the point in a browser tab, but a Ferdium service
  // stays open all day and would keep the computer awake for good. So the
  // toggle is switched off again as soon as the page has switched it on. It
  // can still be turned on by hand; that lasts until the next page.
  const turnOffNoSleep = () => {
    const toggle = document.querySelector('#nosleep-toggle');
    if (!toggle) return;

    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (toggle.checked) {
        toggle.click();
        clearInterval(timer);
      } else if (tries >= 40) {
        clearInterval(timer);
      }
    }, 250);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', turnOffNoSleep);
  } else {
    turnOffNoSleep();
  }

  return Ferdium;
};
