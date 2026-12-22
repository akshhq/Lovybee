import { getProductBySlug } from "./catalog";

export const pilotSlug = "spiral-swirl-3d-printed-lamp";
const options = getProductBySlug(pilotSlug)?.variants ?? [];

interface Settings {
  domain: string;
  checkoutHost: string;
  handle: string;
  ids: Record<string, string>;
}

// Only an explicitly approved tokenless test storefront can be connected.
// Never infer a Shopify ID from an option's position, name or SKU.
export function testStore(): Settings | null {
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_TEST_DOMAIN ?? "";
  const checkoutHost = process.env.NEXT_PUBLIC_SHOPIFY_TEST_CHECKOUT_HOST ?? "";
  const handle = process.env.NEXT_PUBLIC_SPIRAL_HANDLE ?? "";
  const ids: Record<string, string> = {
    "spiral-translucent": process.env.NEXT_PUBLIC_SPIRAL_TRANSLUCENT_GID ?? "",
    "spiral-blue": process.env.NEXT_PUBLIC_SPIRAL_BLUE_GID ?? "",
    "spiral-white": process.env.NEXT_PUBLIC_SPIRAL_WHITE_GID ?? "",
  };
  const mapped = Object.values(ids).filter(Boolean);
  if (process.env.NEXT_PUBLIC_SHOPIFY_MODE !== "test-tokenless"
    || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain)
    || !/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(checkoutHost)
    || !/^[a-z0-9-]+$/.test(handle)
    || options.filter(option => ids[option.id]).length < 2 || new Set(mapped).size !== mapped.length
    || mapped.some(id => !/^gid:\/\/shopify\/ProductVariant\/[1-9]\d*$/.test(id))) return null;
  return { domain, checkoutHost, handle, ids };
}

export const store = testStore();
export type Line = { option: string; quantity: number };
export type Money = { amount: string; currencyCode: string };
type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  product: { handle: string };
};
export type Quote = { total: Money; checkoutUrl?: string };

export function money(value: Money) {
  if (typeof value.amount !== "string" || !/^\d+(\.\d+)?$/.test(value.amount)
    || !Number.isFinite(Number(value.amount)) || !/^[A-Z]{3}$/.test(value.currencyCode)) {
    throw Error("Invalid money");
  }
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: value.currencyCode }).format(Number(value.amount));
}

export function validQuantity(n: number) {
  return Number.isInteger(n) && n > 0 && n <= 2147483647;
}

function matches(shop: Settings, item: Variant, option: string) {
  const expected = options.find(v => v.id === option);
  return expected && item.id === shop.ids[option] && item.product.handle === shop.handle
    && item.title === expected.name && typeof item.availableForSale === "boolean";
}

async function request<T>(shop: Settings, query: string, variables: object): Promise<T> {
  const response = await fetch(`https://${shop.domain}/api/2026-10/graphql.json`, {
    method: "POST", cache: "no-store", credentials: "omit", redirect: "error",
    referrerPolicy: "no-referrer", signal: AbortSignal.timeout(12000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw Error("Store unavailable");
  const body = await response.json();
  if (!body.data || body.errors?.length) throw Error("Store response failed");
  return body.data;
}

const fields = "id title availableForSale price { amount currencyCode } product { handle }";

export async function readOptions(shop: Settings) {
  const { product } = await request<{product: {variants: {nodes: Variant[]}} | null}>(shop,
    `query Lamp($handle: String!) {
      product(handle: $handle) { variants(first: 50) { nodes { ${fields} } } }
    }`, { handle: shop.handle });
  const result: Record<string, Variant> = {};
  for (const option of options) {
    const item = product?.variants.nodes.find(v => v.id === shop.ids[option.id]);
    if (!item) continue;
    if (!matches(shop, item, option.id)) throw Error("Variant mismatch");
    money(item.price);
    result[option.id] = item;
  }
  return result;
}

interface CartResponse {
  cartCreate: {
    warnings: {code: string}[];
    userErrors: {message: string}[];
    cart: {
      checkoutUrl?: string;
      cost: {totalAmount: Money};
      lines: {nodes: {quantity: number; merchandise: Variant}[]};
    } | null;
  };
}

// Shopify's full cart ID includes a private key. Never request it in this
// static client. Rebuild the cart from purchase intent and verify every line.
export async function createCart(shop: Settings, lines: Line[], checkout = false): Promise<Quote> {
  if (!lines.length || new Set(lines.map(l => l.option)).size !== lines.length) throw Error("Invalid cart");
  const input = lines.map(({ option, quantity }) => {
    if (!options.some(v => v.id === option) || !shop.ids[option] || !validQuantity(quantity)) {
      throw Error("Invalid selection");
    }
    return { merchandiseId: shop.ids[option], quantity };
  });
  const { cartCreate } = await request<CartResponse>(shop,
    `mutation LampCart($lines: [CartLineInput!]!) {
      cartCreate(input: {lines: $lines}) {
        userErrors { message }
        warnings { code }
        cart {
          ${checkout ? "checkoutUrl" : ""}
          cost { totalAmount { amount currencyCode } }
          lines(first: 10) { nodes { quantity merchandise { ... on ProductVariant { ${fields} } } } }
        }
      }
    }`, { lines: input });
  const cart = cartCreate.cart;
  if (!cart || cartCreate.userErrors.length || cartCreate.warnings.length
    || cart.lines.nodes.length !== lines.length
    || !lines.every(line => cart.lines.nodes.some(({ merchandise, quantity }) =>
      matches(shop, merchandise, line.option) && merchandise.availableForSale && quantity === line.quantity))) {
    throw Error("Shopify could not confirm these lines");
  }
  const total = cart.cost.totalAmount;
  money(total);
  if (!checkout) return { total };
  const url = new URL(cart.checkoutUrl ?? "");
  if (url.origin !== "https://" + shop.checkoutHost || url.username || url.password
    || !/^\/(cart\/c|checkouts?)\/[^/]+/.test(url.pathname)) throw Error("Unverified checkout");
  return { total, checkoutUrl: url.href };
}
