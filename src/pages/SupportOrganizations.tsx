import { ArrowRight, Check } from "lucide-react";
import { RevealGroup, Item } from "@/components/motion";
import { Breadcrumbs, Card, Container, LinkButton, SectionHeading } from "@/components/ui";
import { faqPageSchema, useSeo } from "@/lib/seo";

const SUPPORT_FAQS = [
  {
    q: "What is B2B tech sales outsourcing in India?",
    a: "B2B tech sales outsourcing in India is a model where SaaS, software, and hardware companies partner with an external sales network like VorldX Reach to handle prospecting, product demos, and deal closures across Indian cities—avoiding fixed payroll, HR compliance, and slow in-house hiring.",
  },
  {
    q: "How does performance-based sales outsourcing work for startups?",
    a: "Under a performance-based sales model, tech startups pay commissions tied to verified sales milestones and closed deals rather than heavy fixed salaries. VorldX Reach assigns trained SDR and field sales reps to execute outreach, qualify buyers, and report pipeline progress in a live CRM.",
  },
  {
    q: "How fast can a tech company launch sales across multiple Indian cities?",
    a: "With an established pan-India sales network, tech companies can launch regional outreach within weeks instead of spending months recruiting local teams. VorldX Reach onboards your product pitch, assigns territory reps, and begins buyer demonstrations across metro and tier-2 markets simultaneously.",
  },
  {
    q: "What is the difference between hiring an in-house SDR team and outsourcing sales?",
    a: "Hiring an in-house SDR team requires upfront salaries, recruiting costs, management overhead, and months of ramp-up time. Outsourcing sales gives immediate access to trained reps, regional coverage, CRM tracking, and lower fixed burn while keeping full visibility into every lead and demo.",
  },
];

const PAGE = {
  title: "B2B Tech Sales Outsourcing for Companies | VorldX Reach",
  description:
    "Scale your tech product across India without internal hiring. VorldX Reach handles field sales execution, demos, and pan-India distribution on commission.",
  path: "/support-organizations",
  breadcrumbs: [{ name: "Home", url: "/" }],
  schema: [faqPageSchema(SUPPORT_FAQS)],
};

