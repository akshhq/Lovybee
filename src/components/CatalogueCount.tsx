"use client";
import {useCatalog} from "./LiveCatalog";
export function CatalogueCount(){const {products,enabled,status}=useCatalog();return <span className="layered">{enabled&&status!=="ready"?"":products.length}</span>;}
