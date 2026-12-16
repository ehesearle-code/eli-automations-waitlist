import { insertSignup } from "@/lib/supabase";

const packages = new Set(["never-miss-a-job", "win-more-jobs-premium", "full-system-elite", "not-sure-yet"]);

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ message: "The form could not be read." }, { status: 400 });
  }

  if (text(body.website)) {
    return Response.json({ message: "Thanks! You're on the waitlist." });
  }

  const name = text(body.name);
  const businessName = text(body.businessName);
  const industry = text(body.industry);
  const email = text(body.email);
  const suburbState = text(body.suburbState);
  const packageChoice = text(body.packageChoice);

  if (name.length < 2 || businessName.length < 2 || industry.length < 2 || suburbState.length < 2 || !validEmail(email) || !packages.has(packageChoice)) {
    return Response.json({ message: "Something went wrong. Please try again in a moment." }, { status: 400 });
  }

  const services = Array.isArray(body.selectedServices) ? body.selectedServices.filter((item) => typeof item === "string") : [];
  const addOns = Array.isArray(body.selectedAddOns) ? body.selectedAddOns.filter((item) => typeof item === "string") : [];
  const leads = typeof body.leadsPerMonth === "number" && Number.isFinite(body.leadsPerMonth) ? body.leadsPerMonth : null;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();

  try {
    await insertSignup({
      name,
      business_name: businessName,
      industry,
      email,
      phone: text(body.phone) || null,
      suburb_state: suburbState,
      selected_services: services,
      selected_add_ons: addOns,
      other_pain_point: text(body.otherPainPoint) || null,
      leads_per_month: leads,
      updates_opt_in: body.updatesOptIn === true,
      calculator_snapshot: body.calculatorSnapshot ?? null,
      source: text(body.source) || "direct",
      package_selected: packageChoice,
      ip_address: forwarded || null,
      user_agent: request.headers.get("user-agent"),
    });
  } catch {
    return Response.json({ message: "The form could not be sent right now. Please try again shortly." }, { status: 502 });
  }

  return Response.json({ message: "Thanks! You're on the waitlist." });
}
