import type {Metadata} from "next";
export const metadata:Metadata={title:"My wishlist",description:"Your saved LovyBee pieces.",robots:{index:false,follow:false}};
import { ShoppingPage } from "@/components/Shopping";
export default function Page(){return <ShoppingPage cart={false}/>;}

export const dynamic = "force-dynamic";
