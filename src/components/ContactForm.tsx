"use client";

import { ArrowRight, ArrowUpRight } from "@/components/BrandIcons";
import { Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { useCatalog } from "./LiveCatalog";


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
  return <EnquiryFields key={params.toString()} custom={custom} subject={subject}/>;
}
function EnquiryFields({custom,subject}:{custom:boolean;subject:string}){
  const [form, setForm] = useState<FormState>({...initialState,
    enquiryType:custom?"Custom 3D Creation":initialState.enquiryType,
    message:(subject?(custom?"I’d like to customise ":"I’m interested in ")+subject+". ":""),
  });
  const printing=form.enquiryType==="Custom 3D Creation";
  const [copied,setCopied]=useState(false);
  const [units,setUnits]=useState("mm");
  const [draft,setDraft]=useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const submitting = useRef(false);

  const [endpoint, setEndpoint] = useState<string>(siteConfig.contact.formEndpoint.trim());
  useEffect(() => {
    if (siteConfig.contact.formEndpoint) return;
    const controller = new AbortController();
    void fetch(assetUrl("/api/contact-status/"), {cache:"no-store", signal:controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(async data => {
        if (data?.enabled !== true) return;
        // A frontend release alone cannot enable live delivery. The Woo-side
        // registration, exact origin and SMTP configuration must also be ready.
        const url = "https://store.lovybee.com/wp-json/lovybee/v1/contact";
        const ready = await fetch(url, {
          cache:"no-store", credentials:"omit", redirect:"error",
          referrerPolicy:"no-referrer", signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)]),
          headers:{Accept:"application/json"},
        });
        if (ready.ok && (await ready.json()).enabled === true && !controller.signal.aborted) setEndpoint(url);
      })
      .catch(() => { /* Keep the direct-email fallback available. */ });
    return () => controller.abort();
  }, []);
  const formEnabled = !!endpoint;


  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (form.fullName.trim().length < 2 || form.fullName.length > 120) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (form.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.phone.trim() && (!/^[+\d\s()-]{7,18}$/.test(form.phone.trim()) || !/^\d{7,15}$/.test(form.phone.replace(/\D/g,"")))) {
      nextErrors.phone = "Please enter a valid phone number.";
    }
    if (form.message.trim().length < 10 || form.message.length > 3000) {
      nextErrors.message = "Please enter a message of at least 10 characters.";
    }

    if (printing && form.quantity && !/^[1-9]\d{0,5}$/.test(form.quantity)) {
      nextErrors.quantity = "Enter a whole number greater than zero.";
    }
    // Commit error descriptions before focusing, without stealing focus on a later frame.
    flushSync(() => setErrors(nextErrors));
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting.current || status === "submitting") return;
    if (!validate()) {
      const first = e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus({preventScroll:true});
      first?.scrollIntoView({block:"center", behavior:"instant"});
      return;
    }

    const details=printing ? [
      form.dimensions && "Dimensions — "+form.dimensions+" "+units,
      form.quantity && "Quantity — "+form.quantity,
      form.deadline && "Deadline — "+form.deadline,
      form.reference && "Reference — "+form.reference,
    ].filter(Boolean):[];
    const message=[form.message.trim(),...details].join("\n");
    if(!formEnabled){
      setDraft([form.enquiryType,form.fullName.trim(),form.email.trim(),form.phone.trim(),message].filter(Boolean).join("\n"));
      return;
    }
    const trap=new FormData(e.currentTarget).get("website");
    submitting.current = true;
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
          website: trap,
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
      setDraft("");
      setForm(initialState);
      setErrors({});
    } catch {
      setDraft([form.enquiryType,form.fullName.trim(),form.email.trim(),form.phone.trim(),message].filter(Boolean).join("\n"));
      setStatus("error");
      setStatusMessage("Delivery could not be confirmed. Retry or copy your message below.");
    } finally {
      submitting.current = false;
    }
  };

  const errorClass = "mt-1.5 text-sm text-berry";

  return (
    <div className="bezel-outer">
      <div className="bezel-inner bg-paper p-4 sm:p-10 space-y-5">
        <div>
          <span className="eyebrow-pill">Enquiry</span>
          <h2 className="mt-4 font-display text-lead text-ink">{printing?"Request a custom product":"Get in touch"}</h2>
        </div>

        {!formEnabled && <p className="text-ink-soft">Prepare your enquiry here, then open your email app or copy it into an Instagram message. Nothing is sent automatically.</p>}
        <p id="contact-help" className="text-sm text-ink-soft">Email is required. Your WhatsApp number is optional.</p>
        <form method="post" onSubmit={handleSubmit} onChange={()=>{setCopied(false);setDraft("");setStatus("idle");}} noValidate className="space-y-5">
          <input hidden name="website" autoComplete="off" tabIndex={-1} aria-hidden="true"/>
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
                onChange={(e) => {setForm({ ...form, fullName: e.target.value });setErrors({...errors,fullName:undefined});}}
                className="field"
              />
              {errors.fullName && <p id="fullName-error" role="alert" className={errorClass}>{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="email" className="label mb-2 block text-ink-soft">
                Email *
              </label>
              <input
                id="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "contact-help email-error" : "contact-help"}
                name="email"
                type="email"
                required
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
                id="phone" aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "contact-help phone-error" : "contact-help"}
                name="phone"
                type="tel"
                autoComplete="tel"
                disabled={status==="submitting"}
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  setErrors({ ...errors, phone: undefined });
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
              onChange={(e) => {setForm({ ...form, message: e.target.value });setErrors({...errors,message:undefined});}}
              className="field resize-y"
            />
            {errors.message && <p id="message-error" role="alert" className={errorClass}>{errors.message}</p>}
          </div>

          {printing && <fieldset disabled={status==="submitting"} className="grid gap-4 sm:grid-cols-2">
            <legend className="label mb-3">Project details</legend>
            <label>Approximate dimensions<input className="field mt-1" maxLength={120} placeholder="Length × width × height" value={form.dimensions} onChange={e=>setForm({...form,dimensions:e.target.value})}/></label>
            <div>
              <label htmlFor="quantity">Quantity</label>
              <input id="quantity" className="field mt-1" inputMode="numeric" maxLength={6} aria-invalid={!!errors.quantity}
              aria-describedby={errors.quantity?"quantity-error":undefined} value={form.quantity}
              onChange={e=>{setForm({...form,quantity:e.target.value});setErrors({...errors,quantity:undefined});}}/>
              {errors.quantity && <span id="quantity-error" className={errorClass} role="alert">{errors.quantity}</span>}
            </div>
            <label>Units<select className="field mt-1" value={units} onChange={e=>setUnits(e.target.value)}>
              <option>mm</option><option>cm</option><option>in</option>
            </select></label>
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

          <button type="submit" aria-busy={status === "submitting"} data-prepared={!!draft} disabled={status === "submitting"} className="btn group max-sm:w-full">
            <span>{status === "submitting" ? "Sending…" : formEnabled ? "Send message" : "Prepare message"}</span>
            <span className="btn-disc" aria-hidden="true">
              <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
            </span>
          </button>
          {draft && <div role="status" className="grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">Copy your message<textarea className="field mt-2" rows={7} autoFocus readOnly value={draft} onFocus={e=>e.target.select()}/></label>
            <button type="button" className="btn" onClick={async()=>{
              try{await navigator.clipboard.writeText(draft);setCopied(true);}
              catch{document.querySelector<HTMLTextAreaElement>("textarea[readonly]")?.select();}
            }}>{copied?"Copied":"Copy message"}</button>
            <a className="btn btn-blush" href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent("LovyBee enquiry")}&body=${encodeURIComponent(draft)}`}>Open email <ArrowUpRight/></a>
            <a className="btn btn-blush" href={siteConfig.social.instagramUrl} target="_blank" rel="noopener noreferrer">Open Instagram <ArrowUpRight/></a>
          </div>}
        </form>
      </div>
    </div>
  );
}
