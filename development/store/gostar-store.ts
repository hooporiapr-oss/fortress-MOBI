// gostar-store — Gostar Digital prepaid access ("CHOOSE YOUR EXPERIENCE. CHOOSE YOUR ACCESS.")
// Reusable by brand. Brands: FOCUS40, HOOPORIA. Endpoints: POST /checkout, /claim, /restore; GET /health.
// Plans: prepaid access, FOCUS40 30 or 365 days, HOOPORIA 90 days. No subscriptions, no automatic renewal, taxes included.
// Access starts when the payment succeeds and ends exactly that many days later. Restoring never changes that date.
// Earlier one-time purchases (legacy SKUs, no longer sold) keep their original terms: access with no end date.
// The Stripe key (test or live) lives only in the Edge Function secret GOSTAR_STORE_STRIPE_KEY.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SK = Deno.env.get("GOSTAR_STORE_STRIPE_KEY") ?? "";
const SB = Deno.env.get("SUPABASE_URL") ?? "";
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const LIVEMODE_FILTER = "";

type Item = { amount: number; ent: string[]; name: { en: string; es: string }; days?: number; legacy?: boolean; retired?: boolean };
type Brand = { prefix: string; origins: string[]; items: Record<string, Item> };
const DAY = 86400000;
const GAMES = ["infinity", "prism", "pulse"];
// HOOPORIA (Dec 29, 2026): THE COMPLETE COLLECTION, four premium games: the trilogy and BASKETBALL DOMINOES, which is never sold on its own; every HOOPORIA purchase, earlier ones included, opens it until that purchase's own end date.
const COMPETE = ["dominoes"];
type Plan = readonly [days: number, one: number, all: number, retired?: boolean | "singles"];
const PLANS: readonly Plan[] = [[30, 499, 999], [365, 1999, 3999]];
// HOOPORIA (Dec 28, 2026): one offer, all the games, $1.99, 90 days. The single games and the 30 and 365-day plans are no longer sold; those entries stay only so an earlier checkout is honored.
const HOOPORIA_PLANS: readonly Plan[] = [[90, 199, 199, "singles"], [30, 199, 499, true], [365, 1999, 3999, true]];
function catalog(id: string, mark: string, legacy: Record<string, Item>, plans = PLANS, all4: Item["name"] = { en: "THE COMPLETE TRILOGY", es: "LA TRILOGÍA COMPLETA" }, plus: string[] = []): Record<string, Item> {
  const items: Record<string, Item> = {};
  for (const [days, one, all, retired] of plans) {
    for (const g of GAMES) items[`${id}-${g}-${days}`] = { amount: one, days, ...(retired ? { retired: true } : {}), ent: [g, ...plus], name: { en: `${mark} ${g.toUpperCase()}`, es: `${mark} ${g.toUpperCase()}` } };
    items[`${id}-trilogy-${days}`] = { amount: all, days, ...(retired === true ? { retired: true } : {}), ent: [...GAMES, ...plus], name: { en: `${mark} ${all4.en}`, es: `${mark} ${all4.es}` } };
  }
  return { ...items, ...legacy };
}
const L = (amount: number, ent: string[], en: string, es: string): Item => ({ amount, ent, name: { en, es }, legacy: true });
const BRANDS: Record<string, Brand> = {
  focus40: {
    prefix: "F40",
    origins: ["https://focus40.app", "https://www.focus40.app", "https://focus40.onrender.com"],
    items: catalog("focus40", "FOCUS40™", {
      "focus40-infinity": L(499, ["infinity"], "FOCUS40™ INFINITY", "FOCUS40™ INFINITY"),
      "focus40-prism": L(499, ["prism"], "FOCUS40™ PRISM", "FOCUS40™ PRISM"),
      "focus40-pulse": L(499, ["pulse"], "FOCUS40™ PULSE", "FOCUS40™ PULSE"),
      "focus40-trilogy": L(999, ["infinity", "prism", "pulse"], "FOCUS40™ THE COMPLETE TRILOGY", "FOCUS40™ LA TRILOGÍA COMPLETA"),
    }),
  },
  hooporia: {
    prefix: "HPR",
    origins: ["https://hooporia.com", "https://www.hooporia.com", "https://hooporia.mobi", "https://www.hooporia.mobi", "https://fortress-mobile.onrender.com"],
    items: { ...catalog("hooporia", "HOOPORIA™", {
      "hooporia-infinity": L(499, ["infinity", ...COMPETE], "HOOPORIA™ INFINITY", "HOOPORIA™ INFINITY"),
      "hooporia-prism": L(499, ["prism", ...COMPETE], "HOOPORIA™ PRISM", "HOOPORIA™ PRISM"),
      "hooporia-pulse": L(499, ["pulse", ...COMPETE], "HOOPORIA™ PULSE", "HOOPORIA™ PULSE"),
      "hooporia-trilogy": L(999, ["infinity", "prism", "pulse", ...COMPETE], "HOOPORIA™ THE COMPLETE TRILOGY", "HOOPORIA™ LA TRILOGÍA COMPLETA"),
      "hooporia-collection": L(799, ["infinity", "prism", "pulse", ...COMPETE], "HOOPORIA™ THE COMPLETE COLLECTION", "HOOPORIA™ LA COLECCIÓN COMPLETA"),
    }, HOOPORIA_PLANS, { en: "THE COMPLETE COLLECTION", es: "LA COLECCIÓN COMPLETA" }, COMPETE),
      // HOOPORIA (Dec 31, 2026, 17:02): the one offer is BASKETBALL DOMINOES, $1.99, 90 days; the pass keeps opening the training games too. The SKU keeps its technical name; no HOOPORIA purchase existed before this change.
      "hooporia-trilogy-90": { amount: 199, days: 90, ent: [...GAMES, ...COMPETE], name: { en: "HOOPORIA™ BASKETBALL DOMINOES", es: "HOOPORIA™ BASKETBALL DOMINOES" } } },
  },
};
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function allowed(brand: Brand | undefined, origin: string) {
  return !!origin && (LOCAL.test(origin) || (!!brand && brand.origins.includes(origin)) ||
    Object.values(BRANDS).some((b) => b.origins.includes(origin)));
}
function cors(origin: string) {
  const h: Record<string, string> = { "Content-Type": "application/json", "Vary": "Origin" };
  if (allowed(undefined, origin)) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Methods"] = "POST, GET, OPTIONS";
    h["Access-Control-Allow-Headers"] = "content-type";
  }
  return h;
}
const out = (o: string, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors(o) });

