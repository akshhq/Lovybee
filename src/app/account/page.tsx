import type {Metadata} from "next";
export const metadata:Metadata={title:"My account",description:"Manage your Lovy Bee account.",robots:{index:false,follow:false}};
import { AccountPage } from "@/components/Shopping";
export default function Page(){return <AccountPage/>;}
