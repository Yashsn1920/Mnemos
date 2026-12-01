import { Check, ChevronDown, Download, Menu, Search } from "lucide-react";
import { DOWNLOAD } from "@/config/download";
import { PRODUCT_NAME } from "@/config/product";

type Family = "chromium" | "firefox";
const browsers = {
  chromium: "Chrome · Edge · Brave · Arc · Opera · Vivaldi",
  firefox: "Firefox · Zen · LibreWolf · Floorp",
};
function target(family: Family) {
  const store =
    family === "chromium"
      ? DOWNLOAD.chromium.storeUrl
      : DOWNLOAD.firefox.storeUrl;
  const file =
    family === "chromium" ? DOWNLOAD.chromium.zipUrl : DOWNLOAD.firefox.xpiUrl;
  return {
    href: store || file || "",
    store: Boolean(store),
    disabled: !store && !file,
    fileName: family === "chromium" ? ".zip" : ".xpi",
  };
}

export function DownloadButtons({
  variant = "hero",
}: {
  variant?: "hero" | "cards";
}) {
  const order: Family[] = ["chromium", "firefox"];
  function button(which: Family) {
    const link = target(which);
    const likely = false;
    const label = DOWNLOAD[which].label;
    const child = (
      <>
        <Download size={19} aria-hidden="true" />
        <span>
          {link.disabled ? `${label} (coming soon)` : label}
          {link.disabled && (
            <small className="block font-normal">
              Release link will appear here
            </small>
          )}
        </span>
      </>
    );
    return (
      <div
        className={`download-option ${variant === "cards" ? "download-card" : "download-hero"} ${likely ? "likely" : ""}`}
        data-browser-option={which}
        key={which}
      >
        {variant === "cards" && (
          <div className="flex min-h-8 items-center justify-between">
            <span className="tag">
              {which === "chromium" ? "CHROMIUM" : "FIREFOX"}
            </span>
            <span className="tag likely" data-likely-badge hidden>
              <Check size={13} /> Likely your browser
            </span>
            <span className="tag reserve" data-reserve-badge aria-hidden="true">
              &nbsp;
            </span>
          </div>
        )}
        {variant === "hero" && (
          <span className="hero-likely-row">
            <span className="tag likely" data-likely-badge hidden>
              <Check size={13} /> Likely your browser
            </span>
            <span className="tag reserve" data-reserve-badge aria-hidden="true">
              &nbsp;
            </span>
          </span>
        )}
        {variant === "cards" && (
          <>
            <h3>
              {which === "chromium" ? "Chromium browsers" : "Firefox browsers"}
            </h3>
            <p>{browsers[which]}</p>
          </>
        )}
        {link.disabled ? (
          <button
            className={`download-button ${which} disabled`}
            disabled
            title="TODO(owner): add the store listing or release file."
          >
            {child}
          </button>
        ) : (
          <a
            className={`download-button ${which} press`}
            href={link.href}
            target={link.store ? "_blank" : undefined}
            rel={link.store ? "noopener noreferrer" : undefined}
            download={!link.store}
            aria-label={`${label}, ${link.store ? "opens the extension store" : "downloads the extension file"}`}
            data-download-action={link.store ? "store" : "file"}
          >
            <Download size={19} aria-hidden="true" />
            <span>
              <span data-button-label>{label}</span>
            </span>
          </a>
        )}
        {variant === "hero" && (
          <small className="download-supported">
            {which === "chromium"
              ? "Chrome · Edge · Brave · Arc…"
              : "Firefox · Zen · LibreWolf…"}
          </small>
        )}
        {variant === "cards" && (
          <>
            {!link.disabled &&
              link.store &&
              (which === "chromium"
                ? DOWNLOAD.chromium.zipUrl
                : DOWNLOAD.firefox.xpiUrl) && (
                <a
                  className="file-link"
                  href={
                    which === "chromium"
                      ? DOWNLOAD.chromium.zipUrl
                      : DOWNLOAD.firefox.xpiUrl
                  }
                  download
                >
                  Prefer a file? Download the {link.fileName}
                </a>
              )}
            <p className="install-summary">
              {link.disabled
                ? "Install steps will be available when a release is published."
                : which === "chromium"
                  ? link.store
                    ? "1. Add from the browser store. 2. Confirm. 3. Pin the icon."
                    : "1. Unzip. 2. Open chrome://extensions and enable Developer mode. 3. Select Load unpacked."
                  : link.store
                    ? "1. Add from the browser store. 2. Confirm. 3. Pin the icon."
                    : "1. Open the .xpi. 2. Confirm the install prompt. 3. Pin the icon."}
            </p>
            <a className="more-help" href={`/install#${which}`}>
              More help
            </a>
          </>
        )}
      </div>
    );
  }
  return (
    <div className={`download-buttons ${variant}`} data-download-buttons>
      <div className="download-row">{order.map(button)}</div>
      {variant === "hero" && (
        <p className="after-download">
          Free. No account. Your Mnemos index stays on your device.
        </p>
      )}
      {variant === "hero" && (
        <p className="hero-release">
          Version {DOWNLOAD.version} · Updated {DOWNLOAD.updated}
        </p>
      )}
      <p className="browser-note" data-mobile-note hidden>
        Install on a desktop browser. Mobile isn’t supported yet.
      </p>
      <p className="browser-note" data-safari-note hidden>
        Safari isn’t supported yet.
      </p>
      {variant === "cards" && (
        <p className="browser-note" data-unknown-note hidden>
          Not sure which one? If your browser menu says Extensions and looks
          like Chrome, choose Chromium. If it looks like Firefox, choose
          Firefox. We’ll pre-select the likely one for you.
        </p>
      )}
    </div>
  );
}

