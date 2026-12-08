export type SignupValues = {
  fullName: string;
  email: string;
  phone: string; // national digits only, e.g. 712345678
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  consentHealthData: boolean;
};

export type SignupErrors = Partial<Record<keyof SignupValues, string>>;

export const initialValues: SignupValues = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
  consentHealthData: false,
};

/** Strips non-digits and a leading 0 so "0712 345 678" becomes "712345678". */
export function normalizePhone(raw: string) {
  return raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9);
}

export function validate(v: SignupValues): SignupErrors {
  const e: SignupErrors = {};
  if (v.fullName.trim().length < 2) e.fullName = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
    e.email = "Enter a valid email address.";
  if (!/^[17]\d{8}$/.test(v.phone))
    e.phone = "Enter a valid Kenyan number, e.g. 712 345 678.";
  if (v.password.length < 8) e.password = "Use at least 8 characters.";
  if (v.confirmPassword !== v.password)
    e.confirmPassword = "Passwords don't match.";
  if (!v.acceptTerms)
    e.acceptTerms = "Accept the Terms of Service and Privacy Policy to continue.";
  if (!v.consentHealthData)
    e.consentHealthData = "We need your consent to process your health information.";
  return e;
}

/** Replace the URL/payload with your FastAPI endpoint. */
export async function signUp(v: SignupValues) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? ""}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: v.fullName.trim(),
      email: v.email.trim().toLowerCase(),
      phone: `+254${v.phone}`,
      password: v.password,
      accepted_terms: v.acceptTerms,
      health_data_consent: v.consentHealthData,
    }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail ?? "We couldn't create your account. Try again.");
  }
  return res.json();
}