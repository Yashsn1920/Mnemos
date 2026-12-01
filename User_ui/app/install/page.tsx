import { DownloadButtons, Footer, Header } from "@/components/site";
import { DOWNLOAD } from "@/config/download";
import { PRODUCT_NAME } from "@/config/product";

export const metadata = {
  title: `Install ${PRODUCT_NAME}`,
  description: "Install Mnemos in a Chromium or Firefox browser.",
};

export default function InstallPage() {
  return (
    <>
      <Header />
      <main className="container install-page">
        <section className="install-intro">
          <span className="eyebrow">GETTING STARTED</span>
          <h1>Install {PRODUCT_NAME}</h1>
          <p>
            Choose your browser family to get started. The release download
            links will appear here when builds are published.
          </p>
        </section>
        <DownloadButtons variant="cards" />
        <p className="release-line">
          Version <code>{DOWNLOAD.version}</code> · Updated{" "}
          <code>{DOWNLOAD.updated}</code>
          {DOWNLOAD.releaseNotesUrl ? (
            <>
              {" "}
              · <a href={DOWNLOAD.releaseNotesUrl}>Release notes</a>
            </>
          ) : (
            <> · Release notes · TODO(owner)</>
          )}
        </p>
        <section className="install-guide" id="chromium">
          <span className="eyebrow">CHROMIUM FAMILY</span>
          <h2>Chrome, Edge, Brave and more</h2>
          <p>
            The store listing is the easiest way to install. The extension
            release is not published yet.
          </p>
          <details className="faq-item manual-install">
            <summary>
              Manual install (ZIP)<span>＋</span>
            </summary>
            <div className="guide-card">
              <ol>
                <li>Download and unzip the Chromium build.</li>
                <li>
                  Open <code>chrome://extensions</code> and enable Developer
                  mode.
                </li>
                <li>
                  Choose <b>Load unpacked</b> and select the unzipped folder.
                </li>
              </ol>
              <p>
                TODO(owner): add screenshots at{" "}
                <code>/screens/install-chromium-*.png</code> after a release
                build is available.
              </p>
            </div>
          </details>
        </section>
        <section className="install-guide" id="firefox">
          <span className="eyebrow">FIREFOX FAMILY</span>
          <h2>Firefox, Zen and more</h2>
          <p>
            Use the store listing for a signed release. Zen, LibreWolf and
            Floorp follow the same steps; their menus look similar.
          </p>
          <details className="faq-item manual-install">
            <summary>
              Install from file<span>＋</span>
            </summary>
            <div className="guide-card">
              <ol>
                <li>
                  Open the signed <code>.xpi</code> file.
                </li>
                <li>Confirm the installation prompt.</li>
                <li>Pin the extension icon.</li>
              </ol>
              <p>
                Firefox requires a signed add-on for permanent installation.
                TODO(owner): add screenshots at{" "}
                <code>/screens/install-firefox-*.png</code>.
              </p>
            </div>
          </details>
        </section>
        <section className="install-guide">
          <span className="eyebrow">AFTER INSTALLING</span>
          <h2>Start remembering as you read</h2>
          <ul className="plain-list">
            <li>Pin Mnemos from your browser’s extensions menu.</li>
            <li>
              Open search with the <kbd>rs</kbd> keyword in the address bar.
            </li>
            <li>
              Mnemos begins capturing eligible pages from now on; it does not
              import browser history.
            </li>
          </ul>
        </section>
        <section className="install-guide">
          <span className="eyebrow">TROUBLESHOOTING</span>
          <h2>Common fixes</h2>
          <div className="faq-list">
            <details className="faq-item">
              <summary>
                The extension doesn’t show a button <span>+</span>
              </summary>
              <p>Pin it from the browser’s extensions or puzzle menu.</p>
            </details>
            <details className="faq-item">
              <summary>
                Firefox says it can’t verify the add-on <span>+</span>
              </summary>
              <p>
                This can happen with an unsigned build. Install the signed store
                version for a permanent install.
              </p>
            </details>
            <details className="faq-item">
              <summary>
                Chrome says Developer mode extensions are disabled{" "}
                <span>+</span>
              </summary>
              <p>
                Your device may be managed by an organisation that disables
                developer mode. Use the store release when it is available.
              </p>
            </details>
          </div>
        </section>
        <div className="back-home">
          <a className="nav-cta press" href="/">
            Back to {PRODUCT_NAME}
          </a>
        </div>
      </main>
      <Footer />
    </>
  );
}
