import type {Metadata} from "next";
export const metadata:Metadata={title:"My profile",description:"Your account and order information.",robots:{index:false,follow:false}};
import { AccountPage } from "@/components/Shopping";
export default function Page(){return <AccountPage/>;}
