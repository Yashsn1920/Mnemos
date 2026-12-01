import { Footer, Header } from "@/components/site";
import { PRODUCT_NAME } from "@/config/product";

export const metadata = {
  title: `${PRODUCT_NAME} privacy`,
  description: "What Mnemos stores and what stays on your device.",
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="container privacy-page">
        <header className="install-intro">
          <span className="eyebrow">PLAIN-LANGUAGE PRIVACY</span>
          <h1>Your reading stays yours.</h1>
          <p>
            Mnemos is a browser extension. Its index is stored locally in your
            browser.
          </p>
        </header>
        <article className="panel privacy-document">
          <section>
            <h2>What the extension stores</h2>
            <p>
              Mnemos keeps captured web page text, online PDF text, and YouTube
              video metadata such as titles, descriptions and chapters in local
              browser storage on your device.
            </p>
          </section>
          <section>
            <h2>What leaves your device</h2>
            <p>
              The extension does not send your index or searches to a Mnemos
              server. It may request a page or online PDF from the same site you
              visited to process it. The website uses no analytics, and the
              extension makes no external AI API calls.
            </p>
          </section>
          <section>
            <h2>Permissions it asks for</h2>
            <ul>
              <li>
                <b>Access to HTTP and HTTPS pages:</b> capture eligible pages
                and YouTube metadata, and fetch online PDFs.
              </li>
              <li>
                <b>Tabs:</b> read tab URLs and titles, index open tabs, and open
                search results.
              </li>
              <li>
                <b>Idle:</b> schedule PDF parsing and indexing while the browser
                is idle.
              </li>
              <li>
                <b>Web request headers:</b> detect online PDF documents.
              </li>
              <li>
                <b>Unlimited storage:</b> keep the local index and its
                processing data beyond the usual per-site storage limit.
              </li>
            </ul>
          </section>
          <section>
            <h2>How to delete your data</h2>
            <p>
              Use <b>Delete everything</b> in the extension settings to clear
              the local index. Removing the extension also removes its stored
              data from that browser profile.
            </p>
          </section>
          <section>
            <h2>Contact</h2>
            <p>TODO(owner): add a contact address before publication.</p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
