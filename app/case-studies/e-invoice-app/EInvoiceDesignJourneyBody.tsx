import { WideFigure } from "./EInvoiceFigures";
import { CaseStudyInViewSection } from "../_components/CaseStudyInViewSection";
import { CS_H3 } from "@/lib/case-study-theme";

const ASSET = (name: string) => `/case-studies/e-invoice/case-assets/${name}`;

const FUNCTIONAL_MAP_INITIAL_DISCUSSION = {
  src:
    "/case-studies/e-invoice/" +
    encodeURIComponent("Example of Initial Feature Discussion Stage.png"),
  alt: "Example of initial feature discussion stage: functional map and touchpoints before wireframes",
} as const;

const PAGE_FLOW_REGISTER_LOGIN = {
  src: "/case-studies/e-invoice/page-flow-register-login.jpg",
  alt: "Page flow example: registration and login screens with colour, typography, and arrows for system decisions",
} as const;

const FIGMA_APP_MOCKUP =
  "https://www.figma.com/design/xvssk9Yfmx51aiSpwWE8sv/APP-Mockup?node-id=1-8&t=MW0x7q3jDP00Fqzx-1";

const JOURNEY_LINK_CLASS =
  "inline-block text-sm font-medium text-emerald-500 underline decoration-dotted decoration-emerald-500 underline-offset-[3px] transition-colors hover:text-emerald-700 hover:decoration-emerald-700";

const M_TXT =
  "rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-semibold tabular-nums text-emerald-200";
const M_TIME =
  "rounded-md bg-amber-500/15 px-1.5 py-0.5 font-medium tabular-nums text-amber-100/95";
const E_INVOICE_ACCENT_LABEL = "font-semibold text-emerald-300";
const JOURNEY_EMPHASIS = "font-semibold text-emerald-200";