export function Header({ stickyCta = false }: { stickyCta?: boolean }) {
  const nav = (
    <>
      <a href="/#how">How it works</a>
      <a href="/#features">Features</a>
      <a href="/#privacy">Privacy</a>
      <a href="/#faq">FAQ</a>
    </>
  );
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="wordmark" href="/" aria-label={`${PRODUCT_NAME} home`}>
            {PRODUCT_NAME}
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav}
          </nav>
          <a className="nav-cta press" href="/#download">
            Get the extension
          </a>
          <details className="mobile-nav">
            <summary className="menu-toggle" aria-label="Open navigation">
              <Menu />
            </summary>
            <nav className="mobile-menu" aria-label="Mobile navigation">
              {nav}
            </nav>
          </details>
        </div>
      </header>
      {stickyCta && (
        <div className="mobile-sticky" data-mobile-sticky>
          <a className="nav-cta press" href="/#download">
            Get the extension
          </a>
        </div>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href="/" className="wordmark">
              {PRODUCT_NAME}
            </a>
            <p>Find what you read, by what it was about.</p>
          </div>
          <div>
            <b>Product</b>
            <a href="/#how">How it works</a>
            <a href="/#features">Features</a>
            <a href="/#download">Get the extension</a>
          </div>
          <div>
            <b>Help</b>
            <a href="/install/">Install help</a>
            <a href="/#faq">FAQ</a>
          </div>
          <div>
            <b>Legal</b>
            <a href="/privacy/">Privacy</a>
          </div>
          <div>
            <b>Links</b>
            <span className="todo">Source repo · TODO(owner)</span>
            <span className="todo">Reddit · TODO(owner)</span>
            <span className="todo">Twitter/X · TODO(owner)</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>Built by Yash.</span>
          <span>Version {DOWNLOAD.version}</span>
        </div>
      </div>
    </footer>
  );
}

export function SearchMock() {
  /* PLACEHOLDER-MOCK: replace with a real extension screenshot when available. */ return (
    <div className="mock-wrap">
      <span className="sticker sticker-a">LOCAL ONLY</span>
      <span className="sticker sticker-b">FINDS THE EXACT PASSAGE</span>
      <div className="search-window">
        <div className="mock-top">
          <span className="mock-dot" />
          <span className="mock-dot" />
          <span className="mock-dot" />
          <span className="mock-top-label">{PRODUCT_NAME} / SEARCH</span>
        </div>
        <label className="mock-search">
          <Search size={19} />
          <span>why small teams move faster...</span>
          <kbd>↵</kbd>
        </label>
        <div className="mock-results">
          <article className="mock-result">
            <span className="locator">PASSAGE</span>
            <p>
              “A small team spends less time coordinating and more time making
              decisions close to the work.”
            </p>
            <b>Why small teams win</b>
            <small>fieldnotes.example · read 3 weeks ago</small>
          </article>
          <article className="mock-result">
            <span className="locator yellow">PAGE 14</span>
            <p>
              “The advantage comes from shorter feedback loops, not from working
              longer hours.”
            </p>
            <b>Notes on team design</b>
            <small>research.example · read 2 months ago</small>
          </article>
          <article className="mock-result">
            <span className="locator pink">12:31</span>
            <p>
              “When the group is smaller, the person closest to the problem can
              act.”
            </p>
            <b>Building with focus · chapter</b>
            <small>YouTube · read last week</small>
          </article>
        </div>
      </div>
    </div>
  );
}

export function FAQ() {
  const items = [
    ["Is it really free?", "Yes. No account, no trial."],
    [
      "Does my data leave my device?",
      "Mnemos stores captured content and searches in local browser storage. The extension does not send your index to a Mnemos server or external AI API. It may fetch the page or online PDF from the site you already visited to process it.",
    ],
    [
      "Does it use AI?",
      "It uses an on-device model to match searches by meaning and returns passages you read. It does not call external AI APIs or generate answers.",
    ],
    [
      "Which browsers work?",
      "Firefox-based browsers (Firefox, Zen, LibreWolf, Floorp) and Chromium-based browsers (Chrome, Edge, Brave, Arc, Opera, Vivaldi) are the intended families. Zen has been tested; the other named browsers should work. Safari is not supported.",
    ],
    [
      "Why doesn’t it capture my local PDFs?",
      "Browser extensions cannot read local PDF files in this version. Online PDFs are supported. Scanned PDFs without text are not searchable because OCR is not in v1. A built-in viewer and opt-in OCR are planned.",
    ],
    [
      "Why not YouTube transcripts?",
      "Captions and transcripts are not captured in v1. Mnemos captures video title, description and chapters instead.",
    ],
    [
      "How do I remove it and my data?",
      "Remove Mnemos from your browser’s extensions page. To erase stored items first, use Delete everything in the extension settings.",
    ],
    [
      "How is this different from bookmarks or browser history?",
      "History matches titles and URLs; Mnemos matches what a page was about, and you do not have to save anything manually.",
    ],
  ];
  return (
    <div className="faq-list">
      {items.map(([q, a]) => (
        <details className="faq-item" key={q}>
          <summary>
            {q}
            <ChevronDown size={20} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
