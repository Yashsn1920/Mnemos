import { BookOpen, FileText, Layers3, Play, Search, ShieldCheck } from "lucide-react";
import {
  DownloadButtons,
  FAQ,
  Footer,
  Header,
  SearchMock,
} from "@/components/site";
import { DOWNLOAD } from "@/config/download";
import { PRODUCT_NAME } from "@/config/product";

const features = [
  [
    Search,
    "Search by meaning",
    "Find pages by what they are about, not just the words in a title.",
  ],
  [
    BookOpen,
    "Exact passage, not a link",
    "Jump to the passage, PDF page or video chapter you were looking for.",
  ],
  [
    Layers3,
    "Passive capture",
    "No saving, tagging or bookmark habit. Read normally.",
  ],
  [
    ShieldCheck,
    "Fully local",
    "Your index and searches stay on your device. No external AI APIs.",
  ],
  [
    FileText,
    "Online PDFs",
    "Read and search text from online PDFs. Scanned PDFs without a text layer are not searchable yet.",
  ],
  [
    Play,
    "YouTube by chapter",
    "Remember a video’s title, description and chapters so a memory leads to the right section.",
  ],
] as const;

export default function Home() {
  return (
    <>
      <Header stickyCta />
      <main>
        <section className="hero container" aria-labelledby="hero-title">
          <div className="hero-copy">
            <span className="tag hero-tag">FREE · LOCAL · NO ACCOUNT</span>
            <h1 id="hero-title">
              Find that thing you read. By what it was about.
            </h1>
            <p className="hero-lede">
              Passively remembers the pages, PDFs and videos you read, then
              finds the exact passage later by meaning. Everything stays on your
              device.
            </p>
            <DownloadButtons />
            <p className="browser-family">
              Chrome, Edge, Brave, Arc, Opera, Vivaldi · Firefox, Zen,
              LibreWolf, Floorp{" "}
              <span className="should-work">(other browsers should work)</span>
            </p>
          </div>
          <SearchMock />
        </section>

        <section className="problem-band" aria-labelledby="problem-title">
          <div className="container section">
            <h2 id="problem-title">
              You read it. You know you read it. You can’t find it.
            </h2>
            <div className="problem-grid">
              <article className="panel problem-card">
                <span className="icon-box">
                  <BookOpen />
                </span>
                <p>an article from last month</p>
              </article>
              <article className="panel problem-card">
                <span className="icon-box">
                  <FileText />
                </span>
                <p>a paragraph inside a long PDF</p>
              </article>
              <article className="panel problem-card">
                <span className="icon-box">
                  <Play />
                </span>
                <p>a talk where the answer was at 23:40</p>
              </article>
            </div>
          </div>
        </section>

        <div
          className="marquee"
          role="region"
          aria-label="Local-first. No account. No external AI APIs. Search by meaning. Free. Returns the exact passage."
        >
          <div className="marquee-track" aria-hidden="true">
            {[0, 1].map((repeat) => (
              <span className="marquee-content" key={repeat}>
                LOCAL-FIRST <i>■</i> NO ACCOUNT <i>■</i> NO EXTERNAL AI APIS{" "}
                <i>■</i> SEARCH BY MEANING <i>■</i> FREE <i>■</i> RETURNS THE
                EXACT PASSAGE <i>■</i>
              </span>
            ))}
          </div>
        </div>

        <section
          className="section container"
          id="how"
          aria-labelledby="how-title"
        >
          <div className="section-heading">
            <span className="eyebrow">HOW IT WORKS</span>
            <h2 id="how-title">Read now. Find it when you need it.</h2>
          </div>
          <div className="steps-grid">
            {[
              [
                "01",
                "Read normally.",
                "It quietly notes the pages, online PDFs and videos you spend time on.",
              ],
              [
                "02",
                "Search later.",
                "Type what you remember: the idea, not the exact words.",
              ],
              [
                "03",
                "Jump to the spot.",
                "Get the passage itself, the PDF page or the video chapter.",
              ],
            ].map(([n, title, body]) => (
              <article className="panel step-card" key={n}>
                <span className="step-number">{n}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
          <div className="alert info">
            <Search size={22} />
            <p>
              Search never rewrites or summarises. It shows you what you
              actually read.
            </p>
          </div>
        </section>

        <section
          className="section features-section"
          id="features"
          aria-labelledby="features-title"
        >
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">WHAT IT DOES</span>
              <h2 id="features-title">A memory for your browser.</h2>
            </div>
            <div className="features-grid">
              {features.map(([Icon, title, body]) => (
                <article className="panel feature-card" key={title}>
                  <span className="icon-box">
                    <Icon size={22} />
                  </span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className="download-band section"
          id="download"
          aria-labelledby="download-title"
        >
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">FREE · NO ACCOUNT</span>
              <h2 id="download-title">Get {PRODUCT_NAME}</h2>
              <p>Pick your browser family. Same extension, same features.</p>
            </div>
            <DownloadButtons variant="cards" />
            <p className="release-line">
              Version <code>{DOWNLOAD.version}</code> · Updated{" "}
              <code>{DOWNLOAD.updated}</code> ·{" "}
              {DOWNLOAD.releaseNotesUrl ? (
                <a href={DOWNLOAD.releaseNotesUrl}>Release notes</a>
              ) : (
                <span>Release notes · TODO(owner)</span>
              )}{" "}
              · Source / Changelog · TODO(owner)
            </p>
            <p className="safari-line">Safari isn’t supported yet.</p>
          </div>
        </section>

        <section
          className="section container privacy-section"
          id="privacy"
          aria-labelledby="privacy-title"
        >
          <div className="privacy-heading">
            <span className="eyebrow">LOCAL BY DEFAULT</span>
            <h2 id="privacy-title">Your reading stays yours.</h2>
          </div>
          <article className="panel privacy-card">
            <ul>
              <li>Everything is indexed and searched on your device.</li>
              <li>No account, no sign-up.</li>
              <li>No external AI APIs are called.</li>
              <li>Delete everything from the extension’s settings.</li>
            </ul>
            <a href="/privacy/" className="underlined-link">
              Read the full privacy statement
            </a>
          </article>
        </section>

        <section
          className="section limits-section"
          id="limits"
          aria-labelledby="limits-title"
        >
          <div className="container">
            <div className="alert warning">
              <span className="icon-box">
                <FileText />
              </span>
              <div>
                <h2 id="limits-title">What it can’t do yet</h2>
                <ul>
                  <li>
                    Local PDFs opened from your computer aren’t captured yet.
                    Online PDFs are.
                  </li>
                  <li>
                    Scanned PDFs without a text layer aren’t searchable; OCR is
                    not in v1.
                  </li>
                  <li>
                    YouTube transcripts aren’t captured yet; title, description
                    and chapters are.
                  </li>
                  <li>Safari isn’t supported.</li>
                </ul>
              </div>
            </div>
            <p className="planned">
              Planned: a built-in PDF viewer for local files and opt-in OCR for
              scanned pages. YouTube captions remain parked.
            </p>
          </div>
        </section>

        <section
          className="section container faq-section"
          id="faq"
          aria-labelledby="faq-title"
        >
          <div className="section-heading">
            <span className="eyebrow">QUESTIONS, ANSWERED</span>
            <h2 id="faq-title">Good to know.</h2>
          </div>
          <FAQ />
        </section>

        <section className="final-cta">
          <div className="container section">
            <span className="eyebrow">A LITTLE LESS RETRACING</span>
            <h2>Stop re-finding things.</h2>
            <DownloadButtons />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
