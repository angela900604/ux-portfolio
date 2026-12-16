import Image from "next/image";
import { ImageLightbox } from "@/app/components/ImageLightbox";
import { BeyondDesignGallery } from "@/app/components/BeyondDesignGallery";
import { BEYOND_PHOTOGRAPHY_GALLERY } from "@/app/content/beyond-design-gallery";
import { HaphyLivingCallout } from "./HaphyLivingCallout";
import { MARKETING_SECTION_TITLE_CLASS } from "@/lib/marketing-section-title";

const INTERVIEW_PHOTO_SRC = "/about/user-interviews-collage.png";

/** Joseph Chen–style dotted underline for emphasis phrases in the About lead. */
const ABOUT_EMPHASIS_CLASS =
  "font-medium underline decoration-dotted underline-offset-[3px] text-zinc-200 decoration-zinc-600 transition-colors hover:decoration-zinc-400";

const ABOUT_SUBHEADING_CLASS =
  "text-sm font-normal tracking-tight text-zinc-400";

export const metadata = {
  title: "About | Angela Yang",
  description:
    "Product Designer — UI/UX & Brand, based in Vancouver. Government services, AI products and HaphyLiving.",
};

export default function AboutPage() {
  return (
    <div className="pb-20 font-sans">
      <div className="max-w-[72ch] space-y-4 text-[17px] font-normal leading-[1.7] text-zinc-300 text-pretty">
        <p>
          I&apos;m a{" "}
          <span className={ABOUT_EMPHASIS_CLASS}>Product Designer — UI/UX &amp; Brand</span>
          {" "}in Vancouver. I work on products end to end — and on brands
          that have to live in the real world: campaigns, print, and
          trade-show.
        </p>
        <p>
          I run{" "}
          <span className={ABOUT_EMPHASIS_CLASS}>HaphyLiving</span>
          , my own pet-lifestyle brand, where I own identity, products, the
          shop, and customer care.
        </p>
      </div>

      <dl className="mt-8 grid max-w-[72ch] gap-4 border-t border-zinc-800 pt-6 text-sm sm:grid-cols-2"><div><dt className="text-xs uppercase tracking-wider text-zinc-400">Experience</dt><dd className="mt-1 text-zinc-200">Product and UX design since 2023</dd></div><div><dt className="text-xs uppercase tracking-wider text-zinc-400">Location &amp; availability</dt><dd className="mt-1 text-zinc-200">Vancouver, BC · Open to product design opportunities</dd></div><div><dt className="text-xs uppercase tracking-wider text-zinc-400">Work authorization</dt><dd className="mt-1 text-zinc-200">Authorized to work in Canada · No sponsorship required</dd></div></dl>
      <section className="mt-14 border-t border-zinc-800 pt-12">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-5">
            <h2 className={MARKETING_SECTION_TITLE_CLASS}>How I work</h2>
            <p className="mt-6 max-w-[72ch] text-sm leading-relaxed text-zinc-300 sm:text-base">
              I like talking to users — focus groups, 1:1s, usability tests —
              then turning that into something the team can ship. I work close
              to engineers and PMs from the start, and I use AI in the
              workflow when it actually saves time.
            </p>
          </div>
          <figure className="min-w-0 w-full lg:col-span-7">
            <ImageLightbox
              src={INTERVIEW_PHOTO_SRC}
              alt="Collage: Angela facilitating user research—in group sessions, one-on-one interviews, and conversations with participants across ages and contexts."
              className="block w-full"
              disableHoverScale
            >
              <div className="relative w-full overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/40">
                <Image
                  src={INTERVIEW_PHOTO_SRC}
                  alt="Collage: Angela facilitating user research—in group sessions, one-on-one interviews, and conversations with participants across ages and contexts."
                  width={1024}
                  height={768}
                  className="h-auto w-full object-contain object-center"
                  sizes="(max-width: 1024px) 100vw, 640px"
                  priority
                />
              </div>
            </ImageLightbox>
          </figure>
        </div>
      </section>

      <section className="mt-14 border-t border-zinc-800 pt-12">
        <h2 className={MARKETING_SECTION_TITLE_CLASS}>Beyond design</h2>
        <h3 className={`mt-6 ${ABOUT_SUBHEADING_CLASS}`}>Etsy Shop</h3>
        <HaphyLivingCallout />
        <h3 className={`mt-12 ${ABOUT_SUBHEADING_CLASS}`}>Travel</h3>
        <div className="mt-4">
          <BeyondDesignGallery
            photography={BEYOND_PHOTOGRAPHY_GALLERY}
            graphic={[]}
          />
        </div>
      </section>

      <section className="mt-14 border-t border-zinc-800 pt-12">
        <h2 className={MARKETING_SECTION_TITLE_CLASS}>Experience</h2>
        <ul className="mt-6 max-w-[72ch] space-y-2 text-sm font-normal leading-relaxed text-zinc-300 sm:text-[0.9375rem]">
          <li>
            Marketing Design &amp; Operation, Precise Pipe Inc., Jun–Dec 2026
          </li>
          <li>Product &amp; Marketing Designer, MINA AI, 2025–2026</li>
          <li>UI/UX Designer, TurnCloud Technology Service, 2024–2025</li>
          <li>UX Designer, YK Labs, 2024</li>
          <li>
            Marketing &amp; Operations Specialist, T-Drum Enterprise Co. Ltd,
            2024
          </li>
          <li>Digital Marketing, Admission Hub, 2022</li>
          <li>Social Media Coordinator, MOMI Animal Health, 2021</li>
        </ul>
      </section>

      <section className="mt-14 border-t border-zinc-800 pt-12">
        <h2 className={MARKETING_SECTION_TITLE_CLASS}>Tools &amp; skills</h2>
        <p className="mt-6 max-w-[72ch] text-sm font-normal leading-relaxed text-zinc-300 sm:text-[0.9375rem]">
          Figma, Framer, Adobe Creative Suite (Photoshop, Illustrator,
          Premiere), WordPress, Canva, Mailchimp, Google Analytics, PostHog,
          Excel, Airtable, Slack.
        </p>
      </section>

      <section className="mt-14 border-t border-zinc-800 pt-12">
        <h2 className={MARKETING_SECTION_TITLE_CLASS}>Contact</h2>
        <p className="mt-6 max-w-3xl text-sm font-normal leading-relaxed text-zinc-400 sm:text-[0.9375rem]">
          <a
            href="mailto:angela900604@gmail.com"
            className="text-zinc-200 underline decoration-dotted decoration-zinc-600 underline-offset-[3px] transition-colors hover:decoration-zinc-400"
          >
            angela900604@gmail.com
          </a>
          {" · "}
          <a
            href="https://www.linkedin.com/in/angelayangg/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-200 underline decoration-dotted decoration-zinc-600 underline-offset-[3px] transition-colors hover:decoration-zinc-400"
          >
            LinkedIn
          </a>
          {" · "}
          <a
            href="/resume/AngelaYang_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-200 underline decoration-dotted decoration-zinc-600 underline-offset-[3px] transition-colors hover:decoration-zinc-400"
          >
            Resume
          </a>
        </p>
      </section>
    </div>
  );
}
