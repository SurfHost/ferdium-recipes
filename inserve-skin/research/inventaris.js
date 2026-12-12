/* Inserve Compact > DOM-inventarisatie
 *
 * Plak dit in de console (F12 > Console) terwijl je op een Inserve-scherm staat.
 * Chrome vraagt de eerste keer om "allow pasting" te typen voordat plakken mag.
 *
 * Het script leest alleen. Het klikt niets aan, verstuurt niets en wijzigt niets.
 * Resultaat: een JSON-bestand dat je downloadt en in research/ zet.
 */
(() => {
  const isHashed = (c) =>
    /^[a-z0-9_-]{5,}$/i.test(c) &&
    /\d/.test(c) &&
    /[a-z]/i.test(c) &&
    !/^(col|row|btn|nav|tab|mt|mb|ml|mr|px|py|pt|pb|pl|pr|gap|w|h|text|bg|border|flex|grid|space)-/.test(c);

  const px = (v) => Math.round(parseFloat(v) || 0);

  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) };
  };

  const styleOf = (el, props) => {
    const cs = getComputedStyle(el);
    const o = {};
    for (const p of props) o[p] = cs.getPropertyValue(p).trim();
    return o;
  };

  /* Een selector die na een Inserve-update waarschijnlijk nog werkt.
     Voorkeur: id > data-attribuut > aria/role > tag plus stabiel ogende class. */
  const selectorFor = (el) => {
    if (!el || el.nodeType !== 1) return null;
    if (el.id && !isHashed(el.id)) return "#" + el.id;
    const data = [...el.attributes].filter(
      (a) => a.name.startsWith("data-") && a.value.length < 40 && !a.name.startsWith("data-v-")
    );
    if (data.length) return el.tagName.toLowerCase() + "[" + data[0].name + '="' + data[0].value + '"]';
    const role = el.getAttribute("role");
    if (role) return el.tagName.toLowerCase() + '[role="' + role + '"]';
    const stable = [...el.classList].filter((c) => !isHashed(c));
    if (stable.length) return el.tagName.toLowerCase() + "." + stable.slice(0, 3).join(".");
    return el.tagName.toLowerCase();
  };

  const chain = (el, depth = 4) => {
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && parts.length < depth) {
      parts.unshift(selectorFor(cur));
      cur = cur.parentElement;
    }
    return parts.join(" > ");
  };

  /* Markup meenemen zonder klantgegevens: tekst wordt vervangen door x-en en
     alle attributen die inhoud kunnen dragen (href, title, value, placeholder,
     alt, src, aria-label) gaan eruit. Class, id, role, data-, wire: en x- blijven,
     want daar schrijven we straks de selectors op. */
  const sanitizedHTML = (el, limit = 900) => {
    const clone = el.cloneNode(true);
    const walk = (node) => {
      if (node.nodeType === 3) {
        const n = node.textContent.trim().length;
        node.textContent = n ? "x".repeat(Math.min(n, 10)) : "";
        return;
      }
      if (node.nodeType !== 1) return;
      for (const a of [...node.attributes]) {
        const keep = a.name === "class" || a.name === "id" || a.name === "role" || a.name === "type";
        const structural = a.name.startsWith("data-") || a.name.startsWith("wire:") || a.name.startsWith("x-");
        if (structural) node.setAttribute(a.name, a.value.length > 24 ? "" : a.value);
        else if (!keep) node.removeAttribute(a.name);
      }
      for (const c of [...node.childNodes]) walk(c);
    };
    walk(clone);
    return clone.outerHTML.replace(/\s+/g, " ").slice(0, limit);
  };

  const out = {
    meta: {
      url: location.origin + location.pathname,
      title: document.title,
      viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
      generated: new Date().toISOString(),
    },
  };

  /* 1. Welk framework zit eronder */
  const html = document.documentElement.outerHTML;
  out.framework = {
    livewire: !!document.querySelector("[wire\\:id]"),
    inertia: !!document.querySelector("#app[data-page]"),
    alpine: !!document.querySelector("[x-data]"),
    vue: !!document.querySelector("[data-v-app]") || /data-v-[0-9a-f]{8}/.test(html),
    react:
      !!document.querySelector("#root, [data-reactroot]") ||
      !!Object.keys(document.body).find((k) => k.startsWith("__react")),
    tailwindish: /class="[^"]*\b(flex|grid|px-\d|py-\d|text-sm|gap-\d)\b/.test(html),
    bootstrapish: /class="[^"]*\b(container-fluid|col-md-\d|btn-primary|form-control)\b/.test(html),
    stylesheets: [...document.styleSheets].map((s) => s.href || "inline").slice(0, 25),
  };

  /* 2. Bestaande CSS custom properties, daar kunnen we op meeliften */
  const rootVars = {};
  for (const sheet of document.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch (e) {
      continue;
    }
    for (const rule of rules || []) {
      if (rule.style && /^(:root|html|\[data-theme|body)/.test(rule.selectorText || "")) {
        for (const p of rule.style) {
          if (p.startsWith("--")) rootVars[p] = rule.style.getPropertyValue(p).trim();
        }
      }
    }
  }
  out.cssVariables = rootVars;

  /* 3. Basis typografie */
  out.typography = {
    html: styleOf(document.documentElement, ["font-size"]),
    body: styleOf(document.body, ["font-size", "line-height", "font-family"]),
  };

  /* 4. Herhaalde blokken: de lijsten en tabellen waar de winst zit.
        Kijkt naar elke ouder met vier of meer kinderen die op elkaar lijken, dus
        ook naar lijsten die uit divs zijn opgebouwd in plaats van uit tr of li. */
  const signatuur = (el) =>
    el.tagName.toLowerCase() + "|" + [...el.classList].filter((c) => !isHashed(c)).sort().slice(0, 4).join(".");

  const groepen = [];
  for (const ouder of document.querySelectorAll("body *")) {
    const kinderen = [...ouder.children];
    if (kinderen.length < 4) continue;
    const emmers = new Map();
    for (const kind of kinderen) {
      const sig = signatuur(kind);
      if (!emmers.has(sig)) emmers.set(sig, []);
      emmers.get(sig).push(kind);
    }
    for (const els of emmers.values()) {
      if (els.length < 4) continue;
      /* Cellen zijn geen rijen: anders krijg je per rij nog een groep met zijn
         eigen kolommen erbij en verzuipt de echte lijst in de ruis. */
      if (["td", "th", "option", "br", "script", "style", "path"].includes(els[0].tagName.toLowerCase())) continue;
      const hoogtes = els.map((e) => e.getBoundingClientRect().height).sort((a, b) => a - b);
      const mediaan = hoogtes[Math.floor(hoogtes.length / 2)];
      if (mediaan < 14) continue;
      groepen.push({ els, mediaan });
    }
  }

  /* Dezelfde soort rij kan onder meerdere ouders zitten (bijvoorbeeld per
     tabelblok). Die tellen we bij elkaar op in plaats van los te rapporteren. */
  const samengevoegd = new Map();
  for (const groep of groepen) {
    const sleutel = chain(groep.els[0], 3);
    const bestaand = samengevoegd.get(sleutel);
    if (bestaand) {
      bestaand.els = bestaand.els.concat(groep.els);
      bestaand.mediaan = Math.max(bestaand.mediaan, groep.mediaan);
    } else {
      samengevoegd.set(sleutel, { els: [...groep.els], mediaan: groep.mediaan });
    }
  }

  out.repeatedRows = [...samengevoegd.values()]
    /* Sorteren op totaal beslag, niet op aantal: twintig rijen van 70px doen meer
       pijn dan veertig van 20px. */
    .sort((a, b) => b.els.length * b.mediaan - a.els.length * a.mediaan)
    .slice(0, 8)
    .map(({ els, mediaan }) => {
      const sample = els[Math.floor(els.length / 2)];
      const cel = sample.querySelector('td, th, [role="cell"]') || sample.firstElementChild || sample;
      return {
        count: els.length,
        selectorRow: chain(sample, 3),
        selectorCell: chain(cel, 2),
        rowSkeleton: sanitizedHTML(sample),
        firstRowTop: Math.round(els[0].getBoundingClientRect().top + scrollY),
        medianHeight: Math.round(mediaan),
        totalHeight: Math.round(els.length * mediaan),
        rowStyle: styleOf(sample, ["height", "padding", "margin", "font-size", "line-height", "border-bottom-width", "display"]),
        cellStyle: styleOf(cel, ["padding", "font-size", "line-height", "vertical-align", "white-space"]),
        rowsInViewport: els.filter((e) => {
          const r = e.getBoundingClientRect();
          return r.top >= 0 && r.bottom <= innerHeight;
        }).length,
      };
    });

  /* 4b. Scrollcontainers: als de pagina zelf niet scrollt, zit de lijst hierin. */
  out.scrollContainers = [...document.querySelectorAll("body *")]
    .filter((el) => {
      const cs = getComputedStyle(el);
      if (!/(auto|scroll)/.test(cs.overflowY + " " + cs.overflow)) return false;
      return el.scrollHeight > el.clientHeight + 20 && el.clientHeight > 100;
    })
    .slice(0, 8)
    .map((el) => ({
      selector: chain(el, 3),
      zichtbaar: el.clientHeight,
      inhoud: el.scrollHeight,
      verborgen: el.scrollHeight - el.clientHeight,
      style: styleOf(el, ["overflow-y", "max-height", "height", "padding"]),
    }));

  /* 4c. Telling, zodat "lege lijst" te onderscheiden is van "andere markup". */
  out.census = {
    readyState: document.readyState,
    elementen: document.querySelectorAll("*").length,
    tabellen: document.querySelectorAll("table").length,
    tabelrijen: document.querySelectorAll("tbody tr").length,
    lijstitems: document.querySelectorAll("li").length,
    paginaScrolt: document.documentElement.scrollHeight > innerHeight + 20,
  };

  /* 5. Navigatie en zijbalken */
  out.navigation = [...document.querySelectorAll('nav, aside, header, [role="navigation"], [role="banner"]')]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 40;
    })
    .slice(0, 8)
    .map((el) => ({
      selector: chain(el, 3),
      box: box(el),
      style: styleOf(el, ["width", "min-width", "padding", "position", "font-size", "gap"]),
      itemCount: el.querySelectorAll("a, button").length,
    }));

  /* 6. Containers met een max-width: die verspillen breedbeeld */
  out.maxWidthContainers = [...document.querySelectorAll("div, main, section, article")]
    .filter((el) => {
      const mw = getComputedStyle(el).maxWidth;
      if (!mw || mw === "none" || px(mw) < 200) return false;
      const r = el.getBoundingClientRect();
      return r.height > 150 && r.width < innerWidth - 24; /* smaller dan het scherm toelaat */
    })
    .slice(0, 10)
    .map((el) => ({
      selector: chain(el, 3),
      maxWidth: getComputedStyle(el).maxWidth,
      box: box(el),
      unusedWidth: Math.round(innerWidth - el.getBoundingClientRect().width),
    }));

  /* 7. Ruimtevreters bovenin: hoge blokken met weinig tekst */
  const main = document.querySelector('main, [role="main"], #app') || document.body;
  out.spaceEaters = [...main.querySelectorAll("*")]
    .filter((el) => {
      const tag = el.tagName.toLowerCase();
      if (["table", "thead", "tbody", "tfoot", "tr", "td", "th", "ul", "ol", "li"].includes(tag)) return false;
      if (el.querySelectorAll('tr, li, [role="row"], [role="listitem"]').length >= 3) return false; /* dit is de lijst zelf, geen decoratie */
      const r = el.getBoundingClientRect();
      if (r.height < 40 || r.width < 200) return false;
      if (r.top > innerHeight * 0.6) return false;
      const text = (el.textContent || "").trim().length;
      return text / r.height < 1.2; /* veel hoogte, weinig inhoud */
    })
    .slice(0, 20)
    .map((el) => ({
      selector: chain(el, 3),
      box: box(el),
      textLength: (el.textContent || "").trim().length,
      style: styleOf(el, ["padding", "margin", "min-height", "display", "gap"]),
    }));

  /* 8. Vaste en sticky balken: die kosten op elk scherm hoogte */
  out.stickyChrome = [...document.querySelectorAll("body *")]
    .filter((el) => {
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed" && cs.position !== "sticky") return false;
      const r = el.getBoundingClientRect();
      return r.height > 16 && r.width > 200 && r.top < innerHeight * 0.5;
    })
    .slice(0, 10)
    .map((el) => ({
      selector: chain(el, 3),
      position: getComputedStyle(el).position,
      box: box(el),
      style: styleOf(el, ["padding", "height", "min-height"]),
    }));

  /* 9. Formulierelementen */
  const sampleOf = (sel, props) => {
    const el = document.querySelector(sel);
    return el ? { selector: chain(el, 2), box: box(el), style: styleOf(el, props) } : null;
  };
  out.forms = {
    input: sampleOf("input:not([type=hidden])", ["height", "padding", "font-size", "line-height"]),
    select: sampleOf("select", ["height", "padding", "font-size"]),
    textarea: sampleOf("textarea", ["padding", "font-size", "line-height", "min-height"]),
    button: sampleOf("button", ["height", "padding", "font-size"]),
    label: sampleOf("label", ["margin", "font-size", "display"]),
  };

  /* 10. Totaalbeeld */
  out.summary = {
    documentHeight: Math.round(document.body.getBoundingClientRect().height),
    viewportHeight: innerHeight,
    biggestRowGroup: out.repeatedRows[0]
      ? {
          rows: out.repeatedRows[0].count,
          medianHeight: out.repeatedRows[0].medianHeight,
          visibleWithoutScrolling: out.repeatedRows[0].rowsInViewport,
          contentStartsAt: out.repeatedRows[0].firstRowTop,
        }
      : null,
    stickyHeight: out.stickyChrome.reduce((sum, c) => sum + c.box.h, 0),
  };

  const json = JSON.stringify(out, null, 2);
  console.log(json);

  const slug = location.pathname.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
  const name = "inserve-inventaris-" + slug + ".json";
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return "Klaar. " + name + " gedownload. Zet hem in research/.";
})();
