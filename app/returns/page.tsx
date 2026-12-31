import type { Metadata } from "next";
import Link from "next/link";
import { Clause, LegalList, LegalPage } from "@/components/legal/LegalPage";
import { BUSINESS_ADDRESS, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

/**
 * `/returns` — Returns and refunds.
 *
 * Follows the UK Consumer Contracts Regulations 2013 (14 days to cancel) and
 * the Consumer Rights Act 2015 (faulty goods). Keep it in step with the store
 * clause in `/terms`, `buildProductJsonLd` and the Merchant Center settings.
 */
export const metadata: Metadata = {
  title: "Returns & Refunds",
  alternates: { canonical: "/returns" },
  description:
    "How to return something you bought from the Apex & Chill Racing store: 14 days to change your mind, how refunds work, and what to do if an item is faulty.",
};

export default function ReturnsPage() {
  const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage
      kicker="Store"
      title="Returns & Refunds"
      intro="You have 14 days after your order arrives to change your mind. If something turns up faulty or wrong, we put it right at our cost."
      lastUpdated="2026-12-31"
    >
      <Clause id="change-your-mind" number={1} title="Changing your mind">
        <LegalList
          items={[
            <>
              Tell us within <strong>14 days of your order arriving</strong>. You don&apos;t need to
              give a reason. If your order comes in several parcels, the 14 days start when the last
              one arrives.
            </>,
            <>
              Send the item back within <strong>14 days of telling us</strong>.
            </>,
            <>You can also cancel at any point before your order arrives.</>,
            <>
              You pay the return postage. We suggest a tracked service, so you can show it was sent.
            </>,
            <>
              Try it as you would in a shop. If it comes back worn, damaged or used more than that,
              we may take the lost value off your refund.
            </>,
          ]}
        />
      </Clause>

      <Clause id="personalised" number={2} title="Personalised items">
        <p>
          Anything made with your own name, number or text can&apos;t be returned because you&apos;ve
          changed your mind. You&apos;re still fully covered if it&apos;s faulty or we got it wrong.
        </p>
      </Clause>

      <Clause id="faulty" number={3} title="Faulty, damaged or wrong items">
        <p>
          Email {email} with your order number and a photo of the problem.{" "}
          <strong>We pay the return postage.</strong>
        </p>
        <LegalList
          items={[
            <>
              Within 30 days of getting it, you can have a full refund, or a repair or replacement
              if you&apos;d prefer.
            </>,
            <>
              After 30 days, we&apos;ll repair or replace it. If that doesn&apos;t fix it, you can
              have a refund.
            </>,
          ]}
        />
      </Clause>

      <Clause id="how" number={4} title="How to return something">
        <p>
          Email {email} with your order number and what you&apos;re returning. Please wait for our
          reply before you post it, so we can look out for it. Then send it to:
        </p>
        <address className="border-l-2 border-cyan pl-4 not-italic text-ink">
          {SITE_NAME}
          {BUSINESS_ADDRESS.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
        <p>Put your order number in the parcel. You can use this wording to cancel if you like:</p>
        <p className="border-l-2 border-line pl-4">
          To {SITE_NAME}: I am cancelling my order for [items]. Order number: [number]. Received on:
          [date]. My name and address: [name and address]. Today&apos;s date: [date].
        </p>
      </Clause>

      <Clause id="refunds" number={5} title="Your refund">
        <LegalList
          items={[
            <>
              We refund you within <strong>14 days</strong> of getting the item back, or of you
              showing us you&apos;ve sent it, whichever comes first. If you cancel before we&apos;ve
              sent anything, it&apos;s within 14 days of you telling us.
            </>,
            <>
              If you return the whole order, that includes the standard delivery you paid. If you
              return part of it, we refund those items.
            </>,
            <>
              The money goes back to the card you paid with. Your bank can take another 5 to 10 days
              to show it.
            </>,
          ]}
        />
      </Clause>

      <Clause id="exchanges" number={6} title="Exchanges">
        <p>
          We don&apos;t do direct swaps. For another size or colour, return the first one for a
          refund and place a new order.
        </p>
      </Clause>

      <Clause id="rights" number={7} title="Your legal rights">
        <p>
          Nothing here takes away your rights under consumer law. Our{" "}
          <Link href="/terms#merch">Terms of Service</Link> cover the rest of buying from us.
        </p>
      </Clause>
    </LegalPage>
  );
}
