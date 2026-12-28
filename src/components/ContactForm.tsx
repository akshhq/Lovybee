"use client";

import { ArrowRight, ArrowUpRight } from "@/components/BrandIcons";
import { Suspense, useState } from "react";
import { siteConfig } from "@/config/site";
import { useCatalog } from "./LiveCatalog";
import { useEnquiryBag } from "./Shopping";

import {useSearchParams} from "next/navigation";

interface FormState {
  dimensions: string;
  quantity: string;
  deadline: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  enquiryType: string;
  message: string;
}

const initialState: FormState = {
  dimensions:"", quantity:"", deadline:"", reference:"",
  fullName: "",
  email: "",
  phone: "",
  enquiryType: "Product Question",
  message: "",
};

export function ContactForm() {
  return <Suspense fallback={<p role="status">Loading enquiry form…</p>}><Enquiry/></Suspense>;
}
function Enquiry(){
  const params=useSearchParams();
  const custom=params.get("type")==="custom";
  const {products}=useCatalog();
  const product=products.find(p=>p.slug===params.get("item"));
  const option=product?.variants?.find(v=>v.id===params.get("variant"));
  const subject=product ? [product.name,option?.name].filter(Boolean).join(" · ") : "";
  const bag=useEnquiryBag();
  if(params.get("type")==="bag"&&bag===null)return <p role="status">Loading your bag…</p>;
  return <EnquiryFields key={params.toString()} custom={custom} subject={subject} bag={params.get("type")==="bag"?bag:null}/>;
}
function EnquiryFields({custom,subject,bag}:{custom:boolean;subject:string;bag:string|null}){
  const [form, setForm] = useState<FormState>({...initialState,
    enquiryType:custom?"Custom 3D Creation":initialState.enquiryType,
    message:bag||(subject?(custom?"I’d like to customise ":"I’m interested in ")+subject+". ":""),
  });
  const printing=form.enquiryType==="Custom 3D Creation";
  const missingContact = !form.email.trim() && !form.phone.trim();
  const [draft,setDraft]=useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const endpoint = siteConfig.contact.formEndpoint.trim();
  let formEnabled = false;
  try { const url = new URL(endpoint); formEnabled = url.protocol === "https:" && !url.username && !url.password && !url.hash && !url.search && !url.port && url.hostname === "store.lovybee.com"; } catch {}

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (form.fullName.trim().length < 2 || form.fullName.length > 120) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (missingContact) {
      nextErrors.email = "Enter an email address or a WhatsApp number.";
    } else if (form.email.trim() && (form.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.phone.trim() && (!/^[+\d\s()-]{7,18}$/.test(form.phone.trim()) || !/^\d{7,15}$/.test(form.phone.replace(/\D/g,"")))) {
      nextErrors.phone = "Please enter a valid phone number.";
    }
    if (form.message.trim().length < 10 || form.message.length > 3000) {
      nextErrors.message = "Please enter a message of at least 10 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    if(printing && form.quantity && !/^[1-9]\d{0,5}$/.test(form.quantity)){
      setErrors({quantity:"Enter a whole number greater than zero."});return;
    }
    if (!validate()) return;

    const details=printing ? [
      form.dimensions && "Dimensions — "+form.dimensions,
      form.quantity && "Quantity — "+form.quantity,
      form.deadline && "Deadline — "+form.deadline,
      form.reference && "Reference — "+form.reference,
    ].filter(Boolean):[];
    const message=[form.message.trim(),...details].join("\n");
    if(!formEnabled){
      setDraft([form.enquiryType,form.fullName.trim(),form.email.trim(),form.phone.trim(),message].filter(Boolean).join("\n"));
      return;
    }
    setStatus("submitting");
    setStatusMessage("");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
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
          message,
        }),
      });

      if (!response.ok || (await response.json()).accepted !== true) {
        throw new Error(`Submission returned ${response.status}`);
      }

      setStatus("success");
      setStatusMessage("Your enquiry was received.");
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
      <div className="bezel-inner bg-paper p-6 sm:p-10 space-y-8">
        <div>
          <span className="eyebrow-pill">Enquiry</span>
          <h2 className="mt-4 font-display text-3xl text-ink">{printing?"Request a custom product":"Get in touch"}</h2>
        </div>

        {!formEnabled && <p className="text-ink-soft">Prepare your enquiry here, then copy it into an Instagram message. Nothing is sent automatically.</p>}
        <p id="contact-help" className="text-sm text-ink-soft">At least one contact method is required. Enter your email address or WhatsApp number.</p>
        <form method="post" onSubmit={handleSubmit} onChange={()=>{setDraft("");setStatus("idle");}} noValidate className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="label mb-2 block text-ink-soft">
                Name *
              </label>
              <input
                id="fullName" aria-invalid={!!errors.fullName} aria-describedby={errors.fullName ? "fullName-error" : undefined}
                name="fullName"
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                disabled={status==="submitting"}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="field"
              />
              {errors.fullName && <p id="fullName-error" role="alert" className={errorClass}>{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="email" className="label mb-2 block text-ink-soft">
                Email
              </label>
              <input
                id="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "contact-help email-error" : "contact-help"}
                name="email"
                type="email"
                maxLength={254}
                autoComplete="email"
                disabled={status==="submitting"}
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setErrors({ ...errors, email: undefined });
                }}
                className="field"
              />
              {errors.email && <p id="email-error" role="alert" className={errorClass}>{errors.email}</p>}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="label mb-2 block text-ink-soft">
                Phone number (WhatsApp)
              </label>
              <input
                id="phone" aria-invalid={!!errors.phone || (missingContact && !!errors.email)}
                aria-describedby={errors.phone ? "contact-help phone-error" : missingContact && errors.email ? "contact-help email-error" : "contact-help"}
                name="phone"
                type="tel"
                autoComplete="tel"
                disabled={status==="submitting"}
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  setErrors({ ...errors, phone: undefined, email: missingContact ? undefined : errors.email });
                }}
                className="field"
              />
              {errors.phone && <p id="phone-error" role="alert" className={errorClass}>{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="enquiryType" className="label mb-2 block text-ink-soft">
                About
              </label>
              <select
                id="enquiryType"
                name="enquiryType"
                disabled={status==="submitting"}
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
              {printing?"Product or idea *":"Message *"}
            </label>
            <textarea
              id="message" aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined}
              name="message"
              rows={4}
              maxLength={3000}
              required
              disabled={status==="submitting"}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="field resize-y"
            />
            {errors.message && <p id="message-error" role="alert" className={errorClass}>{errors.message}</p>}
          </div>

          {printing && <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="label mb-3">Project details</legend>
            <label>Approximate dimensions<input className="field mt-1" maxLength={120} placeholder="Include units" value={form.dimensions} onChange={e=>setForm({...form,dimensions:e.target.value})}/></label>
            <label>Quantity<input className="field mt-1" inputMode="numeric" maxLength={6} value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/>
              {errors.quantity && <span role="alert">{errors.quantity}</span>}</label>
            <label>Preferred deadline<input className="field mt-1" type="date" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})}/></label>
            <label>Reference details<input className="field mt-1" maxLength={300} value={form.reference} onChange={e=>setForm({...form,reference:e.target.value})}/></label>
          </fieldset>}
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

          <button type="submit" disabled={status === "submitting"} className="btn group">
            <span>{status === "submitting" ? "Sending…" : formEnabled ? "Send message" : "Prepare message"}</span>
            <span className="btn-disc" aria-hidden="true">
              <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
            </span>
          </button>
          {draft && <div role="status" className="space-y-3">
            <label>Copy your message<textarea className="field" rows={7} readOnly value={draft} onFocus={e=>e.target.select()}/></label>
            <a className="btn btn-blush" href={siteConfig.social.instagramUrl} target="_blank" rel="noopener noreferrer">Open Instagram <ArrowUpRight/></a>
          </div>}
        </form>
      </div>
    </div>
  );
}
