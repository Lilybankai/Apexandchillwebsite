"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { PIMAX } from "@/lib/partners";
import { cn } from "@/lib/utils";

/**
 * The Pimax discount code as a button that copies it. Set in mono like a
 * timing-screen readout, with the discount beside it. Falls back to showing
 * the code alone where the clipboard is unavailable: it is printed either way.
 */
export function PimaxCodeCopy({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PIMAX.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an old browser or an insecure context): the code is on screen.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "group inline-flex h-11 items-stretch border border-[#d6f53c]/70 bg-[#d6f53c]/10 font-mono text-sm transition-colors hover:bg-[#d6f53c]/20",
        className,
      )}
    >
      <span className="flex items-center px-3 text-[11px] uppercase tracking-[0.2em] text-muted">Code</span>
      <span className="flex items-center border-x border-[#d6f53c]/40 px-3 text-[1rem] font-semibold tracking-[0.18em] text-[#d6f53c]">
        {PIMAX.code}
      </span>
      <span className="flex items-center gap-1.5 px-3 text-[11px] uppercase tracking-[0.16em] text-ink">
        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
        <span aria-live="polite">{copied ? "Copied" : `${PIMAX.discount} off`}</span>
      </span>
      <span className="sr-only">{copied ? "" : ": copy the code"}</span>
    </button>
  );
}
