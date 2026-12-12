const path = require('path');

module.exports = (Ferdium) => {
  // Ferdium laadt service.css niet vanzelf, injecteren moet expliciet.
  // Bron van dat bestand is inserve-skin/inserve.user.css, gebouwd met
  // `python inserve-skin/tools/build-css.py`. Pas de bron aan, niet service.css.
  Ferdium.injectCSS(path.join(__dirname, 'service.css'));

  // Berichtinhoud rendert Inserve in een same-origin iframe met een eigen
  // document. CSS uit de hoofdpagina komt daar principieel niet binnen, dus
  // het donkere thema moet er per iframe in gezet worden. De tekst in zo'n
  // iframe is zwart; zonder dit is hij onleesbaar op de donkere containerkleur.
  //
  // Bewust NIET geraakt: de TinyMCE-editor (.tox-edit-area__iframe). Dat is het
  // schrijfvlak, en wit is daar een eerlijk voorbeeld van hoe de mail bij de
  // klant aankomt.
  const maakDonker = (frame) => {
    let doc;
    try {
      doc = frame.contentDocument;
    } catch (fout) {
      return; // cross-origin, niets aan te doen
    }
    if (!doc || doc.getElementById('ic-msg-dark')) return;
    const st = doc.createElement('style');
    st.id = 'ic-msg-dark';
    // Zonder !important op kleur zouden inline kleuren van HTML-mails winnen,
    // maar de standaardtekst is hier hard zwart, dus forceren is nodig. Mails
    // met eigen achtergrondkleuren behouden die: alleen body wordt gezet.
    st.textContent = 'body{background:#111111!important;color:#ffffff!important}' +
      'a{color:#7ab8ff}';
    (doc.head || doc.documentElement).appendChild(st);
  };

  const scan = () => {
    const frames = document.querySelectorAll(
      '.message-cloud-background iframe, .messages-list iframe'
    );
    for (const frame of frames) maakDonker(frame);
  };

  const start = () => {
    try {
      if (document.body) {
        new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
      }
    } catch (fout) {
      /* observer is een extraatje; de interval hieronder doet het echte werk */
    }
    // Vangnet: een srcdoc-iframe vervangt zijn document na het laden, waardoor
    // de eerdere injectie verdwijnt zonder dat de observer iets ziet.
    setInterval(scan, 2000);
    scan();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
};
