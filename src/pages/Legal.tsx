import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, Breadcrumbs, Card, Container, SectionHeading } from "@/components/ui";
import { SITE_URL } from "@/config/site";
import { useSeo } from "@/lib/seo";

function LegalShell({
  kicker,
  title,
  lead,
  toc,
  children,
  path,
  seoTitle,
  seoDescription,
}: {
  kicker: string;
  title: string;
  lead: string;
  toc: { id: string; label: string }[];
  children: ReactNode;
  path: string;
  seoTitle: string;
  seoDescription: string;
}) {
  useSeo({ title: seoTitle, description: seoDescription, path, breadcrumbs: [{ name: "Home", url: "/" }] });

  return (
    <section className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24">
      <Container>
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: kicker, to: path }]} />
        <SectionHeading as="h1" eyebrow={kicker} title={title} lead={lead} />
        <div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label="On this page">
              <p className="font-mono text-[10.5px] tracking-[0.16em] text-muted uppercase">On this page</p>
              <ol className="mt-3 space-y-1.5 border-l border-[var(--color-line)] pl-3">
                {toc.map((t, i) => (
                  <li key={t.id}>
                    <a
                      href={`#${t.id}`}
                      className="group flex gap-2 text-[13px] text-muted transition-colors hover:text-ink"
                    >
                      <span className="num text-[10.5px] opacity-70">{String(i + 1).padStart(2, "0")}</span>
                      <span className="group-hover:underline group-hover:decoration-[var(--color-gold)] group-hover:decoration-2 group-hover:underline-offset-4">
                        {t.label}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="mt-6">
              <Badge tone="neutral">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Written for this build
              </Badge>
            </div>
          </aside>

          <div className="max-w-[72ch] space-y-8">{children}</div>
        </div>
      </Container>
    </section>
  );
}

function Block({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  return (
    <article id={id} className="scroll-mt-24">
      <h2 className="flex items-baseline gap-2.5 font-display text-[20px] leading-snug font-bold text-ink">
        <span className="num text-[12px] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
          {String(n).padStart(2, "0")}
        </span>
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-muted">{children}</div>
    </article>
  );
}

const LIST = "pl-5 [list-style:disc_outside] space-y-1.5 marker:text-[var(--color-gold)]";

/* ---------------------------------- PRIVACY --------------------------------- */

const PRIVACY_TOC = [
  { id: "summary", label: "Short version" },
  { id: "collect", label: "What this site collects" },
  { id: "forms", label: "Forms and their real behaviour" },
  { id: "storage", label: "Browser storage" },
  { id: "thirdparty", label: "Third-party requests" },
  { id: "hosting", label: "Logs and hosting" },
  { id: "rights", label: "Your choices and rights" },
  { id: "children", label: "Children" },
  { id: "changes", label: "Changes and contact" },
];

export function PrivacyPolicy() {
  return (
    <LegalShell
      kicker="Privacy Policy"
      path="/privacy-policy"
      title="Privacy Policy"
      lead="Effective with the current site release. This document describes what this website actually does — which is deliberately very little — rather than generic clauses. Before publication, have the site owner review it against the real hosting configuration and any service added later."
      toc={PRIVACY_TOC}
      seoTitle="Privacy Policy — How VorldX Reach Handles Data on This Site"
      seoDescription="Read how this VorldX Reach website handles data: what is collected, what is not, how the demo forms behave, browser storage used, and third-party requests made."
    >
      <Block id="summary" n={1} title="Short version">
        <p>
          This is the VorldX Reach informational and inquiry website. It has <strong className="text-ink">no public user
          accounts and no third-party advertising trackers</strong>. It does not sell personal data or build
          advertising profiles. Only details you choose to submit through our inquiry, demo, sales-network, or career
          forms are sent to the VorldX Reach backend for review. Any illustrative metrics on the platform overview
          pages are sample data and contain no personal information about real customers.
        </p>
      </Block>

      <Block id="collect" n={2} title="What this site collects">
        <ul className={LIST}>
          <li>Information you voluntarily submit through the Contact, Book a Demo, Sales Network Registration, or Career Application forms is sent to the VorldX Reach backend API so our team can review and respond.</li>
          <li>No first-party cookies are set for advertising, profiling, or behavioral tracking purposes.</li>
          <li>No third-party ad pixels, session recording, heatmaps, or marketing tags are loaded.</li>
          <li>Any sample names or companies shown in the platform overview are illustrative examples created for the interface.</li>
        </ul>
      </Block>

      <Block id="forms" n={3} title="Forms and their real behaviour">
        <p>
          The contact, demo request, sales-network registration, and career application forms validate your input and
          submit it to the VorldX Reach backend API, where submissions are stored in the request database with a
          confirmation reference ID for authorized team members to review and follow up.
        </p>
      </Block>

      <Block id="storage" n={4} title="Browser storage">
        <p>
          One item is written to <code className="rounded bg-[color-mix(in_oklab,var(--color-ink)_7%,transparent)] px-1 font-mono text-[12.5px] text-ink">localStorage</code>:{" "}
          <code className="rounded bg-[color-mix(in_oklab,var(--color-ink)_7%,transparent)] px-1 font-mono text-[12.5px] text-ink">vorldx-theme</code>,
          which stores the site's fixed dark appearance. It is readable and removable by you at any time in browser
          settings, and contains no personal identifier.
        </p>
      </Block>

      <Block id="thirdparty" n={5} title="Third-party requests">
        <p>The build loads two external resources, and we would rather you know than have to bury it:</p>
        <ul className={LIST}>
          <li>
            <strong className="text-ink">Google Fonts</strong> (fonts.googleapis.com / fonts.gstatic.com) for the
            display and text faces. A font request exposes your IP address to that service under its own privacy terms.
            Self-hosting the same two families removes this entirely, and is the recommended change for audiences with
            strict GDPR expectations.
          </li>
          <li>
            Nothing else. Scripts, styles and data for the product interface itself are bundled with the page.
          </li>
        </ul>
      </Block>

      <Block id="hosting" n={6} title="Logs and hosting">
        <p>
          Pages are served as static files from the production host. Server access logs, if enabled by the hosting
          provider, are outside this site’s control and are typically limited to request metadata (IP, path, user
          agent, timestamp) for security and abuse prevention. The owner has not enabled any additional logging beyond
          what the host provides by default.
        </p>
      </Block>

      <Block id="rights" n={7} title="Your choices and rights">
        <p>
          Because this site holds no personal data about you, there is usually nothing to access, rectify, export or
          erase. Where a request may still be relevant — for example after a future form service is enabled, or
          against the hosting provider’s access logs — contact the owner using the channel published at that time and
          the request will be handled under the applicable regime (GDPR, CCPA/CPRA or your local equivalent). You also
          have the right to lodge a complaint with your supervisory authority.
        </p>
      </Block>

      <Block id="children" n={8} title="Children">
        <p>
          The platform is business software for sales and marketing teams and is not directed at children. No service
          on this site is intended for anyone under the age of 16, and none is knowingly used by them.
        </p>
      </Block>

      <Block id="changes" n={9} title="Changes and contact">
        <p>
          If the site starts collecting anything, this policy is updated on the same commit that ships the change, and
          the effective date at the top is revised. To ask a question about this page, use the{" "}
          <a href="mailto:reach@vorldx.com" className="font-semibold text-ink underline decoration-[var(--color-gold)] decoration-2 underline-offset-4">
            reach@vorldx.com
          </a>{" "}
          — and remember it currently does not transmit. The production origin for this document is {SITE_URL}; the
          owner must confirm the deployed domain before publishing.
        </p>
      </Block>

      <Card glass interactive={false} className="mt-4 p-4 text-[13px] leading-relaxed text-muted">
        <strong className="font-semibold text-ink">Owner action before launch:</strong> this policy documents the
        current front-end-only build. Treat it as a draft prepared for review, not as legal advice, and have it
        checked against your jurisdiction, your processor list and any analytics you decide to add.
      </Card>
    </LegalShell>
  );
}

/* ----------------------------------- TERMS ---------------------------------- */

const TERMS_TOC = [
  { id: "accept", label: "Agreement" },
  { id: "scope", label: "What this site is" },
  { id: "demo", label: "The preview and its data" },
  { id: "use", label: "Permitted use" },
  { id: "ip", label: "Ownership" },
  { id: "nooffer", label: "No offer, no pricing" },
  { id: "liability", label: "Disclaimers and liability" },
  { id: "law", label: "Governing law" },
  { id: "contact-terms", label: "Questions" },
];

export function Terms() {
  return (
    <LegalShell
      kicker="Terms and Conditions"
      path="/terms-and-conditions"
      title="Terms and Conditions"
      lead="Effective with the current site release. These terms cover use of this website and its platform overview. They are not the commercial terms for a software subscription."
      toc={TERMS_TOC}
      seoTitle="Terms and Conditions for the VorldX Reach Website"
      seoDescription="The terms that apply to using the VorldX Reach website: scope of the platform overview, illustrative sample data, permitted use, ownership and disclaimers."
    >
      <Block id="accept" n={1} title="Agreement">
        <p>
          By browsing this site you accept these terms. If you do not agree, do not use the site. No account is
          required and no click-through agreement is presented, so the scope here is intentionally narrow: it governs
          the website, not a service agreement for the product.
        </p>
      </Block>

      <Block id="scope" n={2} title="What this site is">
        <p>
          This is a marketing and informational website that provides a platform overview and accepts contact
          inquiries, demo requests, sales-network registrations, and job applications through its backend API. It does
          not create a commercial software subscription or service-level obligation.
        </p>
      </Block>

      <Block id="demo" n={3} title="Illustrative sample data">
        <p>
          Any illustrative metrics, records, company names, or campaign labels on this marketing site are examples only.
          They are not customer results, benchmarks, average performance figures, or evidence of outcomes you can
          expect. No representation is made that any displayed value is achievable.
        </p>
      </Block>

      <Block id="use" n={4} title="Permitted use">
        <p>You may use this site to evaluate the product concept, read the documentation of features, and browse on any device. You may not:</p>
        <ul className={LIST}>
          <li>re-publish the interface or copy as your own product marketing;</li>
          <li>attempt to access non-public areas, probe for backend endpoints that do not exist, or interfere with the site;</li>
          <li>scrape the content at a rate that degrades service for others;</li>
          <li>present the sample figures as real performance data for any third party.</li>
        </ul>
      </Block>

      <Block id="ip" n={5} title="Ownership">
        <p>
          The VorldX Reach name, mark, product copy, interface design and original artwork on this site belong to the
          VorldX Reach project. Third-party open-source components remain under their own licences. No licence to use
          the brand is granted beyond identifying the product in connection with an evaluation of it.
        </p>
      </Block>

      <Block id="nooffer" n={6} title="No offer, no pricing">
        <p>
          Nothing on this site is an offer to sell, a quote, or a binding commitment. No price is published because no
          price has been set for public listing. Feature descriptions state what the product is designed to do; they are
          not a warranty that a specific capability is available in a specific configuration, and no release dates are
          promised anywhere on the site.
        </p>
      </Block>

      <Block id="liability" n={7} title="Disclaimers and liability">
        <p>
          The site is provided “as is” and “as available”, without warranties of any kind regarding accuracy,
          fitness for a particular purpose or uninterrupted availability. To the maximum extent permitted by law, the
          project is not liable for indirect or consequential loss arising from use of, or inability to use, this
          website. Information about business processes on this site is general in nature and is not legal, tax or
          financial advice.
        </p>
      </Block>

      <Block id="law" n={8} title="Governing law">
        <p>
          <strong className="text-ink">To be completed by the owner before launch:</strong> the governing law and
          venue have not been set because they depend on the registering legal entity and its jurisdiction. Publishing a
          placeholder jurisdiction would be misleading, so this clause is intentionally explicit that it is unfinished.
        </p>
      </Block>

      <Block id="contact-terms" n={9} title="Questions">
        <p>
          Write to <a href="mailto:reach@vorldx.com" className="font-semibold text-ink underline decoration-[var(--color-gold)] decoration-2 underline-offset-4">reach@vorldx.com</a>{" "}
          to raise a question about these terms, noting the delivery limitation described there and in the{" "}
          <a href="/privacy-policy" className="font-semibold text-ink underline decoration-[var(--color-gold)] decoration-2 underline-offset-4">Privacy Policy</a>.
        </p>
      </Block>
    </LegalShell>
  );
}
