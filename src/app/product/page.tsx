import { getFrameRegistry } from "@/lib/turntable";
import {LiveProduct} from "@/components/LiveProduct";
import {buildPageMetadata} from "@/lib/seo";
export const metadata=buildPageMetadata({title:"Product",description:"Explore the current LovyBee catalogue.",path:"/product/"});
export default function ProductPage(){return <LiveProduct frames={getFrameRegistry()}/>;}
