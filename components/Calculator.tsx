"use client";

import { decimal, money, packages, quote, type CalculatorInput } from "@/lib/offer";

export function Calculator({
  value,
  onChange,
}: {
  value: CalculatorInput;
  onChange: (next: CalculatorInput) => void;
}) {
  const result = quote(value);

  return (
    <section className="calc" id="calculator">
      <div className="calc-inner">
        <div>
          <h2>Savings calculator</h2>

          <div className="slider-block">
            <label htmlFor="enquiries">
              Enquiries/calls per month
              <strong>{Math.round(value.enquiriesPerMonth)}</strong>
            </label>
            <input
              id="enquiries"
              type="range"
              min={10}
              max={400}
              step={1}
              value={value.enquiriesPerMonth}
              onChange={(event) => onChange({ ...value, enquiriesPerMonth: Number(event.target.value) })}
            />
            <p>{Math.round(value.enquiriesPerMonth)} enquiries/calls per month</p>
          </div>

          <div className="slider-block">
            <label htmlFor="job-value">
              Average job value (AUD)
              <strong>{money(value.averageJobValue)}</strong>
            </label>
            <input
              id="job-value"
              type="range"
              min={100}
              max={3000}
              step={25}
              value={value.averageJobValue}
              onChange={(event) => onChange({ ...value, averageJobValue: Number(event.target.value) })}
            />
            <p>{money(value.averageJobValue)} per job</p>
          </div>

          <p className="note-line">Package choice</p>
          <div className="choices" role="radiogroup" aria-label="Package choice">
            {packages.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={value.packageId === item.id}
                className={value.packageId === item.id ? "choice on" : "choice"}
                onClick={() => onChange({ ...value, packageId: item.id })}
              >
                {item.label} ({money(item.monthlyPrice)}/month)
              </button>
            ))}
          </div>

          <label className="voice">
            <input
              type="checkbox"
              checked={value.includeVoice}
              onChange={(event) => onChange({ ...value, includeVoice: event.target.checked })}
            />
            <span>Add AI voice and chat agent (+$199/month) to this package.</span>
          </label>
        </div>

        <aside className="receipt" aria-live="polite">
          <p className="eyebrow">Estimated monthly losses</p>
          <p className="big">{money(result.moneyLostPerMonth)}</p>
          <p className="year">({money(result.moneyLostPerYear)} annual losses)</p>
          <h3>Estimated outputs</h3>
          <dl>
            <div>
              <dt>Money lost per month</dt>
              <dd>{money(result.moneyLostPerMonth)}</dd>
            </div>
            <div>
              <dt>Money lost per year</dt>
              <dd>{money(result.moneyLostPerYear)}</dd>
            </div>
            <div>
              <dt>Package cost</dt>
              <dd>
                {money(result.packageCostMonthly)}/month ({money(result.planCostYearly)}/year)
              </dd>
            </div>
            <div>
              <dt>Return per $1 spent</dt>
              <dd>${decimal(result.returnPerDollar)}</dd>
            </div>
            <div>
              <dt>Jobs needed to cover package</dt>
              <dd>{decimal(result.jobsNeededToCoverPlan)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
