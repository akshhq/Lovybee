import { siteConfig } from "@/config/site";
import { PolicyPage } from "@/components/PolicyPage";
import {buildPageMetadata} from "@/lib/seo";

export const metadata=buildPageMetadata({
  index: false, follow: false,
  title:"Shipping & returns",
  description:"Contact LovyBee for delivery, cancellation, returns and refund questions.",
  path:"/shipping-returns/",
});
export default function ShippingReturns(){
  return (
    <PolicyPage title={"Shipping & returns"}>
      <section className="space-y-2 leading-relaxed">
        <h2 className="font-display text-2xl">Delivery</h2>
        <p>For delivery questions, tell us the product and destination PIN code. Shipping fees, coverage and dispatch times have yet to be confirmed.</p>
      </section>
      <section className="space-y-2 leading-relaxed">
        <h2 className="font-display text-2xl">Cancellations, returns &amp; refunds</h2>
        <p>Store terms for cancellations, returns and refunds are awaiting approval. For marketplace purchases, use the support options on your original order.</p>
      </section>
      <section className="space-y-2 leading-relaxed">
        <h2 className="font-display text-2xl">Support &amp; grievances</h2>
        <p>Email <a className="underline break-all" href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a> describing the issue and how we can reach you. Please leave out payment credentials and identity documents.</p>
      </section>
    </PolicyPage>
  );
}
