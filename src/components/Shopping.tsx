"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getProductBySlug } from "@/lib/catalog";
import { assetUrl } from "@/lib/assets";
import { mainPhoto } from "@/lib/productMedia";
import { createCart, money, pilotSlug, readOptions, store, validQuantity, type Line, type Quote } from "@/lib/shopify";
import { CloseIcon } from "./BrandIcons";
import styles from "./Shopping.module.css";

type Pick = { slug: string; option: string };
type Panel = "Wishlist" | "Cart";
const wishlistKey = "lovybee.wishlist.v1";
const cartKey = "lovybee.cart.v1." + (store?.domain ?? "offline");
const same = (a: Pick, b: Pick) => a.slug === b.slug && a.option === b.option;
const lamp = getProductBySlug(pilotSlug);

function readList<T>(key: string, valid: (item: T) => boolean): T[] {
  const data = JSON.parse(localStorage.getItem(key) ?? "[]");
  return Array.isArray(data) && data.every(item => item && valid(item)) ? data : [];
}

function validPick(item: Pick) {
  const product = getProductBySlug(item.slug);
  return !!product && (product.variants?.length
    ? product.variants.some(v => v.id === item.option)
    : item.option === "");
}

function useShoppingState() {
  const [ready, setReady] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const [saved, setSaved] = useState<Pick[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [panel, setPanel] = useState<Panel>("Cart");
  const dialog = useRef<HTMLDialogElement>(null);
  const [quote, setQuote] = useState<Quote>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setSaved(readList<Pick>(wishlistKey, validPick));
        if (store) setLines(readList<Line>(cartKey, line =>
          validQuantity(line.quantity) && !!store?.ids[line.option]
          && !!lamp?.variants?.some(v => v.id === line.option)));
      } catch { setTemporary(true); }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function persist(key: string, value: unknown[]) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { setTemporary(true); }
  }

  function toggle(item: Pick) {
    const next = saved.some(s => same(s, item)) ? saved.filter(s => !same(s, item)) : [...saved, item];
    setSaved(next);
    persist(wishlistKey, next);
  }

  async function refresh(next: Line[], checkout = false) {
    if (!store || busy) return;
    setMessage("");
    setQuote(undefined);
    if (!next.length) return;
    setBusy(true);
    try {
      const result = await createCart(store, next, checkout);
      if (checkout && result.checkoutUrl && quote) {
        if (dialog.current?.open && quote.total.amount === result.total.amount
          && quote.total.currencyCode === result.total.currencyCode) {
          window.location.assign(result.checkoutUrl);
          return;
        }
        setMessage("The total changed. Review it before continuing.");
      }
      setQuote({ total: result.total });
    } catch {
      setMessage("Shopify couldn’t confirm this cart. Check availability and quantities, then retry.");
    } finally { setBusy(false); }
  }

  function show(tab: Panel) {
    setPanel(tab);
    dialog.current?.showModal();
    if (tab === "Cart") void refresh(lines);
  }

  function change(option: string, quantity: number) {
    if (!ready || busy || !store || (quantity !== 0 && !validQuantity(quantity))) return;
    const next = lines.filter(line => line.option !== option);
    if (quantity) next.push({ option, quantity });
    next.sort((a, b) => a.option.localeCompare(b.option));
    setLines(next);
    persist(cartKey, next);
    setPanel("Cart");
    dialog.current?.showModal();
    void refresh(next);
  }

  return { ready, temporary, saved, lines, panel, dialog, quote, busy, message, toggle, show, change, refresh };
}

const Shopping = createContext<ReturnType<typeof useShoppingState> | null>(null);
const useShop = () => useContext(Shopping)!;

export function ShoppingProvider({ children }: { children: ReactNode }) {
  const state = useShoppingState();
  return (
    <Shopping.Provider value={state}>
      {children}
      <ShoppingPanel />
    </Shopping.Provider>
  );
}

function Icon({ heart, filled = false }: { heart: boolean; filled?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      {heart ? <path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z" />
        : <path d="M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3" />}
    </svg>
  );
}

export function ShoppingNav({ onOpen }: { onOpen: () => void }) {
  const { show, saved, lines, ready } = useShop();
  return (["Wishlist", "Cart"] as const).map(tab => {
    const count = tab === "Wishlist" ? saved.length : lines.reduce((sum, l) => sum + l.quantity, 0);
    return (
      <button key={tab} type="button" aria-label={tab} title={tab} disabled={!ready}
        aria-haspopup="dialog" className={styles.nav} onClick={() => { onOpen(); show(tab); }}>
        <Icon heart={tab === "Wishlist"} />
        {count > 0 && <small>{count > 99 ? "99+" : count}</small>}
      </button>
    );
  });
}

