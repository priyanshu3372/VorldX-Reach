import { Check, Inbox, Route, Send } from "lucide-react";
import { ContactForm } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Badge, Breadcrumbs, Card, Container, LinkButton, SectionHeading, TextLink } from "@/components/ui";
import { BRAND } from "@/config/site";
import { useSeo } from "@/lib/seo";

const EXPECT = [
  { t: "Saved securely", b: "Your message is saved in the VorldX Reach request database." },
  { t: "Reviewed by the team", b: "Authorized Admins can review the request and contact details." },
  { t: "Reference number included", b: "Keep the reference shown after a successful submission." },
  { t: "Managed in one place", b: "The Admin Panel tracks status and internal follow-up notes." },
];

export default function Contact() {
  useSeo({
    title: "Contact VorldX Reach | Tech Sales & Demo Inquiries",
    description:
      "Contact VorldX Reach for outsourced tech sales in India, lead pipeline demos, or partnership inquiries. Send your message securely for a prompt reply.",
    path: "/contact",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <>
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-14">
        <Container>
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Contact", to: "/contact" }]} />
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div>
              <SectionHeading
                as="h1"
                eyebrow="Contact"
                title="Talk to the VorldX Reach team"
                lead="Ask a product question or share what your team is working through. Your message is saved securely and routed to the Admin Panel for follow-up."
              />
              <Reveal delay={0.08}>
                <div className="mt-7 flex flex-wrap items-center gap-2">
                  <Badge tone="gold">
                    <Inbox className="h-3.5 w-3.5" aria-hidden />
                    Secure request - Admin follow-up
                  </Badge>
                  <Badge tone="mint">Reference ID included</Badge>
                </div>
              </Reveal>
            </div>

            <Reveal>
              <Card glass interactive={false} className="p-5">
                <h2 className="flex items-center gap-2 font-display text-[16px] font-semibold text-ink">
                  <Inbox className="h-4 w-4 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" aria-hidden />
                  What happens to this message
                </h2>
                <ul className="mt-4 space-y-3">
                  {EXPECT.map((e) => (
                    <li key={e.t} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-mint)]" aria-hidden />
                      <span>
                        <span className="block text-[13.5px] font-semibold text-ink">{e.t}</span>
                        <span className="block text-[13px] leading-relaxed text-muted">{e.b}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-[var(--color-glass-line)] pt-4 text-[12.5px] leading-relaxed text-muted">
                  Read how the{" "}
                  <TextLink to="/features#follow-up" className="inline-flex">
                    follow-up queue
                  </TextLink>{" "}
                  works.
                </p>
              </Card>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="pb-16 sm:pb-20">
        <Container>
          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <Card glass interactive={false} className="p-5 sm:p-7">
              <h2 className="font-display text-[21px] leading-tight font-bold text-ink">Send a question</h2>
              <p className="mt-2 max-w-[62ch] text-[13.5px] leading-relaxed text-muted">
                {BRAND.contact.responseExpectation}
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </Card>

            <div className="space-y-3">
              <Card glass interactive={false} className="p-5">
                <h2 className="font-display text-[16px] font-semibold text-ink">Good first questions</h2>
                <ul className="mt-3 space-y-2.5 text-[13.5px] leading-relaxed text-muted">
                  {[
                    "Which stage definitions would make our forecast comparable between reps?",
                    "How do we keep marketplace and referral leads from being double-worked?",
                    "What is the minimum data needed to report cost per qualified lead?",
                    "How many follow-up steps are reasonable before a lead is coded not-ready?",
                    "What would we have to record that we do not record today?",
                  ].map((q) => (
                    <li key={q} className="flex gap-2.5">
                      <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" aria-hidden />
                      {q}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card glass interactive={false} className="p-5">
                <h2 className="flex items-center gap-2 font-display text-[16px] font-semibold text-ink">
                  <Route className="h-4 w-4 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" aria-hidden />
                  Faster routes
                </h2>
                <div className="mt-4 grid gap-2">
                  <LinkButton to="/book-demo" size="sm" withArrow className="w-full">
                    Request a guided walkthrough
                  </LinkButton>
                  <LinkButton to="/solutions" size="sm" variant="outline" className="w-full">
                    Check the fit before contacting
                  </LinkButton>
                  <LinkButton to="/features" size="sm" variant="ghost" className="w-full justify-between">
                    <span className="inline-flex items-center gap-2">
                      <Send className="h-3.5 w-3.5" aria-hidden />
                      Feature detail
                    </span>
                  </LinkButton>
                </div>
                <p className="mt-4 text-[12px] leading-relaxed text-muted">
                  For direct partnership or general inquiries, you can also reach our team at reach@vorldx.com or submit
                  the form above for a tracked response.
                </p>
              </Card>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}


