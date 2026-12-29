"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { CloseIcon, SearchIcon } from "./BrandIcons";
import styles from "./FilterBar.module.css";

export function FilterMenu({label, active, children}:{
  label:string; active:boolean; children:ReactNode;
}) {
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const id=useId();

  useEffect(()=>{
    if(!open)return;
    function outside(event:Event){
      if(!root.current?.contains(event.target as Node))setOpen(false);
    }
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
    };
  },[open]);

  function close(){
    setOpen(false);
    trigger.current?.focus({preventScroll:true});
  }
  return <div className={styles.menu} ref={root} onKeyDown={event=>{
    if(event.key==="Escape" && open){event.preventDefault();close();}
  }}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id}
      data-active={active} onClick={()=>setOpen(!open)}>{label}</button>
    <div hidden={!open} id={id} role="group" aria-label={label} className={styles.popover}
      onClick={event=>{if((event.target as Element).closest("button"))close();}}>
      {children}
    </div>
  </div>;
}

type Props={
  children:ReactNode; query:string; order:string; count?:number;
  arrivals:boolean; showPrices:boolean; best:boolean;
  onSearch:(text:string)=>void; onSort:(sort:string)=>void;
};

export function FilterBar({children,query,order,count,arrivals,showPrices,best,onSearch,onSort}:Props){
  const [expanded,setExpanded]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  const open=expanded||!!query;
  function close(){
    if(query)onSearch("");
    setExpanded(false);
    toggle.current?.focus({preventScroll:true});
  }
  return <div role="search" aria-label="Filter products" className={styles.bar} data-expanded={open}>
    <div className={styles.filters}><span className={styles.label}>Filter:</span>{children}</div>
    <div className={styles.search} onKeyDown={event=>{
      if(event.key==="Escape"){event.preventDefault();close();}
    }}>
      <button type="button" ref={toggle} aria-controls="catalog-search" aria-expanded={open}
        aria-label={open?"Clear and close search":"Search this collection"}
        onClick={()=>{
          if(open)return close();
          flushSync(()=>setExpanded(true));
          input.current?.focus({preventScroll:true});
        }}>{open?<CloseIcon/>:<SearchIcon/>}</button>
      <div className={styles.searchField} inert={!open}>
        <input ref={input} type="search" id="catalog-search" aria-label="Search products"
          value={query} placeholder="Name, type or SKU" maxLength={120}
          onChange={e=>onSearch(e.target.value)}/>
      </div>
    </div>
    <label className={styles.sort}>
      <span className={styles.label}>Sort by:</span>
      <select id="catalog-sort" value={order} onChange={e=>onSort(e.target.value)}>
        <option value="featured">{arrivals?"Newest":"Featured"}</option>
        {best && <option value="best">Best selling</option>}
        {showPrices && <>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </>}
        <option value="name-asc">Name A–Z</option>
        <option value="name-desc">Name Z–A</option>
      </select>
    </label>
    <span className={styles.count} role="status" aria-atomic="true">
      {count!==undefined && <>{count} {count===1?"product":"products"}</>}
    </span>
  </div>;
}
