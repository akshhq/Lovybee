"use client";

import { AlertCircle, CheckCircle2, Mail, Send } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { InstagramIcon } from "./BrandIcons";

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
  const formEnabled = Boolean(endpoint);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.phone.trim() && !/^[+\d\s()-]{7,18}$/.test(form.phone.trim())) {
      nextErrors.phone = "Please enter a valid phone number or leave it blank.";
    }
    if (form.message.trim().length < 10) {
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
      setStatusMessage("Thank you. Your message has been sent to the Lovy Bee team.");
      setForm(initialState);
      setErrors({});
    } catch {
      setStatus("error");
      setStatusMessage(
        "We could not submit your enquiry right now. Please message us directly via Instagram or email."
      );
    }
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--rule)] p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
          Send a Message
        </h2>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Enquiries about products, bulk gifting, or creator collaborations.
        </p>
      </div>

      {!formEnabled && (
        <div className="border-l-2 border-[var(--accent)] bg-[var(--bg-page)] p-4 space-y-2.5 text-sm">
          <p className="font-semibold text-[var(--ink)]">
            Direct Instagram Enquiries Open
          </p>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
            While the web message form is offline, write to us directly on Instagram for product
            details, custom batches, or stock updates.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={siteConfig.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--accent)] transition-colors"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              <span>DM {siteConfig.social.instagramHandle}</span>
            </a>
            {siteConfig.contact.email && (
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[var(--rule-strong)] text-[var(--ink)] text-xs font-semibold hover:border-[var(--ink)]"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{siteConfig.contact.email}</span>
              </a>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="fullName" className="block text-xs font-semibold text-[var(--ink)]">
              Full Name *
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              disabled={!formEnabled}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Your name"
              className="w-full px-3.5 py-2.5 bg-[var(--bg-page)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-60"
            />
            {errors.fullName && <p className="text-xs text-[#B91C1C]">{errors.fullName}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-semibold text-[var(--ink)]">
              Email Address *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              disabled={!formEnabled}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 bg-[var(--bg-page)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-60"
            />
            {errors.email && <p className="text-xs text-[#B91C1C]">{errors.email}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="phone" className="block text-xs font-semibold text-[var(--ink)]">
              Phone Number (Optional)
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              disabled={!formEnabled}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 ..."
              className="w-full px-3.5 py-2.5 bg-[var(--bg-page)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-60"
            />
            {errors.phone && <p className="text-xs text-[#B91C1C]">{errors.phone}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="enquiryType" className="block text-xs font-semibold text-[var(--ink)]">
              Enquiry Type
            </label>
            <select
              id="enquiryType"
              name="enquiryType"
              disabled={!formEnabled}
              value={form.enquiryType}
              onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[var(--bg-page)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-60"
            >
              <option value="Product Question">Product Question</option>
              <option value="Custom 3D Creation">Custom 3D Creation</option>
              <option value="Wholesale / Gifting">Wholesale &amp; Bulk Gifting</option>
              <option value="Collaboration">Creator Collaboration</option>
              <option value="General">General Enquiry</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="message" className="block text-xs font-semibold text-[var(--ink)]">
            Message *
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            required
            disabled={!formEnabled}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Tell us how we can help..."
            className="w-full px-3.5 py-2.5 bg-[var(--bg-page)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-60"
          />
          {errors.message && <p className="text-xs text-[#B91C1C]">{errors.message}</p>}
        </div>

        {status === "success" && (
          <div className="flex items-center gap-2 border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {status === "error" && (
          <div className="flex items-center gap-2 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!formEnabled || status === "submitting"}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--ink)] text-white text-sm font-semibold hover:bg-[var(--accent)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Send className="w-4 h-4" strokeWidth={1.75} />
          <span>{status === "submitting" ? "Sending..." : "Send Message"}</span>
        </button>
      </form>
    </div>
  );
}
