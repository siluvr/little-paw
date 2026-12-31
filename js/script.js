/* ============================================================
   CONFIG: edit these three settings and the whole site follows.
   ============================================================ */
// TODO: replace these three values with the studio's real details.
const CONFIG = {
  // Country code then number, digits only: 07700 900123 becomes 447700900123
  whatsappNumber: "447700900123",
  greeting: "Hi! I'd like to ask about grooming for my dog. Their name and breed: ",
  instagramUrl: "https://www.instagram.com/yourhandle/"
};

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---- WhatsApp links -------------------------------------------------- */
const whatsappLink = (text) =>
  `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

$$(".js-whatsapp").forEach((link) => { link.href = whatsappLink(CONFIG.greeting); });
$$(".js-instagram").forEach((link) => { link.href = CONFIG.instagramUrl; });

/* ---- Phone display, derived from CONFIG so there is one source -------- */
const formatPhone = (digits) => {
  const d = String(digits).replace(/\D/g, "");
  if (d.startsWith("44") && d.length === 12) return `+44 ${d.slice(2, 6)} ${d.slice(6)}`;
  return `+${d}`;
};
$$(".js-phone-text").forEach((el) => { el.textContent = formatPhone(CONFIG.whatsappNumber); });

/* ---- Year ------------------------------------------------------------ */
$("#year").textContent = new Date().getFullYear();


/* ---- Copy to clipboard ----------------------------------------------- */
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
};

$$("[data-copy]").forEach((btn) => {
  const kind = btn.dataset.copy; // "phone" | "handle"
  const status = $(`[data-copy-status="${kind}"]`);
  btn.addEventListener("click", async () => {
    const value = kind === "phone"
      ? formatPhone(CONFIG.whatsappNumber)
      : "@" + (CONFIG.instagramUrl.replace(/\/+$/, "").split("/").pop() || "");
    const ok = await copyText(value);
    if (status) {
      status.textContent = ok ? "Copied" : value;
      window.setTimeout(() => { status.textContent = ""; }, 2200);
    }
  });
});

/* ---- Image fallback: never show a broken image ------------------------ */
const markBroken = (img) => {
  const frame = img.closest(".ph");
  if (frame) frame.classList.add("err");
};
$$(".ph img").forEach((img) => {
  if (img.complete && img.naturalWidth === 0) markBroken(img);
  img.addEventListener("error", () => markBroken(img));
  img.addEventListener("load", () => {
    if (img.naturalWidth === 0) markBroken(img);
  });
});

/* ---- Hero entrance --------------------------------------------------- */
const hero = $(".hero");
if (hero) {
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("is-ready")));
}

/* ---- Reveal choreography --------------------------------------------- */
const revealItems = $$("[data-reveal]");
if ("IntersectionObserver" in window && revealItems.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  revealItems.forEach((el) => io.observe(el));
  // Safety net: nothing stays hidden if the observer never fires.
  window.setTimeout(() => revealItems.forEach((el) => el.classList.add("is-in")), 2600);
} else {
  revealItems.forEach((el) => el.classList.add("is-in"));
}

/* ---- Sticky nav tone step -------------------------------------------- */
const nav = $(".nav");
const onNavScroll = () => {
  if (!nav) return;
  nav.classList.toggle("is-stuck", window.scrollY > 24);
};

/* ---- Parallax-lite and gallery drift --------------------------------- */
const parallaxItems = $$("[data-parallax]");
const tiles = $$(".tile");
const stickyBar = $(".sticky");
const footer = $(".footer");
const bigText = $$("h1, h2, h3, blockquote p, .contact-lead, .hero-copy p, .estimate-value");
let ticking = false;

const paint = () => {
  ticking = false;
  const vh = window.innerHeight;

  // The mobile bar steps aside as the footer arrives, so it never sits on the wordmark.
  if (stickyBar && footer) {
    const ft = footer.getBoundingClientRect().top;
    const heroRect = hero ? hero.getBoundingClientRect() : null;
    const heroGone = heroRect ? heroRect.bottom < vh * 0.55 : true;

    // The bar steps aside rather than sit on a heading or a statement.
    let clash = false;
    if (heroGone) {
      const barTop = stickyBar.getBoundingClientRect().top - 10;
      for (const el of bigText) {
        const r = el.getBoundingClientRect();
        if (r.bottom > barTop && r.top < vh && r.width > 0) { clash = true; break; }
      }
    }
    stickyBar.classList.toggle("is-hidden", !heroGone || clash || ft < vh * 0.95);
  }

  if (reduceMotion.matches) return;

  parallaxItems.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > vh + 200) return;
    const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
    const speed = parseFloat(el.dataset.parallax) || 0.05;
    el.style.transform = `translate3d(0, ${(-progress * speed * 120).toFixed(2)}px, 0)`;
  });

  const cluster = $("#cluster");
  if (cluster) {
    const rect = cluster.getBoundingClientRect();
    if (rect.top < vh && rect.bottom > 0) {
      const p = 1 - (rect.top + rect.height / 2) / (vh + rect.height / 2); // 0 → 1
      tiles.forEach((tile, i) => {
        if (tile.hidden) { tile.style.transform = ""; return; }
        const rate = ((i % 4) - 1.5) * 16; // −24 … +24 px across the band
        tile.style.transform = `translate3d(0, ${(rate * (p - 0.5) * 1.6).toFixed(2)}px, 0)`;
      });
    }
  }
};

const requestPaint = () => {
  onNavScroll();
  if (!ticking) { ticking = true; requestAnimationFrame(paint); }
};
window.addEventListener("scroll", requestPaint, { passive: true });
window.addEventListener("resize", requestPaint, { passive: true });
requestPaint();

/* ---- Gallery filters ------------------------------------------------- */
const filterButtons = $$(".filter");
const setFilter = (value) => {
  filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === value)));
  tiles.forEach((tile) => {
    const show = value === "all" || tile.dataset.category === value;
    tile.hidden = !show;
    if (!show) tile.style.transform = "";
  });
  requestPaint();
};
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

/* ---- Lightbox -------------------------------------------------------- */
const lightbox = $("#lightbox");
const lbImg = $("#lightbox-img");
const lbCaption = $("#lightbox-caption");
const lbCount = $("#lightbox-count");
let lbIndex = 0;
let lastFocused = null;

const visibleTiles = () => tiles.filter((t) => !t.hidden);

const openLightbox = (tile) => {
  const list = visibleTiles();
  lbIndex = Math.max(0, list.indexOf(tile));
  lastFocused = document.activeElement;
  renderLightbox();
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  $(".lightbox-close").focus();
};

const closeLightbox = () => {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-locked");
  lbImg.removeAttribute("src");
  if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
};

const renderLightbox = () => {
  const list = visibleTiles();
  if (!list.length) return;
  const tile = list[(lbIndex + list.length) % list.length];
  const img = $("img", tile);
  lbImg.src = img.currentSrc || img.src;
  lbImg.alt = img.alt || "";
  lbCaption.textContent = tile.dataset.caption || img.alt || "";
  lbCount.textContent = `${((lbIndex + list.length) % list.length) + 1} of ${list.length}`;
};

const stepLightbox = (dir) => {
  const list = visibleTiles();
  if (!list.length) return;
  lbIndex = (lbIndex + dir + list.length) % list.length;
  renderLightbox();
};

tiles.forEach((tile) => {
  tile.addEventListener("click", () => openLightbox(tile));
});

$$(".lightbox-close").forEach((b) => b.addEventListener("click", closeLightbox));
$$("[data-dir]").forEach((b) => b.addEventListener("click", () => stepLightbox(Number(b.dataset.dir))));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (e.key === "Escape") { e.preventDefault(); closeLightbox(); }
  if (e.key === "ArrowRight") { e.preventDefault(); stepLightbox(1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); stepLightbox(-1); }
  if (e.key === "Tab") {
    const focusables = $$("button, [href]", lightbox).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ---- Enquiry builder: live starting price + WhatsApp handoff ---------- */
const form = $("#enquiry");
const serviceSelect = $("#f-service");
const estimateValue = $("#estimate-value");
// TODO: these must match the prices written in the menu section above.
const STARTING_PRICE = {
  "Full groom": "from £45",
  "Bath and blow-dry": "from £30",
  "Nail trimming": "from £12",
  "Puppy's first groom": "from £30"
};

const readChoice = (name) => {
  const checked = form.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : "";
};

const updateEstimate = () => {
  const service = serviceSelect.value;
  const size = readChoice("Size");
  const coat = readChoice("Coat");
  const bits = [];
  if (size) bits.push(size.replace(", ", " ").toLowerCase());
  if (coat) bits.push(`${coat.toLowerCase()} coat`);

  if (!service) {
    estimateValue.textContent = "Choose a service and we'll show the starting price here.";
    return;
  }
  if (service === "Not sure yet") {
    estimateValue.textContent = bits.length
      ? `Not sure yet. Noted: ${bits.join(", ")}. We'll suggest the right service when you message.`
      : "Not sure yet. Tell us the size and coat and we'll suggest the right service.";
    return;
  }
  const price = STARTING_PRICE[service] || "";
  estimateValue.innerHTML = `${service} <span class="price-figure">${price}</span>${
    bits.length ? `. Noted: ${bits.join(", ")}.` : "."
  } We'll confirm the final price before we start.`;
};

form.addEventListener("change", (e) => {
  if (["Service", "Size", "Coat"].includes(e.target.name)) updateEstimate();
});
updateEstimate();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  // Native validation, but with a message that points at the field
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const lines = [];
  const push = (label, value) => {
    const v = (value || "").toString().trim();
    if (v) lines.push(`${label}: ${v}`);
  };

  push("Name", data.get("Name"));
  push("Dog", data.get("Dog"));
  push("Service", data.get("Service"));
  push("Size", data.get("Size"));
  push("Coat", data.get("Coat"));
  push("Preferred days", data.get("Preferred days"));
  push("Message", data.get("Message"));

  const service = data.get("Service");
  if (STARTING_PRICE[service]) {
    lines.push(`Starting price: ${STARTING_PRICE[service]} (to be confirmed)`);
  }

  window.location.href = whatsappLink(["New enquiry from the website", ...lines].join("\n"));
});