const PILLAR_BLOCKS = [
  {
    title: "Nationwide Sales Expansion Without Internal Hiring",
    intro: "We offer companies instant access to a structured and trained pan-India sales network, eliminating the need for:",
    bullets: [
      "Recruiting sales staff",
      "Training new employees",
      "Managing salaries & HR compliance",
      "Dealing with attrition, performance issues, or firing",
    ],
    outro: "Tech-based companies can use our network to expand into multiple cities at once, without building any sales infrastructure.",
  },
  {
    title: "Zero HR, Compliance & Team-Management Hassle",
    intro: "Organizations no longer need to manage:",
    bullets: [
      "HR processes",
      "Payroll",
      "Attendance",
      "Performance tracking",
      "Discipline or compliance",
      "Territory assignment",
      "Field monitoring",
    ],
    outro: "We take full responsibility for operations, discipline, accountability, and reporting.",
  },
  {
    title: "Complete Sales Execution & Product Representation",
    intro: "We handle every part of the selling process:",
    bullets: [
      "Market awareness",
      "Outreach campaigns",
      "Lead generation",
      "Product demonstration",
      "Conversion",
      "Customer onboarding",
    ],
    outro: "Companies get a professional sales execution team without maintaining a sales department.",
  },
  {
    title: "No Fixed Cost — Only Performance-Based Commission",
    intro: "Instead of paying salaries, companies pay only when we deliver results. This makes our model:",
    bullets: [
      "Risk-free",
      "Cost-efficient",
      "Highly scalable",
      "Suitable for startups and established firms alike",
    ],
    outro: "Every company benefits from fast expansion without financial burden.",
  },
  {
    title: "Faster Penetration Into New Regions",
    intro: "With our distributed seller network, companies can:",
    bullets: [
      "Launch products in new territories",
      "Enter small towns & metro cities",
      "Scale region-wise",
      "Test markets quickly",
    ],
    outro: "The entire expansion happens at speed and precision without any internal setup.",
  },
  {
    title: "Marketing Support & Field-Level Awareness",
    intro: "We reduce the heavy cost of marketing by handling:",
    bullets: [
      "Sales campaigns",
      "Channel outreach",
      "Regional product awareness",
      "Local promotion",
      "Distributor/retailer communication (if applicable)",
    ],
    outro: "This ensures companies get high visibility without spending heavily on marketing.",
  },
  {
    title: "Product Utility, Feedback & Market Insights",
    intro: "Beyond sales, we act as a real-time feedback loop between users and product creators:",
    bullets: [
      "End-user product feedback",
      "Feature suggestions and usability insights",
      "Competitor pricing and market response",
      "Objections and barriers to adoption",
    ],
    outro: "This helps companies improve their product and fit the market faster.",
  },
  {
    title: "What Ease & Value We Provide to Companies",
    intro: "",
    bullets: [
      "Zero hiring delay: launch sales campaigns immediately",
      "Pan-India coverage: reach multiple regions without setting up local offices",
      "Lower burn rate: convert fixed sales payroll into performance-linked commission",
      "Predictable scaling: expand network capacity as demand grows",
      "Dedicated account management: single point of contact for tracking and strategy",
    ],
    outro: "",
  },
  {
    title: "Why Companies Choose Us (Practical Advantages)",
    intro: "",
    bullets: [
      "Fast time-to-market: products reach prospective clients within weeks, not months",
      "Focused representation: sales professionals trained specifically on your product",
      "Transparent metrics: regular reporting on demos, pipeline, and conversions",
      "Aligned incentives: we only earn when your product succeeds in the market",
    ],
    outro: "",
  },
];

export default function SupportOrganizations() {
  useSeo(PAGE);

  return (
    <div className="py-16 sm:py-20 lg:py-24">
      <Container>
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Support Organizations", to: "/support-organizations" }]} className="mb-4" />
        <SectionHeading
          as="h1"
          eyebrow="Services & Value Delivery"
          title="Outsourced Sales for Tech Companies"
          className="break-words"
        />

        <RevealGroup className="mt-12 space-y-6" step={0.07}>
          {PILLAR_BLOCKS.map((block, idx) => (
            <Item key={block.title}>
              <Card className="p-4 sm:p-6 md:p-8">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[13px] font-semibold text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-[19px] font-bold text-ink sm:text-[22px] min-w-0 break-words">
                    {block.title}
                  </h2>
                </div>

                {block.intro ? (
                  <p className="mt-4 text-[15px] leading-relaxed text-muted">
                    {block.intro}
                  </p>
                ) : null}

                {block.bullets.length > 0 ? (
                  <ul className="mt-4 space-y-2.5">
                    {block.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-muted">
                        <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-gold)_18%,transparent)] text-[var(--color-gold-deep)] dark:text-[var(--color-gold)]">
                          <Check className="h-3 w-3" aria-hidden />
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {block.outro ? (
                  <p className="mt-4 border-t border-[var(--color-glass-line)] pt-4 text-[14.5px] font-medium leading-relaxed text-ink">
                    {block.outro}
                  </p>
                ) : null}
              </Card>
            </Item>
          ))}
        </RevealGroup>

        {/* Frequently Asked Questions */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Common Questions About Outsourced Tech Sales in India"
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {SUPPORT_FAQS.map((faq) => (
              <Card key={faq.q} className="p-5 sm:p-6">
                <h3 className="font-display text-[17px] leading-snug font-semibold text-ink">
                  {faq.q}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted">
                  {faq.a}
                </p>
              </Card>
            ))}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <LinkButton to="/book-demo" size="sm" variant="gold">
            Book a sales network walkthrough
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </LinkButton>
          <LinkButton to="/contact" size="sm" variant="outline">
            Contact our team
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}
