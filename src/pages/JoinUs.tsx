import { ArrowUpRight, CheckCircle2, Mail } from "lucide-react";
import { Breadcrumbs, Card, Container } from "@/components/ui";
import CurrentOpenings from "@/components/CurrentOpenings";
import { useSeo } from "@/lib/seo";
import { Link } from "react-router-dom";

const PARTNER_SECTORS = [
  "SaaS & software companies",
  "Tech startups & innovators",
  "Hardware & IoT manufacturers",
  "EdTech, FinTech, HealthTech platforms",
  "B2B & B2C tech-based solutions",
];

export default function JoinUs() {
  useSeo({
    title: "Join Our Tech Sales Network or Partner | VorldX Reach",
    description:
      "Join VorldX Reach's pan-India tech sales network as a sales partner, or partner with us to distribute your SaaS, software, and hardware products.",
    path: "/join-us",
    breadcrumbs: [{ name: "Home", url: "/" }],
  });

  return (
    <div className="pt-2 pb-8 sm:pt-4 sm:pb-10 lg:pt-8 lg:pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "How to Join us", to: "/join-us" }]} className="mb-1" />
        <h1 className="mt-2 font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.08] font-bold tracking-tight text-ink">
          Join or Partner With VorldX Reach
        </h1>
        <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-2">
          {/* Join as Sales Professional */}
          <Card className="flex flex-col justify-between p-4 sm:p-6 md:p-8">
            <div>
              <span className="font-mono text-[11px] font-semibold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] uppercase">
                For Individuals & Sellers
              </span>
              <h2 className="mt-2 font-display text-[20px] font-bold text-ink sm:text-[22px] min-w-0 break-words">
                Join the Sales Network
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                We are building India&apos;s most structured and scalable tech-based sales ecosystem — and we are looking for driven individuals who want to learn, earn, and grow by representing innovative tech-based products across the country.
              </p>
            </div>

            <div className="mt-8 border-t border-[var(--color-glass-line)] pt-5">
              <Link
                to="/join-us/register"
                className="group inline-flex items-center gap-2 font-semibold text-ink transition-colors hover:text-[var(--color-gold-deep)] dark:hover:text-[var(--color-gold)]"
              >
                <span>Learn More / Apply</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Card>

          {/* Partner With Us */}
          <Card className="flex flex-col justify-between p-4 sm:p-6 md:p-8">
            <div>
              <span className="font-mono text-[11px] font-semibold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)] uppercase">
                For Product Creators
              </span>
              <h2 className="mt-2 font-display text-[20px] font-bold text-ink sm:text-[22px] min-w-0 break-words">
                Partner With Us
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Accelerate adoption and expand market reach without fixed hiring costs:
              </p>
              <ul className="mt-4 space-y-2.5">
                {PARTNER_SECTORS.map((s) => (
                  <li key={s} className="flex items-start gap-2.5 text-[14.5px] font-medium text-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" />
                    <span className="min-w-0 break-words">{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-[var(--color-glass-line)] pt-5">
              <a
                href="mailto:reach@vorldx.com?subject=Partnership%20Inquiry%20-%20VorldX%20Reach"
                className="inline-flex max-w-full flex-wrap items-center gap-2 font-semibold text-ink transition-colors hover:text-[var(--color-gold-deep)] dark:hover:text-[var(--color-gold)]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]" />
                <span className="break-all sm:break-normal">reach@vorldx.com</span>
              </a>
            </div>
          </Card>
        </div>
        <CurrentOpenings />
      </Container>
    </div>
  );
}
