import type { ReactNode } from "react";
import { Mic, Radio } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared pieces for the mocks of the app's own tabs (Practice, Review's
 * Coach, Wheel, Peripherals): the window a tab sits in, a tab-style card,
 * and the engineer's radio log. Rebuilt in HTML from the app's panels, the
 * same way the overlay mocks are. Representative data, not live.
 *
 * House rule: these mocks show the app's UI only. No drawings of the game,
 * a cockpit, a wheel or a headset.
 */

/** A tab of the desktop app: its name in a thin title strip, then the tab. */
export function AppTabFrame({
  tab,
  meta,
  children,
  className,
}: {
  tab: string;
  /** Right-hand note on the strip, e.g. the session or the device. */
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-card border border-line bg-base/80 shadow-card", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/50 px-4 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
          <span aria-hidden className="h-1.5 w-1.5 bg-cyan" />
          Apex AIO · <span className="text-ink">{tab}</span>
        </span>
        {meta && <span className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">{meta}</span>}
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </div>
  );
}

/** A card inside a tab: a small mono label, then its content. */
export function TabCard({
  label,
  aside,
  children,
  className,
}: {
  label: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border border-line bg-surface/30 p-3", className)}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-display text-[10px] uppercase tracking-widest text-muted">{label}</span>
        {aside}
      </div>
      {children}
    </div>
  );
}

export type RadioLine = { who: "you" | "eng"; text: string; tag?: string };

/** The engineer's radio, as a log: what you asked on push-to-talk and what came back. */
export function RadioLog({ title, lines, label }: { title: string; lines: readonly RadioLine[]; label: string }) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-[#080a0f]">
      <div className="flex items-center justify-between border-b border-line bg-elevated/80 px-4 py-3">
        <span className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-widest text-ink">
          <Radio size={15} className="text-cyan" aria-hidden />
          {title}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-success">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-success" />
          LIVE
        </span>
      </div>
      <ul className="space-y-2.5 p-4" aria-label={label}>
        {lines.map((line, i) => (
          <li
            key={i}
            className={cn(
              "flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm",
              line.who === "you"
                ? "ml-8 border-accent/30 bg-accent/10 text-ink"
                : "mr-8 border-line bg-surface/60 text-muted",
            )}
          >
            {line.who === "you" ? (
              <Mic size={15} className="mt-0.5 shrink-0 text-accent-2" aria-label="You, on push-to-talk" />
            ) : (
              <Radio size={15} className="mt-0.5 shrink-0 text-cyan" aria-label="Engineer" />
            )}
            <span className="flex-1">{line.text}</span>
            {line.tag && (
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-subtle">{line.tag}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A spec sheet: label and value rows, as the topic pages print them. */
export function SpecSheet({ title, rows }: { title: string; rows: readonly (readonly [string, string])[] }) {
  return (
    <div className="border border-line bg-base/70">
      <p className="border-b border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">{title}</p>
      <dl>
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-line/70 px-4 py-3 last:border-0"
          >
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-right font-mono text-sm text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
