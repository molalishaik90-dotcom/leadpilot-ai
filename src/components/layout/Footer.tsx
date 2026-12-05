import { FOOTER_COLUMNS } from "@/data/landing";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";

/** SaaS landing page footer with brand summary, section links, and prototype status. */
export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#040711] py-14">
      <Container>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Lead management, AI-generated follow-up drafts, reminder tracking, and
              conversion analytics—starting with gyms and fitness studios, expanding to
              dental clinics and salons.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-200">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-sky-400"
              />
              Frontend Prototype · Illustrative Demo Preview
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <h2 className="font-display text-sm font-semibold tracking-wide text-slate-100">
                {column.heading}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((item) => (
                  <li key={`${column.heading}-${item.label}`}>
                    <a
                      href={item.href}
                      className="text-sm text-slate-400 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© 2026 LeadPilot AI. All rights reserved.</p>
          <p>Frontend Prototype · Next.js · TypeScript · Tailwind CSS</p>
        </div>
      </Container>
    </footer>
  );
}
