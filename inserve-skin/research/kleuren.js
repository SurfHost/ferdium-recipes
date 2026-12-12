/* Inserve Compact > kleurenscan
 *
 * Zoekt op welke selectors de grondkleuren van het donkere thema zetten. Nodig
 * als Inserve zijn kleuren wijzigt: dan draai je dit opnieuw en werk je de
 * lijsten in laag 9 van de skin bij.
 *
 * Plak dit in de console (F12 > Console) terwijl je in Inserve zit met het
 * donkere thema aan. Typ eerst `allow pasting` als Chrome daarom vraagt.
 *
 * Het script leest alleen en verstuurt niets. Er komen geen klantgegevens in
 * het resultaat, alleen CSS-selectors en kleurwaarden.
 */
(() => {
  /* Pas deze lijst aan als Inserve andere grondkleuren gaat gebruiken. De
     kleuren die er nu in staan komen uit een eerdere scan:
       #292929 panelen (zijbalk, kaarten, tabellen, editor)
       #202020 ondergrond en invoervelden
       #232323 uitklapmenu en knop van de zijbalk */
  const gezocht = {
    "rgb(41, 41, 41)": "#292929",
    "rgb(32, 32, 32)": "#202020",
    "rgb(35, 35, 35)": "#232323",
    "#292929": "#292929",
    "#202020": "#202020",
    "#232323": "#232323",
  };

  const groepen = {};
  for (const hex of new Set(Object.values(gezocht))) groepen[hex] = [];

  const scan = (regels) => {
    for (const r of regels) {
      /* Let op: in moderne Chrome heeft elke CSSStyleRule een lege cssRules-lijst
         voor geneste CSS, en die is truthy. Dus eerst de regel zelf verwerken en
         daarna pas afdalen, anders sla je alles over. */
      if (r.style && r.selectorText) {
        for (const prop of r.style) {
          if (!/^background(-color)?$/.test(prop)) continue;
          const waarde = r.style.getPropertyValue(prop).replace(/\s+/g, " ").replace(/!important/, "").trim().toLowerCase();
          for (const [zoek, hex] of Object.entries(gezocht)) {
            if (waarde === zoek.toLowerCase()) groepen[hex].push(r.selectorText);
          }
        }
      }
      if (r.cssRules && r.cssRules.length) scan(r.cssRules);
    }
  };

  let overgeslagen = 0;
  for (const sheet of document.styleSheets) {
    let regels;
    try {
      regels = sheet.cssRules;
    } catch (e) {
      overgeslagen++; /* stylesheet van een ander domein, niet leesbaar */
      continue;
    }
    scan(regels);
  }

  /* Selectorlijsten opsplitsen, ontdubbelen en de themaprefix eraf halen,
     zodat ze zo in de skin te plakken zijn. */
  const opschonen = (arr) =>
    [...new Set(arr.flatMap((s) => s.split(",").map((x) => x.trim())))]
      .map((s) => s.replace(/^\.dark body /, "").replace(/^\.dark /, ""))
      .map((s) => s.replace(/\[data-v-[0-9a-f]+\]/g, "")) /* buildhashes eruit, die wijzigen per release */
      .sort();

  const uit = {};
  for (const [hex, sels] of Object.entries(groepen)) uit[hex] = opschonen(sels);

  const tekst = Object.entries(uit)
    .map(([hex, sels]) => `/* ${hex} (${sels.length} selectors) */\n` + sels.join(",\n"))
    .join("\n\n");

  console.log(tekst);
  console.log(`\nStylesheets overgeslagen omdat ze van een ander domein komen: ${overgeslagen}`);

  const url = URL.createObjectURL(new Blob([tekst], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "inserve-kleuren.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return "Klaar. inserve-kleuren.txt gedownload. Zet hem in research/.";
})();