function form(obj: Record<string, unknown>, pre = "", acc: string[] = []) {
  for (const [k, v] of Object.entries(obj)) {
    const key = pre ? `${pre}[${k}]` : k;
    if (v === undefined || v === null) continue;
    if (typeof v === "object") form(v as Record<string, unknown>, key, acc);
    else acc.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(v)));
  }
  return acc.join("&");
}
async function stripe(method: string, path: string, body?: Record<string, unknown>) {
  const r = await fetch("https://api.stripe.com/v1/" + path, {
    method,
    headers: { Authorization: "Bearer " + SK, "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": "2025-03-31.basil" },
    body: body ? form(body) : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw new Error("stripe: " + (j?.error?.message ?? r.status));
  return j;
}
async function db(method: string, q: string, body?: unknown, prefer?: string) {
  const r = await fetch(SB + "/rest/v1/" + q, {
    method,
    headers: { apikey: SRK, Authorization: "Bearer " + SRK, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error("db: " + r.status + " " + (await r.text()));
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newCode(prefix: string) {
  const b = crypto.getRandomValues(new Uint8Array(12));
  const s = Array.from(b, (x) => ALPHA[x % 32]).join("");
  return `${prefix}-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}`;
}
const norm = (c: string) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function hash(c: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("gostar-store:" + norm(c)));
  return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, "0")).join("");
}
// When the payment succeeded (the charge time). Access is counted from this moment.
async function paidAt(pi: { latest_charge?: unknown; created?: number }) {
  let ch = pi.latest_charge as { created?: number } | string | undefined;
  if (typeof ch === "string") { try { ch = await stripe("GET", "charges/" + ch); } catch { ch = undefined; } }
  const t = (ch as { created?: number } | undefined)?.created ?? pi.created ?? Date.now() / 1000;
  return new Date(t * 1000).toISOString();
}
// created_at holds the payment time; the access end is derived from it and never stored separately.
async function record(brandId: string, sku: string, pi: string, sessionId: string | null, rh: string, amount: number, currency: string, live: boolean, paid: string, country: string | null = null, tax: number | null = null) {
  const item = BRANDS[brandId].items[sku];
  await db("POST", "store_purchases?on_conflict=payment_intent", [{
    brand: brandId, sku, entitlements: item.ent, payment_intent: pi, session_id: sessionId,
    restore_hash: rh, amount, currency, livemode: live, country, tax_amount: tax, created_at: paid,
  }], "resolution=ignore-duplicates,return=minimal");
}
const expiry = (brandId: string, sku: string, paid: string) => {
  const d = BRANDS[brandId].items[sku]?.days;
  return d ? new Date(Date.parse(paid) + d * DAY).toISOString() : null; // null = no end (earlier one-time purchase)
};
type Row = { restore_hash: string; sku: string; entitlements: string[]; created_at: string };
async function rowsFor(brandId: string, hashes: string[]) {
  if (!hashes.length) return [] as Row[];
  const list = hashes.map((h) => `"${h}"`).join(",");
  return await db("GET", `store_purchases?select=restore_hash,sku,entitlements,created_at&brand=eq.${brandId}${LIVEMODE_FILTER}&refunded=is.false&restore_hash=in.(${list})`) as Row[];
}
// Each purchase grants what was stored PLUS what its SKU grants in the current catalog (e.g. Collection -> PRISM).
// For each game: no end date if any purchase has none, otherwise the latest end date.
function access(brandId: string, rows: Row[]) {
  const best: Record<string, string | null> = {};
  for (const r of rows) {
    const ent = [...new Set([...(r.entitlements || []), ...(BRANDS[brandId].items[r.sku]?.ent || [])])];
    const exp = expiry(brandId, r.sku, r.created_at);
    for (const g of ent) {
      if (!(g in best)) best[g] = exp;
      else if (best[g] !== null) best[g] = exp === null ? null : (exp > (best[g] as string) ? exp : best[g]);
    }
  }
  const now = new Date().toISOString(), active: Record<string, string | null> = {}, ended: Record<string, string> = {};
  for (const [g, e] of Object.entries(best)) { if (e === null || e > now) active[g] = e; else ended[g] = e; }
  return { entitlements: Object.keys(active), access: active, expired: ended };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  const route = new URL(req.url).pathname.split("/").pop();
  try {
    if (route === "health") return out(origin, { ok: true, configured: !!SK, mode: SK.startsWith("sk_live") || SK.startsWith("rk_live") ? "live" : (SK ? "test" : "none") });
    if (req.method !== "POST") return out(origin, { error: "method" }, 405);
    if (!SK) return out(origin, { error: "store_not_configured" }, 503);
    const body = await req.json().catch(() => ({}));
    const brandId = String(body.brand || "");
    const brand = BRANDS[brandId];
    if (!brand) return out(origin, { error: "brand" }, 400);

    if (route === "checkout") {
      const sku = String(body.sku || "");
      const item = brand.items[sku];
      if (!item || item.legacy || item.retired || !item.days) return out(origin, { error: "sku" }, 400); // only the current plans are sold
      const lang = body.lang === "es" ? "es" : "en";
      let ret: URL;
      try { ret = new URL(String(body.return_url || "")); } catch { return out(origin, { error: "return_url" }, 400); }
      if (!allowed(brand, ret.origin)) return out(origin, { error: "return_url" }, 400);
      ret.hash = "";
      ["f40_paid", "f40_cancel", "store_paid", "store_cancel"].forEach((p) => ret.searchParams.delete(p));
      const sep = ret.search ? "&" : "?";
      const code = newCode(brand.prefix);
      const rh = await hash(code);
      const label = lang === "es" ? "Código para restaurar" : "Restore code";
      const plan = lang === "es" ? `Acceso por ${item.days} días` : `${item.days}-day access`;
      const title = `${item.name[lang]} — ${plan}`;
      const s = await stripe("POST", "checkout/sessions", {
        mode: "payment",
        submit_type: "pay",
        managed_payments: { enabled: true }, // Stripe is merchant of record: global tax, fraud, disputes
        locale: lang,
        success_url: ret.toString() + sep + "store_paid={CHECKOUT_SESSION_ID}",
        cancel_url: ret.toString() + sep + "store_cancel=1",
        line_items: { 0: { quantity: 1, price_data: {
          currency: "usd", unit_amount: item.amount, tax_behavior: "inclusive", // the listed price is the final price
          product_data: { name: `${title} — ${label}: ${code}`, tax_code: "txcd_10201000", metadata: { brand: brandId, sku, days: String(item.days) } }, // code shows on the receipt/invoice
        } } },
        metadata: { brand: brandId, sku, restore_code: code, days: String(item.days) },
        payment_intent_data: {
          description: `${title} — ${label}: ${code}`,
          metadata: { brand: brandId, sku, restore_hash: rh, days: String(item.days) },
        },
      });
      return out(origin, { url: s.url });
    }

    if (route === "claim") {
      const id = String(body.session_id || "");
      if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return out(origin, { error: "session" }, 400);
      let s;
      try { s = await stripe("GET", "checkout/sessions/" + id + "?expand[]=payment_intent.latest_charge"); } catch { return out(origin, { error: "session" }, 404); }
      if (s.metadata?.brand !== brandId) return out(origin, { error: "session" }, 400);
      if (s.status !== "complete" || s.payment_status !== "paid") return out(origin, { paid: false });
      const sku = s.metadata.sku, code = s.metadata.restore_code;
      if (!brand.items[sku]) return out(origin, { error: "sku" }, 400);
      const pi = s.payment_intent && typeof s.payment_intent === "object" ? s.payment_intent : { id: String(s.payment_intent) };
      const rh = await hash(code);
      await record(brandId, sku, String(pi.id), id, rh, s.amount_total, s.currency, !!s.livemode, await paidAt(pi),
        s.customer_details?.address?.country ?? null, s.total_details?.amount_tax ?? null);
      // Report from the stored row, so a repeated claim always shows the same original end date.
      const a = access(brandId, await rowsFor(brandId, [rh]));
      const exp = brand.items[sku].ent.map((g) => a.access[g] ?? a.expired[g] ?? null);
      return out(origin, { paid: true, sku, code, entitlements: a.entitlements, access: a.access, expired: a.expired,
        days: brand.items[sku].days ?? null, expires: exp.includes(null) ? null : exp.sort().pop(), mode: s.livemode ? "live" : "test" });
    }

    if (route === "restore") {
      const codes: string[] = (Array.isArray(body.codes) ? body.codes : [body.code]).filter(Boolean).slice(0, 8).map(String);
      const pairs = await Promise.all(codes.map(async (c) => [c, await hash(c)] as const));
      let rows = await rowsFor(brandId, pairs.map((p) => p[1]));
      const found = new Set(rows.map((r) => r.restore_hash));
      // Purchase completed but never claimed on the device (window closed): find it in Stripe.
      for (const [, h] of pairs.filter((p) => !found.has(p[1]))) {
        const r = await stripe("GET", "payment_intents/search?query=" + encodeURIComponent(`metadata['restore_hash']:'${h}' AND status:'succeeded'`) + "&expand[]=data.latest_charge");
        const pi = r.data?.[0];
        if (pi && pi.metadata?.brand === brandId && brand.items[pi.metadata.sku]) {
          await record(brandId, pi.metadata.sku, pi.id, null, h, pi.amount, pi.currency, !!pi.livemode, await paidAt(pi));
        }
      }
      if (found.size < pairs.length) rows = await rowsFor(brandId, pairs.map((p) => p[1]));
      const ok = new Set(rows.map((r) => r.restore_hash));
      const a = access(brandId, rows);
      return out(origin, { entitlements: a.entitlements, access: a.access, expired: a.expired, valid: pairs.filter((p) => ok.has(p[1])).map((p) => p[0]) });
    }
    return out(origin, { error: "route" }, 404);
  } catch (e) {
    console.error(String(e));
    return out(origin, { error: "server" }, 500);
  }
});