function ShoppingPanel() {
  const { dialog, panel, saved, lines, busy, message, quote, temporary, toggle, change, refresh } = useShop();
  const cart = panel === "Cart";
  const items = cart ? lines.map(line => ({ slug: pilotSlug, option: line.option })) : saved;
  return (
    <dialog ref={dialog} className={styles.panel} aria-labelledby="shopping-title"
      onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <div>
        <header>
          <h2 id="shopping-title">{panel}</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}><CloseIcon /></button>
        </header>
        <p className="text-sm text-ink-soft">
          {temporary ? "Browser storage unavailable. Changes last only until you reload." :
            cart ? "Selections saved in this browser. Shopify checks prices and availability." :
              "Saved in this browser only."}
        </p>
        {!items.length && <p className="py-8">Your {panel.toLowerCase()} is empty.</p>}
        {items.map((item, index) => {
          const product = getProductBySlug(item.slug)!;
          const variant = product.variants?.find(v => v.id === item.option);
          const image = mainPhoto(product);
          const href = `/products/${item.slug}/` + (variant ? "?variant=" + encodeURIComponent(item.option) : "");
          return (
            <div key={href} className={styles.row}>
              {image && <img alt="" src={assetUrl(image.src)} />}
              <div>
                <Link href={href} onClick={() => dialog.current?.close()}>{product.name}</Link>
                {variant && <p>{variant.name}</p>}
                <div className={styles.actions}>
                  {cart && <Quantity value={lines[index].quantity} disabled={busy}
                    set={n => change(item.option, n)} />}
                  <button disabled={cart && busy} className="underline underline-offset-4"
                    onClick={() => cart ? change(item.option, 0) : toggle(item)}>Remove</button>
                </div>
              </div>
            </div>
          );
        })}
        {cart && !store && <p>Online checkout isn’t available yet.</p>}
        {cart && store && !!lines.length && (
          <div className={styles.total} aria-live="polite">
            {busy && <p>Checking with Shopify…</p>}
            {message && <p>{message}</p>}
            {quote && <>
              <strong>Estimated total · {money(quote.total)}</strong>
              <p>Shopify confirms the final amount at checkout.</p>
              <button className="btn" disabled={busy} onClick={() => refresh(lines, true)}>Continue to test checkout</button>
            </>}
            {!quote && !busy && <button className="btn" onClick={() => refresh(lines)}>Retry cart</button>}
            <p className="text-sm"><Link href="/terms/" onClick={() => dialog.current?.close()}>Terms</Link>
              {" · "}<Link href="/privacy-policy/" onClick={() => dialog.current?.close()}>Privacy</Link></p>
          </div>
        )}
        <button className="mt-5 underline underline-offset-4" onClick={() => dialog.current?.close()}>Continue browsing</button>
      </div>
    </dialog>
  );
}

function Quantity({ value, set, disabled }: { value: number; set: (n: number) => void; disabled: boolean }) {
  return (
    <div role="group" aria-label="Quantity" className={styles.quantity}>
      <button type="button" disabled={disabled || value <= 1} aria-label="Decrease quantity" onClick={() => set(value - 1)}>−</button>
      <output>{value}</output>
      <button type="button" disabled={disabled || !validQuantity(value + 1)} aria-label="Increase quantity" onClick={() => set(value + 1)}>+</button>
    </div>
  );
}

export function SaveChoice(item: Pick) {
  const { ready, saved, toggle, temporary } = useShop();
  const chosen = saved.some(s => same(s, item));
  return (
    <div>
      <button type="button" className={styles.save} disabled={!ready} aria-pressed={chosen} onClick={() => toggle(item)}>
        <Icon heart filled={chosen} />{chosen ? "Remove from wishlist" : "Save to wishlist"}
      </button>
      {temporary && <p className="text-sm">Browser storage unavailable. Saved for this visit only.</p>}
    </div>
  );
}

export function LampPurchase({ option, fallback }: { option: string; fallback: ReactNode }) {
  const { ready, busy, lines, change } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [current, setCurrent] = useState<Awaited<ReturnType<typeof readOptions>>>();
  const [failed, setFailed] = useState(false);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!store) return;
    const shop = store;
    let latest = 0;
    async function load() {
      if (document.hidden) return;
      const id = ++latest;
      setFailed(false);
      setCurrent(undefined);
      try {
        const data = await readOptions(shop);
        if (id === latest) setCurrent(data);
      } catch { if (id === latest) setFailed(true); }
    }
    void load();
    const timer = setInterval(load, 60000);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("pageshow", load);
    return () => {
      latest++;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("pageshow", load);
    };
  }, [attempt]);

  if (!store) return <><p className="mb-3 text-sm">Online checkout isn’t available yet.</p>{fallback}</>;
  const item = current?.[option];
  const waiting = !current && !failed;
  const locked = busy || buying || !ready;
  const existing = lines.find(l => l.option === option)?.quantity ?? 0;
  async function buy() {
    if (!store || !item?.availableForSale || locked) return;
    setBuying(true);
    setError(false);
    try {
      const result = await createCart(store, [{ option, quantity }], true);
      window.location.assign(result.checkoutUrl!);
    } catch { setError(true); }
    finally { setBuying(false); }
  }

  return (
    <div className={styles.buy}>
      <p className="label">Test store</p>
      <p role="status">{failed ? "Couldn’t check price or stock." : waiting ? "Checking price and stock…" :
        !item ? "This finish is unavailable." :
          <><strong>{money(item.price)}</strong> · {item.availableForSale ? "Available" : "Sold out"}</>}</p>
      {item?.availableForSale && <>
        <Quantity value={quantity} set={setQuantity} disabled={locked} />
        <div className={styles.actions}>
          <button className="btn" disabled={locked || !validQuantity(existing + quantity)}
            onClick={() => change(option, existing + quantity)}>Add to cart</button>
          <button className="btn" disabled={locked} onClick={buy}>{buying ? "Checking…" : "Buy now"}</button>
        </div>
        <p className="text-sm">Buy now opens a separate test checkout and keeps your cart.</p>
      </>}
      {error && <p role="alert">Checkout unavailable. Recheck stock and quantity.</p>}
      {!waiting && (!item?.availableForSale || error) &&
        <button className="underline justify-self-start" onClick={() => { setError(false); setAttempt(attempt + 1); }}>Check again</button>}
    </div>
  );
}
