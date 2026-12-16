export const LINKEDIN = "https://www.linkedin.com/in/eli-searle-9344a5267/";
export const CONTACT = "elisearle@elisearle.com";

/** Fair Work Clerks Award Level 2, 20 hours a week, before super. 1 July 2026 pay guide. */
export const AWARD_MONTHLY = 30628 / 12;
export const VOICE_ADDON_PRICE = 199;

export type Package = {
  id: string;
  label: string;
  monthlyPrice: number;
  badge?: string;
  includesLine?: string;
  bullets: string[];
};

export const packages: Package[] = [
  {
    id: "never-miss-a-job",
    label: "Advanced Job Booker",
    monthlyPrice: 297,
    bullets: [
      "Missed-call text back: an automatic text within one minute of an unanswered call.",
      "Instant enquiry reply: replies to website and email enquiries within a minute, even after hours. Collects job type, suburb and timing, answers common questions, and passes anything complex to the owner with a summary.",
      "Booking reminders: a text the day before and the morning of, with options to confirm or reschedule.",
    ],
  },
  {
    id: "win-more-jobs-premium",
    label: "Premium",
    monthlyPrice: 449,
    badge: "Most popular",
    includesLine: "Everything in Advanced Job Booker, plus:",
    bullets: [
      "Quote follow-ups until the customer replies.",
      "Google review requests after each job, plus one reminder.",
      "Past-customer reactivation: contacts old customers when they're due for their next job.",
      "Invoice chaser: reminders before the due date, on the due date, and at 7 and 14 days overdue, with the payment link. Stops as soon as the invoice is paid.",
      "Weekly who-owes-what list.",
      "Weekly scoreboard: missed calls caught, new enquiries, open quotes and money owed.",
    ],
  },
  {
    id: "full-system-elite",
    label: "Elite",
    monthlyPrice: 1899,
    includesLine: "Everything in Premium, plus:",
    bullets: [
      "Website rebuild and hosting, built to win more jobs and to make all the systems work properly. Optional, but highly recommended. If you stay 6 months or more, the website is yours. If you leave or downgrade before 6 months, you lose it.",
      "AI customer service: handles customer emails and messages on behalf of the business, trained on your own examples. Anything important goes straight to the owner.",
      "Managed bookings, plus online booking through the website.",
      "AI voice and chat agent: customers can call or chat with it straight from the website, and it can also answer the business mobile number. Includes 500 minutes a month shared across website and phone, then 16c per extra minute. When a customer confirms a job, the owner or receptionist gets a text to call them back for a 2-minute price confirmation.",
      "Unlimited website changes every month.",
    ],
  },
];

export const packageChoices = [
  ...packages.map((item) => ({ id: item.id, label: item.label })),
  { id: "not-sure-yet", label: "Not sure yet" },
];

export const services = [
  "Missed-call text back",
  "Instant enquiry reply",
  "Booking reminders",
  "Quote follow-ups",
  "Google review requests",
  "Past-customer reactivation",
  "Invoice chaser",
  "Weekly who-owes-what list",
  "Weekly scoreboard",
  "Website rebuild and hosting",
  "AI customer service",
  "Managed bookings and online booking",
  "AI voice and chat agent",
  "Unlimited website changes",
];

export const addOns = [
  {
    id: "AI voice and chat agent",
    label: "AI voice and chat agent",
    monthlyPrice: VOICE_ADDON_PRICE,
    description:
      "Customers can call or chat with it straight from the website, and it can also answer the business mobile number. Includes 200 minutes a month shared across website and phone, then 16c per extra minute.",
  },
];

export const industryHints = ["Plumbing", "Electrical", "Landscapes"];

const aud = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});

const oneDecimal = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 1 });

export function money(value: number) {
  return aud.format(Number.isFinite(value) ? value : 0);
}

export function decimal(value: number) {
  return oneDecimal.format(Number.isFinite(value) ? value : 0);
}

export function splitLead(text: string) {
  const index = text.indexOf(": ");
  if (index < 0) return { lead: text, rest: "" };
  return { lead: text.slice(0, index), rest: text.slice(index + 2) };
}

export type CalculatorInput = {
  enquiriesPerMonth: number;
  averageJobValue: number;
  packageId: string;
  includeVoice: boolean;
};

export function quote(input: CalculatorInput) {
  const selected = packages.find((item) => item.id === input.packageId) ?? packages[0];
  const missed = (10 * input.enquiriesPerMonth) / 100;
  const jobsLost = (10 * missed) / 100;
  const moneyLostPerMonth = jobsLost * input.averageJobValue;
  const moneyLostPerYear = 12 * moneyLostPerMonth;
  const voice = input.includeVoice ? VOICE_ADDON_PRICE : 0;
  const packageCostMonthly = selected.monthlyPrice + voice;
  const hoursPerWeek = 20;
  const hourlyRate = 35;
  const adminEmployeeMonthlyCost = (hoursPerWeek * hourlyRate * 52) / 12;

  return {
    selected,
    missedEnquiriesPerMonth: missed,
    jobsLostPerMonth: jobsLost,
    moneyLostPerMonth,
    moneyLostPerYear,
    basePackageCostMonthly: selected.monthlyPrice,
    aiVoiceAddOnMonthly: voice,
    packageCostMonthly,
    planCostYearly: 12 * packageCostMonthly,
    returnPerDollar: packageCostMonthly > 0 ? moneyLostPerMonth / packageCostMonthly : 0,
    jobsNeededToCoverPlan: input.averageJobValue > 0 ? packageCostMonthly / input.averageJobValue : 0,
    adminEmployeeMonthlyCost,
    adminCostGap: adminEmployeeMonthlyCost - packageCostMonthly,
    hoursPerWeek,
    hourlyRate,
    voiceIncluded: selected.id === "full-system-elite",
  };
}
