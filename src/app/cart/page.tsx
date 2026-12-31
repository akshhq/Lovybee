import type {Metadata} from "next";
export const metadata:Metadata={title:"Shopping cart",description:"Review your selected LovyBee products.",robots:{index:false,follow:false}};
import { ShoppingPage } from "@/components/Shopping";
export default function Page(){return <ShoppingPage cart={true}/>;}

export const dynamic = "force-dynamic";