export function EInvoiceDesignJourneyBody() {
  return (
    <div className="space-y-16 sm:space-y-20">
      <CaseStudyInViewSection
        id="functional-map"
        className="scroll-mt-28 space-y-5 sm:scroll-mt-32"
      >
        <div className="space-y-8">
          <div className="max-w-3xl space-y-3">
            <h3 className={CS_H3}>Functional map</h3>
            <p className="cs-body">
              I started with a{" "}
              <span className={JOURNEY_EMPHASIS}>functional map</span> to confirm
              the features under each big feature — login, home, prize
              redemptions, and the rest — with{" "}
              <span className={JOURNEY_EMPHASIS}>stakeholders and engineers</span>.
              Each touchpoint was checked with{" "}
              <span className={JOURNEY_EMPHASIS}>internal stakeholders</span>{" "}
              (engineers on{" "}
              <span className={JOURNEY_EMPHASIS}>
                API availability and data sources
              </span>
              ) and{" "}
              <span className={JOURNEY_EMPHASIS}>external stakeholders</span>{" "}
              (government staff clients) so the scope was{" "}
              <span className={JOURNEY_EMPHASIS}>feasible</span> before any screens.
            </p>
          </div>
          <WideFigure
            borderless
            src={FUNCTIONAL_MAP_INITIAL_DISCUSSION.src}
            alt={FUNCTIONAL_MAP_INITIAL_DISCUSSION.alt}
            width={7136}
            height={2520}
            unoptimized
          />
          <div className="max-w-3xl space-y-3">
            <h3 className={CS_H3}>Wireframe</h3>
            <p className="cs-body">
              Wireframes put those features on screens in draft form, before
              colour or type.
            </p>
          </div>
          <div className="max-w-3xl space-y-3">
            <h3 className={CS_H3}>Wireflow</h3>
            <p className="cs-body">
              Wireflows added arrows for system decisions — what the system
              should do at each branch, not just what the screen shows. This
              took the most discussion with{" "}
              <span className={JOURNEY_EMPHASIS}>backend engineers</span>.
            </p>
          </div>
          <div className="max-w-3xl space-y-3">
            <h3 className={CS_H3}>Page flow</h3>
            <p className="cs-body">
              Page flow took the wireframes, added the real colour and
              typography, and kept the flow arrows. That was the final visual
              document we used to confirm with stakeholders.
            </p>
            <a
              href={FIGMA_APP_MOCKUP}
              target="_blank"
              rel="noopener noreferrer"
              className={JOURNEY_LINK_CLASS}
            >
              Figma · APP mockup
            </a>
          </div>
          <WideFigure
            borderless
            src={PAGE_FLOW_REGISTER_LOGIN.src}
            alt={PAGE_FLOW_REGISTER_LOGIN.alt}
            caption="Page flow · Registration and login."
            width={6518}
            height={3055}
            unoptimized
          />
          <div className="max-w-3xl space-y-3">
            <h3 className={CS_H3}>Prototype</h3>
            <p className="cs-body">
              The prototype let stakeholders experience the user flow. We used
              the same prototype for usability testing, with a written script
              so participants completed specific tasks on the app.
            </p>
          </div>
        </div>
      </CaseStudyInViewSection>

      <CaseStudyInViewSection
        id="testing"
        className="scroll-mt-28 space-y-6 sm:scroll-mt-32"
      >
        <div className="max-w-3xl space-y-6">
          <p className="max-w-3xl cs-body">
            Twelve moderated sessions—including low-vision users—produced a clear
            fix list for login, invoice management, and prize flows.
          </p>
          <p className="max-w-3xl cs-body-sm">
            One-on-one observation on core tasks; errors and satisfaction tracked so
            VoiceOver paths, visual hierarchy, and plain-language fixes could ship
            before launch—not relegated to a late &quot;a11y pass.&quot;
          </p>
          <div className="overflow-hidden p-6">
            <h3 className={CS_H3}>Results summary (prototype)</h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-zinc-800 py-2">
                <span className="text-zinc-400">Login &amp; registration</span>
                <span className={M_TXT}>75%</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 py-2">
                <span className="text-zinc-400">Carrier binding</span>
                <span className={M_TXT}>67%</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 py-2">
                <span className="text-zinc-400">
                  Invoice wallet &amp; donation
                </span>
                <span className={M_TXT}>83%</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 py-2">
                <span className="text-zinc-400">Scan &amp; prize redemption</span>
                <span className={M_TXT}>92%</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 py-2">
                <span className="text-zinc-400">Spending analysis</span>
                <span className={M_TXT}>100%</span>
              </div>
            </div>
            <p className="mt-4 text-sm text-zinc-400">
              Errors: average{" "}
              <span className={M_TIME}>1.3</span> errors per participant—mostly form
              entry and unclear prompts. Shortest task: scan &amp; prize redemption (
              <span className={M_TIME}>~40s</span> avg.). Longest: carrier binding (
              <span className={M_TIME}>~2m 20s</span> avg.).
            </p>
            <p className="mt-3 text-sm text-zinc-400">
              <span className={E_INVOICE_ACCENT_LABEL}>What worked:</span> scan &amp;
              prize check with visual/audio feedback; homepage layout (especially for
              elderly); spending charts valued by younger users.
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              <span className={E_INVOICE_ACCENT_LABEL}>What didn&apos;t:</span>{" "}
              first-run length still a tension for some (optional steps skipped);
              multi-language prompts unclear; prize redemption steps confusing.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 max-w-4xl">
            <WideFigure
              borderless
              src={ASSET("prototype-matrix.png")}
              alt="Figma prototype flow used for usability testing"
              caption="Prototype for usability testing."
            />
            <WideFigure
              borderless
              src={ASSET("prototype-task-notes.png")}
              alt="Task matrix / pass-fail by participant (export)"
              caption="Task matrix / pass-fail by participant (export)."
            />
          </div>
        </div>
      </CaseStudyInViewSection>
    </div>
  );
}
