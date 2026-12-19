import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { AIO_NAV, navGroupPages } from "@/lib/aio-nav";

/**
 * "Pick your sim" on the hub: every Apex AIO page, grouped the way the product
 * bar groups them, as plain links in the server HTML. The sims first, side by
 * side, then the parts of the app that work in both.
 *
 * Built from lib/aio-nav.ts, so a page added to a menu turns up here too.
 */
export function SimChooser() {
  const sims = AIO_NAV.filter((g) => g.id === "lmu" || g.id === "r3e");
  const shared = AIO_NAV.filter((g) => g.id !== "lmu" && g.id !== "r3e");

  return (
    <section id="sims" aria-labelledby="sims-heading" className="container-rail scroll-mt-aio pt-20">
      <SectionHeading
        id="sims-heading"
        label="Two sims · One app"
        title="Le Mans Ultimate and RaceRoom"
        lead="Pick your sim when Apex opens, or switch from the chip at the top of the app. One subscription covers both."
      />
      <div className="grid gap-px overflow-hidden border border-line bg-line lg:grid-cols-2">
        {sims.map((group) => (
          <div key={group.id} className="bg-base p-6 sm:p-8">
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-ink">{group.label}</h3>
            <p className="mt-1 text-sm text-muted">{group.intro}</p>
            <ul className="mt-5 border-t border-line">
              {navGroupPages(group).map((page) => (
                <li key={page.key} className="border-b border-line">
                  <Link
                    href={page.path}
                    className="group grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-0.5 py-2.5 sm:grid-cols-[11rem_1fr_auto]"
                  >
                    <span className="font-display text-sm font-semibold uppercase tracking-wide text-ink group-hover:text-cyan">
                      {page.breadcrumb}
                    </span>
                    <span className="col-start-1 row-start-2 text-xs text-subtle sm:col-start-2 sm:row-start-1 sm:text-sm">
                      {page.blurb}
                    </span>
                    <ArrowRight
                      size={14}
                      aria-hidden
                      className="col-start-2 row-start-1 text-subtle group-hover:text-cyan sm:col-start-3"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-px grid gap-px overflow-hidden border border-t-0 border-line bg-line md:grid-cols-2">
        {shared.map((group) => (
          <div key={group.id} className="bg-surface/30 p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">{group.label}</p>
            <p className="mt-1 text-sm text-muted">{group.intro}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {navGroupPages(group).map((page) => (
                <li key={page.key}>
                  <Link
                    href={page.path}
                    className="inline-flex items-center gap-1.5 border border-line bg-base px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-wide text-ink transition-colors hover:border-cyan/50 hover:text-cyan"
                  >
                    {page.breadcrumb}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
