"use client";

import { ArrowRight, ArrowUpRight, MailIcon as Mail } from "@/components/BrandIcons";
import { useState } from "react";
import { siteConfig } from "@/config/site";

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  enquiryType: string;
  message: string;
}

const initialState: FormState = {
  fullName: "",
  email: "",
  phone: "",
  enquiryType: "Product Question",
  message: "",
};

export function ContactForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const endpoint = siteConfig.contact.formEndpoint.trim();
  let formEnabled = false;
  try { const url = new URL(endpoint); formEnabled = url.protocol === "https:" && !url.username && !url.password && !url.hash; } catch {}

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (form.fullName.trim().length < 2 || form.fullName.length > 120) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (form.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.phone.trim() && !/^[+\d\s()-]{7,18}$/.test(form.phone.trim())) {
      nextErrors.phone = "Please enter a valid phone number or leave it blank.";
    }
    if (form.message.trim().length < 10 || form.message.length > 3000) {
      nextErrors.message = "Please enter a message of at least 10 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formEnabled) return;
    if (!validate()) return;

    setStatus("submitting");
    setStatusMessage("");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          enquiryType: form.enquiryType,
          message: form.message.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Submission returned ${response.status}`);
      }

      setStatus("success");
      setStatusMessage("Thanks. Your message has been sent.");
      setForm(initialState);
      setErrors({});
    } catch {
      setStatus("error");
      setStatusMessage("That did not send. Please message us on Instagram instead.");
    }
  };

  const errorClass = "mt-1.5 text-sm text-berry";

  return (
    <div className="bezel-outer">
      <div className="bezel-inner bg-[#FAF7F2] p-6 sm:p-10 space-y-8">
        <div>
          <span className="eyebrow-pill">Enquiry Form</span>
          <h2 className="mt-4 font-display text-3xl text-ink">Send a message</h2>
        </div>

        {!formEnabled && (
          <div className="rounded-3xl bg-white p-6 ring-1 ring-ink/8 space-y-4">
            <p className="font-semibold text-ink">Direct Instagram messaging is active right now.</p>
            <p className="max-w-lg text-[0.95rem] leading-relaxed text-ink-soft">
              Write to us directly on Instagram for product questions, colour finishes, custom 3D
              batches, or gifting requests.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={siteConfig.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-blush group"
              >
                <span>DM {siteConfig.social.instagramHandle}</span>
                <span className="btn-disc" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
                </span>
              </a>
              {siteConfig.contact.email && (
                <a href={`mailto:${siteConfig.contact.email}`} className="btn btn-line group">
                  <span>{siteConfig.contact.email}</span>
                  <span className="btn-disc" aria-hidden="true">
                    <Mail className="h-4 w-4" strokeWidth={1.35} />
                  </span>
                </a>
              )}
            </div>
          </div>
        )}

        {formEnabled && <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="label mb-2 block text-ink-soft">
                Name *
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                disabled={!formEnabled}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="field"
              />
              {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="email" className="label mb-2 block text-ink-soft">
                Email *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                disabled={!formEnabled}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="field"
              />
              {errors.email && <p className={errorClass}>{errors.email}</p>}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="label mb-2 block text-ink-soft">
                Phone (optional)
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                disabled={!formEnabled}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="field"
              />
              {errors.phone && <p className={errorClass}>{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="enquiryType" className="label mb-2 block text-ink-soft">
                About
              </label>
              <select
                id="enquiryType"
                name="enquiryType"
                disabled={!formEnabled}
                value={form.enquiryType}
                onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
                className="field cursor-pointer"
              >
                <option value="Product Question">A product</option>
                <option value="Custom 3D Creation">A custom 3D print</option>
                <option value="Wholesale / Gifting">Bulk or gifting</option>
                <option value="Collaboration">A collaboration</option>
                <option value="General">Something else</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="message" className="label mb-2 block text-ink-soft">
              Message *
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              maxLength={3000}
              required
              disabled={!formEnabled}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="field resize-y"
            />
            {errors.message && <p className={errorClass}>{errors.message}</p>}
          </div>

          {status === "success" && (
            <p role="status" className="rounded-2xl bg-paper-deep px-4 py-3 ring-1 ring-ink/15">
              {statusMessage}
            </p>
          )}
          {status === "error" && (
            <p role="alert" className="rounded-2xl bg-blush/60 px-4 py-3 text-berry ring-1 ring-berry/25">
              {statusMessage}
            </p>
          )}

          <button type="submit" disabled={!formEnabled || status === "submitting"} className="btn group">
            <span>{status === "submitting" ? "Sending…" : "Send message"}</span>
            <span className="btn-disc" aria-hidden="true">
              <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
            </span>
          </button>
        </form>}
      </div>
    </div>
  );
}
