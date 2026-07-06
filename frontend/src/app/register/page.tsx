"use client";
// ============================================================================
// 'use client' REQUIRED: this form uses useState for field values and
// submission status and attaches onSubmit/onChange handlers — all of which
// need React running in the browser. Server Components render once and can't
// react to a keystroke or click.
// ============================================================================
import { useState, FormEvent } from "react";
import { registerVolunteer, RegistrantType } from "@/lib/apiClient";

type SubmissionState = "idle" | "submitting" | "success" | "error";

// Spec req #8: eligibility categories the registrant must pick from.
const REGISTRANT_TYPES: { value: RegistrantType; label: string }[] = [
  { value: "defib_with_lora", label: "בעל דפיברילטור עם מכשיר LoRa" },
  { value: "defib_without_lora", label: "בעל דפיברילטור ללא LoRa" },
  { value: "lora_only", label: "נושא LoRa בלבד (מחזק רשת)" },
];

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobilePhone, setMobilePhone] = useState("");
  const [loraId, setLoraId] = useState("");
  const [registrantType, setRegistrantType] = useState<RegistrantType>("defib_with_lora");
  const [status, setStatus] = useState<SubmissionState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");
    try {
      // Send undefined (not "") for empty optional fields so the backend stores
      // NULL and cleanly skips the device link when no LoRa ID was given.
      await registerVolunteer({
        firstName,
        lastName: lastName.trim() || undefined,
        mobilePhone,
        loraId: loraId.trim() || undefined,
        registrantType,
      });
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "משהו השתבש.");
    }
  }

  if (status === "success") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-sm uppercase tracking-widest text-signal">נרשמת</p>
        <h1 className="mt-3 font-display text-3xl font-semibold">אתם ברשת</h1>
        <p className="mt-3 text-mist/70">
          תודה שהצטרפתם. אם ציינתם מזהה LoRa, הוא שויך כעת לפרופיל שלכם.
        </p>
        <a href="/" className="mt-8 text-signal hover:underline">
          חזרה לדף הבית
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-md px-6 py-20">
      <p className="font-mono text-sm uppercase tracking-widest text-signal">הצטרפות לרשת</p>
      <h1 className="mt-3 font-display text-3xl font-semibold">רישום מתנדב</h1>
      <p className="mt-3 text-sm text-mist/70">
        ללא צורך בסיסמה — מתנדבים אינם מתחברים, הם רק מקבלים ניוד לזירה.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <Field label="שם פרטי" required>
          <input
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={inputClasses}
            placeholder="ישראל"
          />
        </Field>
        <Field label="שם משפחה">
          <input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className={inputClasses}
            placeholder="לא חובה"
          />
        </Field>
        <Field label="טלפון נייד" required>
          <input
            required
            type="tel"
            value={mobilePhone}
            onChange={(e) => setMobilePhone(e.target.value)}
            className={inputClasses}
            placeholder="050-1234567"
          />
        </Field>

        <Field label="סוג הרשמה" required>
          <div className="mt-1 space-y-2">
            {REGISTRANT_TYPES.map((opt) => (
              <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm text-mist/80">
                <input
                  type="radio"
                  name="registrantType"
                  value={opt.value}
                  checked={registrantType === opt.value}
                  onChange={() => setRegistrantType(opt.value)}
                  className="accent-signal"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </Field>

        <Field label="מזהה מכשיר LoRa">
          <input
            value={loraId}
            onChange={(e) => setLoraId(e.target.value)}
            className={`${inputClasses} font-mono`}
            dir="ltr"
            placeholder="LORA-1000 (השאירו ריק אם אין עדיין)"
          />
        </Field>

        {status === "error" && (
          <p className="rounded-lg border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="w-full rounded-lg bg-alert py-3 font-display font-semibold text-white transition hover:bg-alert/90 disabled:opacity-50"
        >
          {status === "submitting" ? "רושם…" : "הרשמה"}
        </button>
      </form>
    </main>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-mist/80">
        {label}
        {required && <span className="text-alert"> *</span>}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

const inputClasses =
  "w-full rounded-lg border border-white/10 bg-surface px-4 py-2.5 text-mist placeholder:text-mist/30 outline-none focus:border-signal";
