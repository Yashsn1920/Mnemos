(() => {
  // Keep browser-family rules aligned with lib/detectBrowser.ts.
  const ua = navigator.userAgent;
  const brands =
    navigator.userAgentData?.brands?.map((item) => item.brand) ?? [];
  const firefox = /Firefox\//.test(ua);
  const chromium =
    brands.some((brand) => /Chromium/i.test(brand)) ||
    /Chrome\/|Edg\//.test(ua);
  const family = firefox ? "firefox" : chromium ? "chromium" : "unknown";
  const mobile = /Android|iPhone|iPad|Mobile/i.test(ua);
  const safari = /Safari\//.test(ua) && !/Chrome\//.test(ua);

  document.querySelectorAll("[data-download-buttons]").forEach((group) => {
    group.querySelectorAll("[data-browser-option]").forEach((option) => {
      const likely = option.getAttribute("data-browser-option") === family;
      option.classList.toggle("likely", likely);
      const badge = option.querySelector("[data-likely-badge]");
      const reserve = option.querySelector("[data-reserve-badge]");
      if (badge) badge.hidden = !likely;
      if (reserve) reserve.hidden = likely;
    });
    const mobileNote = group.querySelector("[data-mobile-note]");
    const safariNote = group.querySelector("[data-safari-note]");
    const unknownNote = group.querySelector("[data-unknown-note]");
    if (mobileNote) mobileNote.hidden = !mobile;
    if (safariNote) safariNote.hidden = !safari;
    if (unknownNote) unknownNote.hidden = family !== "unknown";
  });

  document.querySelectorAll("[data-download-action]").forEach((link) => {
    const label = link.querySelector("[data-button-label]");
    if (!label) return;
    const original = label.textContent;
    link.addEventListener("click", () => {
      label.textContent =
        link.getAttribute("data-download-action") === "store"
          ? "Opening…"
          : "Downloading…";
      window.setTimeout(() => {
        label.textContent = original;
      }, 2000);
    });
  });

  document.querySelectorAll("[data-mobile-sticky]").forEach((bar) => {
    const hero = document.querySelector(".hero");
    if (!hero || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      bar.classList.toggle(
        "visible",
        !entry.isIntersecting && entry.boundingClientRect.bottom <= 0,
      );
    });
    observer.observe(hero);
  });

  document.querySelectorAll(".mobile-nav").forEach((menu) => {
    menu.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => {
        menu.open = false;
      }),
    );
  });
})();
