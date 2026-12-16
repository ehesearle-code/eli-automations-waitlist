"use client";

import { useEffect, useState } from "react";
import {
  addOns,
  money,
  packageChoices,
  quote,
  services,
  type CalculatorInput,
} from "@/lib/offer";

type FormState = {
  name: string;
  businessName: string;
  industry: string;
  email: string;
  phone: string;
  suburbState: string;
  packageChoice: string;
  selectedServices: string[];
  selectedAddOns: string[];
  otherPainPoint: string;
  leadsPerMonth: string;
  updatesOptIn: boolean;
  website: string;
};

const emptyForm = (): FormState => ({
  name: "",
  businessName: "",
  industry: "",
  email: "",
  phone: "",
  suburbState: "",
  packageChoice: "not-sure-yet",
  selectedServices: [],
  selectedAddOns: [],
  otherPainPoint: "",
  leadsPerMonth: "",
  updatesOptIn: false,
  website: "",
});

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function WaitlistForm({
  open,
  initialPackage,
  calculator,
  onClose,
  onSuccess,
}: {
  open: boolean;
  initialPackage: string | null;
  calculator: CalculatorInput;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [advanced, setAdvanced] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [message, setMessage] = useState("");
  const [startedAt, setStartedAt] = useState(0);

  useEffect(() => {
    if (!open) return;
    setStep(initialPackage ? 6 : 0);
    setForm({ ...emptyForm(), packageChoice: initialPackage ?? "not-sure-yet" });
    setAdvanced(false);
    setStatus("idle");
    setMessage("");
    setStartedAt(Date.now());
  }, [open, initialPackage]);

  useEffect(() => {
    if (form.packageChoice === "full-system-elite" && form.selectedAddOns.length) {
      setForm((current) => ({ ...current, selectedAddOns: [] }));
    }
  }, [form.packageChoice, form.selectedAddOns.length]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const ready = (() => {
    switch (step) {
      case 0:
        return form.name.trim().length > 1;
      case 1:
        return form.businessName.trim().length > 1;
      case 2:
        return form.industry.trim().length > 1;
      case 3:
        return validEmail(form.email);
      case 4:
      case 7:
      case 8:
        return true;
      case 5:
        return form.suburbState.trim().length > 1;
      case 6:
        return packageChoices.some((item) => item.id === form.packageChoice);
      default:
        return false;
    }
  })();

  function toggle(list: "selectedServices" | "selectedAddOns", id: string) {
    setForm((current) => {
      const has = current[list].includes(id);
      return { ...current, [list]: has ? current[list].filter((item) => item !== id) : [...current[list], id] };
    });
  }

  async function submit() {
    if (!ready) return;
    setStatus("submitting");
    setMessage("Sending your details...");
    const priced = quote(calculator);
    const params = new URLSearchParams(window.location.search);
    const payload = {
      ...form,
      leadsPerMonth: form.leadsPerMonth ? Number(form.leadsPerMonth) : null,
      source: params.get("source") ?? params.get("utm_source") ?? "direct",
      startedAt: startedAt || Date.now(),
      calculatorSnapshot: {
        inputs: {
          calculator: {
            enquiriesPerMonth: calculator.enquiriesPerMonth,
            averageJobValue: calculator.averageJobValue,
            packageId: calculator.packageId,
            missedOrNoFollowUpPercent: 10,
            winRatePercent: 10,
          },
          adminComparison: { hoursPerWeek: priced.hoursPerWeek, hourlyRate: priced.hourlyRate },
          calculatorAddOns: { includeAiVoiceAndChatAgent: calculator.includeVoice && !priced.voiceIncluded },
        },
        outputs: {
          missedEnquiriesPerMonth: priced.missedEnquiriesPerMonth,
          jobsLostPerMonth: priced.jobsLostPerMonth,
          moneyLostPerMonth: priced.moneyLostPerMonth,
          moneyLostPerYear: priced.moneyLostPerYear,
          basePackageCostMonthly: priced.basePackageCostMonthly,
          aiVoiceAddOnMonthly: priced.aiVoiceAddOnMonthly,
          packageCostMonthly: priced.packageCostMonthly,
          planCostYearly: priced.planCostYearly,
          returnPerDollar: priced.returnPerDollar,
          jobsNeededToCoverPlan: priced.jobsNeededToCoverPlan,
          adminEmployeeMonthlyCost: priced.adminEmployeeMonthlyCost,
          adminCostGap: priced.adminCostGap,
        },
        packageContext: { packageId: priced.selected.id, packageLabel: priced.selected.label },
      },
    };

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.message ?? "Something went wrong. Please try again in a moment.");
        return;
      }
      onSuccess(data.message ?? "Thanks! You're on the waitlist.");
      onClose();
    } catch {
      setStatus("error");
      setMessage("The form could not be sent right now. Please try again shortly.");
    }
  }

  const packageLabel = packageChoices.find((item) => item.id === form.packageChoice)?.label ?? "Not sure yet";
  const eliteLocked = form.packageChoice === "full-system-elite";

  return (
    <div className="form-layer" role="dialog" aria-modal="true" aria-labelledby="waitlist-question">
      <div className="form-top">
        <span>Question {step + 1} of 9</span>
        <button className="text-btn" type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="form-grid">
        <div>
          {step === 0 ? (
            <>
              <h2 className="question" id="waitlist-question">
                What&apos;s your name?
              </h2>
              <input
                className="line-input"
                autoFocus
                value={form.name}
                placeholder="Your full name"
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </>
          ) : null}

          {step === 1 ? (
            <>
              <h2 className="question" id="waitlist-question">
                What&apos;s your business name?
              </h2>
              <input
                className="line-input"
                autoFocus
                value={form.businessName}
                placeholder="Business name"
                onChange={(event) => setForm({ ...form, businessName: event.target.value })}
              />
            </>
          ) : null}

          {step === 2 ? (
            <>
              <h2 className="question" id="waitlist-question">
                What industry are you in?
              </h2>
              <input
                className="line-input"
                autoFocus
                value={form.industry}
                placeholder="E.g. Plumbing, Electrical, Landscapes"
                onChange={(event) => setForm({ ...form, industry: event.target.value })}
              />
            </>
          ) : null}

          {step === 3 ? (
            <>
              <h2 className="question" id="waitlist-question">
                Best email to contact you?
              </h2>
              <input
                className="line-input mono"
                autoFocus
                type="email"
                value={form.email}
                placeholder="you@business.com.au"
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </>
          ) : null}

          {step === 4 ? (
            <>
              <h2 className="question" id="waitlist-question">
                Phone number (optional)
              </h2>
              <input
                className="line-input mono short"
                autoFocus
                value={form.phone}
                placeholder="04xx xxx xxx"
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </>
          ) : null}

          {step === 5 ? (
            <>
              <h2 className="question" id="waitlist-question">
                Suburb and state?
              </h2>
              <input
                className="line-input"
                autoFocus
                value={form.suburbState}
                placeholder="E.g. Penrith, NSW"
                onChange={(event) => setForm({ ...form, suburbState: event.target.value })}
              />
            </>
          ) : null}

          {step === 6 ? (
            <>
              <h2 className="question" id="waitlist-question">
                Which package do you want?
              </h2>
              <div className="pack-list">
                {packageChoices.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={form.packageChoice === item.id ? "pack-row on" : "pack-row"}
                    onClick={() => setForm({ ...form, packageChoice: item.id })}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button className="advanced" type="button" onClick={() => setAdvanced((current) => !current)}>
                Advanced options {advanced ? "▲" : "▼"}
              </button>
              {advanced ? (
                <div className="docket">
                  <p>Tick any individual services you want instead of, or on top of, a package.</p>
                  {services.map((service) => (
                    <label className="check" key={service}>
                      <input
                        type="checkbox"
                        checked={form.selectedServices.includes(service)}
                        onChange={() => toggle("selectedServices", service)}
                      />
                      <span>{service}</span>
                    </label>
                  ))}
                  <p>Add-ons (available on Advanced Job Booker and Premium)</p>
                  {eliteLocked ? <p>Add-ons are not needed on Elite, so they&apos;re disabled here.</p> : null}
                  {addOns.map((addon) => (
                    <label className="check" key={addon.id}>
                      <input
                        type="checkbox"
                        disabled={eliteLocked}
                        checked={form.selectedAddOns.includes(addon.id)}
                        onChange={() => toggle("selectedAddOns", addon.id)}
                      />
                      <span>
                        {addon.label} ({money(addon.monthlyPrice)}/month)
                      </span>
                    </label>
                  ))}
                  <label className="check" style={{ display: "block", borderBottom: 0 }}>
                    <span>Anything else you want automated? (optional)</span>
                    <textarea
                      className="line-area"
                      rows={3}
                      value={form.otherPainPoint}
                      placeholder="Tell me the admin work you want gone."
                      onChange={(event) => setForm({ ...form, otherPainPoint: event.target.value })}
                    />
                  </label>
                </div>
              ) : null}
            </>
          ) : null}

          {step === 7 ? (
            <>
              <h2 className="question" id="waitlist-question">
                How many leads/jobs each month? (optional)
              </h2>
              <input
                className="line-input mono short"
                autoFocus
                type="number"
                min={0}
                value={form.leadsPerMonth}
                placeholder="Optional"
                onChange={(event) => setForm({ ...form, leadsPerMonth: event.target.value })}
              />
            </>
          ) : null}

          {step === 8 ? (
            <>
              <h2 className="question" id="waitlist-question">
                Last step: confirm and submit
              </h2>
              <div className="letter">
                <p>
                  <strong>Name:</strong> {form.name || "—"}
                </p>
                <p>
                  <strong>Business:</strong> {form.businessName || "—"}
                </p>
                <p>
                  <strong>Email:</strong> {form.email || "—"}
                </p>
                <p>
                  <strong>Package:</strong> {packageLabel}
                </p>
                <p>
                  <strong>Extra services:</strong> {form.selectedServices.length ? form.selectedServices.join(", ") : "—"}
                </p>
                <p>
                  <strong>Add-ons:</strong>{" "}
                  {form.selectedAddOns.length
                    ? form.selectedAddOns
                        .map((id) => {
                          const addon = addOns.find((item) => item.id === id);
                          return addon ? `${addon.label} (${money(addon.monthlyPrice)}/month)` : id;
                        })
                        .join(", ")
                    : "—"}
                </p>
              </div>
              <label className="check" style={{ marginTop: 18 }}>
                <input
                  type="checkbox"
                  checked={form.updatesOptIn}
                  onChange={(event) => setForm({ ...form, updatesOptIn: event.target.checked })}
                />
                <span>Send me build updates about these services (optional).</span>
              </label>
            </>
          ) : null}

          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => setForm({ ...form, website: event.target.value })}
            className="line-input"
            style={{ position: "absolute", left: "-9999px" }}
            aria-hidden
          />

          {status === "error" ? <p className="banner bad">{message}</p> : null}
          {status === "submitting" ? <p className="banner">{message}</p> : null}

          <div className="form-nav">
            <button className="btn ghost" type="button" disabled={step === 0 || status === "submitting"} onClick={() => setStep((current) => Math.max(current - 1, 0))}>
              Back
            </button>
            {step < 8 ? (
              <button className="btn ink" type="button" disabled={!ready} onClick={() => ready && setStep((current) => Math.min(current + 1, 8))}>
                Next
              </button>
            ) : (
              <button className="btn" type="button" disabled={!ready || status === "submitting"} onClick={submit}>
                {status === "submitting" ? "Submitting..." : "Join the waitlist"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
