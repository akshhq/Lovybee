import Link from "next/link";
import {buildPageMetadata} from "@/lib/seo";

export const metadata=buildPageMetadata({
  title:"Shipping & returns",
  description:"Contact Lovy Bee for delivery, cancellation, returns and refund questions.",
  path:"/shipping-returns/",
});
export default function ShippingReturns(){
  return <article className="mx-auto my-12 max-w-3xl space-y-6 rounded-3xl bg-white p-6 leading-relaxed sm:p-12">
    <span className="eyebrow-pill">Draft for review</span>
    <h1 className="text-4xl">Shipping &amp; returns</h1>
    <h2 className="text-2xl">Delivery</h2>
    <p>For delivery questions, tell us the product and destination PIN code. Shipping fees, coverage and dispatch times have yet to be confirmed.</p>
    <h2 className="text-2xl">Cancellations, returns &amp; refunds</h2>
    <p>Store terms for cancellations, returns and refunds are awaiting approval. For marketplace purchases, use the support options on your original order.</p>
    <h2 className="text-2xl">Support &amp; grievances</h2>
    <p>Describe the issue and how we can reach you. Please leave out payment credentials and identity documents.</p>
    <Link href="/contact/" className="btn">Contact Lovy Bee</Link>
  </article>;
}
