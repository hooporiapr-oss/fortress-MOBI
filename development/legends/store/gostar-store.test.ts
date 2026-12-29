// The real store function, with Stripe and the database simulated in memory. No network, no charge.
const file = Deno.args[0]; let H: (r: Request) => Promise<Response>;
Deno.env.set("GOSTAR_STORE_STRIPE_KEY", "sk_test_x"); Deno.env.set("SUPABASE_URL", "http://db"); Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "k");
// deno-lint-ignore no-explicit-any
(Deno as any).serve = (f: any) => { H = f; };
const sessions: any = {}, rows: any[] = []; let n = 0, last: any = null; const T0 = Math.floor(Date.now() / 1000);
globalThis.fetch = (async (u: any, o: any = {}) => { u = String(u); const J = (x: any, s = 200) => new Response(JSON.stringify(x), { status: s });
  if (u.startsWith("https://api.stripe.com/v1/checkout/sessions") && o.method === "POST") { const b = new URLSearchParams(o.body); const id = "cs_test_" + (++n); last = b; sessions[id] = { status: "complete", payment_status: "paid", amount_total: +b.get("line_items[0][price_data][unit_amount]")!, currency: "usd", livemode: false, metadata: { brand: b.get("metadata[brand]"), sku: b.get("metadata[sku]"), restore_code: b.get("metadata[restore_code]") }, payment_intent: { id: "pi_" + n, latest_charge: { created: T0 } } }; return J({ id, url: "https://checkout/" + id }); }
  if (u.includes("/checkout/sessions/")) { const id = u.split("/sessions/")[1].split("?")[0]; return sessions[id] ? J(sessions[id]) : J({ error: { message: "x" } }, 404); }
  if (u.includes("payment_intents/search")) return J({ data: [] });
  if (u.startsWith("http://db")) { if (o.method === "POST") { for (const r of JSON.parse(o.body)) if (!rows.some((x) => x.payment_intent === r.payment_intent)) rows.push(r); return new Response("", { status: 201 }); }
    const q = new URL(u).searchParams, b = q.get("brand")!.slice(3), hs = q.get("restore_hash")!; return J(rows.filter((r) => r.brand === b && hs.includes(r.restore_hash))); }
  throw new Error(u); }) as any;
await import(file);
const call = async (route: string, body: any, origin = "https://hooporia.com") => { const r = await H(new Request("http://f/gostar-store/" + route, { method: "POST", headers: { origin }, body: JSON.stringify(body) })); return [r.status, await r.json()] as [number, any]; };
let ok = 0, bad = 0; const is = (c: any, m: string, x: any = "") => { c ? ok++ : bad++; console.log((c ? "PASS " : "FAIL ") + m, c ? "" : JSON.stringify(x)); };
const buy = (brand: string, sku: string) => call("checkout", { brand, sku, lang: "en", return_url: "https://hooporia.com/legends/" });
let r = await buy("legends", "legends-arena-90"); is(r[0] === 200 && last.get("line_items[0][price_data][unit_amount]") === "199" && last.get("mode") === "payment" && ![...last.keys()].some((k: string) => k.includes("recurring")), "LEGENDS checkout: $1.99, one payment, nothing recurring", r); is(/^HOOPORIA™ LEGENDS — 90-day access/.test(last.get("line_items[0][price_data][product_data][name]")!), "receipt says HOOPORIA LEGENDS, 90-day access"); is(last.get("success_url") === "https://hooporia.com/legends/?store_paid={CHECKOUT_SESSION_ID}", "returns to hooporia.com/legends/", last.get("success_url"));
r = await call("claim", { brand: "legends", session_id: "cs_test_1" }); const L = r[1]; is(L.paid && L.entitlements.join() === "arena" && /^HPL-/.test(L.code) && Math.round((Date.parse(L.expires) - T0 * 1000) / 864e5) === 90, "paid: the arena opens for exactly 90 days, with its code", L);
r = await call("claim", { brand: "hooporia", session_id: "cs_test_1" }); is(r[0] === 400, "a LEGENDS payment does not open the trilogy", r);
r = await call("restore", { brand: "legends", codes: [L.code] }); is(r[1].valid?.length === 1 && r[1].access.arena === L.expires, "restore keeps the original end date", r); r = await call("restore", { brand: "hooporia", codes: [L.code] }); is(!r[1].entitlements.length, "a LEGENDS code does not open the trilogy", r);
await buy("hooporia", "hooporia-trilogy-90"); is(last.get("line_items[0][price_data][unit_amount]") === "199", "trilogy still $1.99"); r = await call("claim", { brand: "hooporia", session_id: "cs_test_2" }); is(r[1].entitlements.join() === "infinity,prism,pulse", "trilogy still opens its three games, and only those", r); const C = r[1].code; r = await call("restore", { brand: "legends", codes: [C] }); is(!r[1].entitlements.length, "a trilogy code does not open LEGENDS", r);
for (const [b, s] of [["legends", "legends-arena-30"], ["legends", "hooporia-trilogy-90"], ["hooporia", "legends-arena-90"], ["hooporia", "hooporia-prism-90"], ["hooporia", "hooporia-trilogy-365"]]) { r = await buy(b, s); is(r[0] === 400, `refused: ${b} / ${s}`, r); }
for (const [s, a] of [["focus40-prism-30", 499], ["focus40-trilogy-30", 999], ["focus40-prism-365", 1999], ["focus40-trilogy-365", 3999]] as [string, number][]) { r = await buy("focus40", s); is(r[0] === 200 && last.get("line_items[0][price_data][unit_amount]") === String(a), `FOCUS40 unchanged: ${s} $${a / 100}`, r); }
r = await call("checkout", { brand: "legends", sku: "legends-arena-90", return_url: "https://evil.example/" }); is(r[0] === 400, "a foreign return address is refused");
console.log(ok, "passed", bad, "failed"); Deno.exit(bad ? 1 : 0);
