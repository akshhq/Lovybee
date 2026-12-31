import type {Metadata} from "next";
export const metadata:Metadata={title:"Checkout",description:"Review your cart and secure checkout options.",robots:{index:false,follow:false}};
import { CheckoutPage } from "@/components/Shopping";
export default function Page(){return <CheckoutPage/>;}

export const dynamic = "force-dynamic";
