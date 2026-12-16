"use client";

import { useState } from "react";
import { AWARD_MONTHLY, addOns, money, packages, splitLead } from "@/lib/offer";

export function Packages() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section className="section" id="services">
      <div className="section-head">
        <h2>Packages on the waitlist</h2>
      </div>
      <p className="lede">
        These are preset packages. When you join the waitlist, you can pick exactly which services you want.
      </p>

      {packages.map((item) => {
        const wageGap = Math.max(AWARD_MONTHLY - item.monthlyPrice, 0);
        const ledger = (
          <div className="ledger">
            <p>
              Hiring a part-time admin employee: about {money(AWARD_MONTHLY)}/month (20 hours a week at the Fair Work
              Clerks Award Level 2 rate of $29.45/hr, before super).
            </p>
            <p>
              This package: {money(item.monthlyPrice)}/month. That&apos;s {money(wageGap)}/month less.
            </p>
            {item.id === "full-system-elite" ? (
              <p>A new small business website alone typically costs $1,500–$4,000 upfront.</p>
            ) : null}
            <p>Done for you, on one bill, with a real person behind it. No juggling separate apps or setting anything up yourself.</p>
            <p>Wage based on the Fair Work Clerks Award pay guide, 1 July 2026.</p>
          </div>
        );

        if (item.id === "win-more-jobs-premium") {
          return (
            <article className="tier tier-premium" key={item.id}>
              {item.badge ? <span className="ribbon">{item.badge}</span> : null}
              <div>
                <h3>{item.label}</h3>
                {item.includesLine ? <p className="includes">{item.includesLine}</p> : null}
                <ul className="bullets">
                  {item.bullets.map((bullet) => {
                    const parts = splitLead(bullet);
                    return (
                      <li key={bullet}>
                        <span>
                          {parts.rest ? <strong>{parts.lead}: </strong> : null}
                          {parts.rest || parts.lead}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="price-col">
                <p className="price">{money(item.monthlyPrice)}/month</p>
                <p className="founding">Founding price, waitlist members only</p>
                <div className="tier-actions">
                  <button className="text-btn" type="button" onClick={() => setOpen(open === item.id ? null : item.id)}>
                    ROI
                  </button>
                </div>
                {open === item.id ? ledger : null}
              </div>
            </article>
          );
        }

        if (item.id === "full-system-elite") {
          return (
            <article className="tier tier-elite" key={item.id}>
              <div className="elite-top">
                <div>
                  <h3>{item.label}</h3>
                </div>
                <p className="elite-price">
                  {money(item.monthlyPrice)}/month
                  <small>Founding price, waitlist members only</small>
                </p>
              </div>
              {item.includesLine ? <p className="includes">{item.includesLine}</p> : null}
              <ul className="bullets elite-grid">
                {item.bullets.map((bullet) => {
                  const parts = splitLead(bullet);
                  return (
                    <li key={bullet}>
                      <span>
                        {parts.rest ? <strong>{parts.lead}: </strong> : null}
                        {parts.rest || parts.lead}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="tier-actions">
                <button className="text-btn" type="button" onClick={() => setOpen(open === item.id ? null : item.id)}>
                  ROI
                </button>
              </div>
              {open === item.id ? ledger : null}
            </article>
          );
        }

        return (
          <article className="tier tier-booker" key={item.id}>
            <div>
              <h3>{item.label}</h3>
              <p className="founding">Founding price, waitlist members only</p>
              <ul className="bullets">
                {item.bullets.map((bullet) => {
                  const parts = splitLead(bullet);
                  return (
                    <li key={bullet}>
                      <span>
                        <strong>{parts.lead}: </strong>
                        {parts.rest}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="tier-actions" style={{ justifyContent: "flex-start" }}>
                <button className="text-btn" type="button" onClick={() => setOpen(open === item.id ? null : item.id)}>
                  ROI
                </button>
              </div>
              {open === item.id ? ledger : null}
            </div>
            <div className="price-col">
              <p className="price">{money(item.monthlyPrice)}/month</p>
            </div>
          </article>
        );
      })}

      <aside className="ticket">
        <div className="ticket-stub" aria-hidden />
        <div className="ticket-body">
          <h3>Add-ons (available on Advanced Job Booker and Premium)</h3>
          <p className="price">
            {addOns[0].label}: {money(addOns[0].monthlyPrice)}/month
          </p>
          <p className="founding">Founding price, waitlist members only</p>
          <p>{addOns[0].description}</p>
        </div>
      </aside>

      <p className="aside-line">
        Not sure which fits? Book a free 15-minute call. I&apos;ll walk you through how everything works and do a quick
        audit of your business to find where time and money are slipping through. No obligation.
      </p>
    </section>
  );
}
